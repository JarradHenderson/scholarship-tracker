import { useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { Link } from '@astryxdesign/core/Link';
import { TextInput } from '@astryxdesign/core/TextInput';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Divider } from '@astryxdesign/core/Divider';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { CONFIG } from '../lib/config.js';
import { call } from '../lib/api.js';
import { num, yes, confirmedWin, pendingWin } from '../lib/ledger.js';
import { dressStyle } from '../lib/dresses.js';
import { money, fmtDate, daysUntil, whenText, timeAgo, dressState, cheersOf, isOpen, upcoming } from '../lib/format.js';
import { useStore, useSettings } from '../store.js';
import { Dress, Script, ActorAvatar, StreakStrip, Challenges, StatusToken } from '../ui.jsx';
import { MiniCalendar } from './Calendar.jsx';
import { s, cols } from '../styles.js';

const VERBS = {
  added: 'saved a scholarship', submitted: 'submitted an application', approved: 'approved a submission',
  returned: 'sent a submission back', finalist: 'is a finalist', won: 'confirmed a WIN', claim: 'reported a win',
  bonus: 'unlocked a bonus', streak: 'is on a streak',
};

function feedEvents(d) {
  const who = CONFIG.studentName;
  const ev = [];
  for (const x of d.scholarships) {
    if (x.createdAt) ev.push({ key: 'added', date: x.createdAt, s: x, actor: x.createdBy || who });
    if (x.submittedAt && x.approval !== 'Approved') ev.push({ key: 'submitted', date: x.submittedAt, s: x, actor: who });
    if (x.approval === 'Approved' && x.approvedAt) ev.push({ key: 'approved', date: x.approvedAt, s: x, actor: x.approvedBy || 'A parent' });
    if (x.approval === 'Rejected') ev.push({ key: 'returned', date: x.updatedAt, s: x, actor: x.approvedBy || 'A parent' });
    if (x.finalistAt) ev.push({ key: 'finalist', date: x.finalistAt, s: x, actor: who });
    if (confirmedWin(x)) ev.push({ key: 'won', date: x.winConfirmedAt || x.wonAt, s: x, actor: x.winConfirmedBy || 'A parent' });
    if ((x.status === 'Won' || x.winConfirm === 'Declined') && (x.wonAt || x.winConfirm === 'Declined')) ev.push({ key: 'claim', date: x.wonAt || x.updatedAt, s: x, actor: who });
  }
  for (const e of d.ledger) if (e.kind === 'challenge') ev.push({ key: 'bonus', date: e.date, e, actor: 'Mom and Dad' });
  if (d.streak && d.streak.current >= 2) {
    const last = d.scholarships.filter((x) => x.approval === 'Approved').map((x) => x.approvedAt).sort().pop();
    if (last) ev.push({ key: 'streak', date: last, actor: who });
  }
  return ev.filter((x) => x.date).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function Feed() {
  const { data, isAdmin, go } = useStore();
  const [limit, setLimit] = useState(25);
  const soon = upcoming(data.scholarships).filter((x) => daysUntil(x.deadline) <= 7);
  const pending = data.scholarships.filter((x) => x.approval === 'Pending' || pendingWin(x));
  const events = feedEvents(data);

  return (
    <VStack gap={4}>
      {soon.length > 0 && (
        <Banner status="error" title={`${soon.length} deadline${soon.length > 1 ? 's' : ''} this week`}
          description={soon.map((x) => `${x.name} (${whenText(x.deadline)})`).join(' · ')} />
      )}
      {isAdmin && pending.length > 0 && (
        <Banner status="info" title={`${pending.length} item${pending.length > 1 ? 's' : ''} waiting for you`}
          description="Approve submissions and confirm wins right in the feed or on the Parents tab."
          endContent={<Button size="sm" label="Open Parents" onClick={() => go('parents')} />} />
      )}
      <HStack gap={5} align="start" wrap="wrap">
        <VStack gap={4} xstyle={[cols.side, s.sticky]}><Profile /></VStack>
        <VStack gap={4} xstyle={cols.main}>
          <Stories />
          <Composer />
          {events.length === 0 && (
            <Card><EmptyState title="Your feed starts with your first scholarship" description="Paste a link above to add one." /></Card>
          )}
          {events.slice(0, limit).map((x) => <Post key={`${x.key}-${x.s?.id || x.e?.challengeId || ''}-${x.date}`} x={x} />)}
          {events.length > limit && <Button label="Show older posts" onClick={() => setLimit(limit + 25)} />}
        </VStack>
        <VStack gap={4} xstyle={cols.sideWide}>
          <Card><MiniCalendar /></Card>
          <Card><Challenges /></Card>
        </VStack>
      </HStack>
    </VStack>
  );
}

function Profile() {
  const { data, open, go } = useStore();
  const st = useSettings();
  const streak = data.streak;
  const approved = data.scholarships.filter((x) => x.approval === 'Approved');
  const wins = data.scholarships.filter(confirmedWin).length;
  const recent = approved.slice().sort((a, b) => String(b.approvedAt).localeCompare(String(a.approvedAt))).slice(0, 6);
  const t = data.totals;
  const streakLine = streak.thisWeekDone ? 'This week is in.'
    : streak.pendingThisWeek ? 'This week is waiting on approval.'
      : streak.current ? `Submit by Sunday to keep your ${streak.current}-week streak.` : 'Submit one this week to start a streak.';
  return (
    <Card>
      <VStack gap={4}>
        <HStack gap={3} align="center">
          <ActorAvatar name={CONFIG.studentName} size="lg" />
          <VStack gap={0.5}>
            <Heading level={3}>{CONFIG.studentName}</Heading>
            <Script size="lg" isAccent>Always the applicant, soon the graduate</Script>
          </VStack>
        </HStack>
        <HStack gap={2} hAlign="between">
          <Stat n={approved.length} label="dresses" />
          <Stat n={streak.current} label="wk streak" />
          <Stat n={wins} label="wins" />
        </HStack>
        <VStack gap={1.5}>
          <Text type="supporting"><Text weight="bold">{money(t.total)}</Text>{` of ${money(t.goal)} for ${st.goalName}`}</Text>
          <ProgressBar label="Goal progress" isLabelHidden value={Math.max(t.pct, 0.8)} />
        </VStack>
        <Card variant={streak.thisWeekDone ? 'green' : 'pink'} padding={3}>
          <VStack gap={2}>
            <Text type="supporting" weight="bold">{streakLine}</Text>
            <StreakStrip streak={streak} />
          </VStack>
        </Card>
        {recent.length > 0 && (
          <VStack gap={2}>
            <HStack gap={1} wrap="wrap">
              {recent.map((x) => (
                <ClickableCard key={x.id} label={`Open ${x.name}`} padding={1} width="4.5rem" variant="transparent" onClick={() => open('edit', x)}>
                  <Dress id={x.id} state={dressState(x)} name={x.name} />
                </ClickableCard>
              ))}
            </HStack>
            <Button variant="ghost" size="sm" label="Open the closet" onClick={() => go('closet')} />
          </VStack>
        )}
      </VStack>
    </Card>
  );
}

function Stat({ n, label }) {
  return (
    <VStack gap={0.5} hAlign="center">
      <Text xstyle={s.display} size="2xl">{n}</Text>
      <Text type="supporting" color="secondary">{label}</Text>
    </VStack>
  );
}

function Stories() {
  const { data, open } = useStore();
  const list = upcoming(data.scholarships);
  if (!list.length) return null;
  return (
    <HStack gap={3} xstyle={cols.scrollRow} aria-label="Upcoming deadlines">
      {list.map((x) => {
        const n = daysUntil(x.deadline);
        return (
          <ClickableCard key={x.id} label={`${x.name}, due ${fmtDate(x.deadline)}`} padding={0} variant="transparent" xstyle={s.noShrink} onClick={() => open('edit', x)}>
            <VStack gap={1} xstyle={s.storyName}>
              <VStack hAlign="center"><VStack xstyle={[s.storyRing, n > 7 && s.storyRingCalm]}>
                <VStack hAlign="center" vAlign="center" xstyle={[s.storyInner, n <= 3 && s.storyUrgent]}>
                  <Text weight="bold" size="lg" color="inherit">{n === 0 ? '!' : n}</Text>
                  <Text size="2xs" color="inherit">{n === 0 ? 'today' : n === 1 ? 'day' : 'days'}</Text>
                </VStack>
              </VStack></VStack>
              <Text type="supporting" display="block" xstyle={s.storyLabel}>{x.name.length > 11 ? `${x.name.slice(0, 10).trim()}\u2026` : x.name}</Text>
            </VStack>
          </ClickableCard>
        );
      })}
    </HStack>
  );
}

function Composer() {
  const { data, isAdmin, run, open } = useStore();
  const [url, setUrl] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!url) return;
    const out = await run(() => call('POST', '/extract', { url }));
    if (!out) return;
    setUrl('');
    const note = out.demo ? 'Demo mode fills in sample values. Once the backend is live, the real page is read.'
      : out.fetched === false ? 'That site blocked the automatic read. Fill in what you can.' : 'Filled in from the page. Check every field before saving.';
    open('new', { ...out, fetchNote: note });
  };
  return (
    <Card>
      <form onSubmit={submit}>
        <HStack gap={3} align="center" wrap="wrap">
          <ActorAvatar name={data.me.name} />
          <VStack xstyle={cols.composerInput}>
            <TextInput label="Scholarship link" isLabelHidden type="url" value={url} onChange={setUrl}
              placeholder={isAdmin ? 'Found one for her? Paste the link' : 'Found a scholarship? Paste the link'} />
          </VStack>
          <Button type="submit" variant="primary" label="Add" />
          <Button variant="ghost" label="By hand" onClick={() => open('new', {})} />
        </HStack>
      </form>
    </Card>
  );
}

