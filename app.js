'use strict';

/* =========================================================
   Last Call — clickable MVP prototype
   Everything is client-side; data lives in localStorage.
   ========================================================= */

/* ---------- constants ---------- */
const STORE_KEY = 'lastcall-prototype-v1';
const DAY = 86400000;
const HOUR = 3600000;
const AREAS = ['North Campus', 'West Campus', 'Central Campus', 'Collegetown', 'Fall Creek', 'Cayuga Heights'];
const PLACEHOLDERS = [
  ['🍝', '#FFE9A8'], ['🥫', '#F8D3BF'], ['🍚', '#EEF1E6'], ['🥛', '#D6E8F7'], ['🥣', '#F3E3C8'],
  ['🥜', '#F1DDBE'], ['🧃', '#DDEFD9'], ['🍜', '#FCE3CC'], ['🍞', '#F4E6CF'], ['🥤', '#DCEAF5'],
];
const PRICE_FILTERS = [['any', 'Any price'], ['free', 'Free'], ['2', 'Under $2'], ['5', 'Under $5']];
const REPORT_REASONS = ['Item was opened or past its date', 'Not as described', 'No-show at pickup', 'Unsafe or inappropriate', 'Something else'];
const STATUS = {
  available: ['Available', 's-available'],
  pending: ['Pending', 's-pending'],
  reserved: ['Reserved', 's-reserved'],
  completed: ['Completed', 's-completed'],
  expired: ['Expired', 's-expired'],
  removed: ['Removed', 's-expired'],
};
const USER_COLORS = ['#FFC400', '#A3D3A8', '#6AA8DB', '#D3B68A', '#F6B48A'];
const BOT_CHAT = [
  'Sounds good!',
  'Perfect — see you then. I\'ll bring it in a tote bag.',
  'Works for me 👍',
  'I\'m here! Wearing a navy jacket.',
  'No rush, take your time.',
];

const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M3.5 8L12 4l8.5 4v8.5L12 20.5 3.5 16.5z"/><path d="M3.5 8L12 12l8.5-4M12 12v8.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
  basket: '<svg viewBox="0 0 24 24"><path d="M3 10h18l-2 10H5z"/><path d="M8 10l3-6M16 10l-3-6M9 14v3M12 14v3M15 14v3"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  list: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

/* ---------- helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const dateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dateStr(d); };
const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysUntil = (s) => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((parseDate(s) - t) / DAY); };
const fmtDate = (s, year) => parseDate(s).toLocaleDateString('en-US', year ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' });
const fmtPrice = (p) => (p === 0 ? 'Free' : '$' + p.toFixed(2).replace(/\.00$/, ''));
const firstName = (u) => (u ? u.name.split(' ')[0] : 'Someone');
const initials = (u) => (u ? u.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '?');
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function untilText(s) {
  const n = daysUntil(s);
  if (n < 0) return 'date passed';
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n < 60) return `in ${n} days`;
  const mo = Math.round(n / 30);
  return mo < 12 ? `in ${mo} months` : 'in 1+ year';
}
function ago(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}
const clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

/* ---------- seed data ---------- */
function seed() {
  const now = Date.now();
  const users = [
    { id: 'u-maya', name: 'Maya Chen', email: 'mc482@cornell.edu', area: 'Collegetown', color: '#A3D3A8', bot: true },
    { id: 'u-jordan', name: 'Jordan Price', email: 'jp229@cornell.edu', area: 'North Campus', color: '#6AA8DB', bot: true },
    { id: 'u-sam', name: 'Sam Okafor', email: 'so77@cornell.edu', area: 'West Campus', color: '#FFC400', bot: true },
    { id: 'u-priya', name: 'Priya Kapoor', email: 'pk354@cornell.edu', area: 'Central Campus', color: '#D3B68A', bot: true },
  ];
  let n = 0;
  const L = (sellerId, name, price, days, area, ph, notes, hoursAgo, extra = {}) => ({
    id: 'l' + ++n, sellerId, name, price, bestBy: addDays(days), condition: 'Unopened, packaged', area,
    photo: null, emoji: PLACEHOLDERS[ph][0], bg: PLACEHOLDERS[ph][1], notes,
    status: 'available', buyerId: null, sellerDone: false, buyerDone: false,
    createdAt: now - hoursAgo * HOUR, ...extra,
  });
  const listings = [
    L('u-maya', 'Penne pasta, 1 lb box', 0, 210, 'Collegetown', 0, 'Bought a 2-pack and only need one. Box is still sealed.', 1),
    L('u-jordan', 'Oat milk, 64 oz carton', 2.5, 9, 'North Campus', 3, 'Shelf-stable carton, never opened.', 3),
    L('u-sam', 'Black beans, 2 cans', 1.5, 420, 'West Campus', 1, '', 6),
    L('u-priya', 'Jasmine rice, 2 lb bag', 3, 240, 'Central Campus', 2, 'Bought the big bag so this one is extra.', 9),
    L('u-maya', 'Honey almond granola', 2, 45, 'Collegetown', 4, '', 20, { status: 'pending', buyerId: 'u-jordan', claimedAt: now - 2 * HOUR }),
    L('u-jordan', 'Flour tortillas (10 ct)', 1, 6, 'North Campus', 8, 'Best by next week — use soon!', 26),
    L('u-sam', 'Creamy peanut butter, 16 oz', 2, 150, 'West Campus', 5, 'Safety seal intact.', 30),
    L('u-priya', 'Sparkling water, 8-pack', 0, 90, 'Central Campus', 9, 'Lime flavor, not my thing.', 34),
    L('u-sam', 'Apple juice boxes (6)', 1.5, 30, 'Collegetown', 6, '', 48),
    L('u-jordan', 'Instant ramen, 5-pack', 0, 180, 'Fall Creek', 7, 'Spicy chicken flavor.', 52),
    L('u-priya', 'Whole wheat bread, sealed', 1, 4, 'Cayuga Heights', 8, 'Bought two loaves by accident.', 60),
    L('u-maya', 'Canned chickpeas', 1, 300, 'Collegetown', 1, '', 100, { status: 'completed', buyerId: 'u-sam', sellerDone: true, buyerDone: true, completedAt: now - 70 * HOUR }),
    L('u-sam', 'Pasta sauce jar', 0, 120, 'West Campus', 1, '', 130, { status: 'completed', buyerId: 'u-priya', sellerDone: true, buyerDone: true, completedAt: now - 110 * HOUR }),
  ];
  const events = listings.map((l) => ({ type: 'listed', t: l.createdAt }));
  const ev = (type, h) => events.push({ type, t: now - h * HOUR });
  ev('claimed', 96); ev('accepted', 90); ev('completed', 70);
  ev('claimed', 125); ev('accepted', 120); ev('completed', 110);
  ev('claimed', 80); ev('declined', 78);
  ev('claimed', 60); ev('accepted', 55); ev('canceled', 40);
  ev('claimed', 2);
  return { users, me: null, listings, messages: {}, reports: [], events, simulate: true };
}

