// Shared money rules. The same file runs in the browser (demo mode) and in
// the Lambda backend (copied there by backend/build.sh). Keep it dependency-free.

export const STATUSES = ['Researching', 'In progress', 'Submitted', 'Finalist', 'Won', 'Not selected'];
export const SUBMITTED = ['Submitted', 'Finalist', 'Won', 'Not selected'];

export const SCHOLARSHIP_COLUMNS = [
  'id', 'name', 'sponsor', 'url', 'amount', 'deadline', 'requirements', 'local',
  'status', 'proofKey', 'proofName', 'submittedAt', 'approval', 'approvedBy',
  'approvedAt', 'approvalNote', 'finalistAt', 'awardAmount', 'wonAt', 'notes',
  'createdBy', 'createdAt', 'updatedAt', 'cheers',
  'winConfirm', 'winConfirmedBy', 'winConfirmedAt', 'winNote',
];
export const CHALLENGE_COLUMNS = [
  'id', 'title', 'description', 'rule', 'n', 'value', 'valueType', 'hidden', 'active', 'createdAt',
];
export const SETTINGS_COLUMNS = ['key', 'value', 'visibleToStudent'];

export const DEFAULT_SETTINGS = [
  { key: 'goalName', value: 'University of Chicago', visibleToStudent: 'yes' },
  { key: 'goal', value: '103821', visibleToStudent: 'yes' },
  { key: 'goalNote', value: 'Estimated cost of attendance', visibleToStudent: 'yes' },
  { key: 'giftPerSubmission', value: '10', visibleToStudent: 'yes' },
  { key: 'finalistBonus', value: '0', visibleToStudent: 'no' },
  { key: 'winBonusPercent', value: '0', visibleToStudent: 'no' },
  { key: 'revealBonuses', value: 'no', visibleToStudent: 'yes' },
];

export const RULES = {
  next_win: 'Her next scholarship win',
  local_wins: 'Win N local scholarships',
  approved_submissions: 'Get N submissions approved',
  finalists: 'Become a finalist N times',
  streak_weeks: 'Keep a weekly submission streak for N weeks',
  manual: 'Award now (manual bonus)',
};

// A win counts only after a parent confirms it.
export const confirmedWin = (x) => x.status === 'Won' && x.winConfirm === 'Confirmed';
export const pendingWin = (x) => x.status === 'Won' && x.winConfirm !== 'Confirmed';

