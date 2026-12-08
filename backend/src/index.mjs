// Scholarship Tracker API. One AWS Lambda behind a Function URL.
// Google Sheets is the database; S3 holds proof-of-submission files.
import crypto from 'node:crypto';
import {
  SCHOLARSHIP_COLUMNS, CHALLENGE_COLUMNS, SETTINGS_COLUMNS, DEFAULT_SETTINGS, RULES,
  buildView, applyUpdate, extractFromHtml, httpError, newId, toggleCheer,
} from './ledger.js';
import { ensureTabs, readTab, writeRow, deleteRow } from './sheets.mjs';
import { STARTER_SCHOLARSHIPS } from './starter.js';
import { presignS3 } from './s3presign.mjs';

const TABS = {
  scholarships: {
    name: 'Scholarships',
    columns: SCHOLARSHIP_COLUMNS,
    seed: STARTER_SCHOLARSHIPS.map((s) => ({ ...s, createdBy: 'Jarrad', createdAt: new Date().toISOString() })),
  },
  challenges: { name: 'Challenges', columns: CHALLENGE_COLUMNS },
  settings: { name: 'Settings', columns: SETTINGS_COLUMNS, seed: DEFAULT_SETTINGS },
  logins: { name: 'Logins', columns: ['at', 'username', 'name', 'role', 'result', 'ip', 'device'] },
};

const env = process.env;
const ORIGIN = env.ALLOWED_ORIGIN || '*';

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || event.httpMethod || 'GET';
  if (method === 'OPTIONS') return reply(204, '');
  try {
    const path = (event.rawPath || event.path || '/').replace(/\/+$/, '') || '/';
    let body = {};
    if (event.body) {
      const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
      body = JSON.parse(raw || '{}');
    }
    if (method === 'POST' && path === '/login') return reply(200, await loginAndRecord(body, event));
    if (method === 'GET' && path === '/health') return reply(200, { ok: true });

    const user = authenticate(event.headers || {});
    await ensureTabs(Object.values(TABS));
    const result = await route(method, path, body, user);
    return reply(200, result);
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    const setup = /^Setup problem/.test(err.message || '');
    return reply(status, { error: status === 500 && !setup ? `Server error: ${hint(err)} Check the Lambda logs for details.` : err.message });
  }
};

async function route(method, path, body, user) {
  const admin = user.role === 'admin';
  const parts = path.split('/').filter(Boolean);
  const now = new Date().toISOString();

  if (method === 'GET' && path === '/data') return loadView(user);

  if (method === 'GET' && path === '/logins') {
    if (!admin) throw httpError(403, 'Parents only');
    const rows = await readTab(TABS.logins);
    return { logins: rows.map(({ _row, ...r }) => r).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 200) };
  }

  if (method === 'POST' && path === '/extract') return extract(body.url);

  if (parts[0] === 'scholarships') {
    const rows = await readTab(TABS.scholarships);
    if (method === 'POST' && parts.length === 1) {
      const blank = Object.fromEntries(SCHOLARSHIP_COLUMNS.map((c) => [c, '']));
      const created = applyUpdate({ ...blank, status: 'Researching' }, body, user, now);
      Object.assign(created, { id: newId('s'), createdBy: user.name, createdAt: now });
      await writeRow(TABS.scholarships, created);
      return loadView(user);
    }
    const current = rows.find((r) => r.id === parts[1]);
    if (!current) throw httpError(404, 'Scholarship not found');
    if (method === 'PATCH' && parts.length === 2) {
      await writeRow(TABS.scholarships, applyUpdate(current, body, user, now));
      return loadView(user);
    }
    if (method === 'DELETE' && parts.length === 2) {
      if (!admin && current.approval === 'Approved') throw httpError(403, 'Only a parent can delete an approved submission.');
      await deleteRow(TABS.scholarships, current);
      return loadView(user);
    }
    if (method === 'POST' && parts[2] === 'cheer') {
      await writeRow(TABS.scholarships, toggleCheer(current, String(body.event || '').slice(0, 40), user.name));
      return loadView(user);
    }
    if (method === 'POST' && parts[2] === 'proof-upload') {
      const safe = String(body.filename || 'proof').replace(/[^\w.\-]+/g, '_').slice(-80);
      const key = `proofs/${current.id}/${Date.now()}_${safe}`;
      return { key, url: presignS3({ method: 'PUT', key }), headers: { 'Content-Type': body.contentType || 'application/octet-stream' } };
    }
    if (method === 'GET' && parts[2] === 'proof') {
      if (!current.proofKey) throw httpError(404, 'No proof uploaded');
      return { url: presignS3({ method: 'GET', key: current.proofKey }) };
    }
  }

  if (parts[0] === 'challenges') {
    if (!admin) throw httpError(403, 'Parents only');
    const rows = await readTab(TABS.challenges);
    if (method === 'POST' && parts.length === 1) {
      if (!RULES[body.rule]) throw httpError(400, 'Unknown rule');
      const c = pick(body, CHALLENGE_COLUMNS);
      Object.assign(c, { id: newId('c'), createdAt: now, active: body.active || 'yes', hidden: body.hidden || 'yes' });
      await writeRow(TABS.challenges, c);
      return loadView(user);
    }
    const current = rows.find((r) => r.id === parts[1]);
    if (!current) throw httpError(404, 'Challenge not found');
    if (method === 'PATCH') {
      const next = { ...current, ...pick(body, ['title', 'description', 'n', 'value', 'valueType', 'hidden', 'active']) };
      await writeRow(TABS.challenges, next);
      return loadView(user);
    }
    if (method === 'DELETE') {
      await deleteRow(TABS.challenges, current);
      return loadView(user);
    }
  }

  if (method === 'PATCH' && path === '/settings') {
    if (!admin) throw httpError(403, 'Parents only');
    const rows = await readTab(TABS.settings);
    for (const [key, value] of Object.entries(body || {})) {
      const row = rows.find((r) => r.key === key) || { key, visibleToStudent: (DEFAULT_SETTINGS.find((d) => d.key === key) || {}).visibleToStudent || 'no' };
      await writeRow(TABS.settings, { ...row, value: String(value) });
    }
    return loadView(user);
  }

  throw httpError(404, 'Not found');
}

