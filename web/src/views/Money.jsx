import { VStack } from '@astryxdesign/core/VStack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Table, TableFooter, TableRow, TableCell } from '@astryxdesign/core/Table';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { money, fmtStamp } from '../lib/format.js';
import { useStore, useSettings } from '../store.js';
import { GoalPanel } from '../ui.jsx';
import { s } from '../styles.js';

export function Money() {
  const { data } = useStore();
  const st = useSettings();
  const { ledger, totals: t } = data;
  const family = ledger.filter((e) => e.source === 'Family' && e.amount != null).reduce((a, e) => a + e.amount, 0);
  const rows = ledger.slice().reverse().map((e, i) => ({ ...e, rowId: `${i}-${e.date}-${e.label}` }));
  const columns = [
    { key: 'date', header: 'Date', width: 130, renderCell: (e) => <Text>{fmtStamp(e.date)}</Text> },
    { key: 'label', header: 'Entry' },
    { key: 'scholarship', header: 'Scholarship' },
    { key: 'source', header: 'Paid by', renderCell: (e) => <Text color="secondary">{e.source === 'Family' ? 'Mom and Dad' : 'Scholarship sponsor'}</Text> },
    { key: 'amount', header: 'Amount', align: 'end', width: 130, renderCell: (e) => (e.amount == null ? <Token size="sm" color="pink" label="Sealed" /> : <Text hasTabularNumbers weight="semibold">{money(e.amount, true)}</Text>) },
  ];
  return (
    <VStack gap={5}>
      <Card><GoalPanel /></Card>
      <Card>
        <VStack gap={5}>
          <Heading level={2}>The accounting</Heading>
          <Grid columns={{ minWidth: 220 }} gap={4}>
            <Figure eyebrow="FROM SCHOLARSHIP PROVIDERS" value={money(t.awards)} note="Awards won. Paid by each sponsor, usually to the school." />
            <Figure eyebrow="FROM MOM AND DAD" value={money(family, true)} note="Graduation gifts and bonuses. Paid after graduation." />
            <Figure eyebrow={`TOWARD ${String(st.goalName).toUpperCase()}`} value={money(t.total)} note={`${money(t.remaining)} left of ${money(t.goal)}.`} isAccent />
          </Grid>
          {rows.length ? (
            <Table data={rows} columns={columns} idKey="rowId" density="compact">
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={4}><Text weight="bold">Total counted toward the goal</Text></TableCell>
                  <TableCell><Text weight="bold" hasTabularNumbers>{money(t.total, true)}</Text></TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          ) : <EmptyState title="No money yet" description="Your first approved submission adds a graduation gift." />}
        </VStack>
      </Card>
    </VStack>
  );
}

function Figure({ eyebrow, value, note, isAccent }) {
  return (
    <Card variant={isAccent ? 'pink' : 'muted'} padding={4}>
      <VStack gap={1}>
        <Text type="label" color="secondary">{eyebrow}</Text>
        <Text xstyle={[s.display, isAccent && s.accent]} size="3xl">{value}</Text>
        <Text type="supporting" color="secondary">{note}</Text>
      </VStack>
    </Card>
  );
}