export const num = (v) => {
  const n = parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
export const yes = (v) => /^(y|yes|true|1)$/i.test(String(v ?? '').trim());
const round2 = (n) => Math.round(n * 100) / 100;

export function settingsMap(rows) {
  const map = {};
  for (const d of DEFAULT_SETTINGS) map[d.key] = d.value;
  for (const r of rows || []) if (r.key) map[r.key] = r.value;
  return map;
}

// Build every money entry. Each entry: date, kind, label, scholarship, amount,
// source ("Scholarship" money from a provider, "Family" money from Mom and Dad),
// hidden (true when the amount is a surprise for Hendrix).
export function computeLedger(scholarships, challenges, settingRows) {
  const s = settingsMap(settingRows);
  const gift = num(s.giftPerSubmission);
  const finalistBonus = num(s.finalistBonus);
  const winPct = num(s.winBonusPercent);
  const entries = [];

  for (const x of scholarships) {
    if (x.approval === 'Approved') {
      entries.push({ date: x.approvedAt || x.submittedAt, kind: 'gift', label: 'Graduation gift (approved submission)', scholarship: x.name, scholarshipId: x.id, amount: gift, source: 'Family', hidden: false });
    }
    if (x.finalistAt && finalistBonus > 0) {
      entries.push({ date: x.finalistAt, kind: 'finalist', label: 'Finalist bonus', scholarship: x.name, scholarshipId: x.id, amount: finalistBonus, source: 'Family', hidden: true });
    }
    if (confirmedWin(x)) {
      const award = num(x.awardAmount || x.amount);
      if (award > 0) {
        entries.push({ date: x.wonAt, kind: 'award', label: 'Scholarship award', scholarship: x.name, scholarshipId: x.id, amount: award, source: 'Scholarship', hidden: false });
        if (winPct > 0) {
          entries.push({ date: x.wonAt, kind: 'winBonus', label: `Win bonus (${winPct}%)`, scholarship: x.name, scholarshipId: x.id, amount: round2(award * winPct / 100), source: 'Family', hidden: true });
        }
      }
    }
  }

  for (const c of challenges || []) {
    if (!yes(c.active)) continue;
    const e = evaluateChallenge(c, scholarships);
    if (e) entries.push({ ...e, kind: 'challenge', label: c.title, challengeId: c.id, source: 'Family', hidden: yes(c.hidden) });
  }

  entries.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  return entries;
}

function after(date, start) {
  return date && (!start || String(date) >= String(start));
}

export function evaluateChallenge(c, scholarships) {
  const n = Math.max(1, num(c.n) || 1);
  const value = num(c.value);
  const pct = c.valueType === 'percent';
  const byDate = (key) => scholarships.filter((x) => after(x[key], c.createdAt)).sort((a, b) => String(a[key]).localeCompare(String(b[key])));
  const wins = byDate('wonAt').filter(confirmedWin);

  switch (c.rule) {
    case 'next_win': {
      const w = wins[0];
      if (!w) return null;
      const award = num(w.awardAmount || w.amount);
      return { date: w.wonAt, scholarship: w.name, scholarshipId: w.id, amount: round2(pct ? award * value / 100 : value) };
    }
    case 'local_wins': {
      const local = wins.filter((x) => yes(x.local));
      if (local.length < n) return null;
      const set = local.slice(0, n);
      const awards = set.reduce((t, x) => t + num(x.awardAmount || x.amount), 0);
      return { date: set[n - 1].wonAt, scholarship: set.map((x) => x.name).join(' + '), amount: round2(pct ? awards * value / 100 : value) };
    }
    case 'approved_submissions': {
      const ok = byDate('approvedAt').filter((x) => x.approval === 'Approved');
      if (ok.length < n) return null;
      return { date: ok[n - 1].approvedAt, scholarship: `${n} approved submissions`, amount: value };
    }
    case 'finalists': {
      const f = byDate('finalistAt');
      if (f.length < n) return null;
      return { date: f[n - 1].finalistAt, scholarship: `${n} finalist spots`, amount: value };
    }
    case 'streak_weeks': {
      const hit = streakReachedAt(scholarships, n, c.createdAt);
      if (!hit) return null;
      return { date: hit, scholarship: `${n}-week submission streak`, amount: value };
    }
    case 'manual':
      return { date: c.createdAt, scholarship: '', amount: value };
    default:
      return null;
  }
}

// ---------- weekly streaks ----------
// A week runs Monday to Sunday (UTC). A week counts when at least one
// submission made that week has been approved by a parent.
export function weekKey(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const day = (d.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day));
  return monday.toISOString().slice(0, 10);
}
const addWeeks = (key, n) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7 * n);
  return d.toISOString().slice(0, 10);
};

function approvedWeeks(scholarships, since) {
  const weeks = new Map();
  for (const x of scholarships) {
    if (x.approval !== 'Approved' || !x.submittedAt) continue;
    if (since && String(x.submittedAt) < String(since)) continue;
    const k = weekKey(x.submittedAt);
    const when = String(x.approvedAt || x.submittedAt);
    if (!weeks.has(k) || when < weeks.get(k)) weeks.set(k, when);
  }
  return weeks;
}

export function streakInfo(scholarships, now = new Date()) {
  const weeks = approvedWeeks(scholarships);
  const thisWeek = weekKey(now);
  const pendingThisWeek = scholarships.some((x) => x.approval === 'Pending' && weekKey(x.submittedAt) === thisWeek);
  let current = 0;
  let k = weeks.has(thisWeek) ? thisWeek : addWeeks(thisWeek, -1);
  while (weeks.has(k)) { current += 1; k = addWeeks(k, -1); }
  let best = 0;
  for (const w of weeks.keys()) {
    if (weeks.has(addWeeks(w, -1))) continue;
    let run = 0; let x = w;
    while (weeks.has(x)) { run += 1; x = addWeeks(x, 1); }
    best = Math.max(best, run);
  }
  const recent = [];
  for (let i = 7; i >= 0; i--) {
    const key = addWeeks(thisWeek, -i);
    recent.push({ week: key, done: weeks.has(key), current: i === 0 });
  }
  return { current, best, thisWeekDone: weeks.has(thisWeek), pendingThisWeek, recent, thisWeek };
}

// The moment a run of n consecutive approved weeks was first completed.
export function streakReachedAt(scholarships, n, since) {
  const weeks = approvedWeeks(scholarships, since);
  const keys = [...weeks.keys()].sort();
  let best = null;
  for (const k of keys) {
    let ok = true;
    for (let i = 1; i < n; i++) if (!weeks.has(addWeeks(k, -i))) { ok = false; break; }
    if (!ok) continue;
    let when = '';
    for (let i = 0; i < n; i++) { const t = weeks.get(addWeeks(k, -i)); if (t > when) when = t; }
    if (!best || when < best) best = when;
  }
  return best;
}

