const CACHE = 'ym-v1';
const CORE = ['./', './index.html', './styles.css', './js/game.js', './manifest.webmanifest',
  './assets/fonts/baloo-arabic.woff2', './assets/fonts/baloo-latin.woff2',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
/* network-first: التحديثات بتوصل فورًا، والكاش بديل لما النت يقطع */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