function Post({ x }) {
  const { data, isAdmin, open, run, confetti, looks } = useStore();
  const st = useSettings();
  const sch = x.s;
  const gift = money(num(st.giftPerSubmission));
  let tag = null;
  let body = null;
  let actions = null;

  const dressBlock = (state, title, line) => (
    <HStack gap={4} align="center">
      <ClickableCard label={`Open ${sch.name}`} padding={1} variant="pink" onClick={() => open('edit', sch)}>
        <Dress id={sch.id} state={state} size="post" name={dressStyle(sch.id, state, looks.get(sch.id))} />
      </ClickableCard>
      <VStack gap={1} xstyle={cols.grow}>
        <Heading level={4}>{title}</Heading>
        <Text>{line}</Text>
      </VStack>
    </HStack>
  );

  if (x.key === 'added') {
    const hot = isOpen(sch) && sch.deadline && daysUntil(sch.deadline) >= 0 && daysUntil(sch.deadline) <= 7;
    body = (
      <Card variant="muted" padding={4}>
        <VStack gap={2}>
          {sch.url ? <Link href={sch.url} isExternalLink weight="bold" size="lg">{sch.name}</Link> : <Heading level={4}>{sch.name}</Heading>}
          <HStack gap={1.5} wrap="wrap">
            {sch.amount && <Token color="green" label={money(num(sch.amount))} />}
            {sch.deadline && <Token color={hot ? 'red' : 'default'} label={`Due ${fmtDate(sch.deadline)}`} />}
            {yes(sch.local) && <Token color="teal" label="Local" />}
            <StatusToken status={sch.status} />
          </HStack>
          {sch.requirements && <Text type="supporting" color="secondary">{`Needs: ${sch.requirements}`}</Text>}
        </VStack>
      </Card>
    );
  } else if (x.key === 'claim') {
    const award = money(num(sch.awardAmount || sch.amount));
    const line = confirmedWin(sch) ? `Confirmed by ${sch.winConfirmedBy || 'a parent'}.`
      : sch.winConfirm === 'Declined' ? `Not confirmed yet${sch.winNote ? `: “${sch.winNote}”` : '.'}`
        : `Award of ${award}. Waiting for a parent to confirm.`;
    tag = confirmedWin(sch) ? ['Confirmed', 'green'] : sch.winConfirm === 'Declined' ? ['Not confirmed', 'red'] : ['Needs confirming', 'orange'];
    body = dressBlock(dressState(sch), sch.name, line);
    if (pendingWin(sch) && isAdmin) {
      actions = [
        <Button key="c" size="sm" variant="primary" label="Confirm win"
          clickAction={async () => { if (await run(() => call('PATCH', `/scholarships/${sch.id}`, { winConfirm: 'Confirmed' }), 'Win confirmed. The award now counts toward the goal.')) confetti(); }} />,
        <Button key="d" size="sm" label="Not yet" onClick={() => open('declineWin', sch)} />,
      ];
    }
  } else if (['submitted', 'approved', 'finalist', 'won', 'returned'].includes(x.key)) {
    const state = x.key === 'won' ? 'won' : x.key === 'returned' ? 'returned' : dressState(sch);
    const line = {
      submitted: sch.approval === 'Approved' ? 'Proof checked and approved.' : sch.approval === 'Rejected' ? 'Sent back for a fix.' : 'Proof uploaded. Waiting on a parent.',
      approved: `New dress in the closet: ${dressStyle(sch.id, 'approved', looks.get(sch.id))}. Plus a ${gift} graduation gift.`,
      returned: sch.approvalNote ? `“${sch.approvalNote}”` : 'Needs a new proof upload.',
      finalist: `Down to the final round. Finalist bonus: ${isAdmin ? money(num(st.finalistBonus)) : 'sealed'}`,
      won: `${money(num(sch.awardAmount || sch.amount))} toward ${st.goalName}. Finally the bride.`,
    }[x.key];
    tag = { submitted: ['Submitted', 'purple'], approved: [`+${gift}`, 'green'], returned: ['Needs a fix', 'red'], finalist: ['Finalist', 'orange'], won: ['Winner', 'pink'] }[x.key];
    body = dressBlock(state, sch.name, line);
    if (x.key === 'submitted' && sch.approval === 'Pending' && isAdmin) {
      actions = [
        <Button key="v" size="sm" variant="ghost" label="View proof" onClick={() => open('viewProof', sch)} />,
        <Button key="a" size="sm" variant="primary" label="Approve" clickAction={() => run(() => call('PATCH', `/scholarships/${sch.id}`, { approval: 'Approved', approvalNote: '' }), 'Approved. A new dress is in the closet.')} />,
        <Button key="b" size="sm" label="Send back" onClick={() => open('sendBack', sch)} />,
      ];
    }
    if (x.key === 'returned' && !isAdmin && sch.approval === 'Rejected') {
      actions = [<Button key="u" size="sm" variant="primary" label="Upload new proof" onClick={() => open('proof', sch)} />];
    }
  } else if (x.key === 'bonus') {
    tag = ['Bonus', 'yellow'];
    body = (
      <Card variant="yellow" padding={4}>
        <VStack gap={1}>
          <Heading level={4}>{x.e.label === 'Surprise bonus' ? 'Mystery bonus unlocked' : x.e.label}</Heading>
          <Text>{x.e.amount == null ? 'Sealed until reveal day.' : `${money(x.e.amount, true)} from Mom and Dad.`} {x.e.scholarship || ''}</Text>
        </VStack>
      </Card>
    );
  } else if (x.key === 'streak') {
    const sk = data.streak;
    tag = ['Streak', 'pink'];
    body = (
      <VStack gap={2}>
        <Heading level={4}>{`${sk.current} weeks in a row`}</Heading>
        <StreakStrip streak={sk} />
        <Text type="supporting" color="secondary">{`At least one approved submission every week. Best ever: ${sk.best} weeks.`}</Text>
      </VStack>
    );
  }

  const names = sch ? cheersOf(sch, x.key) : [];
  const mine = names.includes(data.me.name);
  return (
    <Card>
      <VStack gap={3}>
        <HStack gap={3} align="center">
          <ActorAvatar name={x.actor} />
          <VStack gap={0} xstyle={cols.grow}>
            <Text><Text weight="bold">{x.actor}</Text>{` ${VERBS[x.key]}`}</Text>
            <Text type="supporting" color="secondary">{timeAgo(x.date)}</Text>
          </VStack>
          {tag && <Token size="sm" color={tag[1]} label={tag[0]} />}
        </HStack>
        {body}
        {actions && <HStack gap={2} wrap="wrap">{actions}</HStack>}
        {sch && (
          <>
            <Divider />
            <HStack gap={2} align="center">
              <Button size="sm" variant={mine ? 'primary' : 'ghost'} label={mine ? '♥ Cheered' : '♡ Cheer'}
                clickAction={() => run(() => call('POST', `/scholarships/${sch.id}/cheer`, { event: x.key }))} />
              {names.length > 0 && <Text type="supporting" color="secondary">{`${names.join(', ')} cheered`}</Text>}
            </HStack>
          </>
        )}
      </VStack>
    </Card>
  );
}
