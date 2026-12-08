import { useCallback, useEffect, useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Grid, GridSpan } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { List, ListItem } from '@astryxdesign/core/List';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Table } from '@astryxdesign/core/Table';
import { Banner } from '@astryxdesign/core/Banner';
import { Spinner } from '@astryxdesign/core/Spinner';
import { CONFIG } from '../lib/config.js';
import { call } from '../lib/api.js';
import { RULES, num, yes, pendingWin } from '../lib/ledger.js';
import { money, fmtDate, fmtStamp, timeAgo } from '../lib/format.js';
import { useStore, useSettings } from '../store.js';

export function Parents() {
  const { data, run, open, confetti } = useStore();
  const st = useSettings();
  const pending = data.scholarships.filter((x) => x.approval === 'Pending');
  const wins = data.scholarships.filter(pendingWin);

  return (
    <VStack gap={5}>
      <Grid columns={{ minWidth: 420 }} gap={5}>
        <Card>
          <VStack gap={3}>
            <VStack gap={1}>
              <Heading level={2}>Confirm wins</Heading>
              <Text color="secondary">A win counts toward the goal and triggers bonuses only after a parent confirms it.</Text>
            </VStack>
            {wins.length ? (
              <List hasDividers edge="flush">
                {wins.map((x) => (
                  <ListItem key={x.id} label={<Text weight="bold">{x.name}</Text>}
                    description={`Reported ${fmtStamp(x.wonAt)} · award ${money(num(x.awardAmount || x.amount))}`}
                    endContent={(
                      <HStack gap={1}>
                        <Button size="sm" variant="primary" label="Confirm win"
                          clickAction={async () => { if (await run(() => call('PATCH', `/scholarships/${x.id}`, { winConfirm: 'Confirmed' }), 'Win confirmed. The award now counts toward the goal.')) confetti(); }} />
                        <Button size="sm" label="Not yet" onClick={() => open('declineWin', x)} />
                      </HStack>
                    )} />
                ))}
              </List>
            ) : <EmptyState isCompact title="No wins waiting" />}
          </VStack>
        </Card>
        <Card>
          <VStack gap={3}>
            <VStack gap={1}>
              <Heading level={2}>Approve submissions</Heading>
              <Text color="secondary">{`Check the proof. Approval adds the dress and the ${money(num(st.giftPerSubmission))} gift.`}</Text>
            </VStack>
            {pending.length ? (
              <List hasDividers edge="flush">
                {pending.map((x) => (
                  <ListItem key={x.id} label={<Text weight="bold">{x.name}</Text>}
                    description={`Submitted ${fmtStamp(x.submittedAt)} · deadline ${fmtDate(x.deadline) || 'none'}`}
                    endContent={(
                      <HStack gap={1}>
                        <Button size="sm" variant="ghost" label="View proof" onClick={() => open('viewProof', x)} />
                        <Button size="sm" variant="primary" label="Approve" clickAction={() => run(() => call('PATCH', `/scholarships/${x.id}`, { approval: 'Approved', approvalNote: '' }), 'Approved. A new dress is in the closet.')} />
                        <Button size="sm" label="Send back" onClick={() => open('sendBack', x)} />
                      </HStack>
                    )} />
                ))}
              </List>
            ) : <EmptyState isCompact title="All caught up" />}
          </VStack>
        </Card>
      </Grid>
      <Rewards key={JSON.stringify(st)} st={st} />
      <ChallengeAdmin />
      <SignIns />
    </VStack>
  );
}

