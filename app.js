'use strict';

/* =========================================================
   Last Call: clickable MVP prototype (v1.0 PRD)
   Everything is client-side; data lives in localStorage.
   ========================================================= */

/* ---------- constants ---------- */
const STORE_KEY = 'lastcall-prototype-v3';
const DAY = 86400000;
const HOUR = 3600000;
const AREAS = ['North Campus', 'West Campus', 'Central Campus', 'Collegetown', 'Fall Creek', 'Cayuga Heights'];
const PLACEHOLDERS = [
  ['🍝', '#FFE9A8'], ['🥫', '#F8D3BF'], ['🍚', '#EEF1E6'], ['🥛', '#D6E8F7'], ['🥣', '#F3E3C8'],
  ['🥜', '#F1DDBE'], ['🧃', '#DDEFD9'], ['🍜', '#FCE3CC'], ['🍞', '#F4E6CF'], ['🥤', '#DCEAF5'],
];
// Package details: what's printed on the manufacturer's label. Seller-tagged, only trusted with a label photo.
const DIETS = [['vegan', 'Vegan'], ['vegetarian', 'Vegetarian'], ['gluten-free', 'Gluten-free'], ['halal', 'Halal'], ['kosher', 'Kosher']];
const ALLERGENS = [['milk', 'Milk'], ['egg', 'Egg'], ['peanuts', 'Peanuts'], ['tree-nuts', 'Tree nuts'], ['wheat', 'Wheat'], ['soy', 'Soy'], ['fish', 'Fish'], ['shellfish', 'Shellfish'], ['sesame', 'Sesame']];
const tagName = (list, v) => (list.find(([k]) => k === v) || [, v])[1];
const PRICE_FILTERS = [['any', 'Any price'], ['free', 'Free'], ['2', 'Under $2'], ['5', 'Under $5']];
const LISTING_REASONS = ['Opened or past its best-by date', 'Homemade or prepared food', 'Not as described', 'Unsafe or inappropriate', 'Something else'];
const PICKUP_REASONS = ['Packaging was damaged or opened', 'No-show at pickup', 'I didn\'t receive the item', 'We disagree about the handoff', 'Something else'];
// FR-10: prepared / homemade food and opened items are out of scope for the MVP.
const HOMEMADE_RE = /\b(home[- ]?made|home[- ]?cooked|leftovers?|meal[- ]?prep(ped)?|cooked|baked by me)\b/i;
const OPENED_RE = /\b(opened|half[- ]eaten|half[- ]used|partially used|already open)\b/i;
const STATUS = {
  available: ['Available', 's-available'],
  pending: ['Pending', 's-pending'],
  reserved: ['Reserved', 's-reserved'],
  completed: ['Completed', 's-completed'],
  expired: ['Expired', 's-expired'],
  flagged: ['Under review', 's-expired'],
  removed: ['Removed', 's-expired'],
};
const USER_COLORS = ['#FFC400', '#A3D3A8', '#6AA8DB', '#D3B68A', '#F6B48A'];
const BOT_CHAT = [
  'Sounds good!',
  'Perfect, see you then. I\'ll bring it in a tote bag.',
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
  tag: '<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
  label: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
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
const roundQ = (x) => Math.max(0.25, Math.round(x * 4) / 4);
const firstName = (u) => (u ? u.name.split(' ')[0] : 'Someone');
const initials = (u) => (u ? u.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() : '?');
const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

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
function dur(ms) {
  const h = ms / HOUR;
  if (h < 1) return Math.max(1, Math.round(ms / 60000)) + 'm';
  if (h < 48) return Math.round(h) + 'h';
  return Math.round(h / 24) + 'd';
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
    photo: null, label: null, labelMock: null, pkg: null, emoji: PLACEHOLDERS[ph][0], bg: PLACEHOLDERS[ph][1], notes,
    status: 'available', requests: [], buyerId: null, agreedPrice: null, sellerDone: false, buyerDone: false,
    createdAt: now - hoursAgo * HOUR, ...extra,
  });
  const R = (buyerId, offer, hoursAgo, state = 'open') => ({ id: uid('r'), buyerId, offer, counter: null, state, t: now - hoursAgo * HOUR });
  const listings = [
    L('u-maya', 'Penne pasta, 1 lb box', 0, 210, 'Collegetown', 0, 'Bought a 2-pack and only need one. Box is still sealed.', 1, {
      labelMock: 'INGREDIENTS: Semolina (wheat), durum wheat flour.\nCONTAINS: WHEAT.\nVEGAN.',
      pkg: { diet: ['vegan', 'vegetarian'], allergens: ['wheat'] },
    }),
    L('u-jordan', 'Oat milk, 64 oz carton', 2.5, 9, 'North Campus', 3, 'Shelf-stable carton, never opened.', 3, {
      labelMock: 'INGREDIENTS: Oat base (water, oats), rapeseed oil, calcium carbonate, salt, vitamins A, D2, B12.\nCERTIFIED GLUTEN-FREE · VEGAN.',
      pkg: { diet: ['vegan', 'vegetarian', 'gluten-free'], allergens: [] },
    }),
    L('u-sam', 'Black beans, 2 cans', 1.5, 420, 'West Campus', 1, '', 6),
    L('u-priya', 'Jasmine rice, 2 lb bag', 3, 240, 'Central Campus', 2, 'Bought the big bag so this one is extra.', 9, {
      labelMock: 'INGREDIENTS: Thai jasmine rice.\nGLUTEN FREE. Packed in a facility free of the top 9 allergens.',
      pkg: { diet: ['vegan', 'vegetarian', 'gluten-free'], allergens: [] },
    }),
    // Two students asked at once: the seller picks one (PRD edge case).
    L('u-maya', 'Honey almond granola', 2, 45, 'Collegetown', 4, '', 20, {
      status: 'pending', requests: [R('u-jordan', null, 2), R('u-priya', 1.25, 1)],
      labelMock: 'INGREDIENTS: Whole grain oats, sugar, almonds, honey, canola oil, rice flour, salt.\nCONTAINS: ALMONDS.\nMAY CONTAIN: WHEAT, SOY.',
      pkg: { diet: ['vegetarian'], allergens: ['tree-nuts', 'wheat', 'soy'] },
    }),
    L('u-jordan', 'Flour tortillas (10 ct)', 1, 6, 'North Campus', 8, 'Best by next week, so use soon!', 26),
    L('u-sam', 'Creamy peanut butter, 16 oz', 2, 150, 'West Campus', 5, 'Safety seal intact.', 30, {
      labelMock: 'INGREDIENTS: Roasted peanuts, sugar, hydrogenated vegetable oil, salt.\nCONTAINS: PEANUTS.\nMade in a facility that also processes tree nuts.',
      pkg: { diet: ['vegan', 'vegetarian'], allergens: ['peanuts', 'tree-nuts'] },
    }),
    L('u-priya', 'Sparkling water, 8-pack', 0, 90, 'Central Campus', 9, 'Lime flavor, not my thing.', 34, {
      labelMock: 'INGREDIENTS: Carbonated water, natural lime flavor.\nVEGAN · GLUTEN FREE · Ⓚ KOSHER.',
      pkg: { diet: ['vegan', 'vegetarian', 'gluten-free', 'kosher'], allergens: [] },
    }),
    L('u-sam', 'Apple juice boxes (6)', 1.5, 30, 'Collegetown', 6, '', 48),
    L('u-jordan', 'Instant ramen, 5-pack', 0, 180, 'Fall Creek', 7, 'Spicy chicken flavor.', 52, {
      labelMock: 'INGREDIENTS: Wheat flour, palm oil, salt, soy sauce powder, chicken powder, chili, garlic.\nCONTAINS: WHEAT, SOY.\nMAY CONTAIN: MILK, EGG, SESAME.',
      pkg: { diet: [], allergens: ['wheat', 'soy', 'milk', 'egg', 'sesame'] },
    }),
    L('u-priya', 'Whole wheat bread, sealed', 1, 4, 'Cayuga Heights', 8, 'Bought two loaves by accident.', 60),
    L('u-maya', 'Canned chickpeas', 1, 300, 'Collegetown', 1, '', 100, { status: 'completed', buyerId: 'u-sam', requests: [R('u-sam', null, 96, 'accepted')], sellerDone: true, buyerDone: true, acceptedAt: now - 90 * HOUR, completedAt: now - 70 * HOUR }),
    L('u-sam', 'Pasta sauce jar', 3, 120, 'West Campus', 1, '', 130, { status: 'completed', buyerId: 'u-priya', agreedPrice: 2, requests: [R('u-priya', 2, 125, 'accepted')], sellerDone: true, buyerDone: true, acceptedAt: now - 120 * HOUR, completedAt: now - 110 * HOUR }),
  ];
  const events = listings.map((l) => ({ type: 'listed', t: l.createdAt }));
  const ev = (type, h, by) => events.push({ type, t: now - h * HOUR, by });
  ev('claimed', 96, 'u-sam'); ev('accepted', 90); ev('completed', 70);
  ev('claimed', 125, 'u-priya'); ev('offer', 125); ev('offerAccepted', 120); ev('accepted', 120); ev('completed', 110);
  ev('claimed', 80, 'u-jordan'); ev('declined', 78);
  ev('claimed', 60, 'u-sam'); ev('accepted', 55); ev('canceled', 40);
  ev('claimed', 2, 'u-jordan'); ev('claimed', 1, 'u-priya'); ev('offer', 1);
  for (let i = 0; i < 24; i++) ev('viewed', (i * 6.3) % 150);
  return { users, me: null, listings, messages: {}, reports: [], events, simulate: true, offers: true };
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
  q: '', price: 'any', area: 'all', sort: 'new', diet: [], avoid: [],
  signin: { step: 'email', email: '', code: '' },
  draft: { photo: null, ph: null, label: null },
  sheet: null, typing: null, toast: null,
};