async function loadView(user) {
  const [scholarships, challenges, settings] = await Promise.all([
    readTab(TABS.scholarships), readTab(TABS.challenges), readTab(TABS.settings),
  ]);
  const clean = (rows) => rows.map(({ _row, ...r }) => r);
  return buildView({ scholarships: clean(scholarships), challenges: clean(challenges), settings: clean(settings) }, user);
}

async function extract(url) {
  let u;
  try { u = new URL(url); } catch { throw httpError(400, 'That link does not look right.'); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[)/.test(u.hostname)) {
    throw httpError(400, 'Only public web links are supported.');
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  try {
    const res = await fetch(u, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ScholarshipTracker/1.0)', Accept: 'text/html' },
    });
    const html = (await res.text()).slice(0, 2_000_000);
    return { ...extractFromHtml(html, u.toString()), fetched: res.ok };
  } catch {
    return { name: '', sponsor: u.hostname.replace(/^www\./, ''), url: u.toString(), fetched: false };
  } finally {
    clearTimeout(timer);
  }
}

// ---------- auth ----------
// Read the USERS setting. Forgives the usual copy-paste slips: curly quotes,
// a missing [ ], entries without commas between them, or the whole value
// wrapped in quotes. Anything still wrong comes back as a clear message.
let usersCache = null;
function users() {
  if (usersCache) return usersCache;
  let raw = String(env.USERS || '').trim();
  if (!raw) throw httpError(500, 'Setup problem: the USERS environment variable is empty. See SETUP.md step 4.');
  raw = raw.replace(/[\u201C\u201D\u2033]/g, '"').replace(/[\u2018\u2019]/g, "'");
  if (/^'.*'$/s.test(raw) || /^".*"$/s.test(raw) && !raw.startsWith('"{')) raw = raw.slice(1, -1).trim();
  raw = raw.replace(/}\s*,?\s*{/g, '},{').replace(/,\s*]$/, ']');
  if (raw.startsWith('{')) raw = `[${raw}]`;
  let list;
  try {
    list = JSON.parse(raw);
  } catch (e) {
    throw httpError(500, `Setup problem: USERS is not valid JSON (${e.message}). Paste the add-user lines again inside [ ], separated by commas.`);
  }
  if (!Array.isArray(list)) list = [list];
  list.forEach((u, i) => {
    const missing = ['username', 'name', 'role', 'hash'].filter((k) => !u || !u[k]);
    if (missing.length) throw httpError(500, `Setup problem: USERS entry ${i + 1} is missing ${missing.join(', ')}.`);
    if (!['student', 'admin'].includes(u.role)) throw httpError(500, `Setup problem: USERS entry ${i + 1} has role "${u.role}". Use student or admin.`);
    if (!String(u.hash).startsWith('scrypt$')) throw httpError(500, `Setup problem: USERS entry ${i + 1} has a hash that did not come from add-user.mjs.`);
  });
  usersCache = list;
  return list;
}

