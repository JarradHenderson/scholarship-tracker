import { useState } from 'react';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { Calendar } from '@astryxdesign/core/Calendar';
import { List, ListItem } from '@astryxdesign/core/List';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { num } from '../lib/ledger.js';
import { money, fmtDate, daysUntil, isoDate, todayIso, firstOfMonth, isOpen, upcoming, downloadIcs } from '../lib/format.js';
import { useStore } from '../store.js';
import { StatusToken } from '../ui.jsx';
import { s, cols } from '../styles.js';

function byDay(list) {
  const out = {};
  for (const x of list) if (x.deadline) (out[x.deadline.slice(0, 10)] ||= []).push(x);
  return out;
}

export function useIcs() {
  const { data, toast } = useStore();
  return () => {
    const list = upcoming(data.scholarships, 999);
    if (!list.length) return toast('No open deadlines to export.');
    downloadIcs(list);
    return toast(`Exported ${list.length} deadline${list.length > 1 ? 's' : ''} with reminders 3 days and 1 day before.`);
  };
}

export function MiniCalendar() {
  const { data, open, go } = useStore();
  const ics = useIcs();
  const days = byDay(data.scholarships);
  const next = upcoming(data.scholarships)[0];
  const [sel, setSel] = useState(next ? next.deadline.slice(0, 10) : todayIso());
  const picked = days[sel] || [];
  return (
    <VStack gap={3}>
      <Heading level={3}>Deadlines</Heading>
      <Calendar value={sel} onChange={(v) => v && setSel(v)} hasVariableRowCount />
      <VStack gap={1}>
        <Text type="label" color="secondary">{fmtDate(sel, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
        {picked.length ? (
          <List density="compact" edge="flush">
            {picked.map((x) => <ListItem key={x.id} label={x.name} endContent={<StatusToken status={x.status} />} onClick={() => open('edit', x)} />)}
          </List>
        ) : <Text type="supporting" color="secondary">No deadlines this day.</Text>}
      </VStack>
      <HStack gap={2} wrap="wrap">
        <Button size="sm" label="Full calendar" onClick={() => go('calendar')} />
        <Button size="sm" variant="ghost" icon={<Icon icon="calendar" />} label="Add to my phone" onClick={ics} />
      </HStack>
    </VStack>
  );
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView() {
  const { data, open } = useStore();
  const ics = useIcs();
  const [month, setMonth] = useState(firstOfMonth(new Date()));
  const days = byDay(data.scholarships);
  const today = todayIso();
  const start = new Date(month); start.setDate(1 - month.getDay());
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    if (i === 35 && d.getMonth() !== month.getMonth()) break;
    cells.push(d);
  }
  const chipColor = (x, iso) => (!isOpen(x) ? 'green' : iso < today ? 'gray' : daysUntil(iso) <= 7 ? 'red' : 'pink');
  const list = upcoming(data.scholarships, 7);

  return (
    <HStack gap={5} align="start" wrap="wrap">
      <Card xstyle={cols.main}>
        <VStack gap={4}>
          <HStack gap={2} align="center" hAlign="between" wrap="wrap">
            <Heading level={2}>Deadlines</Heading>
            <HStack gap={1} align="center">
              <IconButton label="Previous month" icon={<Icon icon="chevronLeft" />} variant="ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} />
              <Text weight="bold">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
              <IconButton label="Next month" icon={<Icon icon="chevronRight" />} variant="ghost" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} />
              <Button size="sm" variant="ghost" label="Today" onClick={() => setMonth(firstOfMonth(new Date()))} />
            </HStack>
          </HStack>
          <Grid columns={7} gap={0} xstyle={s.calGrid}>
            {WEEKDAYS.map((w) => <VStack key={w} paddingBlock={1} xstyle={s.calHead}><Text type="label" color="inherit">{w}</Text></VStack>)}
            {cells.map((d) => {
              const iso = isoDate(d);
              const items = days[iso] || [];
              return (
                <VStack key={iso} gap={1} padding={1} xstyle={[s.calDay, d.getMonth() !== month.getMonth() && s.calOut, iso === today && s.calToday]}>
                  <Text size="sm" weight="bold" color={d.getMonth() !== month.getMonth() ? 'disabled' : iso === today ? 'accent' : 'primary'}>{d.getDate()}</Text>
                  {items.map((x) => <Token key={x.id} size="sm" color={chipColor(x, iso)} label={x.name} description={x.name} onClick={() => open('edit', x)} />)}
                </VStack>
              );
            })}
          </Grid>
          <HStack gap={3} wrap="wrap">
            <Token size="sm" color="red" label="Due within 7 days" />
            <Token size="sm" color="pink" label="Open" />
            <Token size="sm" color="green" label="Submitted" />
            <Token size="sm" color="gray" label="Passed, not submitted" />
          </HStack>
        </VStack>
      </Card>
      <Card xstyle={cols.sideWide}>
        <VStack gap={3}>
          <Heading level={2}>Next up</Heading>
          {list.length ? (
            <List hasDividers edge="flush">
              {list.map((x) => {
                const n = daysUntil(x.deadline);
                return (
                  <ListItem key={x.id} onClick={() => open('edit', x)}
                    startContent={(
                      <VStack hAlign="center" xstyle={[s.countTile, n <= 3 && s.countUrgent]}>
                        <Text xstyle={s.display} size="xl" color="inherit">{n}</Text>
                        <Text size="3xs" color="inherit">{n === 1 ? 'DAY' : 'DAYS'}</Text>
                      </VStack>
                    )}
                    label={<Text weight="bold">{x.name}</Text>}
                    description={<Text type="supporting" color="secondary">{`${fmtDate(x.deadline, { weekday: 'short', month: 'short', day: 'numeric' })} · ${x.amount ? money(num(x.amount)) : 'amount TBD'} · ${x.status}`}</Text>} />
                );
              })}
            </List>
          ) : <EmptyState isCompact title="No open deadlines" description="Add a scholarship to get started." />}
          <Button icon={<Icon icon="calendar" />} label="Add deadlines to my phone calendar" onClick={ics} />
        </VStack>
      </Card>
    </HStack>
  );
}