const me = () => S.users.find((u) => u.id === S.me) || null;
const user = (id) => S.users.find((u) => u.id === id);
const getL = (id) => S.listings.find((l) => l.id === id);
const getR = (l, id) => l.requests.find((r) => r.id === id);
const chatKey = (l) => `${l.id}:${l.buyerId}`;
const log = (type, by) => S.events.push({ type, t: Date.now(), by });
const isBot = (id) => !!user(id)?.bot && id !== S.me;
const isLive = (r) => r.state === 'open' || r.state === 'countered';
const liveReqs = (l) => l.requests.filter(isLive);
const myLiveReq = (l, id) => l.requests.find((r) => r.buyerId === id && isLive(r));
const dealPrice = (l) => l.agreedPrice ?? l.price;
// Pending items stay claimable by others until the seller accepts one request (status model in PRD §4).
const claimable = (l, id) => ['available', 'pending'].includes(l.status) && daysUntil(l.bestBy) >= 0 && l.sellerId !== id && !myLiveReq(l, id);
const offersOn = (l) => S.offers && l.price > 0;

/* ---------- small render pieces ---------- */
const avatar = (u, cls = '') => `<span class="avatar ${cls}" style="background:${u?.color || '#ddd'}">${esc(initials(u))}</span>`;
const pill = (status) => `<span class="status ${STATUS[status][1]}">${STATUS[status][0]}</span>`;
const tagPill = (text, cls) => `<span class="status ${cls}">${esc(text)}</span>`;
const photo = (l) => (l.photo ? `<img src="${l.photo}" alt="">` : esc(l.emoji));
const thumb = (l, cls = 'thumb') => `<div class="${cls}" style="background:${l.bg || '#eee'}">${photo(l)}</div>`;
const reqWhat = (l, r) => (r.offer == null ? `Claim at <b>${fmtPrice(l.price)}</b>` : `Offer <b>${fmtPrice(r.offer)}</b> <s>${fmtPrice(l.price)}</s>`);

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
  sweep();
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
  if (view === 'detail') { const l = getL(id); if (l && l.sellerId !== S.me) { log('viewed', S.me); save(); } }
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
    <p class="tagline">Bought too much? Give it one last call.</p>`;
  if (s.step === 'email') {
    return `<div class="signin">${art}
      <div class="spacer"></div>
      <form data-form="email">
        <div class="field">
          <label for="email">Cornell email</label>
          <input class="input" id="email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="netid@cornell.edu" value="${esc(s.email)}" required>
          <div class="err" id="email-err"></div>
          <div class="help">Only verified Cornell students can post or claim groceries. Last Call is a student project, not an official Cornell service.</div>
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
      <div class="rules">
        <b>Community rules</b>
        <ul><li>Only unopened, store-packaged groceries that are still in date</li>
        <li>No homemade meals or leftovers</li>
        <li>Meet in public spots. Exact locations stay in private chat</li>
        <li>Payment, if any, happens in person, outside the app</li></ul>
      </div>
      <button class="btn orange block" type="submit">I agree, start browsing</button>
    </form></div>`;
}

/* ---------- tab bar ---------- */
function actionCount() {
  const u = me(); if (!u) return { selling: 0, buying: 0 };
  let selling = 0, buying = 0;
  for (const l of S.listings) {
    if (l.sellerId === u.id && ((l.status === 'pending' && l.requests.some((r) => r.state === 'open')) || (l.status === 'reserved' && !l.sellerDone))) selling++;
    if (l.buyerId === u.id && l.status === 'reserved' && !l.buyerDone) buying++;
    if (l.requests.some((r) => r.buyerId === u.id && r.state === 'countered')) buying++;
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
    <header class="top"><div class="grow"><div class="eyebrow">Hi ${esc(firstName(u))} 👋 Need one item? Check nearby.</div><h1>Browse groceries</h1></div>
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
      <div id="dietBar">${dietBar()}</div>
      <div id="results">${results()}</div>
    </div>`;
}
// Package-details filters. Only label-backed details count; an item with no label photo never passes a diet/allergen filter.
const hasPkg = (l) => !!(l.pkg && (l.label || l.labelMock));
const dietCount = () => ui.diet.length + ui.avoid.length;
function passesDiet(l) {
  if (!dietCount()) return true;
  if (!hasPkg(l)) return false;
  return ui.diet.every((d) => l.pkg.diet.includes(d)) && !ui.avoid.some((a) => l.pkg.allergens.includes(a));
}
function dietBar() {
  const on = [...ui.diet.map((d) => tagName(DIETS, d)), ...ui.avoid.map((a) => 'No ' + tagName(ALLERGENS, a).toLowerCase())];
  return `<button class="diet-btn ${on.length ? 'on' : ''}" data-act="dietOpen">${I.label}<span class="grow">${on.length ? esc(on.join(' · ')) : 'Diet & allergens'}</span>${on.length ? `<span class="count-pill">${on.length}</span>` : '<span class="dim">From package labels</span>'}</button>`;
}
function filtered() {
  const q = ui.q.trim().toLowerCase();
  let items = S.listings.filter((l) => ['available', 'pending'].includes(l.status) && daysUntil(l.bestBy) >= 0);
  if (q) items = items.filter((l) => (l.name + ' ' + l.notes).toLowerCase().includes(q));
  if (ui.price === 'free') items = items.filter((l) => l.price === 0);
  else if (ui.price !== 'any') items = items.filter((l) => l.price <= Number(ui.price));
  if (ui.area !== 'all') items = items.filter((l) => l.area === ui.area);
  items = items.filter(passesDiet);
  return items;
}
function results() {
  const items = filtered();
  const sorters = { new: (a, b) => b.createdAt - a.createdAt, date: (a, b) => a.bestBy.localeCompare(b.bestBy), price: (a, b) => a.price - b.price };
  items.sort(sorters[ui.sort]);
  if (!items.length) {
    return `<div class="empty"><div class="big">🧺</div><h3>Nothing here right now</h3>
      <p>${dietCount() ? 'Only items with a label photo match diet & allergen filters. Try removing one.' : 'Try a different area or price, or post something you won\'t use.'}</p>
      <button class="btn ghost sm" data-act="clearFilters">Clear filters</button></div>`;
  }
  return `<div class="count">${plural(items.length, 'item')} you can claim${dietCount() ? ' · matched on package labels' : ''}</div>
    <div class="grid">${items.map(card).join('')}</div>`;
}
function card(l) {
  const n = daysUntil(l.bestBy);
  const reqs = liveReqs(l).length;
  let tag = '';
  if (l.sellerId === S.me) tag = '<span class="mine-tag">YOURS</span>';
  else if (myLiveReq(l, S.me)) tag = '<span class="mine-tag req">REQUESTED</span>';
  else if (reqs) tag = `<span class="mine-tag req">${plural(reqs, 'request')}</span>`;
  return `<button class="card" data-act="open" data-id="${l.id}">
    ${thumb(l)}
    <span class="price ${l.price === 0 ? 'free' : ''}">${fmtPrice(l.price)}</span>
    ${tag}
    <div class="card-body">
      <div class="card-name">${esc(l.name)}</div>
      <div class="meta">${I.pin}${esc(l.area)}</div>
      <div class="meta ${n <= 7 ? 'soon' : ''}">${I.cal}Best by ${fmtDate(l.bestBy)}</div>
      ${hasPkg(l) && l.pkg.diet.length ? `<div class="dtags">${l.pkg.diet.filter((d) => d !== 'vegetarian' || !l.pkg.diet.includes('vegan')).slice(0, 2).map((d) => `<span>${tagName(DIETS, d)}</span>`).join('')}</div>` : ''}
    </div></button>`;
}

