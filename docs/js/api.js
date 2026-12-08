// Talks to the Lambda API, or to a local demo store when no API URL is set.
import { CONFIG } from '../config.js';
import {
  SCHOLARSHIP_COLUMNS, DEFAULT_SETTINGS, RULES, buildView, applyUpdate, httpError, newId, toggleCheer,
} from './ledger.js';
import { STARTER_SCHOLARSHIPS } from './starter.js';

export const DEMO = !CONFIG.apiUrl;
const TOKEN_KEY = 'st-token';
const USER_KEY = 'st-user';

export const session = {
  get user() { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } },
  get token() { return localStorage.getItem(TOKEN_KEY); },
  set(token, user) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); },
  clear() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
};

export async function call(method, path, body) {
  if (DEMO) return demo(method, path, body);
  const res = await fetch(CONFIG.apiUrl.replace(/\/$/, '') + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(session.token ? { Authorization: `Bearer ${session.token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') { session.clear(); location.reload(); }
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export async function login(username, password) {
  const out = await call('POST', '/login', { username, password });
  session.set(out.token, out.user);
  return out.user;
}

// Upload a proof file, then attach it to the scholarship. Returns the new view.
export async function uploadProof(id, file) {
  if (DEMO) {
    const dataUrl = file.size < 1_500_000 ? await readAsDataUrl(file) : '';
    return demo('PATCH', `/scholarships/${id}`, { proofKey: dataUrl || `demo/${file.name}`, proofName: file.name });
  }
  const { key, url, headers } = await call('POST', `/scholarships/${id}/proof-upload`, { filename: file.name, contentType: file.type });
  const put = await fetch(url, { method: 'PUT', headers, body: file });
  if (!put.ok) throw new Error('Upload to storage failed. Check the S3 CORS settings in SETUP.md.');
  return call('PATCH', `/scholarships/${id}`, { proofKey: key, proofName: file.name });
}

export async function proofUrl(s) {
  if (DEMO) return s.proofKey.startsWith('data:') ? s.proofKey : null;
  return (await call('GET', `/scholarships/${s.id}/proof`)).url;
}

function readAsDataUrl(file) {
  return new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = fail;
    r.readAsDataURL(file);
  });
}

// ---------------- demo mode ----------------
const DB_KEY = 'st-demo-db-v4';
const DEMO_USERS = {
  hendrix: { username: 'hendrix', name: CONFIG.studentName, role: 'student' },
  parent: { username: 'parent', name: 'Jarrad', role: 'admin' },
};

function loadDb() {
  try { const db = JSON.parse(localStorage.getItem(DB_KEY)); if (db) return db; } catch { /* reseed */ }
  const db = seed();
  saveDb(db);
  return db;
}
function saveDb(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
export function resetDemo() { localStorage.removeItem(DB_KEY); }

function seed() {
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const ts = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };
  const blank = Object.fromEntries(SCHOLARSHIP_COLUMNS.map((c) => [c, '']));
  const s = (o) => ({ ...blank, id: newId('s'), createdBy: CONFIG.studentName, createdAt: ts(-40), updatedAt: ts(-1), ...o });
  return {
    scholarships: [
      ...STARTER_SCHOLARSHIPS.map((x) => s({ ...x, createdBy: 'Jarrad', createdAt: ts(0) })),
      s({ name: 'Lakeside Rotary Club Scholarship', sponsor: 'Lakeside Rotary', amount: '2500', deadline: day(4), requirements: 'essay, recommendation letter', local: 'yes', status: 'In progress' }),
      s({ name: 'Future Leaders Essay Award', sponsor: 'Civic Writers Fund', amount: '5000', deadline: day(11), requirements: 'essay, transcript, GPA 3.5+', status: 'Researching' }),
      s({ name: 'STEM Horizons Scholarship', sponsor: 'Horizons Foundation', amount: '10000', deadline: day(19), requirements: 'essay, video, test scores', status: 'Researching' }),
      s({ name: 'Hometown Credit Union Award', sponsor: 'Hometown CU', amount: '1000', deadline: day(-12), requirements: 'essay', local: 'yes', status: 'Won', proofKey: 'demo/receipt.png', proofName: 'receipt.png', submittedAt: ts(-22), approval: 'Approved', approvedBy: 'Mom', approvedAt: ts(-21), awardAmount: '1000', wonAt: ts(-3), winConfirm: 'Confirmed', winConfirmedBy: 'Mom', winConfirmedAt: ts(-3), cheers: '{"won":["Mom","Jarrad"],"approved":["Hendrix"]}' }),
      s({ name: 'Community Arts Grant', sponsor: 'County Arts Council', amount: '1500', deadline: day(-6), requirements: 'portfolio, essay', local: 'yes', status: 'Finalist', proofKey: 'demo/confirm.pdf', proofName: 'confirm.pdf', submittedAt: ts(-15), approval: 'Approved', approvedBy: 'Jarrad', approvedAt: ts(-14), finalistAt: ts(-2), cheers: '{"finalist":["Mom"]}' }),
      s({ name: 'National Merit Writing Prize', sponsor: 'Merit Writing Society', amount: '3000', deadline: day(-20), requirements: 'essay', status: 'Not selected', proofKey: 'demo/email.png', proofName: 'email.png', submittedAt: ts(-8), approval: 'Approved', approvedBy: 'Jarrad', approvedAt: ts(-7) }),
      s({ name: 'Women in Leadership Scholarship', sponsor: 'Leadership Circle', amount: '2000', deadline: day(-2), requirements: 'essay, resume', status: 'Submitted', proofKey: 'demo/screenshot.png', proofName: 'screenshot.png', submittedAt: ts(-1), approval: 'Pending' }),
      s({ name: 'Youth Volunteer Service Award', sponsor: 'County Volunteer Center', amount: '500', deadline: day(-1), requirements: 'community service', local: 'yes', status: 'Submitted', proofKey: 'demo/confirmation.png', proofName: 'confirmation.png', submittedAt: ts(-1), approval: 'Approved', approvedBy: 'Mom', approvedAt: ts(0), createdAt: ts(-10) }),
      s({ name: 'Green Futures Environmental Award', sponsor: 'Green Futures', amount: '750', deadline: day(27), requirements: 'community service, essay', status: 'Researching' }),
    ],
    challenges: [
      { id: newId('c'), title: 'Next win gets a 20% boost', description: 'Mom and Dad add 20% on top of your next scholarship win.', rule: 'next_win', n: '1', value: '20', valueType: 'percent', hidden: 'no', active: 'yes', createdAt: ts(-1) },
      { id: newId('c'), title: 'Local legend', description: 'Win two local scholarships, get an extra $50.', rule: 'local_wins', n: '2', value: '50', valueType: 'dollars', hidden: 'no', active: 'yes', createdAt: ts(-60) },
      { id: newId('c'), title: 'Four-week streak', description: 'Get at least one submission approved every week for 4 weeks in a row.', rule: 'streak_weeks', n: '4', value: '40', valueType: 'dollars', hidden: 'no', active: 'yes', createdAt: ts(-60) },
      { id: newId('c'), title: 'Ten dresses', description: 'Ten approved submissions earns a bonus.', rule: 'approved_submissions', n: '10', value: '100', valueType: 'dollars', hidden: 'yes', active: 'yes', createdAt: ts(-60) },
    ],
    settings: DEFAULT_SETTINGS.map((d) => ({ ...d, value: d.key === 'finalistBonus' ? '25' : d.key === 'winBonusPercent' ? '10' : d.value })),
  };
}

async function demo(method, path, body = {}) {
  await new Promise((r) => setTimeout(r, 120));
  if (path === '/login') {
    const u = DEMO_USERS[String(body.username || '').toLowerCase()];
    const db0 = loadDb();
    db0.logins = [{ at: new Date().toISOString(), username: String(body.username || '').toLowerCase(), name: u ? u.name : '', role: u ? u.role : '', result: u ? 'signed in' : 'unknown username', ip: 'demo', device: 'this browser' }, ...(db0.logins || [])].slice(0, 200);
    saveDb(db0);
    if (!u) throw new Error('In demo mode, sign in as "hendrix" or "parent" with any password.');
    return { token: 'demo', user: u };
  }
  const user = session.user;
  if (!user) throw new Error('Please sign in.');
  const db = loadDb();
  const now = new Date().toISOString();
  const admin = user.role === 'admin';
  const parts = path.split('/').filter(Boolean);
  const view = () => { saveDb(db); return buildView(db, user); };

  try {
    if (method === 'GET' && path === '/data') return view();
    if (method === 'GET' && path === '/logins') {
      if (!admin) throw httpError(403, 'Parents only');
      return { logins: db.logins || [] };
    }
    if (method === 'POST' && path === '/extract') return demoExtract(body.url);
    if (parts[0] === 'scholarships') {
      if (method === 'POST' && parts.length === 1) {
        const blank = Object.fromEntries(SCHOLARSHIP_COLUMNS.map((c) => [c, '']));
        const created = applyUpdate({ ...blank, status: 'Researching' }, body, user, now);
        db.scholarships.push({ ...created, id: newId('s'), createdBy: user.name, createdAt: now });
        return view();
      }
      const i = db.scholarships.findIndex((x) => x.id === parts[1]);
      if (i < 0) throw httpError(404, 'Scholarship not found');
      if (method === 'POST' && parts[2] === 'cheer') { db.scholarships[i] = toggleCheer(db.scholarships[i], body.event, user.name); return view(); }
      if (method === 'PATCH') { db.scholarships[i] = applyUpdate(db.scholarships[i], body, user, now); return view(); }
      if (method === 'DELETE') {
        if (!admin && db.scholarships[i].approval === 'Approved') throw httpError(403, 'Only a parent can delete an approved submission.');
        db.scholarships.splice(i, 1); return view();
      }
    }
    if (parts[0] === 'challenges') {
      if (!admin) throw httpError(403, 'Parents only');
      if (method === 'POST') {
        if (!RULES[body.rule]) throw httpError(400, 'Pick a rule');
        db.challenges.push({ ...body, id: newId('c'), createdAt: now, active: 'yes' });
        return view();
      }
      const i = db.challenges.findIndex((x) => x.id === parts[1]);
      if (method === 'PATCH') { db.challenges[i] = { ...db.challenges[i], ...body }; return view(); }
      if (method === 'DELETE') { db.challenges.splice(i, 1); return view(); }
    }
    if (method === 'PATCH' && path === '/settings') {
      if (!admin) throw httpError(403, 'Parents only');
      for (const [key, value] of Object.entries(body)) {
        const row = db.settings.find((r) => r.key === key);
        if (row) row.value = String(value); else db.settings.push({ key, value: String(value), visibleToStudent: 'no' });
      }
      return view();
    }
  } catch (e) { throw new Error(e.message); }
  throw new Error('Not found');
}

function demoExtract(url) {
  let host = 'example.org';
  try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { throw new Error('That link does not look right.'); }
  const words = host.split('.')[0].replace(/[-_]/g, ' ');
  const d = new Date(); d.setDate(d.getDate() + 21);
  return {
    name: `${words.replace(/\b\w/g, (c) => c.toUpperCase())} Scholarship`,
    sponsor: host,
    url,
    amount: '1500',
    deadline: d.toISOString().slice(0, 10),
    requirements: 'essay',
    fetched: true,
    demo: true,
  };
}
