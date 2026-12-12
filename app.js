// Side A (project folder: Vinyl): the page. Plain JS, no build. Its own style since 1.0.0, inspired by music apps:
// always dark, album art first, bottom tabs (Home, Search, Library). Talks to api/ with relative URLs, so it works
// at / and under a path on Iris. The family copy (scripts/family.py) is the same page, read-only, unlocked by password.
const main = document.getElementById('main');
const tabsEl = document.getElementById('tabs');
const FAMILY = document.documentElement.dataset.mode === 'family';

const GRADES = ['M', 'NM', 'VG+', 'VG', 'G+', 'G', 'F', 'P'];
const GRADE_NAMES = { M: 'Mint', NM: 'Near mint', 'VG+': 'Very good plus', VG: 'Very good', 'G+': 'Good plus', G: 'Good', F: 'Fair', P: 'Poor' };
const SORTS = [['artist', 'Artist A–Z'], ['recent', 'Recently added'], ['bought', 'Year bought']];
const LABEL_COLOURS = ['#8a5a1f', '#2f6b57', '#4f4a8c', '#9a4a3a', '#2e5b7a', '#6b5d2a', '#7a4766', '#4a6670'];

const svg = (body, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${body}</svg>`;
const ICON = {
  home: svg('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>'),
  homeOn: svg('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" fill="currentColor"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  searchOn: svg('<circle cx="11" cy="11" r="6.5" stroke-width="3"/><path d="m16 16 4.5 4.5" stroke-width="3"/>'),
  library: svg('<path d="M5 4v16M10 4v16"/><path d="m14.5 4.5 4.5 15"/>'),
  libraryOn: svg('<path d="M5 4v16M10 4v16" stroke-width="3"/><path d="m14.5 4.5 4.5 15" stroke-width="3"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  stats: svg('<path d="M5 20V11M12 20V4M19 20v-6"/>'),
  statsOn: svg('<path d="M5 20V11M12 20V4M19 20v-6" stroke-width="3.2"/>'),
  refresh: svg('<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>'),
  back: svg('<path d="m15 5-7 7 7 7"/>'),
  grid: svg('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="3"/>'),
  sort: svg('<path d="M7 4v16M4 17l3 3 3-3"/><path d="M17 20V4M14 7l3-3 3 3"/>'),
  shuffle: svg('<path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6C14.3 16 15.5 17 17.5 17H21"/><path d="M18 14l3 3-3 3"/><path d="M3 17h3.5c1.4 0 2.4-.5 3.2-1.4M14.3 8.4C15.1 7.5 16.1 7 17.5 7H21"/><path d="M18 4l3 3-3 3"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
  clear: svg('<path d="M7 7l10 10M17 7 7 17"/>'),
  image: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
};

const prefs = {
  get(key, fallback) { try { return localStorage.getItem('vinyl.' + key) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('vinyl.' + key, value); } catch { /* private mode: the choice just isn't kept */ } },
};

const state = {
  records: null, info: null, rev: 0, query: '', tab: 'home', scrolls: {},
  sort: prefs.get('sort', 'artist'), view: prefs.get('view', 'grid'), filter: 'records', artistQuery: '', searchKind: 'all', statMeasure: 'spent',
};
if (!SORTS.some(([k]) => k === state.sort)) state.sort = 'artist';

// ---------- helpers
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const sortName = (s) => norm(s).replace(/^the\s+/, '');
const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const pesoWhole = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const hasPrice = (r) => r.price_paid !== null && r.price_paid !== undefined;
// Dad's copy shows prices when its build says so (family.py: family_prices, on since 1.3.0).
const showPrices = () => !FAMILY || !!state.info?.prices;
const count = (n, one, many = one + 's') => `${n.toLocaleString('en-PH')} ${n === 1 ? one : many}`;
const enc = encodeURIComponent;

function hue(artist) {
  let h = 0;
  for (const c of norm(artist)) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h % 8;
}

function initial(rec) {
  const s = (rec.title || rec.artist || '?').replace(/^the\s+/i, '').trim();
  return (s.match(/[\p{L}\p{N}]/u) || ['?'])[0].toUpperCase();
}

function niceDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return iso || '';
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const titleHtml = (rec) => (rec.title ? esc(rec.title) : '<span class="untitled">No title</span>');
const titleText = (rec) => rec.title || 'No title';
const artistText = (rec) => rec.artist || 'Unknown artist';
const byArtist = (a, b) => (!a.artist - !b.artist) || sortName(a.artist).localeCompare(sortName(b.artist)) || sortName(a.title).localeCompare(sortName(b.title));
const byRecent = (a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id;
const coversFirst = (list) => [...list.filter((r) => r.cover), ...list.filter((r) => !r.cover)];

/** Album art: the cover, or a record drawn in CSS with a label in the artist's colour. */
function art(rec, { round = false, cls = '' } = {}) {
  const inner = rec && rec.cover
    ? `<img src="covers/${esc(rec.cover)}" alt="" loading="lazy" decoding="async">`
    : `<div class="disc"><div class="disc-label" data-hue="${hue(rec?.artist)}"><span>${esc(rec ? initial(rec) : '?')}</span></div></div>`;
  return `<div class="art${round ? ' round' : ''}${cls ? ' ' + cls : ''}" aria-hidden="true">${inner}</div>`;
}

// The colour a page fades from: the cover's strongest colour, kept dark enough for white text.
const tintCache = new Map();
function tintFor(rec) {
  if (!rec) return Promise.resolve('#3a3a3a');
  if (!rec.cover) return Promise.resolve(LABEL_COLOURS[hue(rec.artist)]);
  if (tintCache.has(rec.cover)) return Promise.resolve(tintCache.get(rec.cover));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = c.height = 24;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, 24, 24);
        const d = g.getImageData(0, 0, 24, 24).data;
        let r = 0, gr = 0, b = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) {
          const [R, G, B] = [d[i], d[i + 1], d[i + 2]];
          const max = Math.max(R, G, B), min = Math.min(R, G, B);
          const weight = ((max - min) / 255) ** 2 + 0.02;  // vivid pixels count most
          r += R * weight; gr += G * weight; b += B * weight; w += weight;
        }
        resolve(remember(rec.cover, shade(r / w, gr / w, b / w)));
      } catch {
        resolve(remember(rec.cover, LABEL_COLOURS[hue(rec.artist)]));
      }
    };
    img.onerror = () => resolve(remember(rec.cover, LABEL_COLOURS[hue(rec.artist)]));
    img.src = `covers/${rec.cover}`;
  });
  function remember(key, colour) { tintCache.set(key, colour); return colour; }
}

function shade(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return `hsl(${Math.round(h)} ${Math.round(Math.min(s, 0.6) * 100)}% ${Math.round(Math.min(Math.max(l, 0.26), 0.38) * 100)}%)`;
}

function applyTint(el, rec) {
  tintFor(rec).then((colour) => { if (el.isConnected) el.style.setProperty('--tint', colour); });
}

// ---------- data
async function api(path, { method = 'GET', body } = {}) {
  const opts = { method, headers: {} };
  if (method !== 'GET') opts.headers['X-Vinyl'] = '1';
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, { ...opts, cache: 'no-store' });
  } catch {
    throw new Error("Can't reach the Side A server. Check that it's running, then try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Something went wrong on the server. Try again.');
  return data;
}

/** Reloads everything fresh: the page itself (a new address skips any cached copy), the app and the records. */
function refreshAll() {
  document.body.classList.add('refreshing');
  location.replace(`${location.pathname}?r=${Date.now()}${location.hash || '#/'}`);
}

async function load() {
  if (FAMILY) {
    const data = await unlock(await api('vault.json'));
    keepOffline();
    state.info = data.info;
    state.records = data.records;
  } else {
    const [info, records] = await Promise.all([api('api/info'), api('api/records')]);
    state.info = info;
    state.records = records;
  }
  state.rev++;
}

async function refreshInfo() {
  try { state.info = await api('api/info'); } catch { /* the shelf suggestions just stay as they were */ }
}

function putRecord(rec) {
  const i = state.records.findIndex((x) => x.id === rec.id);
  if (i >= 0) state.records[i] = rec;
  else state.records.push(rec);
  state.rev++;
}

const findRecord = (id) => state.records.find((r) => r.id === id) || null;

/** Artists, shops and years bought, each with its records, biggest first. Rebuilt only when records change. */
let indexCache = null;
function indexes() {
  if (indexCache && indexCache.rev === state.rev) return indexCache;
  const group = (keyOf, nameOf) => {
    const map = new Map();
    for (const r of state.records) {
      const name = nameOf(r);
      if (!name) continue;
      const key = keyOf(r);
      if (!map.has(key)) map.set(key, { key, name, records: [] });
      map.get(key).records.push(r);
    }
    return [...map.values()]
      .map((g) => ({ ...g, rep: g.records.find((r) => r.cover) || g.records[0] }))
      .sort((a, b) => b.records.length - a.records.length || a.name.localeCompare(b.name));
  };
  indexCache = {
    rev: state.rev,
    artists: group((r) => norm(r.artist), (r) => r.artist),
    shops: group((r) => norm(r.bought_from), (r) => r.bought_from),
    years: group((r) => String(r.acquired), (r) => r.acquired).sort((a, b) => String(b.key).localeCompare(String(a.key))),
    recent: [...state.records].sort(byRecent),
  };
  return indexCache;
}

/** A named set of records, shown as its own page: #/c/<kind>/<value>. */
function collection(kind, value) {
  const ix = indexes();
  const g = (list) => list.find((x) => x.key === value);
  switch (kind) {
    case 'artist': { const a = g(ix.artists); return a && { title: a.name, kind: 'Artist', records: [...a.records].sort(byArtist), rep: a.rep, round: true }; }
    case 'shop': { const s = g(ix.shops); return s && { title: s.name, kind: 'Bought at', records: [...s.records].sort(byArtist), rep: s.rep }; }
    case 'year': { const y = g(ix.years); return y && { title: `Bought in ${y.name}`, kind: 'Year', records: [...y.records].sort(byArtist), rep: y.rep }; }
    case 'recent': return { title: 'Recently added', kind: 'Collection', records: ix.recent.slice(0, 50), rep: ix.recent.find((r) => r.cover) };
    case 'lent': { const l = state.records.filter((r) => r.lent_to).sort(byArtist); return { title: 'Lent out', kind: 'Collection', records: l, rep: l.find((r) => r.cover) }; }
    default: return null;
  }
}

// ---------- small pieces
let toastTimer;
function toast(message) {
  const el = document.getElementById('toast');
  el.querySelector('span').textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function confirmDialog({ title, text, yes, no = 'Keep' }) {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'dialog-backdrop';
    back.innerHTML = `<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-p">
      <h2 id="dlg-t">${esc(title)}</h2><p id="dlg-p">${esc(text)}</p>
      <div class="dialog-actions"><button class="pill" data-a="no">${esc(no)}</button><button class="pill danger" data-a="yes">${esc(yes)}</button></div></div>`;
    const done = (answer) => { back.remove(); document.removeEventListener('keydown', onKey); resolve(answer); };
    const onKey = (e) => { if (e.key === 'Escape') done(false); };
    back.addEventListener('click', (e) => {
      if (e.target === back) return done(false);
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a) done(a === 'yes');
    });
    document.addEventListener('keydown', onKey);
    document.body.append(back);
    back.querySelector('[data-a="no"]').focus();
  });
}

const card = (r) => `<a class="card" href="#/r/${r.id}">${art(r)}<div class="card-title">${titleHtml(r)}</div><div class="card-sub">${esc(artistText(r))}</div></a>`;
const groupCard = (kind, g, sub) => `<a class="card${kind === 'artist' ? ' person' : ''}" href="#/c/${kind}/${enc(g.key)}">${art(g.rep, { round: kind === 'artist' })}<div class="card-title">${esc(g.name)}</div><div class="card-sub">${esc(sub)}</div></a>`;

function shelf(title, href, items) {
  if (!items.length) return '';
  return `<section class="shelf"><div class="shelf-head"><h2>${esc(title)}</h2>${href ? `<a class="show-all" href="${href}">Show all</a>` : ''}</div>
    <div class="scroller">${items.join('')}</div></section>`;
}

function recordRow(r, { sub = artistText(r), price = showPrices() } = {}) {
  return `<li><a class="row" href="#/r/${r.id}">${art(r)}<div class="row-main"><div class="row-title">${titleHtml(r)}</div><div class="row-sub">${esc(sub)}</div></div>${price && hasPrice(r) ? `<span class="row-meta">${pesoWhole.format(r.price_paid)}</span>` : ''}</a></li>`;
}

function recordTiles(list) {
  return `<div class="grid">${list.map((r) => `<a class="card" href="#/r/${r.id}">${art(r)}<div class="card-title">${titleHtml(r)}</div><div class="card-sub">${esc(artistText(r))}</div>${showPrices() && hasPrice(r) ? `<div class="card-sub price">${pesoWhole.format(r.price_paid)}</div>` : ''}</a>`).join('')}</div>`;
}

// ---------- tabs and navigation
const TABS = [['home', '#/', 'Home'], ['search', '#/search', 'Search'], ['library', '#/library', 'Library'], ['stats', '#/stats', 'Stats']];

function renderTabs() {
  tabsEl.innerHTML = TABS.map(([key, href, label]) => {
    const on = state.tab === key;
    return `<a class="tab" href="${href}" data-tab="${key}"${on ? ' aria-current="page"' : ''}>${ICON[on ? key + 'On' : key]}<span>${label}</span></a>`;
  }).join('');
}

tabsEl.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (!tab) return;
  const href = tab.getAttribute('href');
  if (location.hash === href || (href === '#/' && (location.hash === '' || location.hash === '#'))) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });  // tapping the current tab goes back to its top
  }
});

const stack = [];
let replacing = false;

function go(hash, { replace = false } = {}) {
  if (replace) {
    replacing = true;
    location.replace(hash);
  } else {
    location.hash = hash;
  }
}

function backTo(fallback) {
  if (stack.length > 1) history.back();
  else go(fallback, { replace: true });
}

window.addEventListener('hashchange', () => route());

document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-back]');
  if (!link) return;
  e.preventDefault();
  backTo(link.getAttribute('href'));
});

async function route() {
  const path = location.hash.replace(/^#/, '') || '/';
  const leaving = stack[stack.length - 1];
  if (leaving) state.scrolls[leaving] = window.scrollY;
  let isBack = false;
  if (replacing) { stack[stack.length ? stack.length - 1 : 0] = path; replacing = false; }
  else if (stack.length > 1 && stack[stack.length - 2] === path) { stack.pop(); isBack = true; }
  else stack.push(path);

  if (!state.records) {
    document.body.classList.add('no-tabs');
    state.slow = setTimeout(() => { main.innerHTML = '<div class="loading page">Loading the collection…</div>'; }, 300);
    const slow = state.slow;
    try {
      await load();
    } catch (err) {
      clearTimeout(slow);
      main.innerHTML = `<div class="error-box page"><p>${esc(err.message)}</p><button class="pill" id="retry">Try again</button></div>`;
      document.getElementById('retry').onclick = () => { stack.pop(); route(); };
      return;
    }
    clearTimeout(slow);
  }

  let m;
  const editing = /^\/(add|r\/\d+\/(edit|cover))$/.test(path);
  if (FAMILY && editing) return go('#/', { replace: true });  // read-only copy
  if (path === '/') state.tab = 'home';
  else if (path === '/search') state.tab = 'search';
  else if (path === '/library' || path === '/library/artists') state.tab = 'library';
  else if (path === '/stats' || path === '/stats/catalogue') state.tab = 'stats';
  document.body.classList.toggle('no-tabs', editing);
  renderTabs();

  if (path === '/shuffle') return shuffle();
  if (path === '/') renderHome();
  else if (path === '/search') renderSearch();
  else if (path === '/stats') renderStats();
  else if (path === '/stats/catalogue') renderCatalogue();
  else if (path === '/library' || path === '/library/artists') {
    state.filter = path === '/library/artists' ? 'artists' : state.filter === 'artists' ? 'records' : state.filter;
    renderLibrary();
  }
  else if (path === '/add') renderEditor(null);
  else if ((m = path.match(/^\/r\/(\d+)$/))) renderRecord(findRecord(+m[1]));
  else if ((m = path.match(/^\/r\/(\d+)\/edit$/))) { const rec = findRecord(+m[1]); rec ? renderEditor(rec) : renderRecord(null); }
  else if ((m = path.match(/^\/r\/(\d+)\/cover$/))) renderCoverPicker(findRecord(+m[1]));
  else if ((m = path.match(/^\/r\/(\d+)\/pressing$/)) && !FAMILY) renderPressingPicker(findRecord(+m[1]));
  else if ((m = path.match(/^\/c\/([a-z]+)(?:\/(.*))?$/))) renderCollection(m[1], m[2] ? decodeURIComponent(m[2]) : '');
  else return go('#/', { replace: true });
  window.scrollTo(0, isBack ? state.scrolls[path] || 0 : 0);
}

function shuffle() {
  const pool = state.records.filter((r) => r.cover);
  const list = pool.length ? pool : state.records;
  if (!list.length) return go('#/', { replace: true });
  go(`#/r/${list[Math.floor(Math.random() * list.length)].id}`, { replace: true });
}