function Rewards({ st }) {
  const { run } = useStore();
  const [f, setF] = useState({
    giftPerSubmission: num(st.giftPerSubmission), finalistBonus: num(st.finalistBonus), winBonusPercent: num(st.winBonusPercent), goal: num(st.goal), revealBonuses: yes(st.revealBonuses),
  });
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const save = (e) => { e.preventDefault(); run(() => call('PATCH', '/settings', { ...f, revealBonuses: f.revealBonuses ? 'yes' : 'no' }), 'Rewards saved.'); };
  return (
    <Card>
      <form onSubmit={save}>
        <VStack gap={4}>
          <VStack gap={1}>
            <Heading level={2}>Rewards</Heading>
            <Text color="secondary">{`Values marked hidden stay sealed for ${CONFIG.studentName} until you turn on the reveal.`}</Text>
          </VStack>
          <Grid columns={{ minWidth: 200 }} gap={4}>
            <NumberInput label="Gift per approved submission ($)" min={0} value={f.giftPerSubmission} onChange={set('giftPerSubmission')} />
            <NumberInput label="Finalist bonus ($)" labelTooltip="Hidden from Hendrix until reveal" min={0} value={f.finalistBonus} onChange={set('finalistBonus')} />
            <NumberInput label="Win bonus" labelTooltip="Hidden from Hendrix until reveal" units="% of award" min={0} step={0.5} value={f.winBonusPercent} onChange={set('winBonusPercent')} />
            <NumberInput label="Goal ($)" min={0} value={f.goal} onChange={set('goal')} />
          </Grid>
          <HStack gap={4} align="center" hAlign="between" wrap="wrap">
            <Switch label={`Reveal hidden bonuses to ${CONFIG.studentName}`} value={f.revealBonuses} onChange={set('revealBonuses')} />
            <Button type="submit" variant="primary" label="Save rewards" />
          </HStack>
        </VStack>
      </form>
    </Card>
  );
}

const EMPTY = { title: '', rule: Object.keys(RULES)[0], n: 1, value: null, valueType: 'dollars', description: '', hidden: true };

function ChallengeAdmin() {
  const { data, run } = useStore();
  const [f, setF] = useState(EMPTY);
  const set = (k) => (v) => setF({ ...f, [k]: v });
  const add = async (e) => {
    e.preventDefault();
    if (!f.title || f.value == null) return;
    if (await run(() => call('POST', '/challenges', { ...f, hidden: f.hidden ? 'yes' : 'no' }), 'Challenge added.')) setF(EMPTY);
  };
  return (
    <Card>
      <VStack gap={4}>
        <VStack gap={1}>
          <Heading level={2}>Bonus challenges</Heading>
          <Text color="secondary">Each one pays once, counting only results after you create it.</Text>
        </VStack>
        <form onSubmit={add}>
          <VStack gap={3}>
            <Grid columns={{ minWidth: 200 }} gap={3}>
              <GridSpan columns={2}><TextInput label="Title" isRequired value={f.title} onChange={set('title')} placeholder="Next win gets a 20% boost" /></GridSpan>
              <Selector label="Rule" value={f.rule} onChange={set('rule')} options={Object.entries(RULES).map(([value, label]) => ({ value, label }))} />
              <NumberInput label="N" min={1} isIntegerOnly value={f.n} onChange={set('n')} />
              <NumberInput label="Bonus" isRequired min={0} step={0.5} value={f.value} onChange={set('value')} placeholder="20" />
              <Selector label="Type" value={f.valueType} onChange={set('valueType')} options={[{ value: 'dollars', label: 'Dollars' }, { value: 'percent', label: '% of award(s)' }]} />
            </Grid>
            <TextInput label={`What ${CONFIG.studentName} sees`} value={f.description} onChange={set('description')} placeholder="Mom and Dad add 20% on top of your next win." />
            <HStack gap={4} align="center" hAlign="between" wrap="wrap">
              <CheckboxInput label="Keep it a mystery" value={f.hidden} onChange={set('hidden')} />
              <Button type="submit" variant="primary" label="Add challenge" />
            </HStack>
          </VStack>
        </form>
        <List hasDividers edge="flush">
          {data.challenges.map((c) => (
            <ListItem key={c.id}
              label={(
                <HStack gap={1.5} align="center" wrap="wrap">
                  <Text weight="bold">{c.title}</Text>
                  {c.earned && <Token size="sm" color="pink" label="Earned" />}
                  {yes(c.hidden) && <Token size="sm" label="Mystery" />}
                  {!yes(c.active) && <Token size="sm" color="gray" label="Paused" />}
                </HStack>
              )}
              description={`${RULES[c.rule] || c.rule}${num(c.n) > 1 ? ` (N=${c.n})` : ''} · ${c.valueType === 'percent' ? `${c.value}%` : money(num(c.value))} · since ${fmtStamp(c.createdAt)}`}
              endContent={(
                <HStack gap={1}>
                  <Button size="sm" variant="ghost" label={yes(c.hidden) ? `Show to ${CONFIG.studentName}` : 'Make mystery'} clickAction={() => run(() => call('PATCH', `/challenges/${c.id}`, { hidden: yes(c.hidden) ? 'no' : 'yes' }), 'Challenge updated.')} />
                  <Button size="sm" variant="ghost" label={yes(c.active) ? 'Pause' : 'Resume'} clickAction={() => run(() => call('PATCH', `/challenges/${c.id}`, { active: yes(c.active) ? 'no' : 'yes' }), 'Challenge updated.')} />
                  <Button size="sm" variant="destructive" label="Delete" onClick={() => { if (window.confirm('Delete this challenge? Any bonus it earned is removed too.')) run(() => call('DELETE', `/challenges/${c.id}`), 'Challenge deleted.'); }} />
                </HStack>
              )} />
          ))}
        </List>
      </VStack>
    </Card>
  );
}

