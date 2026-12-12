// Side A offline (Dad's copy only; scripts/family.py fills in STAMP and SHELL, the PC app never registers this).
// The app, the records (still encrypted) and every cover are kept on the phone, so it opens without signal.
// With signal, the page and the records are fetched fresh first (new versions show straight away); covers are kept.
const STAMP = "1.10.0-1797081427";
const SHELL = ["", "index.html", "app.css?v=1.10.0-1797081427", "app.js?v=1.10.0-1797081427", "vault.json", "offline.json", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "egg.png"];
const APP = `side-a-app-${STAMP}`;
const COVERS = 'side-a-covers';
const FRESH = ['', 'index.html', 'vault.json', 'offline.json'];  // network first
const WAIT = 5000;  // ms to wait for the network before showing the saved copy

const scopeUrl = () => self.registration.scope;
const plain = (url) => { const u = new URL(url, scopeUrl()); return u.origin + u.pathname; };
// A redirected response can't answer a page load in Safari: copy it into a plain one.
const clean = (res) => (res.redirected ? new Response(res.body, { status: res.status, statusText: res.statusText, headers: res.headers }) : res);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP);
    await Promise.all(SHELL.map(async (path) => {
      const res = await fetch(new Request(new URL(path, scopeUrl()), { cache: 'no-store' }));
      if (res.ok) await cache.put(path === '' || path === 'index.html' ? scopeUrl() : new URL(path, scopeUrl()).href, clean(res));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('side-a-app-') && key !== APP) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL(scopeUrl()).pathname)) return;
  const path = url.pathname.slice(new URL(scopeUrl()).pathname.length);
  if (req.mode === 'navigate' || FRESH.includes(path)) {
    event.respondWith(fresh(req, req.mode === 'navigate' || path === '' || path === 'index.html' ? scopeUrl() : plain(req.url)));
  } else if (path.startsWith('covers/')) {
    event.respondWith(cover(req));
  } else {
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
  }
});

async function fresh(req, key) {
  const cache = await caches.open(APP);
  const net = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(async (res) => {
    if (res.ok) await cache.put(key, clean(res.clone()));
    return res;
  });
  const saved = await cache.match(key) || await caches.match(key);
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise((resolve) => { setTimeout(() => resolve(saved), WAIT); })]);
}

async function cover(req) {
  const cache = await caches.open(COVERS);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(plain(req.url), res.clone());
  return res;
}

// The page asks for this after each open: fetch the covers not saved yet, drop ones no longer used.
let warming = null;
self.addEventListener('message', (event) => {
  if (event.data !== 'warm') return;
  warming = warming || warm().finally(() => { warming = null; });
  event.waitUntil(warming);
});

async function warm() {
  let list;
  try {
    list = await (await fetch(new URL('offline.json', scopeUrl()), { cache: 'no-store' })).json();
  } catch {
    const saved = await caches.match(new URL('offline.json', scopeUrl()).href);
    if (!saved) return;
    list = await saved.json();
  }
  const cache = await caches.open(COVERS);
  const want = new Set(list.covers.map((name) => new URL(`covers/${name}`, scopeUrl()).href));
  const have = new Set();
  for (const req of await cache.keys()) {
    if (want.has(req.url)) have.add(req.url);
    else await cache.delete(req);
  }
  const todo = [...want].filter((u) => !have.has(u));
  let next = 0;
  const worker = async () => {
    while (next < todo.length) {
      const u = todo[next++];
      try {
        const res = await fetch(u);
        if (res.ok) await cache.put(u, res);
      } catch {
        return;  // signal gone: the rest are fetched on a later open
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}