// ---------- Home
function greeting() {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening';
}

function renderHome() {
  if (!state.records.length) {
    main.innerHTML = `<div class="page"><header class="head"><h1 class="h1">${greeting()}</h1></header>
      <div class="empty pad"><p>No records yet.</p>${FAMILY ? '' : '<a class="pill solid" href="#/add">Add the first one</a>'}</div></div>`;
    return;
  }
  const ix = indexes();
  const quick = [
    `<a class="qt" href="#/shuffle"><span class="qt-icon">${ICON.shuffle}</span><span>Play something</span></a>`,
    `<a class="qt" href="#/c/recent">${art(ix.recent.find((r) => r.cover) || ix.recent[0])}<span>Recently added</span></a>`,
    ...ix.artists.slice(0, 4).map((a) => `<a class="qt" href="#/c/artist/${enc(a.key)}">${art(a.rep)}<span>${esc(a.name)}</span></a>`),
  ];
  const lent = state.records.filter((r) => r.lent_to);
  const latestYear = ix.years[0];
  main.innerHTML = `<div class="page home">
    <header class="head"><h1 class="h1">${greeting()}</h1><div class="head-actions">
      <button class="icon-btn" id="refresh" aria-label="Refresh" title="Refresh">${ICON.refresh}</button>
      ${FAMILY ? '' : `<a class="icon-btn" href="#/add" aria-label="Add a record">${ICON.plus}</a>`}</div></header>
    <div class="quick">${quick.join('')}</div>
    ${shelf('Recently added', '#/c/recent', coversFirst(ix.recent.slice(0, 40)).slice(0, 15).map(card))}
    ${shelf('Top artists', '#/library/artists', ix.artists.slice(0, 15).map((a) => groupCard('artist', a, count(a.records.length, 'record'))))}
    ${ix.shops.slice(0, 3).map((s) => shelf(`Bought at ${s.name}`, `#/c/shop/${enc(s.key)}`, coversFirst(s.records).slice(0, 15).map(card))).join('')}
    ${latestYear ? shelf(`Bought in ${latestYear.name}`, `#/c/year/${enc(latestYear.key)}`, coversFirst(latestYear.records).slice(0, 15).map(card)) : ''}
    ${shelf('Lent out', '#/c/lent', lent.slice(0, 15).map(card))}
    ${shelf('Shops', '', ix.shops.slice(0, 15).map((s) => groupCard('shop', s, count(s.records.length, 'record'))))}
    ${FAMILY ? `<p class="updated pad">Updated ${esc(niceDate(state.info.updated))}</p>` : ''}
  </div>`;
  document.getElementById('refresh').addEventListener('click', refreshAll);
}

// ---------- Search
function renderSearch() {
  main.innerHTML = `<div class="page">
    <header class="head"><h1 class="h1">Search</h1></header>
    <div class="search-box">${ICON.search}<input id="q" type="search" placeholder="Artists, records, shops, stories" aria-label="Search the collection" value="${esc(state.query)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div>
    <div id="results"></div>
  </div>`;
  const q = document.getElementById('q');
  q.addEventListener('input', () => { state.query = q.value; renderSearchResults(); });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') q.blur(); });
  renderSearchResults();
}

function renderSearchResults() {
  const box = document.getElementById('results');
  const words = norm(state.query).split(/\s+/).filter(Boolean);
  const ix = indexes();
  if (!words.length) {
    const lent = state.records.filter((r) => r.lent_to);
    const cats = [
      ['All artists', '#/library/artists', ix.artists[0]?.rep],
      ...ix.shops.slice(0, 8).map((s) => [s.name, `#/c/shop/${enc(s.key)}`, s.rep]),
      ...ix.years.map((y) => [`Bought in ${y.name}`, `#/c/year/${enc(y.key)}`, y.rep]),
      ...(lent.length ? [['Lent out', '#/c/lent', lent.find((r) => r.cover) || lent[0]]] : []),
    ];
    box.innerHTML = `<h2 class="section-title">Browse</h2><div class="browse">${cats.map(([name, href, rep], i) =>
      `<a class="cat" data-cat="${i % 10}" href="${href}"><span>${esc(name)}</span>${rep ? art(rep) : ''}</a>`).join('')}</div>`;
    return;
  }
  const has = (text) => { const t = norm(text); return words.every((w) => t.includes(w)); };
  const kind = state.searchKind;
  // "Artists" looks only at artist names; "Records" at titles and what's written about them; "All" at both.
  const artists = kind === 'records' ? [] : ix.artists.filter((a) => has(a.name));
  const shops = kind === 'all' ? ix.shops.filter((s) => has(s.name)).slice(0, 2) : [];
  const records = kind === 'artists' ? []
    : state.records.filter((r) => has([r.artist, r.title, r.label, r.catno, r.genre, r.notes, r.bought_from, r.shelf, r.country, r.lent_to, r.year, r.acquired].join(' '))).sort(byArtist);
  const chips = `<div class="chips search-kinds" role="group" aria-label="Show">${SEARCH_KINDS.map(([k, label]) =>
    `<button class="chip" data-kind="${k}" aria-pressed="${kind === k}">${label}</button>`).join('')}</div>`;
  const groupRow = (gk, g, label) => `<li><a class="row" href="#/c/${gk}/${enc(g.key)}">${art(g.rep, { round: gk === 'artist' })}<div class="row-main"><div class="row-title">${esc(g.name)}</div><div class="row-sub">${label} · ${count(g.records.length, 'record')}</div></div></a></li>`;
  if (!artists.length && !shops.length && !records.length) {
    box.innerHTML = `${chips}<div class="empty pad"><p class="strong">No ${kind === 'artists' ? 'artists' : kind === 'records' ? 'records' : 'results'} for “${esc(state.query.trim())}”</p><p>Check the spelling, or try fewer words.</p></div>`;
  } else {
    box.innerHTML = `${chips}<ul class="rows">
      ${(kind === 'all' ? artists.slice(0, 4) : artists).map((a) => groupRow('artist', a, 'Artist')).join('')}
      ${shops.map((s) => groupRow('shop', s, 'Shop')).join('')}
      ${records.slice(0, 200).map((r) => recordRow(r, { sub: `Record · ${artistText(r)}` })).join('')}
    </ul>${records.length > 200 ? `<p class="hint pad">Showing 200 of ${records.length.toLocaleString('en-PH')}. Add a word to narrow it down.</p>` : ''}`;
  }
  box.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
    state.searchKind = b.dataset.kind;
    renderSearchResults();
  }));
}
const SEARCH_KINDS = [['all', 'All'], ['artists', 'Artists'], ['records', 'Records']];