function SignIns() {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(50);
  const load = useCallback(async () => {
    setList(null);
    setError('');
    try { setList((await call('GET', '/logins')).logins || []); } catch (e) { setList([]); setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const fails = (list || []).filter((l) => l.result !== 'signed in').length;
  const last = {};
  for (const l of list || []) if (l.result === 'signed in' && !last[l.username]) last[l.username] = l;
  const rows = (list || []).slice(0, limit).map((l, i) => ({ ...l, rowId: `${i}-${l.at}` }));
  const columns = [
    { key: 'at', header: 'When', width: 150, renderCell: (l) => <Text>{new Date(l.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</Text> },
    {
      key: 'who', header: 'Who',
      renderCell: (l) => (
        <HStack gap={1.5} align="center" wrap="wrap">
          <Text weight="semibold">{l.name || l.username}</Text>
          {l.role && <Token size="sm" color={l.role === 'admin' ? 'gray' : 'pink'} label={l.role === 'admin' ? 'Parent' : 'Student'} />}
        </HStack>
      ),
    },
    { key: 'result', header: 'Result', width: 170, renderCell: (l) => <Token size="sm" color={l.result === 'signed in' ? 'green' : 'red'} label={l.result} /> },
    { key: 'device', header: 'Device' },
    { key: 'ip', header: 'IP', width: 140, renderCell: (l) => <Text type="supporting" color="secondary">{l.ip}</Text> },
  ];

  return (
    <Card>
      <VStack gap={4}>
        <HStack gap={3} hAlign="between" align="start" wrap="wrap">
          <VStack gap={1}>
            <Heading level={2}>Sign-ins</Heading>
            <Text color="secondary">
              {'Every sign-in attempt, newest first. '}
              {fails > 0 && <Text weight="bold" color="primary">{`${fails} failed attempt${fails > 1 ? 's' : ''} in this list.`}</Text>}
            </Text>
          </VStack>
          <Button size="sm" label="Refresh" clickAction={load} />
        </HStack>
        {!list && <Spinner label="Loading sign-ins" />}
        {error && <Banner status="error" title="Could not load sign-ins" description={error} />}
        {list && !error && (
          <>
            {Object.keys(last).length > 0 && (
              <HStack gap={2} wrap="wrap">
                {Object.values(last).map((l) => <Token key={l.username} label={`${l.name || l.username}: last in ${timeAgo(l.at)}`} />)}
              </HStack>
            )}
            {list.length ? (
              <Table data={rows} columns={columns} idKey="rowId" density="compact" />
            ) : <EmptyState isCompact title="No sign-ins recorded yet" />}
            {list.length > limit && <Button label="Show more" onClick={() => setLimit(limit + 50)} />}
          </>
        )}
      </VStack>
    </Card>
  );
}