// Toggle one person's cheer on one feed event of a scholarship.
export function toggleCheer(current, event, name) {
  let map = {};
  try { map = JSON.parse(current.cheers || '{}') || {}; } catch { map = {}; }
  const list = new Set(map[event] || []);
  if (list.has(name)) list.delete(name); else list.add(name);
  map[event] = [...list];
  return { ...current, cheers: JSON.stringify(map) };
}

export function totals(entries, goal) {
  const t = { awards: 0, gifts: 0, bonuses: 0, surprise: 0, total: 0, goal: num(goal) };
  for (const e of entries) {
    if (e.amount == null) { t.surprise += 1; continue; }
    if (e.kind === 'award') t.awards += e.amount;
    else if (e.kind === 'gift') t.gifts += e.amount;
    else t.bonuses += e.amount;
  }
  t.total = round2(t.awards + t.gifts + t.bonuses);
  t.remaining = Math.max(0, round2(t.goal - t.total));
  t.pct = t.goal ? Math.min(100, (t.total / t.goal) * 100) : 0;
  return t;
}

// Everything the dashboard needs, shaped for one viewer. Students never receive
// hidden settings, hidden challenge terms or unrevealed bonus amounts.
export function buildView({ scholarships, challenges, settings }, user) {
  const map = settingsMap(settings);
  const admin = user.role === 'admin';
  const reveal = yes(map.revealBonuses);
  let ledger = computeLedger(scholarships, challenges, settings);
  let ch = challenges.map((c) => ({ ...c, earned: ledger.some((e) => e.challengeId === c.id) }));
  let settingsOut = settings.length ? settings : DEFAULT_SETTINGS;

  if (!admin) {
    ledger = ledger.map((e) => (e.hidden && !reveal ? { ...e, amount: null, label: 'Surprise bonus' } : e));
    ch = ch.filter((c) => yes(c.active)).map((c) => (yes(c.hidden) && !(c.earned && reveal)
      ? { id: c.id, title: 'Mystery challenge', description: 'Keep applying. Mom and Dad have something planned.', hidden: 'yes', earned: c.earned }
      : { id: c.id, title: c.title, description: c.description, rule: c.rule, n: c.n, value: c.value, valueType: c.valueType, hidden: c.hidden, earned: c.earned }));
    const visibleKeys = new Set(settingsOut.filter((r) => yes(r.visibleToStudent)).map((r) => r.key));
    for (const d of DEFAULT_SETTINGS) if (yes(d.visibleToStudent) && !settingsOut.some((r) => r.key === d.key)) visibleKeys.add(d.key);
    settingsOut = Object.keys(map).filter((k) => visibleKeys.has(k)).map((k) => ({ key: k, value: map[k], visibleToStudent: 'yes' }));
  }

  return {
    me: { username: user.username, name: user.name, role: user.role },
    scholarships,
    challenges: ch,
    settings: settingsOut,
    ledger,
    totals: totals(ledger, map.goal),
    streak: streakInfo(scholarships),
  };
}

// Rules for status changes, shared by both backends.
export function applyUpdate(current, patch, user, now) {
  const next = { ...current };
  const admin = user.role === 'admin';
  const editable = ['name', 'sponsor', 'url', 'amount', 'deadline', 'requirements', 'local', 'notes', 'status', 'proofKey', 'proofName', 'awardAmount'];
  if (admin) editable.push('approval', 'approvalNote', 'winConfirm', 'winNote');
  for (const k of editable) if (k in patch) next[k] = patch[k] == null ? '' : String(patch[k]);

  if (next.status && !STATUSES.includes(next.status)) throw httpError(400, 'Unknown status');
  if (SUBMITTED.includes(next.status) && !next.proofKey) {
    throw httpError(400, 'Upload proof of submission first.');
  }
  if (next.proofKey && next.proofKey !== current.proofKey) {
    next.submittedAt = now;
    next.approval = 'Pending';
    next.approvedAt = ''; next.approvedBy = '';
    if (!SUBMITTED.includes(next.status)) next.status = 'Submitted';
  }
  if (next.status === 'Finalist' && !next.finalistAt) next.finalistAt = now;
  if (next.status === 'Won') {
    if (!next.wonAt) next.wonAt = now;
    if (!num(next.awardAmount)) next.awardAmount = next.amount;
    const claimChanged = current.status !== 'Won' || ('awardAmount' in patch && String(patch.awardAmount) !== String(current.awardAmount));
    if (admin && (patch.winConfirm === 'Confirmed' || (claimChanged && !('winConfirm' in patch)))) {
      next.winConfirm = 'Confirmed'; next.winConfirmedBy = user.name; next.winConfirmedAt = now; next.winNote = '';
    } else if (admin && patch.winConfirm === 'Declined') {
      next.status = current.finalistAt ? 'Finalist' : 'Submitted';
      next.wonAt = ''; next.winConfirm = 'Declined'; next.winConfirmedBy = user.name; next.winConfirmedAt = '';
    } else if (!admin && claimChanged) {
      next.winConfirm = 'Pending'; next.winConfirmedBy = ''; next.winConfirmedAt = ''; next.winNote = '';
    }
  } else if (current.status === 'Won') {
    next.wonAt = '';
    if (next.winConfirm !== 'Declined') { next.winConfirm = ''; next.winConfirmedBy = ''; next.winConfirmedAt = ''; }
  }
  if (admin && 'approval' in patch && patch.approval !== current.approval) {
    next.approvedBy = user.name;
    next.approvedAt = patch.approval === 'Approved' ? now : '';
  }
  next.updatedAt = now;
  return next;
}

