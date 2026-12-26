// Keeps the app usable without internet. Cache names start with gw2wiki- because other sites on the same address share the storage.
const SHELL = 'gw2wiki-shell-1', DATA = 'gw2wiki-data-1', FONTS = 'gw2wiki-fonts-1';
const FILES = ['./', 'app.css', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'data/index.json', 'data/log.json'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gw2wiki-') && ![SHELL, DATA, FONTS].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), base = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return e.respondWith(keep(e.request, FONTS));
  if (url.origin !== self.location.origin || !url.pathname.startsWith(base)) return;
  if (url.pathname.startsWith(base + 'data/') && url.search) return e.respondWith(keep(e.request, DATA));
  e.respondWith(newest(e));
});

// Files that never change under the same address: page and search files carry their version in ?v=
async function keep(request, name) {
  const cache = await caches.open(name), hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    if (name === DATA) await cache.delete(request, {ignoreSearch: true});     // the older version of this file
    await cache.put(request, res.clone());
  }
  return res;
}

// The app itself and the page list: the newest if it arrives within 3 seconds, else the saved one.
async function newest(e) {
  const cache = await caches.open(SHELL), key = e.request.mode === 'navigate' ? './' : e.request;
  const saved = await cache.match(key, {ignoreSearch: true});
  const net = fetch(e.request, {cache: 'no-cache'}).then(async res => { if (res.ok) await cache.put(key, res.clone()); return res });
  if (!saved) return net;
  e.waitUntil(net.catch(() => {}));
  return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(r, 3000, saved))]);
}