// ---------- Library
const FILTERS = [['records', 'Records'], ['artists', 'Artists'], ['lent', 'Lent out']];

function libraryRecords() {
  const list = state.filter === 'lent' ? state.records.filter((r) => r.lent_to) : state.records;
  const sorted = [...list];
  if (state.sort === 'recent') sorted.sort(byRecent);
  else if (state.sort === 'bought') sorted.sort((a, b) => (parseInt(b.acquired) || 0) - (parseInt(a.acquired) || 0) || byArtist(a, b));
  else sorted.sort(byArtist);
  return sorted;
}

function renderLibrary() {
  const total = state.records.length;
  const priced = state.records.filter(hasPrice);
  const spent = priced.reduce((sum, r) => sum + r.price_paid, 0);
  const artists = state.filter === 'artists';
  const summary = `${count(total, 'record')}`
    + (FAMILY ? ` · updated ${esc(niceDate(state.info.updated))}` : '');
  main.innerHTML = `<div class="page">
    <header class="head"><h1 class="h1">Your Library</h1>${FAMILY ? '' : `<a class="icon-btn" href="#/add" aria-label="Add a record">${ICON.plus}</a>`}</header>
    <p class="summary">${summary}</p>
    <div class="chips" role="group" aria-label="Show">${FILTERS.map(([k, label]) => `<button class="chip" data-filter="${k}" aria-pressed="${state.filter === k}">${label}</button>`).join('')}</div>
    ${artists
      ? `<div class="find-box">${ICON.search}<input id="af" type="search" placeholder="Find an artist" aria-label="Find an artist" value="${esc(state.artistQuery)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div>`
      : `<div class="toolbar">
          <button class="sort-btn" id="sort">${ICON.sort}<span>${SORTS.find(([k]) => k === state.sort)[1]}</span></button>
          <button class="icon-btn" id="view" aria-label="${state.view === 'grid' ? 'Show as a list' : 'Show as covers'}">${state.view === 'grid' ? ICON.list : ICON.grid}</button>
        </div>`}
    <div id="results"></div>
  </div>`;
  renderLibraryResults();
  main.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.filter === 'lent') {
      noLending();  // he never lends his records; the list only opens if something really is out
      if (!state.records.some((r) => r.lent_to)) return;
    }
    if (state.filter === b.dataset.filter) return;
    state.filter = b.dataset.filter;
    const target = state.filter === 'artists' ? '#/library/artists' : '#/library';
    if (location.hash !== target) go(target, { replace: true });  // the address keeps the view, so Back returns to it
    else renderLibrary();
  }));
  const af = document.getElementById('af');
  af?.addEventListener('input', () => { state.artistQuery = af.value; renderLibraryResults(); });
  af?.addEventListener('keydown', (e) => { if (e.key === 'Enter') af.blur(); });
  document.getElementById('sort')?.addEventListener('click', (e) => {
    const i = SORTS.findIndex(([k]) => k === state.sort);
    state.sort = SORTS[(i + 1) % SORTS.length][0];
    prefs.set('sort', state.sort);
    e.currentTarget.querySelector('span').textContent = SORTS.find(([k]) => k === state.sort)[1];
    renderLibraryResults();
  });
  document.getElementById('view')?.addEventListener('click', () => {
    state.view = state.view === 'grid' ? 'list' : 'grid';
    prefs.set('view', state.view);
    const y = window.scrollY;
    renderLibrary();
    window.scrollTo(0, y);
  });
}

function renderLibraryResults() {
  const box = document.getElementById('results');
  if (!state.records.length) {
    box.innerHTML = `<div class="empty pad"><p>No records yet.</p>${FAMILY ? '' : '<a class="pill solid" href="#/add">Add the first one</a>'}</div>`;
    return;
  }
  if (state.filter === 'artists') {
    const words = norm(state.artistQuery).split(/\s+/).filter(Boolean);
    const list = indexes().artists
      .filter((a) => words.every((w) => norm(a.name).includes(w)))
      .sort((a, b) => sortName(a.name).localeCompare(sortName(b.name)));
    if (!list.length) {
      box.innerHTML = `<div class="empty pad"><p class="strong">No artist called “${esc(state.artistQuery.trim())}”</p><p>Check the spelling, or type less of the name.</p></div>`;
      return;
    }
    // A–Z with a letter heading per group, like a phone's contacts.
    let letter = '';
    const rows = list.map((a) => {
      const first = (sortName(a.name)[0] || '#').toUpperCase();
      const head = /[A-Z]/.test(first) ? first : '#';
      const heading = head !== letter ? `<li class="letter" aria-hidden="true">${(letter = head)}</li>` : '';
      return `${heading}<li><a class="row" href="#/c/artist/${enc(a.key)}">${art(a.rep, { round: true })}<div class="row-main"><div class="row-title">${esc(a.name)}</div><div class="row-sub">${count(a.records.length, 'record')}</div></div></a></li>`;
    }).join('');
    box.innerHTML = `<p class="summary list-count">${count(list.length, 'artist')}</p><ul class="rows">${rows}</ul>`;
    return;
  }
  const list = libraryRecords();
  if (!list.length) {
    box.innerHTML = `<div class="empty pad"><p>${state.filter === 'lent' ? 'Nothing is lent out right now.' : 'Nothing here yet.'}</p></div>`;
    return;
  }
  box.innerHTML = state.view === 'grid' ? recordTiles(list) : `<ul class="rows">${list.map((r) => recordRow(r)).join('')}</ul>`;
}

// ---------- Stats: the numbers, including what was spent (one hue, the accent; tap a bar for its figure)
const pesoCompact = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', notation: 'compact', maximumFractionDigits: 1 });
const PRICE_BANDS = [[0, 500, 'Under ₱500'], [500, 1000, '₱500–999'], [1000, 2000, '₱1,000–1,999'], [2000, 5000, '₱2,000–4,999'], [5000, Infinity, '₱5,000 and up']];

function renderStats() {
  const money = showPrices();
  if (!money) state.statMeasure = 'records';
  const all = state.records;
  const priced = all.filter(hasPrice);
  const spent = priced.reduce((s, r) => s + r.price_paid, 0);
  const ix = indexes();
  const measure = state.statMeasure;
  const value = (g) => (measure === 'spent' ? g.records.filter(hasPrice).reduce((s, r) => s + r.price_paid, 0) : g.records.length);
  const fmt = (v) => (measure === 'spent' ? pesoCompact.format(v) : v.toLocaleString('en-PH'));
  const fmtFull = (v) => (measure === 'spent' ? pesoWhole.format(v) : count(v, 'record'));

  const years = [...ix.years].filter((y) => /^\d{4}$/.test(y.key)).sort((a, b) => a.key.localeCompare(b.key));
  const noYear = all.filter((r) => !/^\d{4}$/.test(String(r.acquired || ''))).length;
  const shops = [...ix.shops].sort((a, b) => value(b) - value(a)).slice(0, 8);
  const bands = PRICE_BANDS.map(([lo, hi, label]) => ({ label, n: priced.filter((r) => r.price_paid >= lo && r.price_paid < hi).length }));
  const priciest = [...priced].sort((a, b) => b.price_paid - a.price_paid).slice(0, 10);
  const wanted = all.filter((r) => onDiscogs(r) && r.market_want).sort((a, b) => b.market_want - a.market_want).slice(0, 10);

  const tiles = [
    ['Records', all.length.toLocaleString('en-PH')],
    ...(money ? [['Spent', pesoCompact.format(spent)], ['Average price', priced.length ? pesoWhole.format(spent / priced.length) : '–']] : []),
    ['Artists', ix.artists.length.toLocaleString('en-PH')],
    ...(money ? [] : [['Shops', ix.shops.length.toLocaleString('en-PH')], ['Years', years.length.toLocaleString('en-PH')]]),
  ];
  const table = (head, rows) => `<details class="table-view"><summary>Show as a table</summary><table><thead><tr>${head.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="num"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;
  const hbars = (items, href) => `<ol class="hbars">${items.map((it, i) => `<li><a class="hbar" ${href ? `href="${href(it)}"` : 'tabindex="-1"'} data-i="${i}">
      <span class="hbar-top"><span class="hbar-name">${esc(it.name)}</span><span class="hbar-val">${esc(it.text)}</span></span>
      <span class="hbar-track"><span class="hbar-fill"></span></span></a></li>`).join('')}</ol>`;

  main.innerHTML = `<div class="page stats">
    <header class="head"><h1 class="h1">Stats</h1><a class="icon-btn" href="#/stats/catalogue" aria-label="Catalogue progress" title="Catalogue progress">${ICON.gear}</a></header>
    <div class="tiles pad">${tiles.map(([label, v]) => `<div class="tile"><div class="tile-label">${esc(label)}</div><div class="tile-value">${esc(v)}</div></div>`).join('')}</div>
    ${money ? `<div class="chips" role="group" aria-label="Measure">${[['spent', 'Spent'], ['records', 'Records']].map(([k, l]) =>
      `<button class="chip" data-measure="${k}" aria-pressed="${measure === k}">${l}</button>`).join('')}</div>` : ''}

    <section class="block"><h2>By year bought</h2>
      <p class="hint">${measure === 'spent' ? 'What was spent each year.' : 'Records bought each year.'}${noYear ? ` ${count(noYear, 'record')} without a year aren't shown.` : ''}</p>
      <div class="cols" id="cols" role="list">${years.map((y, i) => `<button class="col" role="listitem" data-i="${i}" aria-label="${esc(`${y.name}: ${fmtFull(value(y))}`)}">
        <span class="col-bar"><span class="col-v" hidden></span></span><span class="col-x">${esc(y.name.slice(2))}</span></button>`).join('')}
        <div class="tip" id="tip" hidden></div></div>
      ${table(['Year', 'Records', ...(money ? ['Spent'] : [])], years.map((y) => [y.name, String(y.records.length), ...(money ? [pesoWhole.format(y.records.filter(hasPrice).reduce((s, r) => s + r.price_paid, 0))] : [])]))}
    </section>

    <section class="block"><h2>Where it was bought</h2>
      <p class="hint">Top ${shops.length} shops ${measure === 'spent' ? 'by money spent' : 'by records bought'}. Tap one to see its records.</p>
      ${hbars(shops.map((s) => ({ name: s.name, v: value(s), text: measure === 'spent' ? `${pesoCompact.format(value(s))} · ${s.records.length}` : count(s.records.length, 'record') })), (it) => `#/c/shop/${enc(shops.find((s) => s.name === it.name).key)}`)}
      ${table(['Shop', 'Records', ...(money ? ['Spent'] : [])], shops.map((s) => [s.name, String(s.records.length), ...(money ? [pesoWhole.format(s.records.filter(hasPrice).reduce((t, r) => t + r.price_paid, 0))] : [])]))}
    </section>

    ${money && priced.length ? `<section class="block"><h2>Price ranges</h2>
      <p class="hint">How many records fall in each range.</p>
      ${hbars(bands.map((b) => ({ name: b.label, v: b.n, text: count(b.n, 'record') })))}
    </section>

    <section class="block"><h2>Most expensive</h2></section>
    <ul class="rows">${priciest.map((r) => recordRow(r)).join('')}</ul>` : ''}
    ${wanted.length ? `<section class="block"><h2>Most wanted</h2><p class="hint">The records most collectors on Discogs are hunting for.</p></section>
    <ul class="rows">${wanted.map((r) => recordRow(r, { sub: `${artistText(r)} · ${r.market_want.toLocaleString('en-PH')} want it` })).join('')}</ul>` : ''}
    ${FAMILY ? `<p class="updated pad">Updated ${esc(niceDate(state.info.updated))}</p>` : ''}
  </div>`;

  // Bar sizes are set from script (the page's security policy forbids inline styles).
  const yearValues = years.map(value);
  const maxYear = Math.max(1, ...yearValues);
  const peak = yearValues.indexOf(Math.max(...yearValues));
  main.querySelectorAll('.col').forEach((col, i) => {
    col.querySelector('.col-bar').style.setProperty('--h', `${(yearValues[i] / maxYear) * 100}%`);
    if (i === peak && yearValues[i] > 0) {  // label only the tallest bar; the rest are in the tooltip and table
      const v = col.querySelector('.col-v');
      v.textContent = fmt(yearValues[i]);
      v.hidden = false;
    }
  });
  main.querySelectorAll('.hbars').forEach((list) => {
    const fills = [...list.querySelectorAll('.hbar')];
    const vals = list === main.querySelector('.hbars')
      ? shops.map(value)
      : bands.map((b) => b.n);
    const max = Math.max(1, ...vals);
    fills.forEach((el, i) => el.querySelector('.hbar-fill').style.setProperty('--w', `${(vals[i] / max) * 100}%`));
  });

  // Tooltip: tap, hover or focus a year's bar to read its figure.
  const tip = document.getElementById('tip');
  const cols = document.getElementById('cols');
  const show = (col) => {
    const y = years[+col.dataset.i];
    tip.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = fmtFull(value(y));
    const label = document.createElement('span');
    label.textContent = `Bought in ${y.name}`;
    tip.append(strong, label);
    tip.hidden = false;
    const box = cols.getBoundingClientRect();
    const c = col.getBoundingClientRect();
    const left = Math.min(Math.max(c.left - box.left + c.width / 2, 70), box.width - 70);
    tip.style.setProperty('--x', `${left}px`);
    cols.querySelectorAll('.col').forEach((x) => x.classList.toggle('on', x === col));
    cols.classList.add('tipping');
  };
  const hide = () => { tip.hidden = true; cols.classList.remove('tipping'); cols.querySelectorAll('.col.on').forEach((x) => x.classList.remove('on')); };
  cols.querySelectorAll('.col').forEach((col) => {
    col.addEventListener('pointerenter', () => show(col));
    col.addEventListener('focus', () => show(col));
    col.addEventListener('click', () => show(col));
    col.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });
    col.addEventListener('blur', hide);
  });

  main.querySelectorAll('[data-measure]').forEach((b) => b.addEventListener('click', () => {
    if (state.statMeasure === b.dataset.measure) return;
    state.statMeasure = b.dataset.measure;
    const y = window.scrollY;
    renderStats();
    window.scrollTo(0, y);
  }));
}

// ---------- Catalogue progress (behind the gear on Stats): how complete the catalogue is
function renderCatalogue() {
  const all = state.records;
  const rows = [
    ['Covers', all.filter((r) => r.cover).length],
    ['About this record', all.filter((r) => r.about || r.about_facts).length],
    ['Stories', all.filter((r) => r.notes).length],
    ['Graded', all.filter((r) => r.media_grade || r.sleeve_grade).length],
    ['Pressing picked', all.filter((r) => r.market_scope === 'pressing').length],
    ...(all.some((r) => r.market_checked) ? [['Found on Discogs', all.filter(onDiscogs).length]] : []),
  ];
  main.innerHTML = `<div class="page stats">
    <div class="top-bar pad"><a class="round-btn" href="#/stats" data-back aria-label="Back to Stats">${ICON.back}</a></div>
    <header class="head"><h1 class="h1">Catalogue</h1></header>
    <section class="block"><p class="hint">How complete the catalogue is.</p>
      <ul class="meters">${rows.map(([label, n]) => `<li class="meter" data-n="${n}"><span class="hbar-top"><span class="hbar-name">${esc(label)}</span>
        <span class="hbar-val">${n.toLocaleString('en-PH')} of ${all.length.toLocaleString('en-PH')} · ${all.length ? Math.round((n / all.length) * 100) : 0}%</span></span>
        <span class="meter-track"><span class="meter-fill"></span></span></li>`).join('')}</ul>
    </section>
    ${FAMILY ? `<p class="updated pad">Updated ${esc(niceDate(state.info.updated))}</p><p class="hint pad" id="offline-status"></p>` : ''}
  </div>`;
  offlineStatus().then((text) => { const el = document.getElementById('offline-status'); if (el) el.textContent = text; });
  // Bar sizes are set from script (the page's security policy forbids inline styles).
  main.querySelectorAll('.meter').forEach((m) => m.querySelector('.meter-fill').style.setProperty('--w', `${all.length ? (+m.dataset.n / all.length) * 100 : 0}%`));
}

// ---------- Lent out: he never lends his records (an easter egg)
function noLending() {
  document.querySelector('.egg')?.remove();
  const egg = document.createElement('div');
  egg.className = 'egg';
  egg.setAttribute('role', 'alert');
  egg.innerHTML = '<div class="egg-card"><img class="egg-img" src="egg.png" alt="AH AH AH!"><p class="egg-text">Di ako nagpapahiram!</p></div>';
  document.body.append(egg);
  requestAnimationFrame(() => requestAnimationFrame(() => egg.classList.add('show')));
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    egg.classList.remove('show');
    setTimeout(() => egg.remove(), 250);
  };
  egg.addEventListener('click', close);
  setTimeout(close, 3400);
}

// ---------- an × in every search box that clears it
function addClearButtons(root) {
  root.querySelectorAll('.search-box, .find-box').forEach((box) => {
    const input = box.querySelector('input');
    if (!input || box.querySelector('.clear-btn')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'clear-btn';
    b.setAttribute('aria-label', 'Clear');
    b.innerHTML = ICON.clear;
    b.hidden = !input.value;
    b.addEventListener('pointerdown', (e) => e.preventDefault());  // keeps the keyboard up
    b.addEventListener('click', () => {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      b.hidden = true;
    });
    box.append(b);
  });
}
new MutationObserver(() => addClearButtons(main)).observe(main, { childList: true, subtree: true });
document.addEventListener('input', (e) => {
  const b = e.target.closest?.('.search-box, .find-box')?.querySelector('.clear-btn');
  if (b) b.hidden = !e.target.value;
});

// ---------- a collection page (an artist, a shop, a year...)
function renderCollection(kind, value) {
  const c = collection(kind, value);
  if (!c) {
    main.innerHTML = `<div class="page"><div class="top-bar pad"><a class="round-btn" href="#/" data-back aria-label="Back">${ICON.back}</a></div>
      <div class="empty pad"><p>Nothing here any more.</p></div></div>`;
    return;
  }
  const priced = c.records.filter(hasPrice);
  const spent = priced.reduce((s, r) => s + r.price_paid, 0);
  const sub = [count(c.records.length, 'record'), showPrices() && priced.length ? `${pesoWhole.format(spent)} spent` : ''].filter(Boolean).join(' · ');
  main.innerHTML = `<div class="page coll">
    <div class="hero" id="hero">
      <div class="top-bar"><a class="round-btn" href="#/" data-back aria-label="Back">${ICON.back}</a></div>
      <div class="hero-art${c.round ? ' round' : ''}">${art(c.rep, { round: c.round })}</div>
      <p class="kicker">${esc(c.kind)}</p>
      <h1 class="coll-title">${esc(c.title)}</h1>
      <p class="coll-sub">${esc(sub)}</p>
    </div>
    ${c.records.length ? `<ul class="rows">${c.records.map((r) => recordRow(r, { sub: kind === 'artist' ? [r.year || r.acquired && `Bought ${r.acquired}`].filter(Boolean)[0] || artistText(r) : artistText(r) })).join('')}</ul>`
      : '<div class="empty pad"><p>No records here.</p></div>'}
  </div>`;
  applyTint(document.getElementById('hero'), c.rep);
}

// ---------- one record
function facts(rows) {
  return rows
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([label, value, html]) => `<div class="fact"><dt>${esc(label)}</dt><dd>${html ? value : esc(value)}</dd></div>`)
    .join('');
}

function gradeHtml(g) {
  return g ? `<span class="grade">${esc(g)}</span> <span class="muted">${esc(GRADE_NAMES[g] || '')}</span>` : null;
}

function block(title, body, emptyHint) {
  if (!body && (FAMILY || !emptyHint)) return '';  // nothing to prompt for in a read-only copy
  return `<section class="block"><h2>${esc(title)}</h2>${body ? `<dl class="facts">${body}</dl>` : `<p class="hint">${esc(emptyHint)}</p>`}</section>`;
}

/** About this record: written from its Wikipedia article (or its artist's), with a link to the source. */
function aboutCard(rec) {
  const facts = (rec.about_facts || '').split('\n').map((f) => f.trim()).filter(Boolean);
  if (!rec.about && !facts.length) return '';
  const heading = (rec.about_kind || '').startsWith('artist') ? 'About the artist' :'About this record';
  const source = /^https:\/\/[a-z]+\.wikipedia\.org\//.test(rec.about_url || '')
    ? `<a class="source-link" href="${esc(rec.about_url)}" target="_blank" rel="noopener noreferrer">From Wikipedia</a>` : '';
  return `<section class="block"><div class="about-card">
    <h2>${heading}</h2>
    ${rec.about ? `<p>${esc(rec.about)}</p>` : ''}
    ${facts.length ? `<h3>Fun facts</h3><ul class="fun">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${source}
  </div></section>`;
}

/** Worth now: Discogs figures for the record's vinyl pressings (asking prices; a suggested value when there is one). */
const onDiscogs = (r) => ['album', 'release', 'pressing'].includes(r.market_scope);
function marketCard(rec) {
  if (!onDiscogs(rec) || !showPrices()) return '';
  const n = (v) => Number(v || 0).toLocaleString('en-PH');
  const sale = rec.market_for_sale
    ? `${n(rec.market_for_sale)} ${rec.market_for_sale === 1 ? 'copy' : 'copies'} for sale${rec.market_low != null ? `, from ${pesoWhole.format(rec.market_low)}` : ''}`
    : 'None for sale right now';
  const value = rec.market_value != null
    ? `<p class="worth">About ${pesoWhole.format(rec.market_value)}</p><p class="hint">Suggested for a ${esc(rec.market_value_grade || 'VG+')} copy, from recent sales on Discogs.</p>` : '';
  const url = /^https:\/\/www\.discogs\.com\//.test(rec.market_url || '') ? rec.market_url : '';
  return `<section class="block"><div class="about-card market-card">
    <h2>Worth now</h2>
    ${value}
    <ul class="market-facts">
      <li><span>On sale</span><strong>${esc(sale)}</strong></li>
      <li><span>Collectors</span><strong>${n(rec.market_have)} have it · ${n(rec.market_want)} want it</strong></li>
    </ul>
    <p class="hint">${rec.market_scope === 'album' ? 'Across its most common vinyl pressings. ' : rec.market_scope === 'pressing' ? 'For this exact pressing. ' : ''}Checked ${esc(niceDate(rec.market_checked))}; pesos at the day's dollar rate.</p>
    ${url ? `<a class="pill market-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">See listings on Discogs</a>` : ''}
  </div></section>`;
}

function renderRecord(rec) {
  if (!rec) {
    main.innerHTML = `<div class="page"><div class="top-bar pad"><a class="round-btn" href="#/" data-back aria-label="Back">${ICON.back}</a></div>
      <div class="empty pad"><p>That record is no longer in the collection.</p></div></div>`;
    return;
  }
  const ix = indexes();
  const artistGroup = rec.artist ? ix.artists.find((a) => a.key === norm(rec.artist)) : null;
  const more = artistGroup ? coversFirst(artistGroup.records.filter((r) => r.id !== rec.id)).slice(0, 12) : [];
  const meta = [rec.year, rec.acquired && `Bought ${rec.acquired}`, rec.bought_from].filter(Boolean).join(' · ');
  const quick = [rec.media_grade && `Record ${rec.media_grade}`, rec.sleeve_grade && `Sleeve ${rec.sleeve_grade}`, rec.shelf].filter(Boolean);
  const source = rec.cover && rec.cover_source ? (rec.cover_source === 'Photo' ? 'Cover: your photo' : `Cover from ${rec.cover_source.split(':')[0]}`) : '';
  main.innerHTML = `<div class="page rec-page">
    <div class="hero" id="hero">
      <div class="top-bar"><a class="round-btn" href="#/" data-back aria-label="Back">${ICON.back}</a></div>
      <div class="hero-art">${art(rec)}</div>
    </div>
    <div class="rec-head">
      <h1 class="rec-title">${titleHtml(rec)}</h1>
      ${artistGroup ? `<a class="artist-link" href="#/c/artist/${enc(artistGroup.key)}">${art(artistGroup.rep, { round: true })}<span>${esc(rec.artist)}</span></a>`
        : `<p class="artist-link"><span>${esc(artistText(rec))}</span></p>`}
      ${meta ? `<p class="meta">${esc(meta)}</p>` : ''}
      ${quick.length ? `<div class="tags">${quick.map((q) => `<span class="tag">${esc(q)}</span>`).join('')}</div>` : ''}
      ${rec.lent_to ? `<p class="lent">Lent to ${esc(rec.lent_to)}${rec.lent_since ? ` since ${esc(niceDate(rec.lent_since))}` : ''}</p>` : ''}
      ${FAMILY ? '' : `<div class="actions"><a class="pill" href="#/r/${rec.id}/edit">Edit</a><a class="pill" href="#/r/${rec.id}/cover">${ICON.image}${rec.cover ? 'Change cover' : 'Find a cover'}</a><a class="pill" href="#/r/${rec.id}/pressing">${rec.discogs_id ? 'Change pressing' : 'Pick your pressing'}</a></div>`}
    </div>
    ${marketCard(rec)}
    ${aboutCard(rec)}
    ${rec.notes ? `<section class="block"><h2>Story</h2><p class="story">${esc(rec.notes)}</p></section>`
      : FAMILY ? '' : '<section class="block"><h2>Story</h2><p class="hint">No story yet. Where was it found, and what does it bring back?</p></section>'}
    ${block('Condition and shelf', facts([
      ['Record', gradeHtml(rec.media_grade), true], ['Sleeve', gradeHtml(rec.sleeve_grade), true], ['Shelf', rec.shelf],
    ]), 'Not graded or shelved yet.')}
    ${block('Pressing', facts([
      ['Released', rec.year], ['Label', rec.label], ['Catalogue number', rec.catno],
      ['Format', rec.format], ['Country', rec.country], ['Genre', rec.genre],
    ]), FAMILY ? 'No pressing details yet.' : 'No pressing details yet. Tap "Pick your pressing" to fill them in from Discogs.')}
    ${block('Bought', facts([
      ['Year', rec.acquired], ['From', rec.bought_from],
      ['Price', showPrices() && hasPrice(rec) ? peso.format(rec.price_paid) : null],
      ['In the spreadsheet', rec.sheet_no != null ? `No. ${rec.sheet_no}` : null],
    ]), 'Not recorded.')}
    ${more.length ? shelf(`More by ${rec.artist}`, `#/c/artist/${enc(artistGroup.key)}`, more.map(card)) : ''}
    ${source && !FAMILY ? `<p class="source pad">${esc(source)}</p>` : ''}
  </div>`;
  applyTint(document.getElementById('hero'), rec);
}

// ---------- add and edit
function field(name, label, value, { type = 'text', placeholder = '', inputmode = '', list = '', prefix = '' } = {}) {
  const attrs = `id="f-${name}" name="${name}" type="${type}" value="${esc(value ?? '')}" placeholder="${esc(placeholder)}"${inputmode ? ` inputmode="${inputmode}"` : ''}${list ? ` list="${list}"` : ''} autocomplete="off"`;
  const input = prefix
    ? `<div class="with-prefix"><span class="prefix">${esc(prefix)}</span><input class="input" ${attrs}></div>`
    : `<input class="input" ${attrs}>`;
  return `<label class="field" for="f-${name}"><span class="field-label">${esc(label)}</span>${input}</label>`;
}

function gradeChips(name, label, value) {
  return `<div class="field"><span class="field-label" id="l-${name}">${esc(label)}</span>
    <div class="grades" role="group" aria-labelledby="l-${name}" data-grade="${name}">${GRADES.map((g) =>
      `<button type="button" class="chip" data-g="${g}" aria-pressed="${value === g}" aria-label="${esc(GRADE_NAMES[g])}" title="${esc(GRADE_NAMES[g])}">${g}</button>`).join('')}</div></div>`;
}

function renderEditor(rec) {
  const isNew = !rec;
  const r = rec || {};
  const shelves = (state.info.shelves || []).map((s) => `<option value="${esc(s)}">`).join('');
  main.innerHTML = `<div class="page editor">
    <div class="ed-top"><a class="text-btn" href="${isNew ? '#/library' : `#/r/${r.id}`}" data-back>Cancel</a></div>
    <h1 class="ed-title">${isNew ? 'Add a record' : 'Edit record'}</h1>
    <form id="ed" novalidate>
      <div class="group"><h2>Record</h2>
        ${field('artist', 'Artist', r.artist, { placeholder: 'e.g. Antonio Carlos Jobim' })}
        ${field('title', 'Title', r.title, { placeholder: 'e.g. Wave' })}
      </div>
      <div class="group"><h2>Condition and shelf</h2>
        ${gradeChips('media_grade', 'Record', r.media_grade)}
        ${gradeChips('sleeve_grade', 'Sleeve', r.sleeve_grade)}
        ${field('shelf', 'Shelf', r.shelf, { placeholder: 'e.g. Shelf 2, crate B', list: 'shelves' })}
        <datalist id="shelves">${shelves}</datalist>
      </div>
      <div class="group"><h2>Story</h2>
        <label class="field" for="f-notes"><span class="field-label">Notes and stories</span>
        <textarea class="input" id="f-notes" name="notes" rows="4" placeholder="Where it was found, and what it brings back">${esc(r.notes ?? '')}</textarea></label>
      </div>
      <div class="group"><h2>About</h2>
        <label class="field" for="f-about"><span class="field-label">About this record</span>
        <textarea class="input" id="f-about" name="about" rows="4" placeholder="A few lines about the record">${esc(r.about ?? '')}</textarea></label>
        <label class="field" for="f-about_facts"><span class="field-label">Fun facts (one per line)</span>
        <textarea class="input" id="f-about_facts" name="about_facts" rows="4">${esc(r.about_facts ?? '')}</textarea></label>
      </div>
      <div class="group"><h2>Pressing</h2>
        ${field('year', 'Released', r.year, { inputmode: 'numeric', placeholder: 'Year, e.g. 1967' })}
        ${field('label', 'Label', r.label)}
        ${field('catno', 'Catalogue number', r.catno)}
        ${field('format', 'Format', r.format, { placeholder: 'e.g. LP, 33 rpm, gatefold' })}
        ${field('country', 'Country', r.country)}
        ${field('genre', 'Genre', r.genre, { placeholder: 'e.g. Jazz, Bossa nova' })}
      </div>
      <div class="group"><h2>Bought</h2>
        ${field('acquired', 'Year bought', r.acquired, { inputmode: 'numeric' })}
        ${field('bought_from', 'Bought from', r.bought_from)}
        ${field('price_paid', 'Price', r.price_paid, { inputmode: 'decimal', prefix: '₱' })}
      </div>
      <div class="group"><h2>Lent out</h2>
        ${field('lent_to', 'Lent to', r.lent_to, { placeholder: 'Leave empty when it’s home' })}
        ${field('lent_since', 'Since', r.lent_since, { type: 'date' })}
      </div>
      <div class="ed-foot"><div class="ed-error" id="ed-err" role="alert"></div>
        <button class="pill solid wide" type="submit">${isNew ? 'Add record' : 'Save changes'}</button></div>
    </form>
    ${isNew ? '' : '<div class="delete-row"><button class="text-btn danger" id="del">Delete this record</button></div>'}
  </div>`;

  const form = document.getElementById('ed');
  const err = document.getElementById('ed-err');
  form.querySelectorAll('[data-grade]').forEach((group) => group.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-g]');
    if (!chip) return;
    const on = chip.getAttribute('aria-pressed') !== 'true';
    group.querySelectorAll('[data-g]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip && on)));
  }));
  form.addEventListener('input', () => { err.textContent = ''; });
  if (isNew) document.getElementById('f-artist').focus({ preventScroll: true });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {};
    for (const name of ['artist', 'title', 'shelf', 'notes', 'year', 'label', 'catno', 'format', 'country', 'genre', 'acquired', 'bought_from', 'price_paid', 'lent_to', 'lent_since', 'about', 'about_facts']) {
      const v = form.elements[name].value.trim();
      body[name] = v === '' ? null : v;
    }
    for (const group of form.querySelectorAll('[data-grade]')) {
      body[group.dataset.grade] = group.querySelector('[aria-pressed="true"]')?.dataset.g ?? null;
    }
    if (!body.artist && !body.title) {
      err.textContent = 'Add at least the artist or the title.';
      document.getElementById('f-artist').focus();
      return;
    }
    if (body.year && !/^\d{4}$/.test(body.year)) {
      err.textContent = 'Released must be a year, like 1977.';
      document.getElementById('f-year').focus();
      return;
    }
    if (body.price_paid && !/^\d[\d,]*(\.\d{1,2})?$/.test(body.price_paid)) {
      err.textContent = 'Price must be a number, like 1200 or 750.50.';
      document.getElementById('f-price_paid').focus();
      return;
    }
    err.textContent = '';
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const saved = isNew ? await api('api/records', { method: 'POST', body }) : await api(`api/records/${r.id}`, { method: 'PUT', body });
      putRecord(saved);
      await refreshInfo();
      toast(isNew ? 'Added to your library' : 'Saved');
      if (isNew) { go(`#/r/${saved.id}`, { replace: true }); watchForCover(saved.id); }
      else {
        if (saved.cover === null) watchForCover(saved.id);
        backTo(`#/r/${saved.id}`);
      }
    } catch (ex) {
      err.textContent = ex.message;
      button.disabled = false;
    }
  });

  document.getElementById('del')?.addEventListener('click', async () => {
    const name = r.title ? `“${r.title}”` : 'This record';
    const ok = await confirmDialog({ title: 'Delete this record?', text: `${name} by ${artistText(r)} will be removed from the collection. This can't be undone.`, yes: 'Delete' });
    if (!ok) return;
    try {
      await api(`api/records/${r.id}`, { method: 'DELETE' });
      state.records = state.records.filter((x) => x.id !== r.id);
      state.rev++;
      await refreshInfo();
      toast('Deleted');
      stack.length = 0;
      go('#/library', { replace: true });
    } catch (ex) {
      err.textContent = ex.message;
    }
  });
}

