// Small shared pieces: dress art, streak strip, goal panel, challenges.
import * as stylex from '@stylexjs/stylex';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { Avatar } from '@astryxdesign/core/Avatar';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Button } from '@astryxdesign/core/Button';
import { List, ListItem } from '@astryxdesign/core/List';
import { Icon } from '@astryxdesign/core/Icon';
import { yes } from './lib/ledger.js';
import { CONFIG } from './lib/config.js';
import { dressUrl, flowerUrl } from './lib/art.js';
import { fmtDate, money, STATUS_COLOR } from './lib/format.js';
import { useStore, useSettings } from './store.js';
import { s } from './styles.js';

const FLOWERS = { white: flowerUrl('#FFFFFF'), pink: flowerUrl('#F7A8C8') };
const AVATAR = dressUrl('hendrix-avatar', 'approved');
const CONFETTI = ['var(--color-accent)', 'var(--color-background-pink)', 'var(--color-warning)', 'var(--color-text-primary)'];

export function Flower({ tone = 'white' }) {
  return <img src={FLOWERS[tone]} alt="" {...stylex.props(s.flower)} />;
}

export function Dress({ id, state, size = 'fill', name, xstyle }) {
  const look = useStore()?.looks?.get(id);
  return <img src={dressUrl(id, state, look)} alt={name ? `${name} dress` : ''} {...stylex.props(size === 'post' ? s.postDress : size === 'login' ? s.dressLogin : s.dress, xstyle)} />;
}

export function Script({ children, size = 'xl', isAccent = false }) {
  return <Text size={size} xstyle={[s.script, isAccent && s.accent]}>{children}</Text>;
}

export function StatusToken({ status }) {
  return <Token size="sm" color={STATUS_COLOR[status] || 'default'} label={status} />;
}

export function ActorAvatar({ name, size = 'md' }) {
  const student = String(name) === CONFIG.studentName;
  return <Avatar name={name} size={size} tooltip={name} src={student ? AVATAR : undefined} />;
}

export function StreakStrip({ streak }) {
  return (
    <HStack gap={1} align="center" aria-label="Last 8 weeks">
      {streak.recent.map((w) => (
        <HStack key={w.week} title={`Week of ${fmtDate(w.week)}`} xstyle={[s.week, w.done && s.weekDone, w.current && s.weekNow]} />
      ))}
    </HStack>
  );
}

export function GoalPanel() {
  const { data, go } = useStore();
  const t = data.totals;
  const st = useSettings();
  const marks = t.goal ? [0.25, 0.5, 0.75].map((m) => ({ value: t.goal * m, label: `${m * 100}%` })) : [];
  return (
    <VStack gap={4}>
      <HStack gap={4} hAlign="between" align="end" wrap="wrap">
        <VStack gap={1}>
          <Text type="label" color="secondary">THE DREAM SCHOOL</Text>
          <Heading level={2}>{st.goalName}</Heading>
          <Text color="secondary">{`${st.goalNote}: `}<Text weight="bold" color="primary">{money(t.goal)}</Text></Text>
        </VStack>
        <VStack gap={1} hAlign="end">
          <Text xstyle={s.bigNumber}>{money(t.total)}</Text>
          <Text color="secondary">{`${t.pct.toFixed(1)}% funded · ${money(t.remaining)} to go`}</Text>
        </VStack>
      </HStack>
      <ProgressBar label={`Funded toward ${st.goalName}`} isLabelHidden value={t.total} max={t.goal || 1} marks={marks} />
      <HStack gap={4} wrap="wrap" align="center">
        <Swatch tone={s.swAward} label="Scholarship awards" value={money(t.awards)} />
        <Swatch tone={s.swGift} label="Graduation gifts" value={money(t.gifts)} />
        <Swatch tone={s.swBonus} label="Bonuses" value={money(t.bonuses, true)} />
        {t.surprise > 0 && <Script isAccent>{`+ ${t.surprise} surprise bonus${t.surprise > 1 ? 'es' : ''} sealed until reveal day`}</Script>}
        <Button variant="ghost" size="sm" label="See the accounting" onClick={() => go('money')} />
      </HStack>
    </VStack>
  );
}

function Swatch({ tone, label, value }) {
  return (
    <HStack gap={1.5} align="center">
      <HStack xstyle={[s.swatch, tone]} />
      <Text color="secondary">{label}</Text>
      <Text weight="bold">{value}</Text>
    </HStack>
  );
}

export function Challenges() {
  const { data, isAdmin, go } = useStore();
  const list = data.challenges.filter((c) => (isAdmin ? yes(c.active) : true));
  if (!list.length) return null;
  return (
    <VStack gap={2}>
      <HStack hAlign="between" align="center">
        <Heading level={3}>Bonus challenges</Heading>
        {isAdmin && <Button size="sm" variant="ghost" label="Manage" onClick={() => go('parents')} />}
      </HStack>
      <List density="compact" edge="flush">
        {list.map((c) => {
          const mystery = c.title === 'Mystery challenge';
          return (
            <ListItem key={c.id} align="start"
              startContent={<Icon icon={c.earned ? 'success' : mystery ? 'eyeSlash' : 'info'} color={c.earned ? 'success' : 'accent'} />}
              label={<Text weight="bold">{c.title}</Text>}
              description={<Text type="supporting" color="secondary">{c.description}</Text>}
              endContent={c.earned ? <Token size="sm" color="pink" label="Earned" /> : isAdmin && yes(c.hidden) ? <Token size="sm" label="Hidden" /> : null} />
          );
        })}
      </List>
    </VStack>
  );
}

export function Confetti({ isActive }) {
  if (!isActive) return null;
  return (
    <HStack xstyle={s.confetti} aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <HStack key={i} xstyle={[s.piece, s.pieceAt(`${(i * 37) % 100}%`, `${((i * 13) % 8) / 10}s`, CONFETTI[i % 4])]} />
      ))}
    </HStack>
  );
}