export function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// Pull scholarship details out of a page's HTML. Best effort: Hendrix reviews
// the form before saving.
export function extractFromHtml(html, url) {
  const meta = (name) => {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']+)`, 'i');
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${name}["']`, 'i');
    return decode((html.match(re) || html.match(re2) || [])[1] || '');
  };
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const h1 = decode(stripTags((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || ''));
  const text = decode(stripTags(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' '))).replace(/\s+/g, ' ');

  let name = meta('og:title') || h1 || title;
  name = name.split(/\s[|–—-]\s/)[0].trim().slice(0, 140);
  let host = '';
  try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { /* ignore */ }
  const sponsor = meta('og:site_name') || (title.split(/\s[|–—-]\s/)[1] || '').trim() || host;

  const amounts = [...text.matchAll(/\$\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{2})?/g)].map((m) => num(m[1])).filter((n) => n >= 100 && n <= 500000);
  const amount = amounts.length ? String(Math.max(...amounts)) : '';

  const deadline = findDeadline(text);
  const reqWords = [
    ['essay', /essay|personal statement/i], ['recommendation letter', /recommendation|reference letter/i],
    ['transcript', /transcript/i], ['GPA minimum', /\bGPA\b/i], ['financial need (FAFSA)', /FAFSA|financial need/i],
    ['community service', /community service|volunteer/i], ['interview', /interview/i], ['video', /\bvideo\b/i],
    ['resume', /r[eé]sum[eé]/i], ['test scores', /\bSAT\b|\bACT\b/i],
  ].filter(([, re]) => re.test(text)).map(([w]) => w);
  const gpa = (text.match(/(?:minimum|min\.?|at least)[^.]{0,30}?(\d\.\d{1,2})\s*(?:GPA|cumulative)/i) || text.match(/GPA[^.]{0,25}?(\d\.\d{1,2})/i) || [])[1];
  if (gpa) reqWords.splice(reqWords.indexOf('GPA minimum'), 1, `GPA ${gpa}+`);

  return { name, sponsor, url, amount, deadline, requirements: reqWords.join(', '), description: meta('description') || meta('og:description') };
}

const MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec';
function findDeadline(text) {
  const dateRe = new RegExp(`((?:${MONTHS})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4})|(\\d{1,2}/\\d{1,2}/\\d{2,4})`, 'gi');
  const candidates = [];
  for (const m of text.matchAll(dateRe)) {
    const d = parseDate(m[0]);
    if (!d) continue;
    const before = text.slice(Math.max(0, m.index - 80), m.index).toLowerCase();
    const score = /deadline|due|close|closes|submit by|apply by|until|last day/.test(before) ? 2 : 0;
    candidates.push({ d, score });
  }
  if (!candidates.length) return '';
  const today = new Date().toISOString().slice(0, 10);
  candidates.sort((a, b) => b.score - a.score || (a.d >= today) - (b.d >= today) || a.d.localeCompare(b.d));
  const future = candidates.filter((c) => c.d >= today);
  const best = candidates[0].score ? candidates[0] : (future[0] || candidates[0]);
  return best.d;
}

function parseDate(s) {
  const clean = s.replace(/(\d)(st|nd|rd|th)/, '$1').replace(/\./, '');
  const d = new Date(clean);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  if (y < 2020 || y > 2035) return '';
  return `${y}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function stripTags(h) { return h.replace(/<[^>]+>/g, ' '); }
function decode(s) {
  return String(s).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
}

export function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
