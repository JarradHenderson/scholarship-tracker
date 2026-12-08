import { CONFIG } from '../config.js';
import { DEMO, session, call, login, uploadProof, proofUrl, resetDemo } from './api.js';
import { STATUSES, SUBMITTED, RULES, settingsMap, num, yes, confirmedWin, pendingWin } from './ledger.js';
import { dressSvg, dressStyle, emptyHanger, doodleFlower, styleNames } from './dresses.js';
import { QUOTES } from './quotes.js';

const app = document.getElementById('app');
const dlg = document.getElementById('dlg');
const state = {
  data: null,
  tab: location.hash.slice(1) || 'feed',
  month: firstOfMonth(new Date()),
  filter: 'All',
  quote: Math.floor(Math.random() * QUOTES.length),
  busy: false,
};

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n, cents = false) => (n == null ? '?' : Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: cents ? 2 : 0 }));
const todayIso = () => isoDate(new Date());
function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function firstOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function parseIso(s) { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); }
function daysUntil(iso) { if (!iso) return null; return Math.round((parseIso(iso) - parseIso(todayIso())) / 86400000); }
function fmtDate(iso, opts = { month: 'short', day: 'numeric' }) { if (!iso) return ''; return parseIso(iso).toLocaleDateString('en-US', opts); }
function fmtStamp(ts) { if (!ts) return ''; const d = new Date(ts); return Number.isNaN(d.getTime()) ? String(ts) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
const isAdmin = () => state.data?.me.role === 'admin';
const open = (s) => !SUBMITTED.includes(s.status);
const settings = () => settingsMap(state.data?.settings);
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

function toast(msg, kind = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast show ${kind}`;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.className = 'toast'; }, 3800);
}

async function run(fn, success) {
  if (state.busy) return;
  state.busy = true;
  document.body.classList.add('busy');
  try {
    const out = await fn();
    if (out && out.scholarships) state.data = out;
    if (success) toast(success, 'good');
    render();
    return out;
  } catch (e) {
    toast(e.message, 'bad');
    return null;
  } finally {
    state.busy = false;
    document.body.classList.remove('busy');
  }
}

// ---------- boot ----------
async function boot() {
  if (!session.user) return renderLogin();
  try {
    state.data = await call('GET', '/data');
  } catch (e) {
    app.innerHTML = `<div class="card error-card"><h2>Could not load the closet</h2><p>${esc(e.message)}</p><button class="btn" data-action="logout">Sign out</button></div>`;
    return;
  }
  render();
  celebrateNewDresses();
  setInterval(() => { state.quote = (state.quote + 1) % QUOTES.length; renderQuote(); }, 12000);
}

function celebrateNewDresses() {
  const approved = state.data.scholarships.filter((s) => s.approval === 'Approved').length;
  const key = `st-seen-${state.data.me.username}`;
  const seen = Number(localStorage.getItem(key) || approved);
  if (approved > seen && state.data.me.role === 'student') {
    toast(`${approved - seen} new dress${approved - seen > 1 ? 'es' : ''} in your closet!`, 'good');
    confetti();
  }
  localStorage.setItem(key, String(approved));
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    p.style.background = ['#E4007C', '#F7A8C8', '#C9A227', '#141414'][i % 4];
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3500);
}

// ---------- login ----------
function renderLogin() {
  app.innerHTML = `
  <div class="login">
    <div class="login-art">${dressSvg('login-dress', 'approved')}</div>
    <form class="card login-card" data-form="login">
      <p class="script">${esc(CONFIG.studentName)}'s</p>
      <h1 class="marker">Scholarship <span class="pink">Closet</span></h1>
      <p class="muted">Every application is a dress. Fill the closet, fund the dream.</p>
      <label>Username<input name="username" autocomplete="username" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" ${DEMO ? '' : 'required'}></label>
      <button class="btn primary" type="submit">Sign in</button>
      ${DEMO ? `<div class="demo-row"><span class="muted">Demo mode. Try it as:</span>
        <button type="button" class="btn ghost" data-action="demo-login" data-user="hendrix">${esc(CONFIG.studentName)}</button>
        <button type="button" class="btn ghost" data-action="demo-login" data-user="parent">A parent</button></div>` : ''}
    </form>
  </div>`;
}

// ---------- shell ----------
function render() {
  if (!state.data) return;
  const d = state.data;
  const approved = d.scholarships.filter((s) => s.approval === 'Approved').length;
  const pending = d.scholarships.filter((s) => s.approval === 'Pending' || pendingWin(s)).length;
  const tabs = [['feed', 'Feed'], ['calendar', 'Calendar'], ['closet', 'Closet'], ['scholarships', 'Scholarships'], ['money', 'Money'], ...(isAdmin() ? [['parents', `Parents${pending ? ` <b class="badge">${pending}</b>` : ''}`]] : [])];
  if (!tabs.some(([k]) => k === state.tab)) state.tab = 'feed';

  app.innerHTML = `
  <header class="top">
    <div class="brand">
      <span class="script brand-name">${esc(CONFIG.studentName)}'s</span>
      <span class="brand-line"><span class="marker brand-num pink">${approved}</span><span class="marker brand-word pink">Dresses</span></span>
      <span class="script brand-tag">always the applicant, soon the graduate</span>
    </div>
    <nav class="tabs" aria-label="Sections">
      ${tabs.map(([k, label]) => `<a href="#${k}" class="tab ${state.tab === k ? 'on' : ''}" data-tab="${k}">${label}</a>`).join('')}
    </nav>
    <div class="who">
      <span>${esc(d.me.name)}</span><span class="role">${d.me.role === 'admin' ? 'parent' : 'student'}</span>
      <button class="btn link" data-action="logout">Sign out</button>
    </div>
  </header>
  <section class="quote" id="quote"></section>
  ${DEMO ? `<div class="demo-banner">Demo mode with sample data. Nothing is saved to Google Sheets yet. <button class="btn link" data-action="reset-demo">Reset sample data</button></div>` : ''}
  <main>${{ feed: viewFeed, calendar: viewCalendar, closet: viewCloset, scholarships: viewScholarships, money: viewMoney, parents: viewParents }[state.tab]()}</main>
  <footer class="foot">${doodleFlower(18)} Original artwork. Quotes from <i>27 Dresses</i> (2008) are short excerpts for family fun.</footer>`;
  renderQuote();
}

function renderQuote() {
  const el = document.getElementById('quote');
  if (!el) return;
  const q = QUOTES[state.quote];
  el.innerHTML = `${doodleFlower(26)}<div><p class="q-line">“${esc(q.line)}” <span class="q-who">${esc(q.who)}</span></p><p class="q-note script">${esc(q.note)}</p></div>`;
  el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade');
}

// ---------- feed ----------
function timeAgo(ts) {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function dressState(s) {
  if (s.approval === 'Approved') return confirmedWin(s) ? 'won' : 'approved';
  return s.approval === 'Rejected' ? 'returned' : 'pending';
}

function cheersOf(s, key) {
  try { return (JSON.parse(s.cheers || '{}') || {})[key] || []; } catch { return []; }
}

function feedEvents() {
  const d = state.data;
  const who = CONFIG.studentName;
  const ev = [];
  for (const s of d.scholarships) {
    if (s.createdAt) ev.push({ key: 'added', date: s.createdAt, s, actor: s.createdBy || who });
    if (s.submittedAt && s.approval !== 'Approved') ev.push({ key: 'submitted', date: s.submittedAt, s, actor: who });
    if (s.approval === 'Approved' && s.approvedAt) ev.push({ key: 'approved', date: s.approvedAt, s, actor: s.approvedBy || 'A parent' });
    if (s.approval === 'Rejected') ev.push({ key: 'returned', date: s.updatedAt, s, actor: s.approvedBy || 'A parent' });
    if (s.finalistAt) ev.push({ key: 'finalist', date: s.finalistAt, s, actor: who });
    if (confirmedWin(s)) ev.push({ key: 'won', date: s.winConfirmedAt || s.wonAt, s, actor: s.winConfirmedBy || 'A parent' });
    if (s.status === 'Won' || s.winConfirm === 'Declined' || confirmedWin(s)) if (s.wonAt || s.winConfirm === 'Declined') ev.push({ key: 'claim', date: s.wonAt || s.updatedAt, s, actor: who });
  }
  for (const e of d.ledger) if (e.kind === 'challenge') ev.push({ key: 'bonus', date: e.date, e, actor: 'Mom and Dad' });
  const st = d.streak;
  if (st && st.current >= 2) {
    const last = d.scholarships.filter((s) => s.approval === 'Approved').map((s) => s.approvedAt).sort().pop();
    if (last) ev.push({ key: 'streak', date: last, actor: who });
  }
  return ev.filter((x) => x.date).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

const VERBS = {
  added: 'saved a scholarship',
  submitted: 'submitted an application',
  approved: 'approved a submission',
  returned: 'sent a submission back',
  finalist: 'is a finalist',
  won: 'confirmed a WIN',
  claim: 'reported a win',
  bonus: 'unlocked a bonus',
  streak: 'is on a streak',
};

function avatar(name) {
  const n = String(name || '?');
  const parent = /mom|dad|parent/i.test(n);
  return `<span class="avatar ${parent ? 'parent' : ''}">${parent ? esc(n.slice(0, 1).toUpperCase()) : dressMini()}</span>`;
}
function dressMini() {
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 9 Q20 7 25 9 L25 18 L32 33 Q20 36 8 33 L15 18 Z" fill="#E4007C" stroke="#141414" stroke-width="1.6" stroke-linejoin="round"/></svg>';
}

function postHtml(x) {
  const s = x.s;
  const gift = money(num(settings().giftPerSubmission));
  let body = '';
  let tag = '';
  if (x.key === 'added') {
    body = `<div class="post-card">
      <p class="post-title">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}</p>
      <div class="chips">${s.amount ? `<span class="chip-lg">${money(num(s.amount))}</span>` : ''}${s.deadline ? `<span class="chip-lg ${open(s) && daysUntil(s.deadline) <= 7 && daysUntil(s.deadline) >= 0 ? 'hot' : ''}">Due ${fmtDate(s.deadline)}</span>` : ''}${yes(s.local) ? '<span class="chip-lg">Local</span>' : ''}<span class="chip-lg">${esc(s.status)}</span></div>
      ${s.requirements ? `<p class="muted small">Needs: ${esc(s.requirements)}</p>` : ''}
    </div>`;
  } else if (x.key === 'claim') {
    const line = confirmedWin(s) ? `Confirmed by ${esc(s.winConfirmedBy || 'a parent')}.`
      : s.winConfirm === 'Declined' ? `Not confirmed yet${s.winNote ? `: \u201C${esc(s.winNote)}\u201D` : '.'}`
        : `Award of <b>${money(num(s.awardAmount || s.amount))}</b>. Waiting for a parent to confirm.`;
    tag = confirmedWin(s) ? 'Confirmed' : s.winConfirm === 'Declined' ? 'Not confirmed' : 'Needs confirming';
    body = `<div class="post-card dress-post claim">
      <button class="post-dress" data-action="edit" data-id="${s.id}" aria-label="Open ${esc(s.name)}">${dressSvg(s.id, dressState(s))}</button>
      <div><p class="post-title">${esc(s.name)}</p><p>${line}</p>
      ${pendingWin(s) && isAdmin() ? `<div class="post-actions"><button class="btn primary small" data-action="confirm-win" data-id="${s.id}">Confirm win</button><button class="btn ghost small" data-action="decline-win" data-id="${s.id}">Not yet</button></div>` : ''}
      </div></div>`;
  } else if (['submitted', 'approved', 'finalist', 'won', 'returned'].includes(x.key)) {
    const st = x.key === 'won' ? 'won' : x.key === 'submitted' ? dressState(s) : x.key === 'returned' ? 'returned' : dressState(s);
    const line = {
      submitted: s.approval === 'Approved' ? 'Proof checked and approved.' : s.approval === 'Rejected' ? 'Sent back for a fix.' : 'Proof uploaded. Waiting on a parent.',
      approved: `New dress in the closet: <b>${esc(dressStyle(s.id))}</b>. Plus a ${gift} graduation gift.`,
      returned: s.approvalNote ? `“${esc(s.approvalNote)}”` : 'Needs a new proof upload.',
      finalist: `Down to the final round. Finalist bonus: <span class="sealed">${isAdmin() ? money(num(settings().finalistBonus)) : 'sealed'}</span>`,
      won: `<span class="won-amt">${money(num(s.awardAmount || s.amount))}</span> toward ${esc(settings().goalName)}. Finally the bride.`,
    }[x.key];
    tag = { submitted: 'Submitted', approved: `+${gift}`, returned: 'Needs a fix', finalist: 'Finalist', won: 'Winner' }[x.key];
    body = `<div class="post-card dress-post ${x.key}">
      <button class="post-dress" data-action="edit" data-id="${s.id}" aria-label="Open ${esc(s.name)}">${dressSvg(s.id, st)}</button>
      <div><p class="post-title">${esc(s.name)}</p><p>${line}</p>
      ${x.key === 'submitted' && s.approval === 'Pending' && isAdmin() ? `<div class="post-actions"><button class="btn ghost small" data-action="view-proof" data-id="${s.id}">View proof</button><button class="btn primary small" data-action="approve" data-id="${s.id}">Approve</button><button class="btn ghost small" data-action="send-back" data-id="${s.id}">Send back</button></div>` : ''}
      ${x.key === 'returned' && !isAdmin() && s.approval === 'Rejected' ? `<div class="post-actions"><button class="btn primary small" data-action="proof" data-id="${s.id}">Upload new proof</button></div>` : ''}
      </div>
    </div>`;
  } else if (x.key === 'bonus') {
    tag = 'Bonus';
    body = `<div class="post-card bonus-post"><span class="seal big-seal">${x.e.amount == null ? '?' : '$'}</span><div><p class="post-title">${esc(x.e.label === 'Surprise bonus' ? 'Mystery bonus unlocked' : x.e.label)}</p><p>${x.e.amount == null ? 'Sealed until reveal day.' : `${money(x.e.amount, true)} from Mom and Dad.`} ${esc(x.e.scholarship || '')}</p></div></div>`;
  } else if (x.key === 'streak') {
    const st = state.data.streak;
    tag = 'Streak';
    body = `<div class="post-card"><p class="post-title">${st.current} weeks in a row</p>${streakStrip(st)}<p class="muted small">At least one approved submission every week. Best ever: ${st.best} weeks.</p></div>`;
  }
  const canCheer = !!s;
  const names = canCheer ? cheersOf(s, x.key) : [];
  const mine = names.includes(state.data.me.name);
  return `<article class="post p-${x.key}">
    <header class="post-head">${avatar(x.actor)}<div><b>${esc(x.actor)}</b> ${VERBS[x.key]}<div class="muted small">${timeAgo(x.date)}</div></div>${tag ? `<span class="post-tag t-${x.key}">${tag}</span>` : ''}</header>
    ${body}
    ${canCheer ? `<footer class="post-foot"><button class="cheer ${mine ? 'on' : ''}" data-action="cheer" data-id="${s.id}" data-event="${x.key}" aria-pressed="${mine}">${mine ? '♥' : '♡'} Cheer</button>${names.length ? `<span class="muted small">${esc(names.join(', '))} cheered</span>` : ''}</footer>` : ''}
  </article>`;
}

function streakStrip(st) {
  return `<div class="streak-strip" aria-label="Last 8 weeks">${st.recent.map((w) => `<span class="wk ${w.done ? 'done' : ''} ${w.current ? 'now' : ''}" title="Week of ${fmtDate(w.week)}"></span>`).join('')}</div>`;
}

function profileCard() {
  const d = state.data;
  const st = d.streak;
  const approved = d.scholarships.filter((s) => s.approval === 'Approved');
  const wins = d.scholarships.filter(confirmedWin).length;
  const grid = approved.slice().sort((a, b) => String(b.approvedAt).localeCompare(String(a.approvedAt))).slice(0, 6);
  const t = d.totals;
  return `<section class="card profile">
    <div class="profile-top">${avatar(CONFIG.studentName)}<div><p class="marker profile-name">${esc(CONFIG.studentName)}</p><p class="muted small">Always the applicant, soon the graduate</p></div></div>
    <div class="stats">
      <div><b>${approved.length}</b><span>dresses</span></div>
      <div><b>${st.current}</b><span>wk streak</span></div>
      <div><b>${wins}</b><span>wins</span></div>
    </div>
    <div class="mini-goal"><div class="mini-bar"><span style="width:${Math.max(t.pct, 0.8)}%"></span></div>
      <p class="small"><b>${money(t.total)}</b> of ${money(t.goal)} for ${esc(settings().goalName)}</p></div>
    <div class="streak-box ${st.thisWeekDone ? 'safe' : ''}">
      <p class="small"><b>${st.thisWeekDone ? 'This week is in.' : st.pendingThisWeek ? 'This week is waiting on approval.' : st.current ? `Submit by Sunday to keep your ${st.current}-week streak.` : 'Submit one this week to start a streak.'}</b></p>
      ${streakStrip(st)}
    </div>
    ${grid.length ? `<div class="profile-grid">${grid.map((s) => `<button data-action="edit" data-id="${s.id}" title="${esc(s.name)}">${dressSvg(s.id, dressState(s))}</button>`).join('')}</div>
    <a href="#closet" data-tab="closet" class="btn link">Open the closet</a>` : ''}
  </section>`;
}

function storiesRow() {
  const list = state.data.scholarships.filter((s) => open(s) && s.deadline && daysUntil(s.deadline) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 12);
  if (!list.length) return '';
  return `<section class="stories" aria-label="Upcoming deadlines">${list.map((s) => {
    const n = daysUntil(s.deadline);
    return `<button class="story ${n <= 3 ? 'urgent' : n <= 7 ? 'soon' : ''}" data-action="edit" data-id="${s.id}" title="${esc(s.name)}, due ${fmtDate(s.deadline)}">
      <span class="ring"><span class="story-in"><b>${n === 0 ? '!' : n}</b><i>${n === 0 ? 'today' : n === 1 ? 'day' : 'days'}</i></span></span>
      <span class="story-name">${esc(s.name)}</span></button>`;
  }).join('')}</section>`;
}

function composer() {
  return `<form class="card composer" data-form="extract">
    ${avatar(state.data.me.name)}
    <input name="url" type="url" placeholder="${isAdmin() ? 'Found one for her? Paste the link' : 'Found a scholarship? Paste the link'}" required aria-label="Scholarship link">
    <button class="btn primary" type="submit">Add</button>
    <button class="btn link" type="button" data-action="new">by hand</button>
  </form>`;
}

function miniCalendar() {
  const m = state.month;
  const start = new Date(m); start.setDate(1 - m.getDay());
  const byDay = {};
  for (const s of state.data.scholarships) if (s.deadline) (byDay[s.deadline.slice(0, 10)] ||= []).push(s);
  const today = todayIso();
  const nextDue = state.data.scholarships.filter((s) => open(s) && s.deadline && s.deadline >= today).map((s) => s.deadline.slice(0, 10)).sort()[0];
  const sel = state.selDay || nextDue || today;
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    if (i === 35 && d.getMonth() !== m.getMonth()) break;
    const iso = isoDate(d);
    const items = byDay[iso] || [];
    const hot = items.some((s) => open(s) && daysUntil(iso) >= 0 && daysUntil(iso) <= 7);
    cells += `<button class="mday ${d.getMonth() !== m.getMonth() ? 'out' : ''} ${iso === today ? 'today' : ''} ${iso === sel ? 'sel' : ''}" data-action="pick-day" data-day="${iso}">
      ${d.getDate()}${items.length ? `<i class="mdot ${hot ? 'hot' : items.every((s) => !open(s)) ? 'done' : ''}">${items.length > 1 ? items.length : ''}</i>` : ''}</button>`;
  }
  const picked = (byDay[sel] || []);
  return `<section class="card mini-cal">
    <div class="card-head"><h2 class="marker">Deadlines</h2>
      <div class="cal-nav"><button class="btn icon" data-action="month" data-step="-1" aria-label="Previous month">&lsaquo;</button><span class="cal-title">${m.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span><button class="btn icon" data-action="month" data-step="1" aria-label="Next month">&rsaquo;</button></div></div>
    <div class="mgrid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w) => `<span class="mwd">${w}</span>`).join('')}${cells}</div>
    <div class="mpicked"><p class="eyebrow">${fmtDate(sel, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      ${picked.length ? picked.map((s) => `<button class="btn link name" data-action="edit" data-id="${s.id}">${esc(s.name)}</button><span class="muted small"> ${esc(s.status)}</span>`).join('<br>') : '<span class="muted small">No deadlines this day.</span>'}</div>
    <div class="row-btns"><a href="#calendar" data-tab="calendar" class="btn ghost small">Full calendar</a><button class="btn ghost small" data-action="ics">Add to my phone</button></div>
  </section>`;
}

function viewFeed() {
  const d = state.data;
  const soon = d.scholarships.filter((s) => open(s) && s.deadline && daysUntil(s.deadline) >= 0 && daysUntil(s.deadline) <= 7)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const pending = d.scholarships.filter((s) => s.approval === 'Pending' || pendingWin(s));
  const events = feedEvents();
  const shown = events.slice(0, state.feedLimit || 25);
  return `
  ${soon.length ? `<div class="alert">${doodleFlower(22)}<div><b>${soon.length} deadline${soon.length > 1 ? 's' : ''} this week.</b> ${soon.map((s) => `${esc(s.name)} <span class="when">${whenText(s.deadline)}</span>`).join(' · ')}</div></div>` : ''}
  ${isAdmin() && pending.length ? `<a class="alert soft" href="#parents" data-tab="parents"><b>${pending.length} item${pending.length > 1 ? 's' : ''} waiting for you.</b> Approve submissions and confirm wins right in the feed or on the Parents tab.</a>` : ''}
  <div class="feed-layout">
    <aside class="side-left">${profileCard()}</aside>
    <section class="feed-col">
      ${storiesRow()}
      ${composer()}
      ${shown.length ? shown.map(postHtml).join('') : '<p class="card empty-note">Your feed starts with your first scholarship. Paste a link above.</p>'}
      ${events.length > shown.length ? '<button class="btn ghost full" data-action="more">Show older posts</button>' : ''}
    </section>
    <aside class="side-right">${miniCalendar()}${challengesCard(true)}</aside>
  </div>`;
}

function viewCalendar() {
  return `<div class="grid-cal">${calendarCard()}${upcomingCard()}</div>`;
}

function viewCloset() {
  return `${closetCard()}${goalCard()}`;
}

function whenText(iso) {
  const n = daysUntil(iso);
  if (n == null) return '';
  if (n === 0) return 'due today';
  if (n === 1) return 'due tomorrow';
  if (n < 0) return `${-n} day${n === -1 ? '' : 's'} ago`;
  return `in ${n} days`;
}

function goalCard() {
  const t = state.data.totals;
  const s = settings();
  const seg = (v) => (t.goal ? Math.max(0, (v / t.goal) * 100) : 0);
  return `
  <section class="card goal">
    <div class="goal-head">
      <div>
        <p class="eyebrow">The dream school</p>
        <h2 class="marker">${esc(s.goalName)}</h2>
        <p class="muted">${esc(s.goalNote)}: <b>${money(t.goal)}</b></p>
      </div>
      <div class="goal-total">
        <span class="marker big pink">${money(t.total)}</span>
        <span class="muted">${t.pct.toFixed(1)}% funded · ${money(t.remaining)} to go</span>
      </div>
    </div>
    <div class="bar" role="img" aria-label="${t.pct.toFixed(1)} percent of goal">
      <span class="seg award" style="width:${seg(t.awards)}%"></span>
      <span class="seg gift" style="width:${seg(t.gifts)}%"></span>
      <span class="seg bonus" style="width:${seg(t.bonuses)}%"></span>
      ${[25, 50, 75].map((m) => `<i class="tick" style="left:${m}%"></i>`).join('')}
    </div>
    <div class="breakdown">
      <span><i class="dot award"></i>Scholarship awards <b>${money(t.awards)}</b></span>
      <span><i class="dot gift"></i>Graduation gifts <b>${money(t.gifts)}</b></span>
      <span><i class="dot bonus"></i>Bonuses <b>${money(t.bonuses, true)}</b></span>
      ${t.surprise ? `<span class="surprise">+ ${t.surprise} surprise bonus${t.surprise > 1 ? 'es' : ''} sealed until reveal day</span>` : ''}
      <a href="#money" data-tab="money" class="btn link">See the accounting</a>
    </div>
  </section>`;
}

function calendarCard() {
  const m = state.month;
  const start = new Date(m); start.setDate(1 - m.getDay());
  const byDay = {};
  for (const s of state.data.scholarships) if (s.deadline) (byDay[s.deadline.slice(0, 10)] ||= []).push(s);
  const today = todayIso();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const iso = isoDate(d);
    const items = byDay[iso] || [];
    if (i === 35 && d.getMonth() !== m.getMonth()) break;
    cells += `<div class="day ${d.getMonth() !== m.getMonth() ? 'out' : ''} ${iso === today ? 'today' : ''} ${items.length ? 'has' : ''}">
      <span class="num">${d.getDate()}</span>
      ${items.map((s) => `<button class="chip ${open(s) ? (iso < today ? 'missed' : daysUntil(iso) <= 7 ? 'hot' : 'open') : 'done'}" data-action="edit" data-id="${s.id}" title="${esc(s.name)}">${esc(s.name)}</button>`).join('')}
    </div>`;
  }
  return `
  <section class="card calendar">
    <div class="card-head">
      <h2 class="marker">Deadlines</h2>
      <div class="cal-nav">
        <button class="btn icon" data-action="month" data-step="-1" aria-label="Previous month">&lsaquo;</button>
        <span class="cal-title">${m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        <button class="btn icon" data-action="month" data-step="1" aria-label="Next month">&rsaquo;</button>
        <button class="btn link" data-action="month" data-step="0">Today</button>
      </div>
    </div>
    <div class="cal-grid">
      ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w) => `<div class="wd">${w}</div>`).join('')}
      ${cells}
    </div>
    <div class="legend"><span><i class="chip hot"></i>Due within 7 days</span><span><i class="chip open"></i>Open</span><span><i class="chip done"></i>Submitted</span><span><i class="chip missed"></i>Passed, not submitted</span></div>
  </section>`;
}

function upcomingCard() {
  const list = state.data.scholarships.filter((s) => open(s) && s.deadline && daysUntil(s.deadline) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 7);
  return `
  <section class="card upcoming">
    <div class="card-head"><h2 class="marker">Next up</h2></div>
    ${list.length ? `<ol class="next-list">${list.map((s) => {
      const n = daysUntil(s.deadline);
      return `<li class="${n <= 3 ? 'urgent' : n <= 7 ? 'soon' : ''}">
        <div class="count"><b>${n}</b><span>day${n === 1 ? '' : 's'}</span></div>
        <div><button class="btn link name" data-action="edit" data-id="${s.id}">${esc(s.name)}</button>
        <span class="muted">${fmtDate(s.deadline, { weekday: 'short', month: 'short', day: 'numeric' })} · ${s.amount ? money(num(s.amount)) : 'amount TBD'} · ${esc(s.status)}</span></div>
      </li>`;
    }).join('')}</ol>` : '<p class="muted empty-note">No open deadlines. Add a scholarship to get started.</p>'}
    <button class="btn ghost full" data-action="ics">Add deadlines to my phone calendar</button>
  </section>`;
}

function closetCard() {
  const subs = state.data.scholarships.filter((s) => s.proofKey)
    .sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)));
  const slots = Math.max(27, subs.length + 3);
  const hangers = [];
  for (let i = 0; i < slots; i++) {
    const s = subs[i];
    if (!s) { hangers.push(`<div class="hanger">${emptyHanger()}<span class="tag empty-tag">#${i + 1}</span></div>`); continue; }
    const st = dressState(s);
    hangers.push(`<button class="hanger ${st}" data-action="edit" data-id="${s.id}" title="${esc(s.name)}">${dressSvg(s.id, st)}<span class="tag">${esc(s.name)}</span><span class="style-name">${esc(dressStyle(s.id, st))}</span>${s.status === 'Finalist' ? '<span class="ribbon">finalist</span>' : ''}${confirmedWin(s) ? '<span class="ribbon gold">won</span>' : pendingWin(s) ? '<span class="ribbon">won?</span>' : ''}</button>`);
  }
  const approved = subs.filter((s) => s.approval === 'Approved').length;
  return `
  <section class="card closet">
    <div class="card-head">
      <h2 class="marker">The closet</h2>
      <p class="muted">${approved} of 27 hangers filled. Each approved submission adds a dress and a ${money(num(settings().giftPerSubmission))} graduation gift. Dashed dresses are waiting on a parent's approval. A win turns into the bride's gown. Scroll the rail to see every hanger.</p>
      <p class="muted small">Styles to collect: ${styleNames().map(esc).join(', ')}.</p>
    </div>
    <div class="rail"><div class="rod"></div><div class="hangers">${hangers.join('')}</div></div>
  </section>`;
}