// ---------- covers
// A new record gets a cover looked up on the server in the background; this picks it up when it lands.
function watchForCover(id, tries = 6) {
  setTimeout(async () => {
    if (!findRecord(id)) return;  // deleted in the meantime
    const rec = await api(`api/records/${id}`).catch(() => null);
    if (!rec) return;
    putRecord(rec);
    if (rec.cover === null && tries > 1) return watchForCover(id, tries - 1);
    if (rec.cover && location.hash === `#/r/${id}`) renderRecord(rec);
  }, 2000);
}

// A photo of the sleeve: cropped to a square from the middle, at most 1000 px, as a JPEG (a phone photo is huge).
async function squareJpeg(file, size = 1000) {
  let bmp;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error("That photo couldn't be opened. Try a JPEG or PNG.");
  }
  const side = Math.min(bmp.width, bmp.height);
  const out = Math.min(size, side);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = out;
  canvas.getContext('2d').drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, out, out);
  return new Promise((resolve, reject) => canvas.toBlob(
    (b) => (b ? resolve(b) : reject(new Error("That photo couldn't be prepared. Try another one."))), 'image/jpeg', 0.85));
}

async function uploadPhoto(id, blob) {
  let res;
  try {
    res = await fetch(`api/records/${id}/photo`, { method: 'PUT', headers: { 'X-Vinyl': '1', 'Content-Type': 'image/jpeg' }, body: blob });
  } catch {
    throw new Error("Can't reach the Side A server. Check that it's running, then try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Something went wrong on the server. Try again.');
  return data;
}

function renderCoverPicker(rec) {
  if (!rec) return renderRecord(null);
  const here = `#/r/${rec.id}/cover`;
  main.innerHTML = `<div class="page picker">
    <div class="ed-top pad"><a class="text-btn" href="#/r/${rec.id}" data-back>Cancel</a></div>
    <div class="pad">
      <h1 class="ed-title">Cover</h1>
      <p class="meta">${titleHtml(rec)} · ${esc(artistText(rec))}</p>
      <div class="picker-actions">
        <label class="pill solid wide">${ICON.image}Use a photo of the sleeve<input type="file" accept="image/*" id="photo" class="visually-hidden"></label>
        ${rec.cover ? '<button class="text-btn danger" id="remove">Remove the cover</button>' : ''}
      </div>
      <div class="status" id="pk-status" role="status"></div>
    </div>
    <h2 class="section-title">Found online</h2>
    <div id="cands"><p class="hint pad">Looking on Deezer, Apple Music and MusicBrainz…</p></div>
  </div>`;

  const status = document.getElementById('pk-status');
  const busy = (message) => {
    status.classList.remove('error');
    status.textContent = message;
    main.querySelectorAll('button, input').forEach((b) => { b.disabled = true; });
  };
  const failed = (message) => {
    status.classList.add('error');
    status.textContent = message;
    main.querySelectorAll('button, input').forEach((b) => { b.disabled = false; });
  };
  const done = (saved, message) => {
    putRecord(saved);
    toast(message);
    backTo(`#/r/${rec.id}`);
  };

  document.getElementById('photo').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    busy('Saving the photo…');
    try {
      done(await uploadPhoto(rec.id, await squareJpeg(file)), 'Cover saved');
    } catch (ex) {
      failed(ex.message);
    }
  });
  document.getElementById('remove')?.addEventListener('click', async () => {
    busy('Removing…');
    try {
      done(await api(`api/records/${rec.id}/cover`, { method: 'DELETE' }), 'Cover removed');
    } catch (ex) {
      failed(ex.message);
    }
  });

  const box = document.getElementById('cands');
  const look = async () => {
    let list;
    try {
      list = await api(`api/records/${rec.id}/covers`);
    } catch (ex) {
      if (location.hash !== here) return;
      box.innerHTML = `<p class="hint pad">${esc(ex.message)}</p><button class="text-btn accent pad" id="again">Try again</button>`;
      document.getElementById('again').onclick = () => { box.innerHTML = '<p class="hint pad">Looking again…</p>'; look(); };
      return;
    }
    if (location.hash !== here) return;
    if (!list.length) {
      box.innerHTML = `<p class="hint pad">${rec.artist && rec.title
        ? 'No covers found online. A photo of the sleeve works just as well.'
        : 'Add both the artist and the title to search online, or use a photo of the sleeve.'}</p>`;
      return;
    }
    box.innerHTML = `<div class="grid">${list.map((c, i) => `<button class="card cand" data-i="${i}">
      <div class="art"><img src="${esc(c.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer"></div>
      <div class="card-title">${esc(c.title)}</div>
      <div class="card-sub">${esc([c.artist, c.year].filter(Boolean).join(' · '))}</div>
      <div class="card-sub">${esc(c.source)}${c.good ? ' · close match' : ''}</div></button>`).join('')}</div>`;
    box.querySelectorAll('.cand img').forEach((img) => img.addEventListener('error', () => img.closest('.cand').remove()));
    box.querySelectorAll('.cand').forEach((b) => b.addEventListener('click', async () => {
      const c = list[+b.dataset.i];
      busy('Saving the cover…');
      try {
        done(await api(`api/records/${rec.id}/cover`, { method: 'POST', body: { image: c.image, source: `${c.source}: ${c.artist} – ${c.title}` } }), 'Cover saved');
      } catch (ex) {
        failed(ex.message);
      }
    }));
  };
  look();
}

