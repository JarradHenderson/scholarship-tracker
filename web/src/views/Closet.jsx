import * as stylex from '@stylexjs/stylex';
import { HStack } from '@astryxdesign/core/HStack';
import { VStack } from '@astryxdesign/core/VStack';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { ScrollableArea } from '@astryxdesign/core/ScrollableArea';
import { num, confirmedWin, pendingWin } from '../lib/ledger.js';
import { dressStyle, styleNames } from '../lib/dresses.js';
import { hangerUrl } from '../lib/art.js';
import { money, dressState, closetOrder } from '../lib/format.js';
import { useStore, useSettings } from '../store.js';
import { Dress, GoalPanel } from '../ui.jsx';
import { s } from '../styles.js';
import { hangerMarker } from '../markers.stylex.js';

export function Closet() {
  const { data, open, looks } = useStore();
  const st = useSettings();
  const subs = closetOrder(data.scholarships);
  const slots = Math.max(27, subs.length + 3);
  const approved = subs.filter((x) => x.approval === 'Approved').length;

  return (
    <VStack gap={5}>
      <Card>
        <VStack gap={4}>
          <VStack gap={1}>
            <HStack gap={3} align="end" wrap="wrap">
              <Heading level={2}>The closet</Heading>
              <Text xstyle={s.bigNumber}>{approved}</Text>
              <Text color="secondary">of 27 hangers filled</Text>
            </HStack>
            <Text color="secondary">{`Each approved submission adds a dress and a ${money(num(st.giftPerSubmission))} graduation gift. Dashed dresses are waiting on a parent's approval. A win turns into the bride's gown. No two dresses are alike: after all 30 styles hang, they return in new colours.`}</Text>
          </VStack>
          <ScrollableArea axis="inline" label="Closet rail">
            <HStack gap={2} xstyle={s.rail} paddingBlockEnd={2}>
              <HStack xstyle={s.rod} />
              {Array.from({ length: slots }, (_, i) => {
                const x = subs[i];
                if (!x) {
                  return (
                    <VStack key={`empty-${i}`} gap={1} hAlign="center" xstyle={s.hanger}>
                      <img src={hangerUrl} alt="" {...stylex.props(s.hangerEmpty)} />
                      <Text type="supporting" color="disabled">{`#${i + 1}`}</Text>
                    </VStack>
                  );
                }
                const state = dressState(x);
                return (
                  <ClickableCard key={x.id} label={`Open ${x.name}`} padding={0} variant="transparent" xstyle={[s.hanger, hangerMarker]} onClick={() => open('edit', x)}>
                    <VStack gap={1} hAlign="center">
                      <Dress id={x.id} state={state} name={dressStyle(x.id, state, looks.get(x.id))} xstyle={s.sway} />
                      <Text type="supporting" weight="bold" maxLines={2} justify="center">{x.name}</Text>
                      <Text size="2xs" color="secondary" justify="center">{dressStyle(x.id, state, looks.get(x.id))}</Text>
                      {x.status === 'Finalist' && <Token size="sm" color="orange" label="Finalist" />}
                      {confirmedWin(x) ? <Token size="sm" color="yellow" label="Won" /> : pendingWin(x) ? <Token size="sm" color="pink" label="Won?" /> : null}
                    </VStack>
                  </ClickableCard>
                );
              })}
            </HStack>
          </ScrollableArea>
          <Text type="supporting" color="secondary">{`Styles to collect: ${styleNames().join(', ')}.`}</Text>
        </VStack>
      </Card>
      <Card><GoalPanel /></Card>
    </VStack>
  );
}