function challengesCard(compact = false) {
  const list = state.data.challenges.filter((c) => isAdmin() ? yes(c.active) : true);
  if (!list.length) return '';
  return `
  <section class="card">
    <div class="card-head"><h2 class="marker">Bonus challenges</h2>${isAdmin() ? '<a href="#parents" data-tab="parents" class="btn link">Manage</a>' : ''}</div>
    <div class="challenges ${compact ? 'compact' : ''}">${list.map((c) => `
      <div class="challenge ${c.earned ? 'earned' : ''} ${c.title === 'Mystery challenge' ? 'mystery' : ''}">
        <span class="seal">${c.earned ? '✓' : c.title === 'Mystery challenge' ? '?' : doodleFlower(22)}</span>
        <div><b>${esc(c.title)}</b>${isAdmin() && yes(c.hidden) ? ' <span class="pill">hidden from Hendrix</span>' : ''}
        <p class="muted">${esc(c.description)}</p>
        ${c.earned ? '<span class="pill pink">Earned</span>' : ''}</div>
      </div>`).join('')}</div>
  </section>`;
}

// ---------- scholarships ----------
function viewScholarships() {
  const all = state.data.scholarships;
  const counts = Object.fromEntries(STATUSES.map((s) => [s, all.filter((x) => x.status === s).length]));
  const list = all.filter((s) => state.filter === 'All' || s.status === state.filter)
    .sort((a, b) => (open(b) - open(a)) || String(a.deadline || '9999').localeCompare(String(b.deadline || '9999')));
  return `
  <section class="card add">
    <h2 class="marker">Track a new scholarship</h2>
    <form class="add-row" data-form="extract">
      <input name="url" type="url" placeholder="Paste the scholarship link here" required>
      <button class="btn primary" type="submit">Fill it in for me</button>
      <button class="btn ghost" type="button" data-action="new">Add by hand</button>
    </form>
    <p class="muted small">The link gets read for the name, sponsor, amount, deadline and requirements. You review everything before it saves.</p>
  </section>
  <div class="filters">
    ${['All', ...STATUSES].map((s) => `<button class="filter ${state.filter === s ? 'on' : ''}" data-action="filter" data-status="${s}">${s}${s === 'All' ? ` ${all.length}` : ` ${counts[s]}`}</button>`).join('')}
  </div>
  <section class="card table-card">
    ${list.length ? `<table class="tbl">
      <thead><tr><th>Scholarship</th><th>Amount</th><th>Deadline</th><th>Status</th><th>Proof</th><th></th></tr></thead>
      <tbody>${list.map(rowHtml).join('')}</tbody>
    </table>` : '<p class="muted empty-note">Nothing here yet.</p>'}
  </section>`;
}

