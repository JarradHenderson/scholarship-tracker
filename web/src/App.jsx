import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { TopNav, TopNavItem } from '@astryxdesign/core/TopNav';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { Badge } from '@astryxdesign/core/Badge';
import { Token } from '@astryxdesign/core/Token';
import { Section } from '@astryxdesign/core/Section';
import { Spinner } from '@astryxdesign/core/Spinner';
import { useToast } from '@astryxdesign/core/Toast';
import { CONFIG } from './lib/config.js';
import { DEMO, session, call, resetDemo } from './lib/api.js';
import { pendingWin } from './lib/ledger.js';
import { closetLooks } from './lib/dresses.js';
import { closetOrder } from './lib/format.js';
import { QUOTES } from './lib/quotes.js';
import { Store } from './store.js';
import { s, cols } from './styles.js';
import { Flower, Confetti } from './ui.jsx';
import { Login } from './views/Login.jsx';
import { Feed } from './views/Feed.jsx';
import { CalendarView } from './views/Calendar.jsx';
import { Closet } from './views/Closet.jsx';
import { Scholarships } from './views/Scholarships.jsx';
import { Money } from './views/Money.jsx';
import { Parents } from './views/Parents.jsx';
import { Dialogs } from './views/Dialogs.jsx';

const VIEWS = { feed: Feed, calendar: CalendarView, closet: Closet, scholarships: Scholarships, money: Money, parents: Parents };

