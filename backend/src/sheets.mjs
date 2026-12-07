// Minimal Google Sheets client using a service account. No dependencies.
import crypto from 'node:crypto';

const NUMERIC = new Set(['amount', 'awardAmount', 'value', 'n']);
let cachedToken = null;
let ensured = false;
const sheetIds = {};
const headers = {};

function cfg() {
  // Accept a full sheet link as well as the bare ID, and strip stray quotes or spaces.
  const rawId = String(process.env.SHEET_ID || '').trim().replace(/^["']|["']$/g, '');
  const id = (rawId.match(/\/d\/([\w-]{20,})/) || [])[1] || rawId;
  const email = String(process.env.GOOGLE_CLIENT_EMAIL || '').trim().replace(/^["']|["']$/g, '');
  const key = String(process.env.GOOGLE_PRIVATE_KEY || '').trim().replace(/^["']|["'],?$/g, '').replace(/\\n/g, '\n');
  if (!id || !email || !key) throw new Error('SHEET_ID, GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY must be set');
  return { id, email, key };
}

async function accessToken() {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.value;
  const { email, key } = cfg();
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const data = `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc({
    iss: email, scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
  })}`;
  const sig = crypto.createSign('RSA-SHA256').update(data).sign(key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${data}.${sig}` }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Google auth failed: ${JSON.stringify(json)}`);
  cachedToken = { value: json.access_token, exp: Date.now() + json.expires_in * 1000 };
  return cachedToken.value;
}

async function api(method, path, body) {
  const { id } = cfg();
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Sheets ${method} ${path} failed: ${JSON.stringify(json)}`);
  return json;
}

const range = (tab, r) => encodeURIComponent(`'${tab}'!${r}`);

// Create any missing tabs, header rows and default settings.
export async function ensureTabs(tabs) {
  if (ensured) return;
  const meta = await api('GET', '?fields=sheets.properties');
  for (const s of meta.sheets) sheetIds[s.properties.title] = s.properties.sheetId;
  const missing = tabs.filter((t) => !(t.name in sheetIds));
  if (missing.length) {
    const out = await api('POST', ':batchUpdate', {
      requests: missing.map((t) => ({ addSheet: { properties: { title: t.name, gridProperties: { frozenRowCount: 1 } } } })),
    });
    for (const r of out.replies) sheetIds[r.addSheet.properties.title] = r.addSheet.properties.sheetId;
  }
  for (const t of tabs) {
    const got = await api('GET', `/values/${range(t.name, 'A1:Z1')}`);
    if (!got.values || !got.values[0] || !got.values[0].length) {
      const rows = [t.columns, ...(t.seed || []).map((o) => t.columns.map((c) => o[c] ?? ''))];
      await api('PUT', `/values/${range(t.name, 'A1')}?valueInputOption=RAW`, { values: rows });
    }
  }
  ensured = true;
}

export async function readTab(tab) {
  const got = await api('GET', `/values/${range(tab.name, 'A1:Z')}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING`);
  const [head = tab.columns, ...rows] = got.values || [];
  headers[tab.name] = head.map(String);
  const keyCol = tab.columns[0];
  return rows
    .map((r, i) => {
      const o = { _row: i + 2 };
      head.forEach((h, j) => { o[h] = r[j] == null ? '' : String(r[j]); });
      for (const c of tab.columns) if (!(c in o)) o[c] = '';
      return o;
    })
    .filter((o) => o[keyCol]);
}

export async function writeRow(tab, obj) {
  const head = headers[tab.name] || tab.columns;
  // Add any column the sheet is missing so nothing is dropped.
  const extra = tab.columns.filter((c) => !head.includes(c));
  if (extra.length) {
    head.push(...extra);
    await api('PUT', `/values/${range(tab.name, 'A1')}?valueInputOption=RAW`, { values: [head] });
  }
  const values = [head.map((c) => {
    const v = obj[c] ?? '';
    return NUMERIC.has(c) && v !== '' && Number.isFinite(Number(v)) ? Number(v) : String(v);
  })];
  if (obj._row) {
    await api('PUT', `/values/${range(tab.name, `A${obj._row}`)}?valueInputOption=RAW`, { values });
  } else {
    await api('POST', `/values/${range(tab.name, 'A1')}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, { values });
  }
}

export async function deleteRow(tab, obj) {
  await api('POST', ':batchUpdate', {
    requests: [{ deleteDimension: { range: { sheetId: sheetIds[tab.name], dimension: 'ROWS', startIndex: obj._row - 1, endIndex: obj._row } } }],
  });
}
