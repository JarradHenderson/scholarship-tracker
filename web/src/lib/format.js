// Date, money and status helpers shared by every view.
import { SUBMITTED, confirmedWin } from './ledger.js';

export const money = (n, cents = false) => (n == null ? '?' : Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents ? 2 : 0 }));
export function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export const todayIso = () => isoDate(new Date());
export function firstOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
export function parseIso(s) { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); }
export function daysUntil(iso) { if (!iso) return null; return Math.round((parseIso(iso) - parseIso(todayIso())) / 86400000); }
export function fmtDate(iso, opts = { month: 'short', day: 'numeric' }) { if (!iso) return ''; return parseIso(iso).toLocaleDateString('en-US', opts); }
export function fmtStamp(ts) { if (!ts) return ''; const d = new Date(ts); return Number.isNaN(d.getTime()) ? String(ts) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
export const isOpen = (s) => !SUBMITTED.includes(s.status);

export function whenText(iso) {
  const n = daysUntil(iso);
  if (n == null) return '';
  if (n === 0) return 'due today';
  if (n === 1) return 'due tomorrow';
  if (n < 0) return `${-n} day${n === -1 ? '' : 's'} ago`;
  return `in ${n} days`;
}

export function timeAgo(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function dressState(s) {
  if (s.approval === 'Approved') return confirmedWin(s) ? 'won' : 'approved';
  return s.approval === 'Rejected' ? 'returned' : 'pending';
}

export function cheersOf(s, key) {
  try { return (JSON.parse(s.cheers || '{}') || {})[key] || []; } catch { return []; }
}

export function upcoming(scholarships, limit = 12) {
  return scholarships.filter((s) => isOpen(s) && s.deadline && daysUntil(s.deadline) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, limit);
}

// Token color for each status, so a status reads the same on every screen.
export const STATUS_COLOR = {
  Researching: 'gray', 'In progress': 'blue', Submitted: 'purple', Finalist: 'orange', Won: 'pink', 'Not selected': 'default',
};

export function downloadIcs(list) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const line = (s) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const events = list.map((s) => {
    const d = s.deadline.slice(0, 10).replace(/-/g, '');
    const next = isoDate(new Date(parseIso(s.deadline).getTime() + 86400000)).replace(/-/g, '');
    return ['BEGIN:VEVENT', `UID:${s.id}@scholarship-closet`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next}`,
      `SUMMARY:${line(`Scholarship due: ${s.name}`)}`, `DESCRIPTION:${line(`${s.url || ''}\n${s.requirements || ''}`)}`,
      'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY', 'DESCRIPTION:Scholarship due in 3 days', 'END:VALARM',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Scholarship due tomorrow', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Scholarship Closet//EN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'scholarship-deadlines.ics';
  a.click();
}

// The closet hangs submitted applications oldest first. Dress looks follow this order.
export function closetOrder(scholarships) {
  return scholarships.filter((s) => s.proofKey).sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)));
}