/* ---------- listing detail (FR-03, FR-05, FR-11, FR-13) ---------- */
function labelBlock(l) {
  let inner;
  if (l.label) inner = `<img class="label-img" src="${l.label}" alt="Seller's photo of the package's ingredient label">`;
  else if (l.labelMock) inner = `<div class="label-mock"><small>Seller's photo of package label</small>${esc(l.labelMock).replace(/\n/g, '<br>')}</div>`;
  else inner = `<div class="label-none">${I.label}<span>No label photo was added. If ingredients matter to you, check the package before you take it.</span></div>`;
  let details = '';
  if (hasPkg(l)) {
    const row = (k, v) => `<div><small>${k}</small><b>${v}</b></div>`;
    details = `<div class="pkg">
      ${row('Label says', l.pkg.diet.length ? l.pkg.diet.map((d) => tagName(DIETS, d)).join(' · ') : 'No dietary claims')}
      ${row('Allergens listed', l.pkg.allergens.length ? l.pkg.allergens.map((a) => tagName(ALLERGENS, a)).join(' · ') : 'None listed')}
      <em>Tagged by the seller from the label photo below. Compare them yourself.</em></div>`;
  }
  return `<div class="section-title">Package label</div>${details}${inner}
    <p class="fine" style="margin-top:8px">Last Call doesn't check ingredients or allergens and never marks an item “allergen-safe.” Read the manufacturer's label yourself.</p>`;
}
function viewDetail() {
  const l = getL(ui.id);
  if (!l) { ui.view = 'browse'; return viewBrowse(); }
  const u = me(); const seller = user(l.sellerId);
  const sellerDone = S.listings.filter((x) => x.sellerId === seller.id && x.status === 'completed').length;
  const mine = l.sellerId === u.id; const myClaim = l.buyerId === u.id;
  const r = myLiveReq(l, u.id);
  const n = daysUntil(l.bestBy);
  const sName = esc(firstName(seller));

  let cta;
  if (mine) {
    cta = `<div class="note">This is your listing · ${pill(l.status)}</div><button class="btn ghost block" data-act="go" data-v="activity" data-tab="selling">Manage in Activity</button>`;
  } else if (myClaim && l.status === 'reserved') {
    cta = `<div class="note"><b>Reserved for you at ${fmtPrice(dealPrice(l))}.</b> Pick a time and spot in chat.</div>
      <button class="btn block" data-act="chat" data-id="${l.id}">${I.chat}Open chat</button>`;
  } else if (myClaim && l.status === 'completed') {
    cta = `<div class="note"><b>Picked up ✓</b> Thanks for keeping food out of the trash.</div>`;
  } else if (r && r.state === 'countered') {
    cta = `<div class="note"><b>${sName} countered at ${fmtPrice(r.counter)}</b> (you offered ${fmtPrice(r.offer)}, asking ${fmtPrice(l.price)})</div>
      <div class="btn-row"><button class="btn ghost" data-act="rejectCounter" data-id="${l.id}" data-req="${r.id}">Decline</button>
      <button class="btn orange" data-act="acceptCounter" data-id="${l.id}" data-req="${r.id}">Accept ${fmtPrice(r.counter)}</button></div>`;
  } else if (r) {
    cta = `<div class="note"><b>${r.offer == null ? 'Request sent.' : `Offer of ${fmtPrice(r.offer)} sent.`}</b> Waiting for ${sName} to respond.</div>
      <button class="btn ghost block danger" data-act="withdraw" data-id="${l.id}" data-req="${r.id}">Withdraw ${r.offer == null ? 'request' : 'offer'}</button>`;
  } else if (claimable(l, u.id)) {
    const others = liveReqs(l).length;
    cta = `${others ? `<div class="note">${plural(others, 'other student')} asked for this. ${sName} will pick one.</div>` : ''}
      <div class="btn-row">
        ${offersOn(l) ? `<button class="btn ghost" data-act="offerAsk" data-id="${l.id}">${I.tag}Make offer</button>` : ''}
        <button class="btn orange" data-act="claimAsk" data-id="${l.id}">Claim · ${fmtPrice(l.price)}</button>
      </div>`;
  } else {
    cta = `<div class="note">This item is no longer available.</div><button class="btn ghost block" data-act="go" data-v="browse">Back to browse</button>`;
  }

  return `
    <header class="top overlay">
      <button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>
      ${mine ? '' : `<button class="icon-btn" data-act="report" data-id="${l.id}" data-ctx="listing" aria-label="Report listing">${I.flag}</button>`}
    </header>
    <div class="content flush">
      ${thumb(l, 'hero')}
      <div class="detail">
        ${pill(l.status)}
        <h2>${esc(l.name)}</h2>
        <div class="bigprice ${l.price === 0 ? 'free' : ''}">${fmtPrice(l.price)}${offersOn(l) ? '<span class="obo">open to offers</span>' : ''}</div>
        <div class="facts">
          <div class="fact"><span class="ic">${I.cal}</span><div><small>Best by</small><b>${fmtDate(l.bestBy, true)}</b><em style="${n <= 7 ? 'color:var(--orange);font-weight:600' : ''}">${untilText(l.bestBy)}</em></div></div>
          <div class="fact"><span class="ic">${I.box}</span><div><small>Condition</small><b>${esc(l.condition)} · store-bought</b><em>Check the seal at pickup. You don't have to take it if it's damaged.</em></div></div>
          <div class="fact"><span class="ic">${I.pin}</span><div><small>Pickup area</small><b>${esc(l.area)}</b><em>The exact meetup spot is shared in chat after the seller accepts</em></div></div>
        </div>
        ${l.notes ? `<div class="notes">“${esc(l.notes)}”</div>` : ''}
        ${labelBlock(l)}
        <div class="seller" style="margin-top:16px">${avatar(seller)}<div class="grow"><b>${esc(seller.name)}${mine ? ' (you)' : ''}</b>
          <span class="verified">${I.shield}Verified Cornell</span> · <small style="color:var(--muted)">${plural(sellerDone, 'exchange')}</small></div></div>
        <p class="fine">Cornell verification confirms who someone is, not that food is safe. Last Call only allows unopened, store-packaged groceries with a future best-by date. Posted ${ago(l.createdAt)}.</p>
      </div>
    </div>
    <div class="cta">${cta}</div>`;
}