export function App() {
  const showToast = useToast();
  const [user, setUser] = useState(session.user);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState(location.hash.slice(1) || 'feed');
  const [dialog, setDialog] = useState(null);
  const [party, setParty] = useState(0);

  const toast = useCallback((body, type = 'info') => showToast({ body, type }), [showToast]);

  useEffect(() => {
    if (!user) return;
    call('GET', '/data').then((d) => { setData(d); celebrate(d, toast, setParty); }).catch((e) => setError(e.message));
  }, [user, toast]);

  useEffect(() => {
    const onHash = () => { const t = location.hash.slice(1); if (t) setTab(t); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((t) => { setTab(t); history.replaceState(null, '', `#${t}`); window.scrollTo({ top: 0 }); }, []);

  const run = useCallback(async (fn, success) => {
    setBusy(true);
    try {
      const out = await fn();
      if (out && out.scholarships) setData(out);
      if (success) toast(success);
      return out;
    } catch (e) {
      toast(e.message, 'error');
      return null;
    } finally {
      setBusy(false);
    }
  }, [toast]);

  const looks = useMemo(() => closetLooks(closetOrder(data?.scholarships || []).map((x) => x.id)), [data]);

  const store = useMemo(() => ({
    data, busy, run, go, toast, looks,
    isAdmin: data?.me.role === 'admin',
    byId: (id) => data?.scholarships.find((x) => x.id === id),
    open: (kind, item) => setDialog({ kind, item }),
    close: () => setDialog(null),
    confetti: () => setParty((n) => n + 1),
  }), [data, busy, run, go, toast, looks]);

  const logout = () => { session.clear(); setData(null); setUser(null); };

  if (!user) return <Login onIn={(u) => setUser(u)} toast={toast} />;
  if (error) {
    return (
      <VStack padding={6} gap={3} maxWidth="40rem" xstyle={s.page}>
        <Banner status="error" title="Could not load the closet" description={error} endContent={<Button label="Sign out" onClick={logout} />} />
      </VStack>
    );
  }
  if (!data) return <VStack padding={10} hAlign="center"><Spinner label="Opening the closet" /></VStack>;

  const approved = data.scholarships.filter((x) => x.approval === 'Approved').length;
  const pending = data.scholarships.filter((x) => x.approval === 'Pending' || pendingWin(x)).length;
  const tabs = [['feed', 'Feed'], ['calendar', 'Calendar'], ['closet', 'Closet'], ['scholarships', 'Scholarships'], ['money', 'Money'], ...(store.isAdmin ? [['parents', 'Parents']] : [])];
  const current = tabs.some(([k]) => k === tab) ? tab : 'feed';
  const View = VIEWS[current];

  return (
    <Store.Provider value={store}>
      <AppShell
        height="auto"
        variant="surface"
        topNav={(
          <TopNav
            heading={<Brand approved={approved} />}
            centerContent={(
              <HStack gap={1} wrap="wrap">
                {tabs.map(([k, label]) => (
                  <TopNavItem key={k} label={label} href={`#${k}`} isSelected={current === k}
                    {...(k === 'parents' && pending ? { children: <HStack gap={1} align="center"><Text>{label}</Text><Badge variant="pink" label={String(pending)} /></HStack> } : {})} />
                ))}
              </HStack>
            )}
            endContent={(
              <HStack gap={2} align="center">
                <HStack gap={2} align="center" xstyle={cols.wideOnly}>
                <Text weight="semibold">{data.me.name}</Text>
                <Token size="sm" color={store.isAdmin ? 'gray' : 'pink'} label={store.isAdmin ? 'Parent' : 'Student'} />
                </HStack>
                <Button size="sm" variant="ghost" label="Sign out" onClick={logout} />
              </HStack>
            )}
          />
        )}
      >
        <QuoteBand />
        {DEMO && (
          <Banner status="warning" container="section" title="Demo mode with sample data"
            description="Nothing is saved to Google Sheets yet."
            endContent={<Button size="sm" variant="ghost" label="Reset sample data" onClick={() => { resetDemo(); run(() => call('GET', '/data'), 'Sample data reset.'); }} />} />
        )}
        <VStack gap={5} paddingInline={6} paddingBlock={6} maxWidth="80rem" xstyle={s.page}>
          <View />
        </VStack>
        <HStack gap={2} hAlign="center" align="center" paddingBlockEnd={8} paddingInline={4}>
          <Flower tone="pink" />
          <Text type="supporting" color="secondary">Original artwork. Quotes from 27 Dresses (2008) are short excerpts for family fun.</Text>
        </HStack>
      </AppShell>
      <Dialogs dialog={dialog} />
      <Confetti key={party} isActive={party > 0} />
    </Store.Provider>
  );
}

function Brand({ approved }) {
  return (
    <VStack gap={0.5} paddingBlock={1}>
      <Text xstyle={[s.script, s.tilt]} size="xl">{`${CONFIG.studentName}'s`}</Text>
      <HStack gap={1.5} align="end">
        <Text xstyle={s.bigNumber}>{approved}</Text>
        <Text xstyle={[s.display, s.accent]} size="3xl">Dresses</Text>
      </HStack>
    </VStack>
  );
}

function QuoteBand() {
  const [i, setI] = useState(() => Math.floor(Math.random() * QUOTES.length));
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 12000); return () => clearInterval(t); }, []);
  const q = QUOTES[i];
  return (
    <Section variant="transparent" padding={3} paddingInline={6} xstyle={s.quoteBand}>
      <HStack key={i} gap={3} align="center" hAlign="center" xstyle={s.fade}>
        <Flower />
        <VStack gap={1}>
          <Text weight="semibold">
            {`“${q.line}” `}
            <Text type="supporting" color="secondary">{q.who}</Text>
          </Text>
          <Text xstyle={[s.script, s.accent]} size="xl">{q.note}</Text>
        </VStack>
      </HStack>
    </Section>
  );
}

function celebrate(d, toast, setParty) {
  const approved = d.scholarships.filter((x) => x.approval === 'Approved').length;
  const key = `st-seen-${d.me.username}`;
  const seen = Number(localStorage.getItem(key) || approved);
  if (approved > seen && d.me.role === 'student') {
    toast(`${approved - seen} new dress${approved - seen > 1 ? 'es' : ''} in your closet!`);
    setParty((n) => n + 1);
  }
  localStorage.setItem(key, String(approved));
}