/* ---------- state ---------- */
let S = load() || seed();
function load() {
  try { const raw = localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked: keep running in memory */ }
}

const ui = {
  view: 'browse', id: null, back: 'browse', tab: 'buying',
  q: '', price: 'any', area: 'all', sort: 'new',
  signin: { step: 'email', email: '', code: '' },
  draft: { photo: null, ph: null },
  sheet: null, typing: null, toast: null,
};

const me = () => S.users.find((u) => u.id === S.me) || null;
const user = (id) => S.users.find((u) => u.id === id);
const getL = (id) => S.listings.find((l) => l.id === id);
const chatKey = (l) => `${l.id}:${l.buyerId}`;
const log = (type) => S.events.push({ type, t: Date.now() });
const isBot = (id) => !!user(id)?.bot && id !== S.me;

/* ---------- small render pieces ---------- */
const avatar = (u, cls = '') => `<span class="avatar ${cls}" style="background:${u?.color || '#ddd'}">${esc(initials(u))}</span>`;
const pill = (status) => `<span class="status ${STATUS[status][1]}">${STATUS[status][0]}</span>`;
const photo = (l) => (l.photo ? `<img src="${l.photo}" alt="">` : esc(l.emoji));
const thumb = (l, cls = 'thumb') => `<div class="${cls}" style="background:${l.bg || '#eee'}">${photo(l)}</div>`;

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  ui.toast = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast = null; const t = $('.toast'); if (t) t.remove(); }, 2800);
  const old = $('.toast'); if (old) old.remove();
  $('#app').insertAdjacentHTML('beforeend', `<div class="toast" role="status">${esc(msg)}</div>`);
}

/* =========================================================
   VIEWS
   ========================================================= */
function render() {
  const app = $('#app');
  const u = me();
  const draftMsg = $('.composer input')?.value || '';
  const chatFocused = document.activeElement?.matches?.('.composer input');
  let html;
  if (!u) html = viewSignIn();
  else {
    const views = { browse: viewBrowse, detail: viewDetail, sell: viewSell, activity: viewActivity, chat: viewChat, profile: viewProfile };
    html = (views[ui.view] || viewBrowse)();
    if (!['detail', 'chat'].includes(ui.view)) html += tabbar();
  }
  app.innerHTML = html + viewSheet() + (ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : '');
  renderDemo();
  const msgs = $('.msgs'); if (msgs) msgs.parentElement.scrollTop = 1e6;
  const ci = $('.composer input');
  if (ci) { if (draftMsg) ci.value = draftMsg; if (chatFocused) ci.focus(); }
}

// Background updates (simulated students) must not wipe a half-filled form or open sheet.
function refresh() {
  if (ui.view === 'sell' || ui.sheet) {
    const nav = $('.tabbar'); if (nav) nav.outerHTML = tabbar();
    renderDemo();
  } else render();
}

function go(view, id = null) {
  if (view === 'detail' || view === 'chat') ui.back = ui.view === 'detail' || ui.view === 'chat' ? ui.back : ui.view;
  ui.view = view; ui.id = id; ui.sheet = null;
  render();
  const c = $('.content'); if (c && view !== 'chat') c.scrollTop = 0;
}

/* ---------- sign in (FR-01) ---------- */
function viewSignIn() {
  const s = ui.signin;
  const art = `
    <div class="brand-art" aria-hidden="true">
      <div class="sun"></div><div class="blob"></div>
      <svg class="bag" viewBox="0 0 160 170" style="width:150px;height:160px;fill:none;stroke:#23418a;stroke-width:3">
        <rect x="40" y="10" width="26" height="90" rx="13" transform="rotate(-22 53 55)" fill="#F3DFBB"/>
        <path d="M44 30l8 8M48 48l8 8M52 66l8 8" transform="rotate(-22 53 55)"/>
        <ellipse cx="88" cy="48" rx="18" ry="40" fill="#8FC490"/><path d="M88 12v76"/>
        <path d="M118 8c-2 16 0 30 4 36M124 6c0 14 2 28 2 38M130 10c-2 12-2 24-4 34" stroke="#2f7a3a"/>
        <path d="M114 44h24l-10 50h-6z" fill="#EE7329"/>
        <circle cx="30" cy="80" r="16" fill="#EE7329"/><path d="M26 64c4-4 10-3 12 0" fill="#A3D3A8"/>
        <path d="M36 80h100l4 84H32z" fill="#D3B68A"/><path d="M36 80h100v12H36z" fill="#C4A574"/><path d="M86 80v84" stroke-width="1.5" opacity=".5"/>
        <rect x="56" y="112" width="60" height="28" rx="6" fill="#fff"/>
        <text x="86" y="131" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="11" fill="#23418a" stroke="none">LAST CALL</text>
      </svg><div class="coin">$0</div><div class="pickup">PICKUP</div>
    </div>
    <h1 class="wordmark">LAST<br>CALL</h1>
    <p class="tagline">Campus grocery marketplace</p>`;
  if (s.step === 'email') {
    return `<div class="signin">${art}
      <div class="spacer"></div>
      <form data-form="email">
        <div class="field">
          <label for="email">Cornell email</label>
          <input class="input" id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="netid@cornell.edu" value="${esc(s.email)}" required>
          <div class="err" id="email-err"></div>
          <div class="help">Only verified Cornell accounts can post or claim groceries.</div>
        </div>
        <button class="btn orange block" type="submit">Send verification code</button>
      </form></div>`;
  }
  if (s.step === 'code') {
    return `<div class="signin">${art}
      <div class="spacer"></div>
      <form data-form="code">
        <div class="hint">Prototype: no email is actually sent. Your code is <b>${s.code}</b></div>
        <div class="field">
          <label for="code">Enter the 6-digit code sent to ${esc(s.email)}</label>
          <input class="input" id="code" name="code" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="one-time-code" required>
          <div class="err" id="code-err"></div>
        </div>
        <button class="btn orange block" type="submit">Verify</button>
        <button class="btn quiet block" type="button" data-act="signinBack">Use a different email</button>
      </form></div>`;
  }
  return `<div class="signin">
    <div class="eyebrow">Verified ✓</div>
    <h2 style="margin:6px 0 0;font-size:28px;font-weight:800;color:var(--navy)">Welcome to Last Call</h2>
    <p class="tagline" style="font-size:18px;margin-top:4px">Let's set up your profile.</p>
    <form data-form="profile">
      <div class="field"><label for="pname">Your name</label>
        <input class="input" id="pname" name="pname" placeholder="First and last name" required>
        <div class="err" id="pname-err"></div></div>
      <div class="field"><label for="parea">Where are you usually?</label>
        <select class="input" id="parea" name="parea">${AREAS.map((a) => `<option>${a}</option>`).join('')}</select>
        <div class="help">Used as your default pickup area. Only the general area is ever public.</div></div>
      <button class="btn orange block" type="submit">Start browsing</button>
    </form></div>`;
}