/* ---------- sell / create listing (FR-02, FR-10) ---------- */
function photoInner(d) {
  return d.photo ? `<img src="${d.photo}" alt="Item photo">`
    : d.ph !== null ? `<span class="em">${PLACEHOLDERS[d.ph][0]}</span>`
    : `<span class="cam">${I.camera}Photo of the item in its original package</span>`;
}
function labelInner(d) {
  return d.label ? `<img src="${d.label}" alt="Label photo">` : `<span class="cam">${I.label}Add a label photo</span>`;
}
function viewSell() {
  const u = me(); const d = ui.draft;
  return `
    <header class="top"><div class="grow"><div class="eyebrow">Have an unopened item you won't finish?</div><h1>Post it in a minute</h1></div></header>
    <form class="content" data-form="listing" novalidate>
      <div class="field">
        <label class="photo-drop ${d.photo || d.ph !== null ? 'has' : ''}" id="drop" style="${d.ph !== null && !d.photo ? `background:${PLACEHOLDERS[d.ph][1]}` : ''}">
          ${photoInner(d)}<input type="file" id="photo" accept="image/*" capture="environment">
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
        ${S.offers ? '<div class="help">Buyers can send a lower offer. You can accept, counter, or decline.</div>' : ''}
        <div class="err" data-err="price"></div></div>
      <div class="field"><label for="bestBy">Best-by date</label>
        <input class="input" id="bestBy" name="bestBy" type="date" min="${addDays(1)}">
        <div class="err" data-err="bestBy"></div></div>
      <div class="field"><span class="label">Eligibility</span>
        <label class="check"><input type="checkbox" name="unopened"><span><b>Unopened &amp; sealed</b><small>Still in its original packaging, never opened.</small></span></label>
        <div class="err" data-err="unopened"></div>
        <label class="check" style="margin-top:8px"><input type="checkbox" name="storebought"><span><b>Store-bought, not homemade</b><small>Homemade meals, leftovers and anything you cooked can't be listed.</small></span></label>
        <div class="err" data-err="storebought"></div></div>
      <div class="field"><span class="label">Ingredient / allergen label <span style="font-weight:500;color:var(--muted)">(optional, recommended)</span></span>
        <label class="photo-drop small ${d.label ? 'has' : ''}" id="labelDrop">${labelInner(d)}<input type="file" id="labelPhoto" accept="image/*" capture="environment"></label>
        <div class="help">A clear photo of the manufacturer's label lets buyers check ingredients themselves.</div>
        <div class="sub-label">What the label says <span>(tick only what's printed on it)</span></div>
        <div class="tagpick">${DIETS.map(([v, t]) => `<label><input type="checkbox" name="diet" value="${v}"><span>${t}</span></label>`).join('')}</div>
        <div class="sub-label">Allergens in “Contains” or “May contain”</div>
        <div class="tagpick">${ALLERGENS.map(([v, t]) => `<label><input type="checkbox" name="allergen" value="${v}"><span>${t}</span></label>`).join('')}</div>
        <div class="help">These show up in buyers' diet &amp; allergen filters, but only with a label photo so buyers can check.</div>
        <div class="err" data-err="label"></div></div>
      <div class="field"><label for="areaIn">General pickup area</label>
        <select class="input" id="areaIn" name="area">${AREAS.map((a) => `<option ${a === u.area ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <div class="help">Only the area is public. You'll share the exact spot in chat.</div></div>
      <div class="field"><label for="notes">Notes <span style="font-weight:500;color:var(--muted)">(optional)</span></label>
        <textarea class="input" id="notes" name="notes" maxlength="160" placeholder="Why you're giving it away, flavor, size…"></textarea></div>
      <button class="btn orange block" type="submit">Post listing</button>
    </form>`;
}

/* ---------- activity (FR-05 – FR-09, FR-13 – FR-15) ---------- */
function buyerView(l, id) {
  if (l.buyerId === id) return { kind: l.status };
  const mineReqs = l.requests.filter((r) => r.buyerId === id && r.state !== 'withdrawn');
  const r = mineReqs[mineReqs.length - 1];
  if (!r) return null;
  if (isLive(r)) return { kind: r.state, r };
  return { kind: r.state, r }; // declined | closed | canceled
}
function viewActivity() {
  const u = me(); const c = actionCount();
  const tab = ui.tab;
  let body;
  if (tab === 'selling') {
    const order = { pending: 0, reserved: 1, available: 2, flagged: 3, completed: 4, expired: 5, removed: 6 };
    const list = S.listings.filter((l) => l.sellerId === u.id && (l.status !== 'removed' || l.takenDown))
      .sort((a, b) => order[a.status] - order[b.status] || b.createdAt - a.createdAt);
    body = list.length ? list.map(sellingCard).join('')
      : `<div class="empty"><div class="big">📦</div><h3>No listings yet</h3><p>Have an unopened item you won't finish? Post it in under a minute.</p><button class="btn orange sm" data-act="go" data-v="sell">+ New listing</button></div>`;
  } else {
    const order = { countered: 0, reserved: 1, open: 2, completed: 3, declined: 4, closed: 4, canceled: 4, flagged: 4 };
    const list = S.listings.map((l) => ({ l, v: buyerView(l, u.id) })).filter((x) => x.v)
      .sort((a, b) => (order[a.v.kind] ?? 5) - (order[b.v.kind] ?? 5) || b.l.createdAt - a.l.createdAt);
    body = list.length ? list.map(({ l, v }) => buyingCard(l, v)).join('')
      : `<div class="empty"><div class="big">🛒</div><h3>No claims yet</h3><p>Need one grocery item? See what's available nearby.</p><button class="btn sm" data-act="go" data-v="browse">Browse groceries</button></div>`;
  }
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
function actTop(l, sub, status) {
  return `<div class="act-top" data-act="open" data-id="${l.id}">${thumb(l)}<div class="grow"><b>${esc(l.name)}</b><div class="sub">${sub}</div></div>${status || pill(l.status)}</div>`;
}
function reqRow(l, r) {
  const b = user(r.buyerId);
  let what, btns;
  if (r.state === 'countered') {
    what = `You countered at <b>${fmtPrice(r.counter)}</b>. Waiting for ${esc(firstName(b))}.`;
    btns = `<button class="btn ghost sm" data-act="decline" data-id="${l.id}" data-req="${r.id}">Withdraw counter</button>`;
  } else {
    what = reqWhat(l, r);
    btns = `<button class="btn ghost sm" data-act="decline" data-id="${l.id}" data-req="${r.id}">Decline</button>
      ${r.offer != null && S.offers ? `<button class="btn ghost sm" data-act="counterAsk" data-id="${l.id}" data-req="${r.id}">Counter</button>` : ''}
      <button class="btn sm" data-act="accept" data-id="${l.id}" data-req="${r.id}">Accept ${fmtPrice(r.offer ?? l.price)}</button>`;
  }
  return `<div class="req">${avatar(b)}<div class="grow"><b>${esc(b.name)}</b><span>${what} · ${ago(r.t)}</span></div></div><div class="btn-row">${btns}</div>`;
}
function sellingCard(l) {
  const b = user(l.buyerId);
  const sub = `${fmtPrice(dealPrice(l))}${l.agreedPrice != null && l.agreedPrice !== l.price ? ` <s>${fmtPrice(l.price)}</s>` : ''} · ${esc(l.area)}`;
  let extra = '', needs = false;
  if (l.status === 'available') {
    extra = `<div class="act-msg">Live in browse · posted ${ago(l.createdAt)}</div>
      <div class="btn-row"><button class="btn ghost sm danger" data-act="remove" data-id="${l.id}">Remove listing</button></div>`;
  } else if (l.status === 'pending') {
    const reqs = liveReqs(l);
    needs = reqs.some((r) => r.state === 'open');
    extra = `<div class="reqs">${reqs.map((r) => reqRow(l, r)).join('')}</div>
      ${reqs.length > 1 ? '<div class="help">Accepting one request declines the others. Only one buyer can hold an item.</div>' : ''}
      <div class="btn-row"><button class="btn quiet sm" data-act="remove" data-id="${l.id}">Remove listing</button></div>`;
  } else if (l.status === 'reserved') {
    needs = !l.sellerDone;
    extra = `<div class="act-msg">${avatar(b)}<span>Reserved for <b>${esc(b.name)}</b> at ${fmtPrice(dealPrice(l))}. ${l.sellerDone ? 'Waiting for them to confirm receipt.' : l.buyerDone ? 'They confirmed receipt. Mark it handed off.' : 'Arrange pickup in chat.'}</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="chat" data-id="${l.id}">${I.chat}Chat</button>
      ${l.sellerDone ? '' : `<button class="btn sm" data-act="handoff" data-id="${l.id}">Mark handed off</button>`}</div>
      <div class="btn-row"><button class="btn quiet sm" data-act="cancelAsk" data-id="${l.id}">Cancel pickup</button></div>`;
  } else if (l.status === 'completed') {
    extra = `<div class="act-msg">✅ Handed off to ${esc(b?.name || 'buyer')} · ${ago(l.completedAt)}</div>`;
  } else if (l.status === 'expired') {
    extra = `<div class="act-msg">The best-by date passed, so this was pulled from browse and can't be claimed.</div>`;
  } else if (l.status === 'flagged') {
    extra = `<div class="act-msg">⚠️ A packaging problem was reported at pickup. The Last Call team is reviewing it, and it won't return to browse.</div>`;
  } else if (l.status === 'removed') {
    extra = `<div class="act-msg">Taken down after review for breaking the listing rules.</div>`;
  }
  return `<div class="act ${needs ? 'needs' : ''}">${actTop(l, sub)}${extra}</div>`;
}
function buyingCard(l, v) {
  const s = user(l.sellerId); const sName = esc(firstName(s));
  const r = v.r;
  const price = l.buyerId === S.me ? dealPrice(l) : r?.counter ?? r?.offer ?? l.price;
  const sub = `${fmtPrice(price)} · from ${sName} · ${esc(l.area)}`;
  let extra = '', needs = false, status = null;
  if (v.kind === 'open') {
    status = pill('pending');
    extra = `<div class="act-msg">⏳ ${r.offer == null ? 'Claim' : `Offer of ${fmtPrice(r.offer)}`} sent. Waiting for ${sName}.</div>
      <div class="btn-row"><button class="btn ghost sm danger" data-act="withdraw" data-id="${l.id}" data-req="${r.id}">Withdraw</button></div>`;
  } else if (v.kind === 'countered') {
    needs = true; status = tagPill('Counteroffer', 's-pending');
    extra = `<div class="act-msg">${avatar(s)}<span>${sName} countered at <b>${fmtPrice(r.counter)}</b>. You offered ${fmtPrice(r.offer)}.</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="rejectCounter" data-id="${l.id}" data-req="${r.id}">Decline</button>
      <button class="btn sm" data-act="acceptCounter" data-id="${l.id}" data-req="${r.id}">Accept ${fmtPrice(r.counter)}</button></div>`;
  } else if (v.kind === 'reserved') {
    needs = !l.buyerDone;
    extra = `<div class="act-msg">${avatar(s)}<span>${l.buyerDone ? `You confirmed receipt. Waiting for ${sName}.` : l.sellerDone ? `${sName} marked it handed off. Got it?` : 'Accepted! Agree on a time and exact spot.'}</span></div>
      <div class="btn-row"><button class="btn ghost sm" data-act="chat" data-id="${l.id}">${I.chat}Chat</button>
      ${l.buyerDone ? '' : `<button class="btn sm" data-act="received" data-id="${l.id}">Confirm received</button>`}</div>
      <div class="btn-row"><button class="btn quiet sm" data-act="cancelAsk" data-id="${l.id}">Cancel pickup</button></div>`;
  } else if (v.kind === 'completed') {
    extra = `<div class="act-msg">✅ Picked up from ${esc(s.name)} · ${ago(l.completedAt)}</div>`;
  } else {
    status = tagPill(v.kind === 'canceled' ? 'Canceled' : 'Not accepted', 's-expired');
    const why = { declined: `${sName} declined this request.`, closed: `${sName} went with another student.`, canceled: 'The pickup was canceled.' }[v.kind] || 'This request is closed.';
    extra = `<div class="act-msg">${why}</div>`;
  }
  return `<div class="act ${needs ? 'needs' : ''}">${actTop(l, sub, status)}${extra}</div>`;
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
    ? ['Free after 5pm today?', `I can meet in a public spot near ${l.area}.`, 'On my way!']
    : ['When works for you?', 'Is 6pm today ok?', 'I\'m here!'];
  return `
    <header class="top"><button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>
      <div class="chat-head grow" data-act="open" data-id="${l.id}" style="cursor:pointer">${thumb(l)}<div style="min-width:0"><b>${esc(other.name)}</b><small>${esc(l.name)} · ${fmtPrice(dealPrice(l))}</small></div></div>
      <button class="icon-btn" data-act="report" data-id="${l.id}" data-ctx="pickup" aria-label="Report a problem">${I.flag}</button></header>
    <div class="banner">${pill(l.status)}${banner}</div>
    ${l.status === 'reserved' ? `<button class="problem" data-act="report" data-id="${l.id}" data-ctx="pickup">${isSeller ? 'No-show or a problem? Report it' : 'Packaging damaged or another problem? Report it'}</button>` : ''}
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
      <div class="section-title">Community rules</div>
      <div class="rules flat"><ul>
        <li>Unopened, store-packaged, in-date groceries only</li>
        <li>No homemade meals, leftovers, or opened items</li>
        <li>Meet somewhere public. Exact spots stay in private chat</li>
        <li>Pay in person if there's a price. Last Call doesn't handle payments</li>
        <li>Report bad listings or failed pickups. The team reviews every report</li></ul></div>
      <div class="section-title">Coming in phase 2</div>
      <div class="soon-list">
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
  if (sh.type === 'diet') return sheetWrap(dietSheet());
  const l = getL(sh.id); if (!l) return '';
  const s = user(l.sellerId);
  let body = '';
  if (sh.type === 'claim') {
    body = `<h3>Claim ${esc(l.name)}?</h3>
      <p>${esc(firstName(s))} will get your request and can accept or decline. Other students can also ask until ${esc(firstName(s))} accepts someone. Any payment happens in person. Last Call doesn't process payments.</p>
      <div class="fact" style="margin-bottom:8px"><span class="ic">${I.pin}</span><div><small>Pickup area</small><b>${esc(l.area)}</b><em>Is the trip worth it? You'll agree on the exact spot in chat.</em></div></div>
      <button class="btn orange block" data-act="claim" data-id="${l.id}">Send claim · ${fmtPrice(l.price)}</button>
      <button class="btn quiet block" data-act="closeSheet">Not now</button>`;
  } else if (sh.type === 'offer') {
    const sug = roundQ(l.price * 0.6);
    body = `<h3>Make an offer</h3>
      <p>${esc(firstName(s))} is asking <b>${fmtPrice(l.price)}</b> for ${esc(l.name)}. They can accept, counter, or decline. You can still withdraw your offer before they respond.</p>
      <form data-form="offer" data-id="${l.id}" novalidate>
        <div class="field"><label for="offerIn">Your offer</label>
          <div class="prefix"><span>$</span><input class="input" id="offerIn" name="amount" type="number" min="0.25" step="0.25" max="${l.price - 0.25}" inputmode="decimal" value="${sug.toFixed(2)}"></div>
          <div class="err" id="offer-err"></div></div>
        <button class="btn orange block" type="submit">Send offer</button>
        <button class="btn quiet block" type="button" data-act="closeSheet">Cancel</button>
      </form>`;
  } else if (sh.type === 'counter') {
    const r = getR(l, sh.req); const b = user(r.buyerId);
    const sug = roundQ((r.offer + l.price) / 2);
    body = `<h3>Counter ${esc(firstName(b))}'s offer</h3>
      <p>${esc(firstName(b))} offered <b>${fmtPrice(r.offer)}</b> (you're asking ${fmtPrice(l.price)}). If they accept your counter, the item is reserved for them at that price.</p>
      <form data-form="counter" data-id="${l.id}" data-req="${r.id}" novalidate>
        <div class="field"><label for="counterIn">Your counter</label>
          <div class="prefix"><span>$</span><input class="input" id="counterIn" name="amount" type="number" step="0.25" min="${r.offer + 0.25}" max="${l.price - 0.25}" inputmode="decimal" value="${sug.toFixed(2)}"></div>
          <div class="err" id="counter-err"></div></div>
        <button class="btn block" type="submit">Send counter</button>
        <button class="btn quiet block" type="button" data-act="closeSheet">Cancel</button>
      </form>`;
  } else if (sh.type === 'cancel') {
    const ok = daysUntil(l.bestBy) >= 0;
    body = `<h3>Cancel this pickup?</h3>
      <p>${ok ? 'The item will go back to Available so someone else can claim it.' : 'The best-by date has passed, so the item will be marked Expired instead of returning to browse.'}</p>
      <button class="btn block" style="background:var(--danger)" data-act="cancel" data-id="${l.id}">Yes, cancel pickup</button>
      <button class="btn quiet block" data-act="closeSheet">Keep it</button>`;
  } else if (sh.type === 'report') {
    const pickup = sh.ctx === 'pickup' && l.status === 'reserved';
    const reasons = sh.ctx === 'pickup' ? PICKUP_REASONS : LISTING_REASONS;
    body = `<h3>${sh.ctx === 'pickup' ? 'Report a pickup problem' : 'Report this listing'}</h3>
      <p>Tell us what went wrong with “${esc(l.name)}”. Reports go to the Last Call team for manual review.</p>
      <form data-form="report" data-id="${l.id}" data-ctx="${sh.ctx}">
        <div class="radio-list">${reasons.map((r, i) => `<label><input type="radio" name="reason" value="${esc(r)}" ${i === 0 ? 'checked' : ''}>${esc(r)}</label>`).join('')}</div>
        <textarea class="input" name="details" placeholder="Anything else we should know? (optional)" maxlength="300"></textarea>
        ${pickup ? `<label class="check" style="margin-top:10px"><input type="checkbox" name="cancelToo" checked><span><b>Also cancel this pickup</b><small>You don't have to complete an exchange you disagree with. Damaged items won't go back on sale.</small></span></label>` : ''}
        <button class="btn orange block" type="submit">Submit report</button>
        <button class="btn quiet block" type="button" data-act="closeSheet">Cancel</button>
      </form>`;
  }
  return sheetWrap(body);
}
const sheetWrap = (body) => `<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${body}</div></div>`;
function dietSheet() {
  const chip = (act, v, t, on) => `<button class="chip ${on ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  const n = filtered().length;
  return `<h3>Diet &amp; allergens</h3>
    <p>Filters use what sellers tagged from the package label, and only items with a label photo are shown. It's not a safety guarantee. Always read the label before you eat it.</p>
    <div class="section-title" style="margin-top:0">Label says</div>
    <div class="chip-wrap">${DIETS.map(([v, t]) => chip('dietTog', v, t, ui.diet.includes(v))).join('')}</div>
    <div class="section-title">Hide items that list</div>
    <div class="chip-wrap">${ALLERGENS.map(([v, t]) => chip('avoidTog', v, t, ui.avoid.includes(v))).join('')}</div>
    <button class="btn orange block" style="margin-top:18px" data-act="closeSheet">Show ${plural(n, 'item')}</button>
    ${dietCount() ? '<button class="btn quiet block" data-act="dietClear">Clear diet filters</button>' : ''}`;
}

/* =========================================================
   STATE TRANSITIONS  (Available → Pending → Reserved → Completed)
   ========================================================= */
function addMsg(l, from, text) {
  const k = chatKey(l);
  (S.messages[k] = S.messages[k] || []).push({ from, text, t: Date.now() });
}
function syncStatus(l) {
  if (l.status === 'available' || l.status === 'pending') l.status = liveReqs(l).length ? 'pending' : 'available';
}
function closeLive(l, state = 'closed') { l.requests.forEach((r) => { if (isLive(r)) r.state = state; }); }

// Items that pass their best-by date stop being claimable (PRD edge case).
function sweep() {
  for (const l of S.listings) {
    if ((l.status === 'available' || l.status === 'pending') && daysUntil(l.bestBy) < 0) {
      closeLive(l); l.status = 'expired'; log('expired');
    }
  }
}
function request(l, buyerId, offer = null) {
  if (!claimable(l, buyerId)) return null;
  const r = { id: uid('r'), buyerId, offer, counter: null, state: 'open', t: Date.now() };
  l.requests.push(r); syncStatus(l);
  log('claimed', buyerId); if (offer != null) log('offer', buyerId);
  return r;
}
// FR-06: the first accepted request wins; every other live request closes.
function reserve(l, r, price) {
  if (l.status !== 'pending' || !isLive(r)) return false;
  r.state = 'accepted'; closeLive(l);
  l.status = 'reserved'; l.buyerId = r.buyerId; l.agreedPrice = price; l.acceptedAt = Date.now();
  log('accepted');
  addMsg(l, 'system', `${firstName(user(l.sellerId))} accepted. Agreed price: ${fmtPrice(price)}${price ? ', paid in person, outside the app' : ''}. Agree on a time and a public spot.`);
  return true;
}
function accept(l, r) {
  if (r.state !== 'open') return false;
  if (r.offer != null) log('offerAccepted');
  return reserve(l, r, r.offer ?? l.price);
}
function acceptCounter(l, r) {
  if (r.state !== 'countered') return false;
  log('offerAccepted');
  return reserve(l, r, r.counter);
}
function decline(l, r, state = 'declined') {
  if (!isLive(r)) return;
  r.state = state; syncStatus(l);
  log(state === 'withdrawn' ? 'withdrawn' : 'declined');
}
function counter(l, r, amount) {
  if (r.state !== 'open') return;
  r.counter = amount; r.state = 'countered'; log('countered');
}
// FR-09: return to Available only if still eligible.
function returnToAvailable(l, why) {
  const r = l.requests.find((x) => x.state === 'accepted' && x.buyerId === l.buyerId);
  if (r) r.state = 'canceled';
  l.buyerId = null; l.agreedPrice = null; l.sellerDone = false; l.buyerDone = false;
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
function botGreets(l) {
  botTyping(l, 2400, `Hi! It's yours 🙂 I'm around ${l.area}. Does today around 5pm work?`, l.sellerId);
}
// A demo seller responds to my claim or offer.
function botRespond(lid, rid) {
  const l = getL(lid);
  if (!isBot(l.sellerId)) return;
  later(2600, () => {
    const cur = getL(lid); const r = cur && getR(cur, rid);
    if (!r || r.state !== 'open') return;
    const sName = firstName(user(cur.sellerId));
    if (r.offer == null || r.offer >= cur.price * 0.75) {
      if (accept(cur, r)) { toast(`${sName} accepted${r.offer != null ? ' your offer' : ''}! 🎉`); botGreets(cur); }
    } else {
      const c = roundQ((r.offer + cur.price) / 2);
      if (c > r.offer && c < cur.price) { counter(cur, r, c); toast(`${sName} countered at ${fmtPrice(c)}`); }
      else if (accept(cur, r)) { toast(`${sName} accepted your offer! 🎉`); botGreets(cur); }
    }
  });
}
// Demo buyers request what I post: two at once, so the seller sees the queue.
function botsRequestMyListing(id) {
  const bots = S.users.filter((u) => u.bot && u.id !== S.me).sort(() => Math.random() - 0.5);
  const [a, b] = bots;
  later(6000, () => {
    const l = getL(id); if (!l) return;
    const off = offersOn(l) && l.price >= 2 ? roundQ(l.price * 0.6) : null;
    if (request(l, a.id, off)) toast(off != null ? `${a.name} offered ${fmtPrice(off)} for your “${l.name}”` : `${a.name} requested your “${l.name}”`);
  });
  later(11000, () => {
    const l = getL(id); if (!l) return;
    if (request(l, b.id, null)) toast(`${b.name} also requested your “${l.name}”`);
  });
}

/* =========================================================
   ACTIONS
   ========================================================= */
const toggleIn = (arr, v) => { const i = arr.indexOf(v); if (i < 0) arr.push(v); else arr.splice(i, 1); };
const ctx = (el) => { const l = getL(el.dataset.id); return { l, r: l && el.dataset.req ? getR(l, el.dataset.req) : null }; };

const actions = {
  go(el) { if (el.dataset.tab) ui.tab = el.dataset.tab; go(el.dataset.v); },
  open(el) { go('detail', el.dataset.id); },
  back() { go(ui.back || 'browse'); },
  chat(el) { go('chat', el.dataset.id); },
  tab(el) { ui.tab = el.dataset.v; render(); },
  price(el) { ui.price = el.dataset.v; document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.v === ui.price)); $('#results').innerHTML = results(); },
  clearFilters() { ui.q = ''; ui.price = 'any'; ui.area = 'all'; ui.diet = []; ui.avoid = []; render(); },
  dietOpen() { ui.sheet = { type: 'diet' }; render(); },
  dietTog(el) { toggleIn(ui.diet, el.dataset.v); render(); },
  avoidTog(el) { toggleIn(ui.avoid, el.dataset.v); render(); },
  dietClear() { ui.diet = []; ui.avoid = []; render(); },
  closeSheet() { ui.sheet = null; render(); },
  scrim(el, e) { if (e.target === el) { ui.sheet = null; render(); } },
  signinBack() { ui.signin.step = 'email'; render(); },

  claimAsk(el) { ui.sheet = { type: 'claim', id: el.dataset.id }; render(); },
  offerAsk(el) { ui.sheet = { type: 'offer', id: el.dataset.id }; render(); setTimeout(() => $('#offerIn')?.select(), 0); },
  counterAsk(el) { ui.sheet = { type: 'counter', id: el.dataset.id, req: el.dataset.req }; render(); setTimeout(() => $('#counterIn')?.select(), 0); },
  claim(el) {
    const l = getL(el.dataset.id);
    const r = request(l, S.me);
    ui.sheet = null;
    if (!r) { toast('This item is no longer available. Try another one.'); render(); return; }
    save(); render();
    toast(`Request sent to ${firstName(user(l.sellerId))}`);
    botRespond(l.id, r.id);
  },
  withdraw(el) {
    const { l, r } = ctx(el);
    if (r && r.buyerId === S.me && isLive(r)) { decline(l, r, 'withdrawn'); save(); toast('Withdrawn'); render(); }
  },
  accept(el) {
    const { l, r } = ctx(el);
    const others = liveReqs(l).length - 1;
    if (!accept(l, r)) { toast('That request is no longer open.'); render(); return; }
    save(); render();
    toast(`Reserved for ${firstName(user(l.buyerId))}${others > 0 ? ` · ${plural(others, 'other request')} declined` : ''}`);
    if (isBot(l.buyerId)) botTyping(l, 2200, 'Thank you!! When works for you? I\'m free most of this afternoon.', l.buyerId);
  },
  decline(el) {
    const { l, r } = ctx(el); const b = user(r.buyerId);
    decline(l, r); save(); render();
    toast(l.status === 'available' ? `Declined ${firstName(b)}. Item is back in browse.` : `Declined ${firstName(b)}`);
  },
  acceptCounter(el) {
    const { l, r } = ctx(el);
    if (!acceptCounter(l, r)) { toast('Sorry, the seller already went with someone else.'); render(); return; }
    save(); render(); toast(`Reserved for you at ${fmtPrice(l.agreedPrice)} 🎉`);
    if (isBot(l.sellerId)) botGreets(l);
  },
  rejectCounter(el) { const { l, r } = ctx(el); decline(l, r, 'withdrawn'); save(); render(); toast('Counteroffer declined'); },
  cancelAsk(el) { ui.sheet = { type: 'cancel', id: el.dataset.id }; render(); },
  cancel(el) {
    const l = getL(el.dataset.id);
    returnToAvailable(l, 'canceled'); ui.sheet = null; save();
    if (ui.view === 'chat') ui.view = 'activity';
    render(); toast(l.status === 'available' ? 'Pickup canceled. Item is back in browse.' : 'Pickup canceled. Item expired.');
  },
  remove(el) { const l = getL(el.dataset.id); closeLive(l, 'declined'); l.status = 'removed'; save(); render(); toast('Listing removed'); },
  handoff(el) {
    const l = getL(el.dataset.id); l.sellerDone = true;
    const done = checkComplete(l); save(); render();
    toast(done ? 'Exchange complete 🎉' : `Marked handed off. Waiting for ${firstName(user(l.buyerId))}.`);
    if (!done && isBot(l.buyerId)) later(2500, () => { const c = getL(l.id); if (c.status === 'reserved') { c.buyerDone = true; if (checkComplete(c)) toast(`${firstName(user(c.buyerId))} confirmed receipt. Exchange complete 🎉`); } });
  },
  received(el) {
    const l = getL(el.dataset.id); l.buyerDone = true;
    const done = checkComplete(l); save(); render();
    toast(done ? 'Exchange complete 🎉' : `Thanks! Waiting for ${firstName(user(l.sellerId))} to confirm.`);
    if (!done && isBot(l.sellerId)) later(2500, () => { const c = getL(l.id); if (c.status === 'reserved') { c.sellerDone = true; if (checkComplete(c)) toast(`${firstName(user(c.sellerId))} confirmed. Exchange complete 🎉`); } });
  },
  quick(el) { sendMessage(getL(el.dataset.id), el.dataset.text); },
  report(el) { ui.sheet = { type: 'report', id: el.dataset.id, ctx: el.dataset.ctx || 'listing' }; render(); },
  ph(el) { ui.draft.ph = Number(el.dataset.v); ui.draft.photo = null; refreshPhoto(); },
  signout() { S.me = null; ui.signin = { step: 'email', email: '', code: '' }; ui.view = 'browse'; save(); render(); },

  // demo panel
  switchUser(el) { S.me = el.dataset.id; ui.view = 'browse'; ui.sheet = null; ui.typing = null; save(); render(); toast(`Now acting as ${user(S.me).name}`); },
  toggleSim(el) { S.simulate = el.checked; save(); renderDemo(); },
  toggleOffers(el) { S.offers = el.checked; save(); render(); },
  takedown(el) {
    const rep = S.reports.find((x) => x.id === el.dataset.rep); const l = getL(rep.listingId);
    if (l && ['available', 'pending', 'flagged'].includes(l.status)) { closeLive(l, 'declined'); l.status = 'removed'; l.takenDown = true; }
    rep.resolved = 'Taken down'; log('takedown'); save(); render(); toast('Listing taken down');
  },
  dismiss(el) { const rep = S.reports.find((x) => x.id === el.dataset.rep); rep.resolved = 'Dismissed'; save(); renderDemo(); },
  reset() {
    // Two-tap confirm: embedded viewers block window.confirm().
    if (!ui.resetArmed) { ui.resetArmed = true; renderDemo(); setTimeout(() => { ui.resetArmed = false; renderDemo(); }, 4000); return; }
    ui.resetArmed = false;
    const keep = { simulate: S.simulate, offers: S.offers }; S = seed(); Object.assign(S, keep);
    Object.assign(ui, { view: 'browse', id: null, sheet: null, q: '', price: 'any', area: 'all', diet: [], avoid: [], typing: null, signin: { step: 'email', email: '', code: '' }, draft: { photo: null, ph: null, label: null } });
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

// Re-render only the photo blocks so other form fields keep their values.
function refreshPhoto() {
  const d = ui.draft; const drop = $('#drop'); if (!drop) return;
  drop.classList.add('has');
  drop.style.background = d.photo ? '' : PLACEHOLDERS[d.ph][1];
  drop.innerHTML = photoInner(d) + '<input type="file" id="photo" accept="image/*" capture="environment">';
  document.querySelectorAll('.emoji-row button').forEach((b) => b.classList.toggle('on', !d.photo && Number(b.dataset.v) === d.ph));
  const e = document.querySelector('[data-err="photo"]'); if (e) e.textContent = '';
}
function refreshLabel() {
  const drop = $('#labelDrop'); if (!drop) return;
  drop.classList.toggle('has', !!ui.draft.label);
  drop.innerHTML = labelInner(ui.draft) + '<input type="file" id="labelPhoto" accept="image/*" capture="environment">';
}

function loadPhoto(file, done) {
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
      done(c.toDataURL('image/jpeg', 0.75));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- forms ---------- */
function amountErr(f, id, msg) { $(id).textContent = msg; f.amount.classList.add('bad'); }
const forms = {
  email(f) {
    const email = f.email.value.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@cornell\.edu$/.test(email)) { $('#email-err').textContent = 'Use your @cornell.edu email. Last Call is Cornell-only for now.'; f.email.classList.add('bad'); return; }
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
    const notes = f.notes.value.trim();
    const free = f.free.checked;
    const price = free ? 0 : parseFloat(f.price.value);
    const bestBy = f.bestBy.value;
    const text = item + ' ' + notes;
    if (!d.photo && d.ph === null) errs.photo = 'Add a photo so buyers can see the item.';
    if (item.length < 3) errs.item = 'Name the item (e.g. “Penne pasta, 1 lb box”).';
    else if (HOMEMADE_RE.test(text)) errs.item = 'Homemade or prepared food can\'t be listed. Only store-packaged groceries are allowed.';
    if (!free && !(price > 0)) errs.price = 'Enter a price or select Free.';
    else if (price > 50) errs.price = 'Keep it under $50. This is for everyday groceries.';
    if (!bestBy) errs.bestBy = 'Add the best-by date printed on the package.';
    else if (daysUntil(bestBy) <= 0) errs.bestBy = 'Best-by date must be in the future.';
    if (!f.unopened.checked) errs.unopened = 'Only unopened, sealed groceries can be listed right now.';
    else if (OPENED_RE.test(text)) errs.unopened = 'Your description sounds like the item has been opened. Opened items can\'t be listed.';
    const checked = (n) => [...f.querySelectorAll(`input[name="${n}"]:checked`)].map((i) => i.value);
    const diet = checked('diet'); const allergens = checked('allergen');
    if ((diet.length || allergens.length) && !d.label) errs.label = 'Add a label photo so buyers can check the details you tagged.';
    if (!f.storebought.checked) errs.storebought = 'Confirm the item is store-bought. Homemade food and leftovers aren\'t allowed.';
    f.querySelectorAll('[data-err]').forEach((e) => { e.textContent = errs[e.dataset.err] || ''; });
    ['item', 'price', 'bestBy'].forEach((k) => f[k].classList.toggle('bad', !!errs[k]));
    if (Object.keys(errs).length) { f.querySelector(`[data-err="${Object.keys(errs)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const ph = d.ph ?? 0;
    const l = {
      id: uid('l'), sellerId: S.me, name: item, price: Math.round(price * 100) / 100, bestBy, condition: 'Unopened, packaged',
      area: f.area.value, photo: d.photo, label: d.label, labelMock: null, pkg: d.label ? { diet, allergens } : null, emoji: PLACEHOLDERS[ph][0], bg: d.photo ? '#eee' : PLACEHOLDERS[ph][1],
      notes, status: 'available', requests: [], buyerId: null, agreedPrice: null, sellerDone: false, buyerDone: false, createdAt: Date.now(),
    };
    S.listings.push(l); log('listed', S.me);
    ui.draft = { photo: null, ph: null, label: null }; ui.tab = 'selling';
    save(); go('activity'); toast('Posted! Your listing is live 🎉');
    botsRequestMyListing(l.id);
  },
  offer(f) {
    const l = getL(f.dataset.id); const a = Math.round(parseFloat(f.amount.value) * 100) / 100;
    if (!(a > 0)) return amountErr(f, '#offer-err', 'Enter an amount.');
    if (a >= l.price) return amountErr(f, '#offer-err', `Offers need to be under the asking price. To pay ${fmtPrice(l.price)}, just claim it.`);
    const r = request(l, S.me, a);
    ui.sheet = null;
    if (!r) { toast('This item is no longer available.'); render(); return; }
    save(); render(); toast(`Offer of ${fmtPrice(a)} sent to ${firstName(user(l.sellerId))}`);
    botRespond(l.id, r.id);
  },
  counter(f) {
    const l = getL(f.dataset.id); const r = getR(l, f.dataset.req);
    const a = Math.round(parseFloat(f.amount.value) * 100) / 100;
    if (!(a > r.offer) || a >= l.price) return amountErr(f, '#counter-err', `Pick something between ${fmtPrice(r.offer)} and ${fmtPrice(l.price)}. Otherwise, accept or decline.`);
    counter(l, r, a); ui.sheet = null; save(); render();
    toast(`Countered ${firstName(user(r.buyerId))} at ${fmtPrice(a)}`);
    if (isBot(r.buyerId)) later(2500, () => {
      const cur = getL(l.id); const cr = cur && getR(cur, r.id);
      if (cr && acceptCounter(cur, cr)) { toast(`${firstName(user(cr.buyerId))} accepted your counter. Reserved at ${fmtPrice(a)}.`); botTyping(cur, 2200, 'Deal! When can I pick it up?', cr.buyerId); }
    });
  },
  send(f) { const l = getL(f.dataset.id); const v = f.msg.value; f.msg.value = ''; sendMessage(l, v); setTimeout(() => $('.composer input')?.focus(), 0); },
  report(f) {
    const l = getL(f.dataset.id); const where = f.dataset.ctx;
    const reason = f.reason.value;
    let outcome = '';
    if (f.cancelToo?.checked && l.status === 'reserved') {
      // Damaged packaging: never put it back on sale. Other failures: back to Available if still eligible.
      if (reason === PICKUP_REASONS[0]) { const r = l.requests.find((x) => x.state === 'accepted'); if (r) r.state = 'canceled'; l.buyerId = null; l.status = 'flagged'; log('canceled'); outcome = 'Pickup canceled, item held for review'; }
      else { returnToAvailable(l, 'canceled'); outcome = 'Pickup canceled'; }
      if (ui.view === 'chat') ui.view = 'activity';
    }
    S.reports.unshift({ id: uid('rep'), listingId: l.id, listingName: l.name, ctx: where, reason, details: f.details.value.trim(), by: S.me, t: Date.now(), outcome });
    log('reported', S.me);
    ui.sheet = null; save(); render(); toast(outcome ? `Report sent · ${outcome}` : 'Report sent to the Last Call team for review');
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
  if (t.id === 'photo') loadPhoto(t.files[0], (src) => { ui.draft.photo = src; refreshPhoto(); });
  if (t.id === 'labelPhoto') loadPhoto(t.files[0], (src) => { ui.draft.label = src; refreshLabel(); });
  if (t.id === 'free') { const p = $('#priceIn'); p.disabled = t.checked; if (t.checked) p.value = ''; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.sheet) { ui.sheet = null; render(); } });

/* =========================================================
   DEMO PANEL (outside the phone)
   ========================================================= */
function pilotMetrics() {
  const week = Date.now() - 7 * DAY;
  const evs = S.events.filter((e) => e.t >= week);
  const c = (type) => evs.filter((e) => e.type === type).length;
  const m = {
    completed: c('completed'), listed: c('listed'), claimed: c('claimed'), accepted: c('accepted'),
    viewed: c('viewed'), failed: c('declined') + c('canceled'), offers: c('offer'), offerAccepted: c('offerAccepted'),
    reports: S.reports.filter((r) => r.t >= week).length, openReports: S.reports.filter((r) => !r.resolved).length,
  };
  // Marketplace balance: distinct active sellers vs buyers this week.
  m.sellers = new Set(S.listings.filter((l) => l.createdAt >= week).map((l) => l.sellerId)).size;
  m.buyers = new Set(S.listings.flatMap((l) => l.requests).filter((r) => r.t >= week).map((r) => r.buyerId)).size;
  // Median time from listing to an accepted claim.
  const waits = S.listings.filter((l) => l.acceptedAt && l.acceptedAt >= week).map((l) => l.acceptedAt - l.createdAt).sort((a, b) => a - b);
  m.median = waits.length ? dur(waits[Math.floor(waits.length / 2)]) : '—';
  // Retention proxy: share of participants who posted or claimed more than once.
  const acts = {};
  S.listings.forEach((l) => { acts[l.sellerId] = (acts[l.sellerId] || 0) + 1; l.requests.forEach((r) => { acts[r.buyerId] = (acts[r.buyerId] || 0) + 1; }); });
  const ppl = Object.values(acts);
  m.repeat = ppl.length ? Math.round((ppl.filter((n) => n > 1).length / ppl.length) * 100) + '%' : '—';
  m.follow = m.accepted ? Math.round((m.completed / m.accepted) * 100) : null;
  m.claimRate = m.viewed ? Math.round((m.claimed / m.viewed) * 100) : null;
  // The PRD's key decision rule.
  if (m.claimRate != null && m.viewed >= 8 && m.claimRate < 25) m.read = ['Lots of browsing, few claims', 'Improve pricing and item relevance first.'];
  else if (m.follow != null && m.accepted >= 3 && m.follow < 60) m.read = ['Claims aren\'t turning into pickups', 'Simplify coordination before adding features.'];
  else m.read = ['Funnel looks healthy', 'Keep watching weekly supply and repeat use.'];
  return m;
}
function renderDemo() {
  const m = pilotMetrics();
  const counts = ['available', 'pending', 'reserved', 'completed'].map((s) => S.listings.filter((l) => l.status === s).length);
  const people = [...S.users].sort((a, b) => Number(!!a.bot) - Number(!!b.bot));
  const pct = (v) => (v == null ? '—' : v + '%');
  $('#demo').innerHTML = `
    <div>
      <div class="demo-title">Product prototype · PRD v1.0</div>
      <h2>LAST CALL</h2>
      <p>Bought too much? Give it one last call.</p>
    </div>
    <div class="demo-card">
      <h3>Play both sides</h3>
      <p>Switch accounts to act as the buyer or the seller in the same exchange. Tip: Maya has two students asking for her granola.</p>
      <div class="who">${people.map((u) => `<button class="${u.id === S.me ? 'on' : ''}" data-act="switchUser" data-id="${u.id}">${avatar(u)}<span class="grow"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></span><span class="tag">${u.bot ? 'DEMO' : 'YOU'}</span></button>`).join('')}</div>
      <label class="switch"><input type="checkbox" data-act="toggleSim" ${S.simulate ? 'checked' : ''}> Demo students respond automatically</label>
      <label class="switch" style="margin-top:0"><input type="checkbox" data-act="toggleOffers" ${S.offers ? 'checked' : ''}> <span>Offers &amp; counteroffers <small class="muted">· stretch, FR-13 to 15</small></span></label>
      <button class="btn ghost sm block ${ui.resetArmed ? 'danger' : ''}" data-act="reset">${ui.resetArmed ? 'Tap again to clear all demo data' : 'Reset demo data'}</button>
    </div>
    <div class="demo-card">
      <h3>Pilot metrics · last 7 days</h3>
      <p>The success metrics from the PRD, updated live as you use the app.</p>
      <div class="north"><b>${m.completed}</b><span>Completed grocery exchanges<small>North star · counted only after both sides confirm</small></span></div>
      <div class="metrics">
        <div class="metric"><b>${m.listed}</b><span>New listings (supply)</span></div>
        <div class="metric"><b>${m.claimed}</b><span>Claim requests (demand)</span></div>
        <div class="metric"><b>${pct(m.claimRate)}</b><span>Viewed → claimed</span></div>
        <div class="metric"><b>${pct(m.follow)}</b><span>Completed ÷ accepted</span></div>
        <div class="metric"><b>${m.failed}</b><span>Declined / canceled</span></div>
        <div class="metric"><b>${m.median}</b><span>Median listing → accepted</span></div>
        <div class="metric"><b>${m.sellers} : ${m.buyers}</b><span>Active sellers : buyers</span></div>
        <div class="metric"><b>${m.repeat}</b><span>Repeat participants</span></div>
        ${S.offers ? `<div class="metric"><b>${m.offers ? Math.round((m.offerAccepted / m.offers) * 100) + '%' : '—'}</b><span>Offers accepted (${m.offerAccepted}/${m.offers})</span></div>` : ''}
        <div class="metric guard"><b>${m.reports}</b><span>Reports (guardrail)</span></div>
      </div>
      <div class="readout"><small>What to fix next</small><b>${m.read[0]}</b><span>${m.read[1]}</span></div>
    </div>
    <div class="demo-card">
      <h3>One item, one clear status</h3>
      <p>Pending items still take requests until the seller accepts one. Declined or canceled items return to Available only if they're still in date and undamaged.</p>
      <div class="flow">${pill('available')}<span class="arr">→</span>${pill('pending')}<span class="arr">→</span>${pill('reserved')}<span class="arr">→</span>${pill('completed')}</div>
      <div class="flow-counts">${counts.map((n, i) => `<div><b>${n}</b><span>${['Avail', 'Pend', 'Resv', 'Done'][i]}</span></div>`).join('')}</div>
    </div>
    <div class="demo-card">
      <h3>Moderation queue ${m.openReports ? `<span class="count-pill">${m.openReports} open</span>` : ''}</h3>
      ${S.reports.length ? `<div class="reports">${S.reports.slice(0, 5).map((r) => `<div><b>${esc(r.reason)}</b><br><small>${esc(r.listingName)} · ${r.ctx === 'pickup' ? 'pickup' : 'listing'} · ${ago(r.t)}${r.outcome ? ` · ${esc(r.outcome)}` : ''}</small>
          ${r.details ? `<div class="rep-details">“${esc(r.details)}”</div>` : ''}
          ${r.resolved ? `<div class="resolved">${esc(r.resolved)}</div>` : `<div class="btn-row" style="margin-top:6px"><button class="btn ghost sm" data-act="dismiss" data-rep="${r.id}">Dismiss</button><button class="btn sm" style="background:var(--danger)" data-act="takedown" data-rep="${r.id}">Take down</button></div>`}
        </div>`).join('')}</div>`
        : '<p style="margin:0">No reports yet. Use the 🚩 on a listing or in a pickup chat.</p>'}
    </div>`;
}

/* ---------- boot ---------- */
render();