// ---------- Pick your pressing: which Discogs pressing this copy is (fills its details, prices that pressing)
function renderPressingPicker(rec) {
  if (!rec) return renderRecord(null);
  const here = `#/r/${rec.id}/pressing`;
  main.innerHTML = `<div class="page picker">
    <div class="ed-top pad"><a class="text-btn" href="#/r/${rec.id}" data-back>Cancel</a></div>
    <div class="pad">
      <h1 class="ed-title">Your pressing</h1>
      <p class="meta">${titleHtml(rec)} · ${esc(artistText(rec))}</p>
      <p class="hint press-help">Match the label in the middle of the record and the catalogue number on the spine or the back.
        Picking one fills in the pressing details and shows prices for that exact pressing.</p>
      ${rec.discogs_id ? '<div class="picker-actions"><button class="text-btn" id="unpick">Not sure: back to all pressings</button></div>' : ''}
      <div class="status" id="pk-status" role="status"></div>
    </div>
    <div id="press"><p class="hint pad">Looking up its pressings on Discogs…</p></div>
  </div>`;

  const status = document.getElementById('pk-status');
  const busy = (message) => {
    status.classList.remove('error');
    status.textContent = message;
    main.querySelectorAll('button, input').forEach((b) => { b.disabled = true; });
  };
  const failed = (message) => {
    status.classList.add('error');
    status.textContent = message;
    main.querySelectorAll('button, input').forEach((b) => { b.disabled = false; });
  };
  const done = (saved, message) => {
    putRecord(saved);
    toast(message);
    backTo(`#/r/${rec.id}`);
  };
  document.getElementById('unpick')?.addEventListener('click', async () => {
    busy('Going back to all pressings…');
    try {
      done(await api(`api/records/${rec.id}/pressing`, { method: 'DELETE' }), 'Back to all pressings');
    } catch (ex) {
      failed(ex.message);
    }
  });

  const box = document.getElementById('press');
  const look = async () => {
    let data;
    try {
      data = await api(`api/records/${rec.id}/pressings`);
    } catch (ex) {
      if (location.hash !== here) return;
      box.innerHTML = `<p class="hint pad">${esc(ex.message)}</p><button class="text-btn accent pad" id="again">Try again</button>`;
      document.getElementById('again').onclick = () => { box.innerHTML = '<p class="hint pad">Looking again…</p>'; look(); };
      return;
    }
    if (location.hash !== here) return;
    const list = data.pressings;
    if (!list.length) {
      box.innerHTML = `<p class="hint pad">${rec.artist && rec.title
        ? "Discogs doesn't have this record as a vinyl pressing, or the name in the spreadsheet is too different to be sure."
        : 'Add both the artist and the title first, so Discogs can find it.'}</p>`;
      return;
    }
    const line1 = (p) => [p.label, p.catno].filter(Boolean).join(' · ') || p.title;
    const line2 = (p) => [p.country, p.released, p.format].filter(Boolean).join(' · ');
    box.innerHTML = `${list.length > 6 ? `<div class="find-box">${ICON.search}<input id="pf" type="search" placeholder="Label, catalogue number, country or year" aria-label="Filter pressings" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div>` : ''}
      <p class="hint pad press-count" id="pc">${list.length === 1 ? 'One pressing on Discogs.' : `${list.length.toLocaleString('en-PH')} vinyl pressings, most owned first.`}</p>
      <ul class="rows" id="pl">${list.map((p, i) => `<li data-text="${esc(`${p.label} ${p.catno} ${p.country} ${p.released} ${p.format} ${p.title}`.toLowerCase())}">
        <button class="row press-row" data-i="${i}"${p.id === data.current ? ' aria-current="true"' : ''}>
          <span class="art press-art">${p.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</span>
          <span class="row-main"><span class="row-title">${esc(line1(p))}</span><span class="row-sub">${esc(line2(p))}</span>
          <span class="row-sub">${p.id === data.current ? '<strong class="yours">Your pressing</strong> · ' : ''}${p.have.toLocaleString('en-PH')} have it</span></span>
        </button></li>`).join('')}</ul>`;
    box.querySelectorAll('.press-art img').forEach((img) => img.addEventListener('error', () => img.remove()));
    const filter = document.getElementById('pf');
    filter?.addEventListener('input', () => {
      const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      box.querySelectorAll('#pl > li').forEach((li) => {
        const ok = words.every((w) => li.dataset.text.includes(w));
        li.hidden = !ok;
        shown += ok;
      });
      document.getElementById('pc').textContent = words.length ? `${shown.toLocaleString('en-PH')} of ${list.length.toLocaleString('en-PH')} pressings` : `${list.length.toLocaleString('en-PH')} vinyl pressings, most owned first.`;
    });
    box.querySelectorAll('.press-row').forEach((b) => b.addEventListener('click', async () => {
      const p = list[+b.dataset.i];
      busy('Saving your pressing and checking its prices…');
      try {
        done(await api(`api/records/${rec.id}/pressing`, { method: 'POST', body: { release_id: p.id } }), 'Pressing saved');
      } catch (ex) {
        failed(ex.message);
      }
    }));
  };
  look();
}

// ---------- offline (Dad's copy only): sw.js keeps the app, the records and the covers on the phone
if (FAMILY && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* still works online */ });
}
/** After unlocking: ask the service worker to save any covers it doesn't have yet, and ask the phone to keep them. */
function keepOffline() {
  if (!FAMILY || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then((reg) => reg.active?.postMessage('warm')).catch(() => {});
  navigator.storage?.persist?.().catch(() => {});
}
/** "624 of 624 covers saved on this phone" for the Catalogue page. */
async function offlineStatus() {
  if (!FAMILY || !('caches' in window) || !navigator.serviceWorker?.controller) return '';
  try {
    const saved = (await (await caches.open('side-a-covers')).keys()).length;
    const total = state.records.filter((r) => r.cover).length;
    return saved >= total ? `Works offline: the records and all ${total.toLocaleString('en-PH')} covers are saved on this phone.`
      : `Saving for offline use: ${saved.toLocaleString('en-PH')} of ${total.toLocaleString('en-PH')} covers so far (keep it open on Wi-Fi to finish).`;
  } catch {
    return '';
  }
}

// ---------- the family copy's lock (see scripts/family.py: AES-GCM, key from PBKDF2-SHA256 of the password)
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes));
const normalisePassword = (p) => p.toLowerCase().replace(/[\s-]+/g, '');