// Sign in, and add a row to the Logins tab for every attempt. A failure to
// write the log never blocks the sign-in itself.
async function loginAndRecord(body, event) {
  let out = null;
  let failure = null;
  try { out = login(body); } catch (e) { failure = e; }
  if (failure && failure.status !== 401) throw failure;
  const typed = String(body.username || '').trim().toLowerCase().slice(0, 40);
  const known = users().find((x) => x.username.toLowerCase() === typed);
  const http = event.requestContext?.http || {};
  try {
    await ensureTabs(Object.values(TABS));
    await writeRow(TABS.logins, {
      at: new Date().toISOString(),
      username: typed,
      name: known ? known.name : '',
      role: known ? known.role : '',
      result: out ? 'signed in' : known ? 'wrong password' : 'unknown username',
      ip: String(http.sourceIp || '').slice(0, 45),
      device: describeDevice(http.userAgent || ''),
    });
  } catch (e) {
    console.error('Could not record sign-in', e);
  }
  if (failure) throw failure;
  return out;
}

function describeDevice(ua) {
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  return `${br} on ${os}`;
}

function login({ username, password }) {
  const u = users().find((x) => x.username.toLowerCase() === String(username || '').toLowerCase().trim());
  if (!u || !checkPassword(String(password || ''), u.hash)) throw httpError(401, 'Wrong username or password.');
  const token = signJwt({ sub: u.username, name: u.name, role: u.role }, 60 * 60 * 24 * 30);
  return { token, user: { username: u.username, name: u.name, role: u.role } };
}

function checkPassword(password, stored) {
  const [scheme, salt, hash] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const got = crypto.scryptSync(password, salt, 32);
  const want = Buffer.from(hash, 'hex');
  return want.length === got.length && crypto.timingSafeEqual(got, want);
}

function authenticate(headers) {
  const h = headers.authorization || headers.Authorization || '';
  const token = h.replace(/^Bearer\s+/i, '');
  const claims = token && verifyJwt(token);
  if (!claims) throw httpError(401, 'Please sign in again.');
  const u = users().find((x) => x.username === claims.sub);
  if (!u) throw httpError(401, 'Please sign in again.');
  return { username: u.username, name: u.name, role: u.role };
}

const b64u = (buf) => Buffer.from(buf).toString('base64url');
function signJwt(claims, ttl) {
  const now = Math.floor(Date.now() / 1000);
  const data = `${b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))}.${b64u(JSON.stringify({ ...claims, iat: now, exp: now + ttl }))}`;
  return `${data}.${crypto.createHmac('sha256', secret()).update(data).digest('base64url')}`;
}
function verifyJwt(token) {
  const [h, p, s] = token.split('.');
  if (!h || !p || !s) return null;
  const want = crypto.createHmac('sha256', secret()).update(`${h}.${p}`).digest();
  const got = Buffer.from(s, 'base64url');
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  const claims = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
  return claims.exp > Date.now() / 1000 ? claims : null;
}
function secret() {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) throw httpError(500, 'Setup problem: JWT_SECRET must be at least 32 characters. See SETUP.md step 4.');
  return env.JWT_SECRET;
}

// A one-line hint for the common setup mistakes, plus Google's own words.
// Never echoes secrets: the service account email is not secret.
function hint(err) {
  const m = String(err && err.message || '');
  const g = (m.match(/"message":\s*"([^"]{0,300})/) || [])[1];
  const said = g ? ` Google said: "${g}"` : '';
  const who = env.GOOGLE_CLIENT_EMAIL ? ` The Lambda is using ${env.GOOGLE_CLIENT_EMAIL}.` : '';
  if (/SHEET_ID, GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY/.test(m)) return 'a Google setting is missing in the Lambda environment variables (SHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY).';
  if (/SERVICE_DISABLED|has not been used in project|it is disabled/i.test(m)) return `the Google Sheets API is not turned on in the Google Cloud project that owns the service account. Enable it at console.cloud.google.com/apis/library/sheets.googleapis.com (pick that project), wait 2 minutes, then reload.${said}`;
  if (/Google auth failed|invalid_grant|invalid_client|DECODER|PEM|asn1|private key/i.test(m)) return `Google rejected the service account sign-in. Check GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY come from the same key file.${said}`;
  if (/not supported for this document|FAILED_PRECONDITION/i.test(m)) return `SHEET_ID points to an uploaded Excel file, not a Google Sheet. In Sheets use File > Save as Google Sheets and use the new ID.${said}`;
  if (/PERMISSION_DENIED|"code":\s*403/.test(m)) return `the Google Sheet is not shared with the service account as Editor, or SHEET_ID names a different file.${who}${said}`;
  if (/"code":\s*404|NOT_FOUND/.test(m)) return `SHEET_ID does not match a Google Sheet. Use only the ID between /d/ and /edit.${said}`;
  if (/PROOF_BUCKET/.test(m)) return 'PROOF_BUCKET is missing.';
  return `something unexpected went wrong.${said}`;
}

// ---------- helpers ----------
function pick(obj, keys) {
  const out = {};
  for (const k of keys) if (obj && k in obj) out[k] = obj[k] == null ? '' : String(obj[k]);
  return out;
}

function reply(status, body) {
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    },
    body: body === '' ? '' : JSON.stringify(body),
  };
}
