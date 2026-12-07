import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { TopNav, TopNavItem } from '@astryxdesign/core/TopNav';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { Badge } from '@astryxdesign/core/Badge';
import { Link } from '@astryxdesign/core/Link';
import * as stylex from '@stylexjs/stylex';
import { Spinner } from '@astryxdesign/core/Spinner';
import { useToast } from '@astryxdesign/core/Toast';
import { CONFIG } from './lib/config.js';
import { DEMO, session, call, resetDemo } from './lib/api.js';
import { pendingWin, settingsMap } from './lib/ledger.js';
import { dressUrl } from './lib/art.js';
import { closetLooks } from './lib/dresses.js';
import { money, dressState, closetOrder } from './lib/format.js';
import { QUOTES } from './lib/quotes.js';
import { Store, useStore } from './store.js';
import { s, cols } from './styles.js';
import { Confetti } from './ui.jsx';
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
            heading={<Brand />}
            centerContent={(
              <HStack gap={0.5} wrap="wrap">
                {tabs.map(([k, label]) => (
                  <TopNavItem key={k} label={label} href={`#${k}`} isSelected={current === k}
                    {...(k === 'parents' && pending ? { children: <HStack gap={1} align="center"><Text size="sm">{label}</Text><Badge variant="pink" label={String(pending)} /></HStack> } : {})} />
                ))}
              </HStack>
            )}
            endContent={(
              <HStack gap={2} align="center">
                <Text size="sm" color="secondary" xstyle={cols.wideOnly}>{`${data.me.name} · ${store.isAdmin ? 'Parent' : 'Student'}`}</Text>
                <Button size="sm" variant="ghost" label="Sign out" onClick={logout} />
              </HStack>
            )}
          />
        )}
      >
        {DEMO && (
          <HStack gap={2} hAlign="center" align="center" wrap="wrap" paddingBlock={2} paddingInline={4} xstyle={s.demoBar}>
            <Text size="sm" color="secondary">Demo mode with sample data. Nothing is saved to Google Sheets yet.</Text>
            <Link size="sm" onClick={() => { resetDemo(); run(() => call('GET', '/data'), 'Sample data reset.'); }}>Reset sample data</Link>
          </HStack>
        )}
        {current === 'feed' ? <Hero approved={approved} /> : <PageTitle tab={current} />}
        <VStack key={current} gap={5} paddingInline={6} paddingBlockEnd={8} maxWidth="80rem" xstyle={[s.page, s.fade]}>
          <View />
        </VStack>
        <VStack gap={1} hAlign="center" paddingBlock={6} paddingInline={4} xstyle={s.footer}>
          <Text size="sm" color="secondary" justify="center">Original artwork. Quotes from 27 Dresses (2008) are short excerpts for family fun.</Text>
        </VStack>
      </AppShell>
      <Dialogs dialog={dialog} />
      <Confetti key={party} isActive={party > 0} />
    </Store.Provider>
  );
}

const TITLES = {
  calendar: ['Calendar.', 'Every deadline, one glance away.'],
  closet: ['The closet.', 'Twenty-seven hangers. One for every application.'],
  scholarships: ['Scholarships.', 'Everything on the list, in one place.'],
  money: ['The accounting.', 'Every dollar on its way to the goal.'],
  parents: ['For parents.', 'Approve proofs, confirm wins, set rewards.'],
};

function PageTitle({ tab }) {
  const [title, sub] = TITLES[tab] || ['', ''];
  return (
    <VStack key={tab} gap={2} hAlign="center" paddingBlockEnd={8} paddingInline={6} xstyle={[s.fade, s.heroTop]}>
      <Text xstyle={s.pageTitle}>{title}</Text>
      <Text xstyle={s.heroSub} color="secondary" justify="center">{sub}</Text>
    </VStack>
  );
}

function Hero({ approved }) {
  const { data, open, go, looks } = useStore();
  const st = settingsMap(data.settings);
  const t = data.totals;
  const rack = data.scholarships.filter((x) => x.approval === 'Approved')
    .sort((a, b) => String(b.approvedAt).localeCompare(String(a.approvedAt))).slice(0, 7);
  return (
    <VStack gap={6} hAlign="center" paddingBlockEnd={10} paddingInline={6} xstyle={[s.fade, s.heroTop]}>
      <VStack gap={3} hAlign="center">
        <Text xstyle={s.eyebrow}>{`${CONFIG.studentName}'s Scholarship Closet`}</Text>
        <Text xstyle={s.heroTitle} justify="center">
          {`${approved} dress${approved === 1 ? '' : 'es'}.`}
          <Text xstyle={s.heroGradient}>One dream school.</Text>
        </Text>
        <Text xstyle={s.heroSub} color="secondary" justify="center">
          {`${money(t.total)} raised toward ${money(t.goal)} for ${st.goalName}. ${t.pct.toFixed(1)}% of the way there.`}
        </Text>
      </VStack>
      <HStack gap={4} align="center" hAlign="center" wrap="wrap">
        <Button variant="primary" size="lg" label="Add a scholarship" onClick={() => open('new', {})} />
        <Link onClick={() => go('closet')}>See the closet ›</Link>
      </HStack>
      <HStack gap={3} hAlign="center" align="end" xstyle={s.stage}>
        {(rack.length ? rack : [{ id: 'login-dress' }]).map((x, i) => (
          <img key={x.id} src={dressUrl(x.id, x.name ? dressState(x) : 'approved', looks.get(x.id))} alt="" {...stylex.props(s.stageDress, s.rise(`${i * 70}ms`))} />
        ))}
      </HStack>
      <QuoteLine />
    </VStack>
  );
}

function Brand() {
  return (
    <HStack gap={1.5} align="center">
      <img src={dressUrl('brand-mark', 'approved')} alt="" {...stylex.props(s.brandMark)} />
      <Text weight="semibold" xstyle={s.brandText}>Closet</Text>
    </HStack>
  );
}

function QuoteLine() {
  const [i, setI] = useState(() => Math.floor(Math.random() * QUOTES.length));
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 12000); return () => clearInterval(t); }, []);
  const q = QUOTES[i];
  return (
    <VStack key={i} gap={1} hAlign="center" maxWidth="44rem" xstyle={s.fade}>
      <Text xstyle={s.quote} justify="center">{`“${q.line}”`}</Text>
      <Text size="sm" color="secondary" justify="center">{`${q.who} · ${q.note}`}</Text>
    </VStack>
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