function rowHtml(s) {
  const n = daysUntil(s.deadline);
  const urgent = open(s) && n != null && n >= 0 && n <= 7;
  const approval = !s.proofKey ? '<span class="muted">none</span>'
    : `<button class="btn link" data-action="view-proof" data-id="${s.id}">${esc(s.proofName || 'view')}</button>
       <span class="pill ${s.approval === 'Approved' ? 'green' : s.approval === 'Rejected' ? 'red' : 'amber'}">${s.approval === 'Rejected' ? 'Sent back' : esc(s.approval || 'Pending')}</span>
       ${s.approval === 'Rejected' && s.approvalNote ? `<div class="small muted">${esc(s.approvalNote)}</div>` : ''}`;
  return `<tr>
    <td><div class="s-name">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}${yes(s.local) ? ' <span class="pill">local</span>' : ''}</div>
      <div class="muted small">${esc(s.sponsor)}${s.requirements ? ` · ${esc(s.requirements)}` : ''}</div></td>
    <td>${s.status === 'Won' ? `<b class="pink">${money(num(s.awardAmount || s.amount))}</b>${pendingWin(s) ? '<div class="small muted">awaiting confirmation</div>' : ''}` : s.amount ? money(num(s.amount)) : '<span class="muted">TBD</span>'}</td>
    <td class="${urgent ? 'urgent-text' : ''}">${s.deadline ? `${fmtDate(s.deadline)}<div class="small">${open(s) ? whenText(s.deadline) : ''}</div>` : '<span class="muted">none</span>'}</td>
    <td><select data-action="status" data-id="${s.id}" class="status-select st-${slug(s.status)}">${STATUSES.map((x) => `<option ${x === s.status ? 'selected' : ''}>${x}</option>`).join('')}</select></td>
    <td>${approval}</td>
    <td><div class="actions">
      <button class="btn small ${s.proofKey && s.approval !== 'Rejected' ? 'ghost' : 'primary'}" data-action="proof" data-id="${s.id}">${s.proofKey ? 'Replace proof' : 'Upload proof'}</button>
      <button class="btn small ghost" data-action="edit" data-id="${s.id}">Edit</button>
    </div></td>
  </tr>`;
}

