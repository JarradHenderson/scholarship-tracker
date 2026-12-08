import { useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Selector } from '@astryxdesign/core/Selector';
import { Table } from '@astryxdesign/core/Table';
import { ToggleButtonGroup } from '@astryxdesign/core/ToggleButton';
import { ToggleButton } from '@astryxdesign/core/ToggleButton';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { call } from '../lib/api.js';
import { STATUSES, SUBMITTED, num, yes, pendingWin } from '../lib/ledger.js';
import { money, fmtDate, daysUntil, whenText, isOpen } from '../lib/format.js';
import { useStore } from '../store.js';
import { cols } from '../styles.js';

export function Scholarships() {
  const { data, run, open, toast } = useStore();
  const [filter, setFilter] = useState('All');
  const [url, setUrl] = useState('');
  const all = data.scholarships;
  const list = all.filter((x) => filter === 'All' || x.status === filter)
    .sort((a, b) => (isOpen(b) - isOpen(a)) || String(a.deadline || '9999').localeCompare(String(b.deadline || '9999')));

  const extract = async (e) => {
    e.preventDefault();
    if (!url) return;
    const out = await run(() => call('POST', '/extract', { url }));
    if (!out) return;
    setUrl('');
    const note = out.demo ? 'Demo mode fills in sample values. Once the backend is live, the real page is read.'
      : out.fetched === false ? 'That site blocked the automatic read. Fill in what you can.' : 'Filled in from the page. Check every field before saving.';
    open('new', { ...out, fetchNote: note });
  };

  const setStatus = (x, status) => {
    if (status === x.status) return;
    if (SUBMITTED.includes(status) && !x.proofKey) { toast('Upload proof of submission first.'); open('proof', x); return; }
    if (status === 'Won') { open('won', x); return; }
    run(() => call('PATCH', `/scholarships/${x.id}`, { status }), status === 'Finalist' ? 'Finalist! That earns a bonus.' : 'Status updated.');
  };

  const columns = [
    {
      key: 'name', header: 'Scholarship',
      renderCell: (x) => (
        <VStack gap={0.5}>
          <HStack gap={1.5} align="center" wrap="wrap">
            {x.url ? <Link href={x.url} isExternalLink weight="bold">{x.name}</Link> : <Text weight="bold">{x.name}</Text>}
            {yes(x.local) && <Token size="sm" color="teal" label="Local" />}
          </HStack>
          <Text type="supporting" color="secondary">{[x.sponsor, x.requirements].filter(Boolean).join(' · ')}</Text>
        </VStack>
      ),
    },
    {
      key: 'amount', header: 'Amount', width: 130,
      renderCell: (x) => (x.status === 'Won'
        ? <VStack gap={0}><Text weight="bold" color="accent">{money(num(x.awardAmount || x.amount))}</Text>{pendingWin(x) && <Text type="supporting" color="secondary">awaiting confirmation</Text>}</VStack>
        : x.amount ? <Text hasTabularNumbers>{money(num(x.amount))}</Text> : <Text color="secondary">TBD</Text>),
    },
    {
      key: 'deadline', header: 'Deadline', width: 130,
      renderCell: (x) => {
        if (!x.deadline) return <Text color="secondary">None</Text>;
        const n = daysUntil(x.deadline);
        const urgent = isOpen(x) && n != null && n >= 0 && n <= 7;
        return (
          <VStack gap={0}>
            <Text weight={urgent ? 'bold' : 'normal'} color={urgent ? 'accent' : 'primary'}>{fmtDate(x.deadline)}</Text>
            {isOpen(x) && <Text type="supporting" color={urgent ? 'accent' : 'secondary'}>{whenText(x.deadline)}</Text>}
          </VStack>
        );
      },
    },
    {
      key: 'status', header: 'Status', width: 170,
      renderCell: (x) => <Selector label={`Status for ${x.name}`} isLabelHidden size="sm" value={x.status} options={STATUSES} onChange={(v) => v && setStatus(x, v)} />,
    },
    {
      key: 'proof', header: 'Proof', width: 170,
      renderCell: (x) => (!x.proofKey ? <Text color="secondary">None</Text> : (
        <VStack gap={1} hAlign="start">
          <Token size="sm" color={x.approval === 'Approved' ? 'green' : x.approval === 'Rejected' ? 'red' : 'orange'} label={x.approval === 'Rejected' ? 'Sent back' : (x.approval || 'Pending')} />
          <Link onClick={() => open('viewProof', x)}>{x.proofName || 'View'}</Link>
          {x.approval === 'Rejected' && x.approvalNote && <Text type="supporting" color="secondary">{x.approvalNote}</Text>}
        </VStack>
      )),
    },
    {
      key: 'actions', header: '', width: 210,
      renderCell: (x) => (
        <HStack gap={1} hAlign="end">
          <Button size="sm" variant={x.proofKey && x.approval !== 'Rejected' ? 'ghost' : 'primary'} label={x.proofKey ? 'Replace proof' : 'Upload proof'} onClick={() => open('proof', x)} />
          <Button size="sm" variant="ghost" label="Edit" onClick={() => open('edit', x)} />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={5}>
      <Card>
        <VStack gap={3}>
          <Heading level={2}>Track a new scholarship</Heading>
          <form onSubmit={extract}>
            <HStack gap={2} align="end" wrap="wrap">
              <VStack xstyle={cols.grow}>
                <TextInput label="Scholarship link" isLabelHidden type="url" value={url} onChange={setUrl} placeholder="Paste the scholarship link here" />
              </VStack>
              <Button type="submit" variant="primary" label="Fill it in for me" />
              <Button label="Add by hand" onClick={() => open('new', {})} />
            </HStack>
          </form>
          <Text type="supporting" color="secondary">The link gets read for the name, sponsor, amount, deadline and requirements. You review everything before it saves.</Text>
        </VStack>
      </Card>
      <ToggleButtonGroup label="Filter by status" value={filter} onChange={(v) => setFilter(v || 'All')}>
        {['All', ...STATUSES].map((st) => (
          <ToggleButton key={st} value={st} label={`${st} ${st === 'All' ? all.length : all.filter((x) => x.status === st).length}`} />
        ))}
      </ToggleButtonGroup>
      <Card padding={0}>
        <Table data={list} columns={columns} idKey="id" hasHover verticalAlign="top"
          emptyState={<EmptyState title="Nothing here yet" description="Paste a link above to add a scholarship." isCompact />} />
      </Card>
    </VStack>
  );
}