// An unlock link ends in #k=<password>: take it once, then drop it from the address bar and history.
let linkPassword = null;
if (FAMILY && location.hash.startsWith('#k=')) {
  linkPassword = decodeURIComponent(location.hash.slice(3));
  history.replaceState(null, '', location.pathname + location.search + '#/');
}

async function deriveKey(password, vault) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normalisePassword(password)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(vault.salt), iterations: vault.iter }, base, 256));
}

async function decryptVault(raw, vault) {
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(vault.iv) }, key, fromB64(vault.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

function rememberedKey(vault) {
  try {
    const saved = JSON.parse(localStorage.getItem('vinyl.key') || 'null');
    return saved && saved.salt === vault.salt ? fromB64(saved.key) : null;  // a new password = a new salt
  } catch { return null; }
}

function rememberKey(raw, vault) {
  try { localStorage.setItem('vinyl.key', JSON.stringify({ salt: vault.salt, key: toB64(raw) })); } catch { /* asks again next time */ }
}

function askPassword(vault, wrong) {
  clearTimeout(state.slow);  // the lock screen, not "Loading…"
  return new Promise((resolve) => {
    main.innerHTML = `<div class="page lock">
      <img class="brand" src="icon.svg" alt="">
      <h1>Side A</h1>
      <p>This collection is private. Enter the password to open it; this phone will remember it.</p>
      <form id="lock" novalidate>
        <input type="text" name="username" value="side-a" autocomplete="username" hidden>
        <label class="field" for="pw"><span class="field-label">Password</span>
          <input class="input" id="pw" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"></label>
        <div class="ed-error" id="pw-err" role="alert">${wrong ? 'That password didn’t work. Check it and try again.' : ''}</div>
        <button class="pill solid wide lock-btn" type="submit">Open</button>
      </form></div>`;
    const form = document.getElementById('lock');
    const input = document.getElementById('pw');
    input.focus();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!input.value.trim()) return input.focus();
      const button = form.querySelector('button');
      button.disabled = true;
      button.textContent = 'Opening…';
      resolve(await deriveKey(input.value, vault));
    });
  });
}

async function unlock(vault) {
  let raw = rememberedKey(vault);
  if (linkPassword) { raw = await deriveKey(linkPassword, vault); linkPassword = null; }
  let wrong = false;
  for (;;) {
    if (raw) {
      try {
        const data = await decryptVault(raw, vault);
        rememberKey(raw, vault);
        return data;
      } catch {
        try { localStorage.removeItem('vinyl.key'); } catch { /* nothing kept anyway */ }
        wrong = true;
      }
    }
    raw = await askPassword(vault, wrong);
  }
}

route();