// ---------- money ----------
function viewMoney() {
  const { ledger, totals: t } = state.data;
  const family = ledger.filter((e) => e.source === 'Family' && e.amount != null).reduce((a, e) => a + e.amount, 0);
  return `
  ${goalCard()}
  <section class="card">
    <div class="card-head"><h2 class="marker">The accounting</h2></div>
    <div class="acct">
      <div><p class="eyebrow">From scholarship providers</p><p class="marker big">${money(t.awards)}</p><p class="muted small">Awards won. Paid by each sponsor, usually to the school.</p></div>
      <div><p class="eyebrow">From Mom and Dad</p><p class="marker big">${money(family, true)}</p><p class="muted small">Graduation gifts and bonuses. Paid after graduation.</p></div>
      <div><p class="eyebrow">Toward ${esc(settings().goalName)}</p><p class="marker big pink">${money(t.total)}</p><p class="muted small">${money(t.remaining)} left of ${money(t.goal)}.</p></div>
    </div>
    ${ledger.length ? `<table class="tbl ledger">
      <thead><tr><th>Date</th><th>Entry</th><th>Scholarship</th><th>Paid by</th><th class="r">Amount</th></tr></thead>
      <tbody>${ledger.slice().reverse().map((e) => `<tr>
        <td>${fmtStamp(e.date)}</td><td>${esc(e.label)}</td><td>${esc(e.scholarship)}</td>
        <td>${e.source === 'Family' ? 'Mom and Dad' : 'Scholarship sponsor'}</td>
        <td class="r">${e.amount == null ? '<span class="pill pink">sealed</span>' : money(e.amount, true)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="4">Total counted toward the goal</td><td class="r"><b>${money(t.total, true)}</b></td></tr></tfoot>
    </table>` : '<p class="muted empty-note">No money yet. Your first approved submission adds a graduation gift.</p>'}
  </section>`;
}

// ---------- parents ----------
function viewParents() {
  const d = state.data;
  const s = settings();
  const pending = d.scholarships.filter((x) => x.approval === 'Pending');
  const wins = d.scholarships.filter(pendingWin);
  if (!state.logins && !state.loginsLoading) loadLogins();
  return `
  <section class="card">
    <div class="card-head"><h2 class="marker">Confirm wins</h2><p class="muted">A win counts toward the goal and triggers bonuses only after a parent confirms it.</p></div>
    ${wins.length ? `<ul class="approvals">${wins.map((x) => `<li>
      <div><b>${esc(x.name)}</b><div class="muted small">Reported ${fmtStamp(x.wonAt)} · award ${money(num(x.awardAmount || x.amount))}</div></div>
      <button class="btn primary small" data-action="confirm-win" data-id="${x.id}">Confirm win</button>
      <button class="btn ghost small" data-action="decline-win" data-id="${x.id}">Not yet</button>
    </li>`).join('')}</ul>` : '<p class="muted empty-note">No wins waiting.</p>'}
  </section>

  <section class="card">
    <div class="card-head"><h2 class="marker">Approve submissions</h2><p class="muted">Check the proof. Approval adds the dress and the ${money(num(s.giftPerSubmission))} gift.</p></div>
    ${pending.length ? `<ul class="approvals">${pending.map((x) => `<li>
      <div><b>${esc(x.name)}</b><div class="muted small">Submitted ${fmtStamp(x.submittedAt)} · deadline ${fmtDate(x.deadline) || 'none'}</div></div>
      <button class="btn ghost small" data-action="view-proof" data-id="${x.id}">View proof</button>
      <button class="btn primary small" data-action="approve" data-id="${x.id}">Approve</button>
      <button class="btn ghost small" data-action="send-back" data-id="${x.id}">Send back</button>
    </li>`).join('')}</ul>` : '<p class="muted empty-note">All caught up.</p>'}
  </section>

  <section class="card">
    <div class="card-head"><h2 class="marker">Rewards</h2><p class="muted">Values marked hidden stay sealed for Hendrix until you turn on the reveal.</p></div>
    <form class="settings" data-form="settings">
      <label>Gift per approved submission ($)<input name="giftPerSubmission" type="number" min="0" step="1" value="${esc(s.giftPerSubmission)}"></label>
      <label>Finalist bonus ($) <span class="pill">hidden</span><input name="finalistBonus" type="number" min="0" step="1" value="${esc(s.finalistBonus)}"></label>
      <label>Win bonus (% of award) <span class="pill">hidden</span><input name="winBonusPercent" type="number" min="0" step="0.5" value="${esc(s.winBonusPercent)}"></label>
      <label>Goal ($)<input name="goal" type="number" min="0" step="1" value="${esc(s.goal)}"></label>
      <label class="check"><input type="checkbox" name="revealBonuses" ${yes(s.revealBonuses) ? 'checked' : ''}> Reveal hidden bonuses to Hendrix</label>
      <button class="btn primary" type="submit">Save rewards</button>
    </form>
  </section>

  <section class="card">
    <div class="card-head"><h2 class="marker">Bonus challenges</h2><p class="muted">Each one pays once, counting only results after you create it.</p></div>
    <form class="challenge-form" data-form="challenge">
      <label>Title<input name="title" required placeholder="Next win gets a 20% boost"></label>
      <label>Rule<select name="rule">${Object.entries(RULES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
      <label>N<input name="n" type="number" min="1" value="1"></label>
      <label>Bonus<input name="value" type="number" min="0" step="0.5" required placeholder="20"></label>
      <label>Type<select name="valueType"><option value="dollars">dollars</option><option value="percent">% of award(s)</option></select></label>
      <label class="wide">What Hendrix sees<input name="description" placeholder="Mom and Dad add 20% on top of your next win."></label>
      <label class="check"><input type="checkbox" name="hidden" checked> Keep it a mystery</label>
      <button class="btn primary" type="submit">Add challenge</button>
    </form>
    <ul class="challenge-admin">${d.challenges.map((c) => `<li class="${yes(c.active) ? '' : 'off'}">
      <div><b>${esc(c.title)}</b> ${c.earned ? '<span class="pill pink">earned</span>' : ''} ${yes(c.hidden) ? '<span class="pill">mystery</span>' : ''}
      <div class="muted small">${esc(RULES[c.rule] || c.rule)}${num(c.n) > 1 ? ` (N=${esc(c.n)})` : ''} · ${c.valueType === 'percent' ? `${esc(c.value)}%` : money(num(c.value))} · since ${fmtStamp(c.createdAt)}</div></div>
      <button class="btn ghost small" data-action="ch-toggle" data-id="${c.id}" data-field="hidden">${yes(c.hidden) ? 'Show to Hendrix' : 'Make mystery'}</button>
      <button class="btn ghost small" data-action="ch-toggle" data-id="${c.id}" data-field="active">${yes(c.active) ? 'Pause' : 'Resume'}</button>
      <button class="btn ghost small" data-action="ch-delete" data-id="${c.id}">Delete</button>
    </li>`).join('')}</ul>
  </section>
  ${signInsCard()}`;
}

async function loadLogins() {
  state.loginsLoading = true;
  try {
    state.logins = (await call('GET', '/logins')).logins;
  } catch (e) {
    state.logins = [];
    state.loginsError = e.message;
  }
  state.loginsLoading = false;
  if (state.tab === 'parents') render();
}

function signInsCard() {
  const list = state.logins;
  const fails = (list || []).filter((l) => l.result !== 'signed in').length;
  const last = {};
  for (const l of list || []) if (l.result === 'signed in' && !last[l.username]) last[l.username] = l;
  return `<section class="card">
    <div class="card-head"><h2 class="marker">Sign-ins</h2>
      <p class="muted">Every sign-in attempt, newest first. ${fails ? `<b>${fails} failed attempt${fails > 1 ? 's' : ''}</b> in this list.` : ''}</p>
      <button class="btn link" data-action="refresh-logins">Refresh</button></div>
    ${!list ? '<p class="muted empty-note">Loading...</p>' : state.loginsError ? `<p class="muted">${esc(state.loginsError)}</p>` : `
    ${Object.keys(last).length ? `<div class="chips">${Object.values(last).map((l) => `<span class="chip-lg">${esc(l.name || l.username)}: last in ${esc(timeAgo(l.at))}</span>`).join('')}</div>` : ''}
    ${list.length ? `<div class="table-card scroll"><table class="tbl">
      <thead><tr><th>When</th><th>Who</th><th>Result</th><th>Device</th><th>IP</th></tr></thead>
      <tbody>${list.slice(0, state.loginsLimit || 50).map((l) => `<tr>
        <td>${esc(new Date(l.at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</td>
        <td>${esc(l.name || l.username)}${l.role ? ` <span class="pill">${l.role === 'admin' ? 'parent' : 'student'}</span>` : ''}</td>
        <td>${l.result === 'signed in' ? '<span class="pill green">signed in</span>' : `<span class="pill red">${esc(l.result)}</span>`}</td>
        <td>${esc(l.device)}</td><td class="muted small">${esc(l.ip)}</td></tr>`).join('')}</tbody>
    </table></div>
    ${list.length > (state.loginsLimit || 50) ? '<button class="btn ghost full" data-action="more-logins">Show more</button>' : ''}` : '<p class="muted empty-note">No sign-ins recorded yet.</p>'}`}
  </section>`;
}

// ---------- dialogs ----------
function showDialog(html) {
  dlg.innerHTML = `<button class="btn icon close" data-action="close" aria-label="Close">&times;</button>${html}`;
  if (!dlg.open) dlg.showModal();
}

function scholarshipForm(s = {}, title = 'Scholarship') {
  showDialog(`
  <form data-form="scholarship" data-id="${esc(s.id || '')}" class="form">
    <h2 class="marker">${esc(title)}</h2>
    ${s.fetchNote ? `<p class="note">${esc(s.fetchNote)}</p>` : ''}
    <label>Name<input name="name" required value="${esc(s.name)}"></label>
    <div class="two">
      <label>Sponsor<input name="sponsor" value="${esc(s.sponsor)}"></label>
      <label>Amount ($)<input name="amount" inputmode="decimal" value="${esc(s.amount)}"></label>
    </div>
    <div class="two">
      <label>Deadline<input name="deadline" type="date" value="${esc(String(s.deadline || '').slice(0, 10))}"></label>
      <label>Status<select name="status">${STATUSES.map((x) => `<option ${x === (s.status || 'Researching') ? 'selected' : ''} ${SUBMITTED.includes(x) && !s.proofKey ? 'disabled' : ''}>${x}</option>`).join('')}</select></label>
    </div>
    <label>Link<input name="url" type="url" value="${esc(s.url)}"></label>
    <label>Requirements<input name="requirements" value="${esc(s.requirements)}" placeholder="essay, transcript, recommendation"></label>
    <label class="check"><input type="checkbox" name="local" ${yes(s.local) ? 'checked' : ''}> Local scholarship</label>
    ${s.status === 'Won' ? `<label>Award received ($)<input name="awardAmount" inputmode="decimal" value="${esc(s.awardAmount)}"></label>` : ''}
    <label>Notes<textarea name="notes" rows="2">${esc(s.notes)}</textarea></label>
    ${!s.proofKey && s.id ? '<p class="muted small">To mark it Submitted, upload proof from the Scholarships list.</p>' : ''}
    <div class="dlg-actions">
      ${s.id && (isAdmin() || s.approval !== 'Approved') ? '<button type="button" class="btn link danger" data-action="delete" data-id="' + esc(s.id) + '">Delete</button>' : ''}
      <span class="grow"></span>
      ${s.id ? `<button type="button" class="btn ghost" data-action="proof" data-id="${esc(s.id)}">${s.proofKey ? 'Replace proof' : 'Upload proof'}</button>` : ''}
      <button class="btn primary" type="submit">Save</button>
    </div>
  </form>`);
}

function proofDialog(s) {
  showDialog(`
  <form data-form="proof" data-id="${s.id}" class="form">
    <h2 class="marker">Proof of submission</h2>
    <p><b>${esc(s.name)}</b></p>
    <p class="muted">Upload a screenshot, confirmation email or PDF that shows the application went in. A parent approves it, then the dress goes in your closet.</p>
    <label class="drop"><input type="file" name="file" accept="image/*,application/pdf,.eml,.msg" required><span>Choose a file</span></label>
    <div class="dlg-actions"><span class="grow"></span><button class="btn primary" type="submit">Upload</button></div>
  </form>`);
}

function wonDialog(s) {
  showDialog(`
  <form data-form="won" data-id="${s.id}" class="form">
    <h2 class="marker pink">She won!</h2>
    <p><b>${esc(s.name)}</b></p>
    <label>Award amount received ($)<input name="awardAmount" inputmode="decimal" required value="${esc(s.awardAmount || s.amount)}"></label>
    <div class="dlg-actions"><span class="grow"></span><button class="btn primary" type="submit">Mark as won</button></div>
  </form>`);
}

function sendBackDialog(s) {
  showDialog(`
  <form data-form="send-back" data-id="${s.id}" class="form">
    <h2 class="marker">Send back</h2>
    <p>Tell ${esc(CONFIG.studentName)} what to fix for <b>${esc(s.name)}</b>. The gift does not count until a new proof is approved.</p>
    <label>Note<textarea name="note" rows="3" required placeholder="Screenshot doesn't show the confirmation number."></textarea></label>
    <div class="dlg-actions"><span class="grow"></span><button class="btn primary" type="submit">Send back</button></div>
  </form>`);
}

function declineWinDialog(s) {
  showDialog(`
  <form data-form="decline-win" data-id="${s.id}" class="form">
    <h2 class="marker">Not confirmed yet</h2>
    <p>Tell ${esc(CONFIG.studentName)} what you need to confirm <b>${esc(s.name)}</b>, like the award letter. The status goes back to ${s.finalistAt ? 'Finalist' : 'Submitted'} until she reports it again.</p>
    <label>Note<textarea name="note" rows="3" required placeholder="Please upload the award letter or email."></textarea></label>
    <div class="dlg-actions"><span class="grow"></span><button class="btn primary" type="submit">Send note</button></div>
  </form>`);
}

function downloadIcs() {
  const list = state.data.scholarships.filter((s) => open(s) && s.deadline && daysUntil(s.deadline) >= 0);
  if (!list.length) return toast('No open deadlines to export.');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const line = (s) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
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
  toast(`Exported ${list.length} deadline${list.length > 1 ? 's' : ''} with reminders 3 days and 1 day before.`, 'good');
}

// ---------- events ----------
const byId = (id) => state.data.scholarships.find((s) => s.id === id);

document.addEventListener('click', async (e) => {
  const tabEl = e.target.closest('[data-tab]');
  if (tabEl) { e.preventDefault(); state.tab = tabEl.dataset.tab; history.replaceState(null, '', `#${state.tab}`); render(); window.scrollTo({ top: 0 }); return; }
  const el = e.target.closest('[data-action]');
  if (!el || el.tagName === 'SELECT') return;
  const { action, id } = el.dataset;
  const s = id ? byId(id) : null;
  switch (action) {
    case 'demo-login': await login(el.dataset.user, 'demo'); return boot();
    case 'logout': session.clear(); state.data = null; state.logins = null; state.loginsError = ''; return renderLogin();
    case 'reset-demo': resetDemo(); return run(() => call('GET', '/data'), 'Sample data reset.');
    case 'month': {
      const step = Number(el.dataset.step);
      state.month = step === 0 ? firstOfMonth(new Date()) : new Date(state.month.getFullYear(), state.month.getMonth() + step, 1);
      return render();
    }
    case 'refresh-logins': state.logins = null; state.loginsError = ''; return render();
    case 'more-logins': state.loginsLimit = (state.loginsLimit || 50) + 50; return render();
    case 'pick-day': state.selDay = el.dataset.day; return render();
    case 'more': state.feedLimit = (state.feedLimit || 25) + 25; return render();
    case 'cheer': return run(() => call('POST', `/scholarships/${id}/cheer`, { event: el.dataset.event }));
    case 'filter': state.filter = el.dataset.status; return render();
    case 'new': return scholarshipForm({}, 'Add a scholarship');
    case 'edit': return s && scholarshipForm(s, s.name);
    case 'proof': return s && proofDialog(s);
    case 'close': return dlg.close();
    case 'ics': return downloadIcs();
    case 'view-proof': {
      const url = await proofUrl(s).catch((err) => { toast(err.message, 'bad'); return null; });
      if (url) window.open(url, '_blank', 'noopener'); else if (DEMO) toast('Sample proof files are placeholders in demo mode.');
      return;
    }
    case 'approve': return run(() => call('PATCH', `/scholarships/${id}`, { approval: 'Approved', approvalNote: '' }), 'Approved. A new dress is in the closet.');
    case 'send-back': return sendBackDialog(s);
    case 'confirm-win': {
      const out = await run(() => call('PATCH', `/scholarships/${id}`, { winConfirm: 'Confirmed' }), 'Win confirmed. The award now counts toward the goal.');
      if (out) confetti();
      return;
    }
    case 'decline-win': return declineWinDialog(s);
    case 'delete':
      if (!window.confirm(`Delete ${s.name}?`)) return;
      dlg.close();
      return run(() => call('DELETE', `/scholarships/${id}`), 'Deleted.');
    case 'ch-toggle': {
      const c = state.data.challenges.find((x) => x.id === id);
      return run(() => call('PATCH', `/challenges/${id}`, { [el.dataset.field]: yes(c[el.dataset.field]) ? 'no' : 'yes' }), 'Challenge updated.');
    }
    case 'ch-delete':
      if (!window.confirm('Delete this challenge? Any bonus it earned is removed too.')) return;
      return run(() => call('DELETE', `/challenges/${id}`), 'Challenge deleted.');
    default:
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.action !== 'status') return;
  const s = byId(el.dataset.id);
  const status = el.value;
  if (SUBMITTED.includes(status) && !s.proofKey) {
    el.value = s.status;
    toast('Upload proof of submission first.');
    return proofDialog(s);
  }
  if (status === 'Won') { el.value = s.status; return wonDialog(s); }
  return run(() => call('PATCH', `/scholarships/${s.id}`, { status }), status === 'Finalist' ? 'Finalist! That earns a bonus.' : 'Status updated.');
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  const id = form.dataset.id;
  switch (form.dataset.form) {
    case 'login':
      try { await login(f.username, f.password); boot(); } catch (err) { toast(err.message, 'bad'); }
      return;
    case 'extract': {
      const out = await run(() => call('POST', '/extract', { url: f.url }));
      if (!out) return;
      const note = out.demo ? 'Demo mode fills in sample values. Once the backend is live, the real page is read.'
        : out.fetched === false ? 'That site blocked the automatic read. Fill in what you can.'
          : 'Filled in from the page. Check every field before saving.';
      return scholarshipForm({ ...out, fetchNote: note }, 'Add a scholarship');
    }
    case 'scholarship': {
      const body = { ...f, local: f.local ? 'yes' : 'no' };
      dlg.close();
      return run(() => (id ? call('PATCH', `/scholarships/${id}`, body) : call('POST', '/scholarships', body)), id ? 'Saved.' : 'Added to your list.');
    }
    case 'proof': {
      const file = form.querySelector('input[type=file]').files[0];
      if (!file) return;
      if (file.size > 15 * 1024 * 1024) return toast('Please keep proof files under 15 MB.', 'bad');
      dlg.close();
      return run(() => uploadProof(id, file), 'Proof uploaded. Waiting for a parent to approve.');
    }
    case 'won':
      dlg.close();
      await run(() => call('PATCH', `/scholarships/${id}`, { status: 'Won', awardAmount: f.awardAmount }), isAdmin() ? 'Win confirmed. The award counts toward the goal.' : 'Congratulations! Sent to Mom and Dad to confirm.');
      return confetti();
    case 'send-back':
      dlg.close();
      return run(() => call('PATCH', `/scholarships/${id}`, { approval: 'Rejected', approvalNote: f.note }), 'Sent back with your note.');
    case 'decline-win':
      dlg.close();
      return run(() => call('PATCH', `/scholarships/${id}`, { winConfirm: 'Declined', winNote: f.note }), 'Sent back with your note.');
    case 'settings':
      return run(() => call('PATCH', '/settings', { ...f, revealBonuses: f.revealBonuses ? 'yes' : 'no' }), 'Rewards saved.');
    case 'challenge':
      return run(() => call('POST', '/challenges', { ...f, hidden: f.hidden ? 'yes' : 'no' }), 'Challenge added.');
    default:
  }
});

dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t && t !== state.tab) { state.tab = t; render(); } });

boot();