/* ---------- tab bar ---------- */
function actionCount() {
  const u = me(); if (!u) return { selling: 0, buying: 0 };
  let selling = 0, buying = 0;
  for (const l of S.listings) {
    if (l.sellerId === u.id && (l.status === 'pending' || (l.status === 'reserved' && !l.sellerDone))) selling++;
    if (l.buyerId === u.id && l.status === 'reserved' && !l.buyerDone) buying++;
  }
  return { selling, buying };
}
function tabbar() {
  const c = actionCount(); const total = c.selling + c.buying;
  const t = (v, icon, label) => `<button class="tab ${ui.view === v ? 'on' : ''}" data-act="go" data-v="${v}">${icon}${label}</button>`;
  return `<nav class="tabbar">
    ${t('browse', I.basket, 'Browse')}
    <button class="tab ${ui.view === 'sell' ? 'on' : ''}" data-act="go" data-v="sell"><span class="plus">${I.plus}</span>Sell</button>
    <button class="tab ${ui.view === 'activity' ? 'on' : ''}" data-act="go" data-v="activity">${I.list}Activity${total ? `<span class="badge">${total}</span>` : ''}</button>
    ${t('profile', I.user, 'Profile')}
  </nav>`;
}

/* ---------- browse (FR-04) ---------- */
function viewBrowse() {
  const u = me();
  return `
    <header class="top"><div class="grow"><div class="eyebrow">Hi ${esc(firstName(u))} 👋</div><h1>Browse groceries</h1></div>
      <button class="icon-btn" data-act="go" data-v="profile" aria-label="Profile" style="padding:0">${avatar(u)}</button></header>
    <div class="content">
      <label class="search">${I.search}<input id="q" type="search" placeholder="Search pasta, rice, milk…" value="${esc(ui.q)}" aria-label="Search listings"></label>
      <div class="chips" role="group" aria-label="Price">
        ${PRICE_FILTERS.map(([v, l]) => `<button class="chip ${ui.price === v ? 'on' : ''}" data-act="price" data-v="${v}">${l}</button>`).join('')}
      </div>
      <div class="filters">
        <select id="area" aria-label="Pickup area"><option value="all">📍 All pickup areas</option>
          ${AREAS.map((a) => `<option ${ui.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <select id="sort" aria-label="Sort">
          ${[['new', 'Newest'], ['date', 'Best-by soonest'], ['price', 'Lowest price']].map(([v, l]) => `<option value="${v}" ${ui.sort === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
      </div>
      <div id="results">${results()}</div>
    </div>`;
}
function results() {
  const q = ui.q.trim().toLowerCase();
  let items = S.listings.filter((l) => l.status === 'available' && daysUntil(l.bestBy) >= 0);
  if (q) items = items.filter((l) => (l.name + ' ' + l.notes).toLowerCase().includes(q));
  if (ui.price === 'free') items = items.filter((l) => l.price === 0);
  else if (ui.price !== 'any') items = items.filter((l) => l.price <= Number(ui.price));
  if (ui.area !== 'all') items = items.filter((l) => l.area === ui.area);
  const sorters = { new: (a, b) => b.createdAt - a.createdAt, date: (a, b) => a.bestBy.localeCompare(b.bestBy), price: (a, b) => a.price - b.price };
  items.sort(sorters[ui.sort]);
  if (!items.length) {
    return `<div class="empty"><div class="big">🧺</div><h3>Nothing here right now</h3>
      <p>Try a different area or price — or post something you won't use.</p>
      <button class="btn ghost sm" data-act="clearFilters">Clear filters</button></div>`;
  }
  return `<div class="count">${items.length} item${items.length === 1 ? '' : 's'} available</div>
    <div class="grid">${items.map(card).join('')}</div>`;
}
function card(l) {
  const n = daysUntil(l.bestBy);
  return `<button class="card" data-act="open" data-id="${l.id}">
    ${thumb(l)}
    <span class="price ${l.price === 0 ? 'free' : ''}">${fmtPrice(l.price)}</span>
    ${l.sellerId === S.me ? '<span class="mine-tag">YOURS</span>' : ''}
    <div class="card-body">
      <div class="card-name">${esc(l.name)}</div>
      <div class="meta">${I.pin}${esc(l.area)}</div>
      <div class="meta ${n <= 7 ? 'soon' : ''}">${I.cal}Best by ${fmtDate(l.bestBy)}</div>
    </div></button>`;
}

/* ---------- listing detail (FR-03, FR-05, FR-11) ---------- */
function viewDetail() {
  const l = getL(ui.id);
  if (!l) { ui.view = 'browse'; return viewBrowse(); }
  const u = me(); const seller = user(l.sellerId);
  const sellerDone = S.listings.filter((x) => x.sellerId === seller.id && x.status === 'completed').length;
  const mine = l.sellerId === u.id; const myClaim = l.buyerId === u.id;
  const n = daysUntil(l.bestBy);

  let cta;
  if (mine) {
    cta = `<div class="note">This is your listing · ${pill(l.status)}</div><button class="btn ghost block" data-act="go" data-v="activity" data-tab="selling">Manage in Activity</button>`;
  } else if (l.status === 'available') {
    cta = `<button class="btn orange block" data-act="claimAsk" data-id="${l.id}">Claim · ${fmtPrice(l.price)}</button>`;
  } else if (l.status === 'pending' && myClaim) {
    cta = `<div class="note"><b>Request sent.</b> Waiting for ${esc(firstName(seller))} to accept or decline.</div>
      <button class="btn ghost block danger" data-act="withdraw" data-id="${l.id}">Withdraw request</button>`;
  } else if (l.status === 'reserved' && myClaim) {
    cta = `<div class="note"><b>Reserved for you.</b> Pick a time and spot in chat.</div>
      <button class="btn block" data-act="chat" data-id="${l.id}">${I.chat}Open chat</button>`;
  } else if (l.status === 'completed' && myClaim) {
    cta = `<div class="note"><b>Picked up ✓</b> Thanks for keeping food out of the trash.</div>`;
  } else {
    cta = `<div class="note">This item is no longer available.</div><button class="btn ghost block" data-act="go" data-v="browse">Back to browse</button>`;
  }

  return `
    <header class="top overlay">
      <button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>
      ${mine ? '' : `<button class="icon-btn" data-act="report" data-id="${l.id}" aria-label="Report listing">${I.flag}</button>`}
    </header>
    <div class="content flush">
      ${thumb(l, 'hero')}
      <div class="detail">
        ${pill(l.status)}
        <h2>${esc(l.name)}</h2>
        <div class="bigprice ${l.price === 0 ? 'free' : ''}">${fmtPrice(l.price)}</div>
        <div class="facts">
          <div class="fact"><span class="ic">${I.cal}</span><div><small>Best by</small><b>${fmtDate(l.bestBy, true)}</b><em style="${n <= 7 ? 'color:var(--orange);font-weight:600' : ''}">${untilText(l.bestBy)}</em></div></div>
          <div class="fact"><span class="ic">${I.box}</span><div><small>Condition</small><b>${esc(l.condition)}</b><em>Check the seal at pickup</em></div></div>
          <div class="fact"><span class="ic">${I.pin}</span><div><small>Pickup area</small><b>${esc(l.area)}</b><em>Exact meetup spot is shared in chat after the seller accepts</em></div></div>
        </div>
        ${l.notes ? `<div class="notes">“${esc(l.notes)}”</div>` : ''}
        <div class="seller">${avatar(seller)}<div class="grow"><b>${esc(seller.name)}${mine ? ' (you)' : ''}</b>
          <span class="verified">${I.shield}Verified Cornell</span> · <small style="color:var(--muted)">${sellerDone} exchange${sellerDone === 1 ? '' : 's'}</small></div></div>
        <p class="fine">Cornell verification confirms who someone is, not that food is safe. Last Call only allows unopened, packaged groceries with a future best-by date. Posted ${ago(l.createdAt)}.</p>
      </div>
    </div>
    <div class="cta">${cta}</div>`;
}

/* ---------- sell / create listing (FR-02, FR-10) ---------- */
function viewSell() {
  const u = me(); const d = ui.draft;
  const preview = d.photo ? `<img src="${d.photo}" alt="Item photo">`
    : d.ph !== null ? `<span class="em">${PLACEHOLDERS[d.ph][0]}</span>`
    : `<span class="cam">${I.camera}Take or upload a photo</span>`;
  return `
    <header class="top"><div class="grow"><div class="eyebrow">New listing</div><h1>Sell extra groceries</h1></div></header>
    <form class="content" data-form="listing" novalidate>
      <div class="field">
        <label class="photo-drop ${d.photo || d.ph !== null ? 'has' : ''}" id="drop" style="${d.ph !== null && !d.photo ? `background:${PLACEHOLDERS[d.ph][1]}` : ''}">
          ${preview}<input type="file" id="photo" accept="image/*" capture="environment">
        </label>
        <div class="help">No photo handy? Use a placeholder for the demo:</div>
        <div class="emoji-row">${PLACEHOLDERS.map(([e], i) => `<button type="button" class="${d.ph === i && !d.photo ? 'on' : ''}" data-act="ph" data-v="${i}" aria-label="Placeholder ${e}">${e}</button>`).join('')}</div>
        <div class="err" data-err="photo"></div>
      </div>
      <div class="field"><label for="item">Item name</label>
        <input class="input" id="item" name="item" maxlength="60" placeholder="e.g. Penne pasta, 1 lb box">
        <div class="err" data-err="item"></div></div>
      <div class="field"><label for="priceIn">Price</label>
        <div class="inline">
          <div class="prefix"><span>$</span><input class="input" id="priceIn" name="price" type="number" min="0.25" max="50" step="0.25" inputmode="decimal" placeholder="2.00"></div>
          <label class="pill-toggle"><input type="checkbox" name="free" id="free"> Free</label>
        </div>
        <div class="err" data-err="price"></div></div>
      <div class="field"><label for="bestBy">Best-by date</label>
        <input class="input" id="bestBy" name="bestBy" type="date" min="${addDays(1)}">
        <div class="err" data-err="bestBy"></div></div>
      <div class="field"><span class="label">Condition</span>
        <label class="check"><input type="checkbox" name="unopened"><span><b>Unopened &amp; packaged</b><small>The MVP only accepts sealed, store-packaged groceries.</small></span></label>
        <div class="err" data-err="unopened"></div></div>
      <div class="field"><label for="areaIn">General pickup area</label>
        <select class="input" id="areaIn" name="area">${AREAS.map((a) => `<option ${a === u.area ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <div class="help">Only the area is public. You'll share the exact spot in chat.</div></div>
      <div class="field"><label for="notes">Notes <span style="font-weight:500;color:var(--muted)">(optional)</span></label>
        <textarea class="input" id="notes" name="notes" maxlength="160" placeholder="Why you're giving it away, flavor, size…"></textarea></div>
      <button class="btn orange block" type="submit">Post listing</button>
    </form>`;
}

/* ---------- activity (FR-05 – FR-09) ---------- */
function viewActivity() {
  const u = me(); const c = actionCount();
  const tab = ui.tab;
  const order = { pending: 0, reserved: 1, available: 2, completed: 3, expired: 4, removed: 5 };
  const mineList = S.listings
    .filter((l) => (tab === 'selling' ? l.sellerId === u.id : l.buyerId === u.id) && l.status !== 'removed')
    .sort((a, b) => order[a.status] - order[b.status] || b.createdAt - a.createdAt);
  const body = mineList.length ? mineList.map((l) => (tab === 'selling' ? sellingCard(l) : buyingCard(l))).join('')
    : tab === 'selling'
      ? `<div class="empty"><div class="big">📦</div><h3>No listings yet</h3><p>Got groceries you won't finish? Post them in under a minute.</p><button class="btn orange sm" data-act="go" data-v="sell">+ New listing</button></div>`
      : `<div class="empty"><div class="big">🛒</div><h3>No claims yet</h3><p>Find something nearby and tap Claim.</p><button class="btn sm" data-act="go" data-v="browse">Browse groceries</button></div>`;
  return `
    <header class="top"><div class="grow"><div class="eyebrow">Your exchanges</div><h1>Activity</h1></div></header>
    <div class="content">
      <div class="seg" role="tablist">
        <button class="${tab === 'buying' ? 'on' : ''}" data-act="tab" data-v="buying">Buying${c.buying ? `<span class="dot">${c.buying}</span>` : ''}</button>
        <button class="${tab === 'selling' ? 'on' : ''}" data-act="tab" data-v="selling">Selling${c.selling ? `<span class="dot">${c.selling}</span>` : ''}</button>
      </div>
      ${body}
    </div>`;
}
function actTop(l, sub) {
  return `<div class="act-top" data-act="open" data-id="${l.id}">${thumb(l)}<div class="grow"><b>${esc(l.name)}</b><div class="sub">${sub}</div></div>${pill(l.status)}</div>`;
}
function sellingCard(l) {
  const b = user(l.buyerId);
  const sub = `${fmtPrice(l.price)} · ${esc(l.area)}`;
  let extra = '', needs = false;
  if (l.status === 'available') {
    extra = `<div class="act-msg">Live in browse · posted ${ago(l.createdAt)}</div>
      <div class="btn-row"><button class="btn ghost sm danger" data-act="remove" data-id="${l.id}">Remove listing</button></div>`;
  } else if (l.status === 'pending') {
    needs = true;
    extra = `<div class="act-msg">${avatar(b)}<span><b>${esc(b.name)}</b> wants to claim this.</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="decline" data-id="${l.id}">Decline</button><button class="btn sm" data-act="accept" data-id="${l.id}">Accept</button></div>`;
  } else if (l.status === 'reserved') {
    needs = !l.sellerDone;
    extra = `<div class="act-msg">${avatar(b)}<span>Reserved for <b>${esc(b.name)}</b>. ${l.sellerDone ? 'Waiting for them to confirm receipt.' : l.buyerDone ? 'They confirmed receipt — mark it handed off.' : 'Arrange pickup in chat.'}</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="chat" data-id="${l.id}">${I.chat}Chat</button>
      ${l.sellerDone ? '' : `<button class="btn sm" data-act="handoff" data-id="${l.id}">Mark handed off</button>`}</div>
      <div class="btn-row"><button class="btn quiet sm" data-act="cancelAsk" data-id="${l.id}">Cancel pickup</button></div>`;
  } else if (l.status === 'completed') {
    extra = `<div class="act-msg">✅ Handed off to ${esc(b?.name || 'buyer')} · ${ago(l.completedAt)}</div>`;
  } else if (l.status === 'expired') {
    extra = `<div class="act-msg">Best-by date passed, so this can't return to browse.</div>`;
  }
  return `<div class="act ${needs ? 'needs' : ''}">${actTop(l, sub)}${extra}</div>`;
}
function buyingCard(l) {
  const s = user(l.sellerId);
  const sub = `${fmtPrice(l.price)} · from ${esc(firstName(s))} · ${esc(l.area)}`;
  let extra = '', needs = false;
  if (l.status === 'pending') {
    extra = `<div class="act-msg">⏳ Waiting for ${esc(firstName(s))} to accept or decline.</div>
      <div class="btn-row"><button class="btn ghost sm danger" data-act="withdraw" data-id="${l.id}">Withdraw request</button></div>`;
  } else if (l.status === 'reserved') {
    needs = !l.buyerDone;
    extra = `<div class="act-msg">${avatar(s)}<span>${l.buyerDone ? `You confirmed receipt — waiting for ${esc(firstName(s))}.` : l.sellerDone ? `${esc(firstName(s))} marked it handed off. Got it?` : 'Accepted! Agree on a time and exact spot.'}</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="chat" data-id="${l.id}">${I.chat}Chat</button>
      ${l.buyerDone ? '' : `<button class="btn sm" data-act="received" data-id="${l.id}">Confirm received</button>`}</div>
      <div class="btn-row"><button class="btn quiet sm" data-act="cancelAsk" data-id="${l.id}">Cancel pickup</button></div>`;
  } else if (l.status === 'completed') {
    extra = `<div class="act-msg">✅ Picked up from ${esc(s.name)} · ${ago(l.completedAt)}</div>`;
  }
  return `<div class="act ${needs ? 'needs' : ''}">${actTop(l, sub)}${extra}</div>`;
}

/* ---------- chat (FR-07, FR-08) ---------- */
function viewChat() {
  const l = getL(ui.id); const u = me();
  if (!l || !l.buyerId || (u.id !== l.sellerId && u.id !== l.buyerId)) { ui.view = 'activity'; return viewActivity(); }
  const isSeller = u.id === l.sellerId;
  const other = user(isSeller ? l.buyerId : l.sellerId);
  const msgs = S.messages[chatKey(l)] || [];
  let banner;
  if (l.status === 'completed') banner = `<div class="grow"><b>Exchange complete ✓</b><br>Both of you confirmed the handoff.</div>`;
  else if (isSeller) banner = l.sellerDone ? `<div class="grow"><b>Handed off.</b> Waiting for ${esc(firstName(other))} to confirm.</div>`
    : `<div class="grow">Gave them the item?</div><button class="btn sm" data-act="handoff" data-id="${l.id}">Mark handed off</button>`;
  else banner = l.buyerDone ? `<div class="grow"><b>Received.</b> Waiting for ${esc(firstName(other))} to confirm.</div>`
    : `<div class="grow">Got the item?</div><button class="btn sm" data-act="received" data-id="${l.id}">Confirm received</button>`;
  const quick = isSeller
    ? ['Free after 5pm today?', `I can meet near ${l.area}.`, 'On my way!']
    : ['When works for you?', 'Is 6pm today ok?', 'I\'m here!'];
  return `
    <header class="top"><button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>
      <div class="chat-head grow" data-act="open" data-id="${l.id}" style="cursor:pointer">${thumb(l)}<div style="min-width:0"><b>${esc(other.name)}</b><small>${esc(l.name)} · ${fmtPrice(l.price)}</small></div></div>
      <button class="icon-btn" data-act="report" data-id="${l.id}" aria-label="Report a problem">${I.flag}</button></header>
    <div class="banner">${pill(l.status)}${banner}</div>
    <div class="content flush"><div class="msgs">
      <div class="sys">🔒 Exact meetup details stay private to this chat</div>
      ${msgs.map((m) => m.from === 'system' ? `<div class="sys">${esc(m.text)}</div>`
        : `<div class="bubble ${m.from === u.id ? 'me' : 'them'}">${esc(m.text)}<time>${clock(m.t)}</time></div>`).join('')}
      ${ui.typing === chatKey(l) ? `<div class="typing">${esc(firstName(other))} is typing…</div>` : ''}
    </div></div>
    ${l.status === 'reserved' ? `<form class="composer" data-form="send" data-id="${l.id}">
      <div class="quick">${quick.map((q) => `<button type="button" data-act="quick" data-id="${l.id}" data-text="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div class="row"><input name="msg" placeholder="Message ${esc(firstName(other))}…" autocomplete="off" aria-label="Message"><button class="send" type="submit" aria-label="Send">${I.send}</button></div>
    </form>` : ''}`;
}

/* ---------- profile ---------- */
function viewProfile() {
  const u = me();
  const listed = S.listings.filter((l) => l.sellerId === u.id && l.status !== 'removed').length;
  const gave = S.listings.filter((l) => l.sellerId === u.id && l.status === 'completed').length;
  const got = S.listings.filter((l) => l.buyerId === u.id && l.status === 'completed').length;
  return `
    <header class="top"><div class="grow"><div class="eyebrow">Account</div><h1>Profile</h1></div></header>
    <div class="content">
      <div class="profile-card">${avatar(u)}<h2>${esc(u.name)}</h2><div class="em">${esc(u.email)} · ${esc(u.area)}</div>
        <div class="verified">${I.shield}Verified Cornell student</div></div>
      <div class="stats">
        <div class="stat"><b>${listed}</b><span>Listed</span></div>
        <div class="stat"><b>${gave}</b><span>Handed off</span></div>
        <div class="stat"><b>${got}</b><span>Picked up</span></div>
      </div>
      <div class="section-title">Coming in phase 2</div>
      <div class="soon-list">
        <div><i></i>Dietary / allergen filters</div>
        <div><i></i>“Use Soon” tags for items near best-by</div>
        <div><i></i>Interactive nearby map</div>
        <div><i></i>Buyer food requests</div>
        <div><i></i>Personalized recommendations</div>
      </div>
      <div style="margin-top:18px"><button class="btn ghost block" data-act="signout">Sign out</button></div>
    </div>`;
}

/* ---------- sheets ---------- */
function viewSheet() {
  const sh = ui.sheet; if (!sh) return '';
  const l = getL(sh.id); if (!l) return '';
  let body = '';
  if (sh.type === 'claim') {
    const s = user(l.sellerId);
    body = `<h3>Claim ${esc(l.name)}?</h3>
      <p>${esc(firstName(s))} will get your request and can accept or decline. While it's pending, nobody else can claim it. Payment (if any) is handled in person — Last Call doesn't process payments.</p>
      <div class="fact" style="margin-bottom:8px"><span class="ic">${I.pin}</span><div><small>Pickup area</small><b>${esc(l.area)}</b><em>Is the trip worth it? You'll agree on the exact spot in chat.</em></div></div>
      <button class="btn orange block" data-act="claim" data-id="${l.id}">Send claim request</button>
      <button class="btn quiet block" data-act="closeSheet">Not now</button>`;
  } else if (sh.type === 'cancel') {
    const ok = daysUntil(l.bestBy) >= 0;
    body = `<h3>Cancel this pickup?</h3>
      <p>${ok ? 'The item will go back to Available so someone else can claim it.' : 'The best-by date has passed, so the item will be marked Expired instead of returning to browse.'}</p>
      <button class="btn block" style="background:var(--danger)" data-act="cancel" data-id="${l.id}">Yes, cancel pickup</button>
      <button class="btn quiet block" data-act="closeSheet">Keep it</button>`;
  } else if (sh.type === 'report') {
    body = `<h3>Report a problem</h3>
      <p>Tell us what went wrong with “${esc(l.name)}”. Reports go to the Last Call team for review.</p>
      <form data-form="report" data-id="${l.id}">
        <div class="radio-list">${REPORT_REASONS.map((r, i) => `<label><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''}>${esc(r)}</label>`).join('')}</div>
        <textarea class="input" name="details" placeholder="Anything else we should know? (optional)" maxlength="300"></textarea>
        <button class="btn orange block" type="submit">Submit report</button>
        <button class="btn quiet block" type="button" data-act="closeSheet">Cancel</button>
      </form>`;
  }
  return `<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${body}</div></div>`;
}

/* =========================================================
   STATE TRANSITIONS  (Available → Pending → Reserved → Completed)
   ========================================================= */
function addMsg(l, from, text) {
  const k = chatKey(l);
  (S.messages[k] = S.messages[k] || []).push({ from, text, t: Date.now() });
}
function claim(l, buyerId) {
  if (l.status !== 'available') return false;
  l.status = 'pending'; l.buyerId = buyerId; l.claimedAt = Date.now();
  log('claimed');
  return true;
}
function accept(l) {
  if (l.status !== 'pending') return;
  l.status = 'reserved'; l.acceptedAt = Date.now();
  log('accepted');
  addMsg(l, 'system', `${firstName(user(l.sellerId))} accepted the claim. Agree on a time and exact spot.`);
}
function returnToAvailable(l, why) {
  l.buyerId = null; l.sellerDone = false; l.buyerDone = false;
  l.status = daysUntil(l.bestBy) >= 0 ? 'available' : 'expired';
  log(why);
}
function checkComplete(l) {
  if (l.status === 'reserved' && l.sellerDone && l.buyerDone) {
    l.status = 'completed'; l.completedAt = Date.now();
    log('completed');
    addMsg(l, 'system', 'Exchange complete 🎉 Thanks for keeping groceries out of the trash.');
    return true;
  }
  return false;
}

/* ---------- simulated other students ---------- */
function later(ms, fn) {
  if (!S.simulate) return;
  setTimeout(() => { if (!S.simulate) return; fn(); save(); refresh(); }, ms);
}
function botTyping(l, ms, text, from) {
  const k = chatKey(l);
  later(600, () => { ui.typing = k; });
  later(ms, () => {
    const cur = getL(l.id);
    if (cur && cur.status === 'reserved' && chatKey(cur) === k) addMsg(cur, from, text);
    if (ui.typing === k) ui.typing = null;
  });
}
function botAfterClaim(id, buyerId) {
  const l = getL(id);
  if (!isBot(l.sellerId)) return;
  later(2600, () => {
    const cur = getL(id);
    if (!cur || cur.status !== 'pending' || cur.buyerId !== buyerId) return;
    accept(cur);
    toast(`${firstName(user(cur.sellerId))} accepted your claim! 🎉`);
    botTyping(cur, 2400, `Hi! It's yours 🙂 I'm around ${cur.area} — does today around 5pm work?`, cur.sellerId);
  });
}
function botClaimsMyListing(id) {
  const bots = S.users.filter((u) => u.bot && u.id !== S.me);
  const b = bots[Math.floor(Math.random() * bots.length)];
  later(6000, () => {
    const l = getL(id);
    if (l && claim(l, b.id)) toast(`${b.name} requested your “${l.name}”`);
  });
}

/* =========================================================
   ACTIONS
   ========================================================= */
const actions = {
  go(el) { if (el.dataset.tab) ui.tab = el.dataset.tab; go(el.dataset.v); },
  open(el) { go('detail', el.dataset.id); },
  back() { go(ui.back || 'browse'); },
  chat(el) { go('chat', el.dataset.id); },
  tab(el) { ui.tab = el.dataset.v; render(); },
  price(el) { ui.price = el.dataset.v; document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.v === ui.price)); $('#results').innerHTML = results(); },
  clearFilters() { ui.q = ''; ui.price = 'any'; ui.area = 'all'; render(); },
  closeSheet() { ui.sheet = null; render(); },
  scrim(el, e) { if (e.target === el) { ui.sheet = null; render(); } },
  signinBack() { ui.signin.step = 'email'; render(); },

  claimAsk(el) { ui.sheet = { type: 'claim', id: el.dataset.id }; render(); },
  claim(el) {
    const l = getL(el.dataset.id);
    if (!claim(l, S.me)) { ui.sheet = null; toast('Someone just claimed this — try another item.'); render(); return; }
    ui.sheet = null; save(); render();
    toast(`Request sent to ${firstName(user(l.sellerId))}`);
    botAfterClaim(l.id, S.me);
  },
  withdraw(el) {
    const l = getL(el.dataset.id);
    if (l.status === 'pending' && l.buyerId === S.me) { returnToAvailable(l, 'canceled'); save(); toast('Request withdrawn'); render(); }
  },
  accept(el) {
    const l = getL(el.dataset.id); accept(l); save(); render();
    toast(`Reserved for ${firstName(user(l.buyerId))} — say hi in chat`);
    if (isBot(l.buyerId)) botTyping(l, 2200, 'Thank you!! When works for you? I\'m free most of this afternoon.', l.buyerId);
  },
  decline(el) {
    const l = getL(el.dataset.id); const b = user(l.buyerId);
    returnToAvailable(l, 'declined'); save(); render();
    toast(l.status === 'available' ? `Declined ${firstName(b)}. Item is back in browse.` : 'Declined. Item has expired.');
  },
  cancelAsk(el) { ui.sheet = { type: 'cancel', id: el.dataset.id }; render(); },
  cancel(el) {
    const l = getL(el.dataset.id);
    returnToAvailable(l, 'canceled'); ui.sheet = null; save();
    if (ui.view === 'chat') ui.view = 'activity';
    render(); toast(l.status === 'available' ? 'Pickup canceled — item is back in browse' : 'Pickup canceled — item expired');
  },
  remove(el) { const l = getL(el.dataset.id); l.status = 'removed'; save(); render(); toast('Listing removed'); },
  handoff(el) {
    const l = getL(el.dataset.id); l.sellerDone = true;
    const done = checkComplete(l); save(); render();
    toast(done ? 'Exchange complete 🎉' : `Marked handed off — waiting for ${firstName(user(l.buyerId))}`);
    if (!done && isBot(l.buyerId)) later(2500, () => { const c = getL(l.id); if (c.status === 'reserved') { c.buyerDone = true; if (checkComplete(c)) toast(`${firstName(user(c.buyerId))} confirmed receipt — exchange complete 🎉`); } });
  },
  received(el) {
    const l = getL(el.dataset.id); l.buyerDone = true;
    const done = checkComplete(l); save(); render();
    toast(done ? 'Exchange complete 🎉' : `Thanks! Waiting for ${firstName(user(l.sellerId))} to confirm`);
    if (!done && isBot(l.sellerId)) later(2500, () => { const c = getL(l.id); if (c.status === 'reserved') { c.sellerDone = true; if (checkComplete(c)) toast(`${firstName(user(c.sellerId))} confirmed — exchange complete 🎉`); } });
  },
  quick(el) { sendMessage(getL(el.dataset.id), el.dataset.text); },
  report(el) { ui.sheet = { type: 'report', id: el.dataset.id }; render(); },
  ph(el) { ui.draft.ph = Number(el.dataset.v); ui.draft.photo = null; refreshPhoto(); },
  signout() { S.me = null; ui.signin = { step: 'email', email: '', code: '' }; ui.view = 'browse'; save(); render(); },

  // demo panel
  switchUser(el) { S.me = el.dataset.id; ui.view = 'browse'; ui.sheet = null; ui.typing = null; save(); render(); toast(`Now acting as ${user(S.me).name}`); },
  toggleSim(el) { S.simulate = el.checked; save(); renderDemo(); },
  reset() {
    if (!confirm('Reset all prototype data? Listings, chats and accounts you created will be cleared.')) return;
    const keepSim = S.simulate; S = seed(); S.simulate = keepSim;
    Object.assign(ui, { view: 'browse', id: null, sheet: null, q: '', price: 'any', area: 'all', typing: null, signin: { step: 'email', email: '', code: '' }, draft: { photo: null, ph: null } });
    save(); render(); toast('Demo data reset');
  },
};

function sendMessage(l, text) {
  text = (text || '').trim();
  if (!text || !l || l.status !== 'reserved') return;
  addMsg(l, S.me, text); save(); render();
  const other = S.me === l.sellerId ? l.buyerId : l.sellerId;
  if (isBot(other)) {
    const n = (S.messages[chatKey(l)] || []).filter((m) => m.from === other).length;
    botTyping(l, 1800 + Math.random() * 900, BOT_CHAT[n % BOT_CHAT.length], other);
  }
}

function refreshPhoto() {
  // Re-render only the photo block so other form fields keep their values.
  const d = ui.draft; const drop = $('#drop'); if (!drop) return;
  drop.classList.add('has');
  drop.style.background = d.photo ? '' : PLACEHOLDERS[d.ph][1];
  drop.innerHTML = (d.photo ? `<img src="${d.photo}" alt="Item photo">` : `<span class="em">${PLACEHOLDERS[d.ph][0]}</span>`) + '<input type="file" id="photo" accept="image/*" capture="environment">';
  document.querySelectorAll('.emoji-row button').forEach((b) => b.classList.toggle('on', !d.photo && Number(b.dataset.v) === d.ph));
  const e = document.querySelector('[data-err="photo"]'); if (e) e.textContent = '';
}

function loadPhoto(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      // Downscale so the photo fits comfortably in localStorage.
      const max = 640; const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      ui.draft.photo = c.toDataURL('image/jpeg', 0.75);
      refreshPhoto();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- forms ---------- */
const forms = {
  email(f) {
    const email = f.email.value.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@cornell\.edu$/.test(email)) { $('#email-err').textContent = 'Use your @cornell.edu email — Last Call is Cornell-only for now.'; f.email.classList.add('bad'); return; }
    ui.signin = { step: 'code', email, code: String(Math.floor(100000 + Math.random() * 900000)) };
    render(); setTimeout(() => $('#code')?.focus(), 0);
  },
  code(f) {
    if (f.code.value.trim() !== ui.signin.code) { $('#code-err').textContent = 'That code doesn\'t match. Check the hint above.'; f.code.classList.add('bad'); return; }
    const existing = S.users.find((u) => u.email === ui.signin.email);
    if (existing) { S.me = existing.id; save(); go('browse'); toast(`Welcome back, ${firstName(existing)}`); return; }
    ui.signin.step = 'profile'; render(); setTimeout(() => $('#pname')?.focus(), 0);
  },
  profile(f) {
    const name = f.pname.value.trim().replace(/\s+/g, ' ');
    if (name.length < 2) { $('#pname-err').textContent = 'Add your name so buyers and sellers know who you are.'; return; }
    const humans = S.users.filter((u) => !u.bot).length;
    const u = { id: uid('u-'), name, email: ui.signin.email, area: f.parea.value, color: USER_COLORS[humans % USER_COLORS.length] };
    S.users.push(u); S.me = u.id; save(); go('browse'); toast('You\'re verified ✓');
  },
  listing(f) {
    const d = ui.draft; const errs = {};
    const item = f.item.value.trim();
    const free = f.free.checked;
    const price = free ? 0 : parseFloat(f.price.value);
    const bestBy = f.bestBy.value;
    if (!d.photo && d.ph === null) errs.photo = 'Add a photo so buyers can see the item.';
    if (item.length < 3) errs.item = 'Name the item (e.g. “Penne pasta, 1 lb box”).';
    if (!free && !(price > 0)) errs.price = 'Enter a price or select Free.';
    else if (price > 50) errs.price = 'Keep it under $50 — this is for everyday groceries.';
    if (!bestBy) errs.bestBy = 'Add the best-by date printed on the package.';
    else if (daysUntil(bestBy) <= 0) errs.bestBy = 'Best-by date must be in the future.';
    if (!f.unopened.checked) errs.unopened = 'Only unopened, packaged groceries can be listed right now.';
    f.querySelectorAll('[data-err]').forEach((e) => { e.textContent = errs[e.dataset.err] || ''; });
    ['item', 'price', 'bestBy'].forEach((k) => f[k].classList.toggle('bad', !!errs[k]));
    if (Object.keys(errs).length) { f.querySelector(`[data-err="${Object.keys(errs)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const ph = d.ph ?? 0;
    const l = {
      id: uid('l'), sellerId: S.me, name: item, price: Math.round(price * 100) / 100, bestBy, condition: 'Unopened, packaged',
      area: f.area.value, photo: d.photo, emoji: PLACEHOLDERS[ph][0], bg: d.photo ? '#eee' : PLACEHOLDERS[ph][1],
      notes: f.notes.value.trim(), status: 'available', buyerId: null, sellerDone: false, buyerDone: false, createdAt: Date.now(),
    };
    S.listings.push(l); log('listed');
    ui.draft = { photo: null, ph: null }; ui.tab = 'selling';
    save(); go('activity'); toast('Posted! Your listing is live 🎉');
    botClaimsMyListing(l.id);
  },
  send(f) { const l = getL(f.dataset.id); const v = f.msg.value; f.msg.value = ''; sendMessage(l, v); setTimeout(() => $('.composer input')?.focus(), 0); },
  report(f) {
    const l = getL(f.dataset.id);
    S.reports.unshift({ id: uid('r'), listingId: l.id, listingName: l.name, reason: f.reason.value, details: f.details.value.trim(), by: S.me, t: Date.now() });
    ui.sheet = null; save(); render(); toast('Report sent to the Last Call team for review');
  },
};

/* ---------- event wiring ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  fn(el, e);
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  forms[f.dataset.form]?.(f);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { ui.q = e.target.value; $('#results').innerHTML = results(); }
  if (e.target.classList.contains('bad')) e.target.classList.remove('bad');
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'area') { ui.area = t.value; $('#results').innerHTML = results(); }
  if (t.id === 'sort') { ui.sort = t.value; $('#results').innerHTML = results(); }
  if (t.id === 'photo') loadPhoto(t.files[0]);
  if (t.id === 'free') { const p = $('#priceIn'); p.disabled = t.checked; if (t.checked) p.value = ''; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); } });

/* =========================================================
   DEMO PANEL (outside the phone)
   ========================================================= */
function renderDemo() {
  const week = Date.now() - 7 * DAY;
  const c = (type) => S.events.filter((e) => e.type === type && e.t >= week).length;
  const accepted = c('accepted'); const completed = c('completed');
  const follow = accepted ? Math.round((completed / accepted) * 100) + '%' : '—';
  const counts = ['available', 'pending', 'reserved', 'completed'].map((s) => S.listings.filter((l) => l.status === s).length);
  const people = [...S.users].sort((a, b) => Number(!!a.bot) - Number(!!b.bot));
  $('#demo').innerHTML = `
    <div>
      <div class="demo-title">Product prototype</div>
      <h2>LAST CALL</h2>
      <p>Campus grocery marketplace</p>
    </div>
    <div class="demo-card">
      <h3>Play both sides</h3>
      <p>Switch accounts to act as the buyer or the seller in the same exchange.</p>
      <div class="who">${people.map((u) => `<button class="${u.id === S.me ? 'on' : ''}" data-act="switchUser" data-id="${u.id}">${avatar(u)}<span class="grow"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span><span class="tag">${u.bot ? 'DEMO' : 'YOU'}</span></button>`).join('')}</div>
      <label class="switch"><input type="checkbox" data-act="toggleSim" ${S.simulate ? 'checked' : ''}> Demo students respond automatically</label>
      <button class="btn ghost sm block" data-act="reset">Reset demo data</button>
    </div>
    <div class="demo-card">
      <h3>Pilot metrics · last 7 days</h3>
      <p>The success metrics from the PRD, updated live as you use the app.</p>
      <div class="north"><b>${completed}</b><span>Completed grocery exchanges<small>North star · counted after both sides confirm</small></span></div>
      <div class="metrics">
        <div class="metric"><b>${c('listed')}</b><span>New listings (supply)</span></div>
        <div class="metric"><b>${c('claimed')}</b><span>Claim requests (demand)</span></div>
        <div class="metric"><b>${follow}</b><span>Completed ÷ accepted</span></div>
        <div class="metric"><b>${c('declined') + c('canceled')}</b><span>Declined / canceled</span></div>
      </div>
    </div>
    <div class="demo-card">
      <h3>One item, one clear status</h3>
      <p>Declined or canceled items go back to Available only if the best-by date hasn't passed.</p>
      <div class="flow">${pill('available')}<span class="arr">→</span>${pill('pending')}<span class="arr">→</span>${pill('reserved')}<span class="arr">→</span>${pill('completed')}</div>
      <div class="flow-counts">${counts.map((n, i) => `<div><b>${n}</b><span>${['Avail', 'Pend', 'Resv', 'Done'][i]}</span></div>`).join('')}</div>
    </div>
    <div class="demo-card">
      <h3>Admin review queue</h3>
      ${S.reports.length ? `<div class="reports">${S.reports.slice(0, 4).map((r) => `<div><b>${esc(r.reason)}</b><br><small>${esc(r.listingName)} · ${ago(r.t)}</small></div>`).join('')}</div>`
        : '<p style="margin:0">No reports yet. Use the 🚩 on a listing or in chat.</p>'}
    </div>`;
}

/* ---------- boot ---------- */
render();
