const CACHE = 'ym-v3';
const PREFIX = 'ym-';
const CORE = ['./', './index.html', './styles.css', './js/game.js', './js/config.js', './manifest.webmanifest',
  './assets/fonts/baloo-arabic.woff2', './assets/fonts/baloo-latin.woff2',
  './assets/icons/icon-192.png', './assets/icons/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  /* بنمسح كاشات اللعبة دي بس (البادئة بتاعتها)، عشان اللعبة التانية على نفس الدومين متتأثرش */
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE && k.indexOf(PREFIX) === 0).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'skip') { self.skipWaiting(); }
});
/* network-first: التحديثات بتوصل فورًا، والكاش بديل لما النت يقطع.
   ملفات الصفحة بنجيبها من غير كاش المتصفح عشان التحديث يبان على طول. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let fresh = false;
  try {
    const url = new URL(req.url);
    fresh = req.mode === 'navigate' || url.pathname.endsWith('/') ||
      /\.(html|js|css|webmanifest)$/.test(url.pathname);
  } catch (err) {}
  e.respondWith(
    fetch(req, fresh ? { cache: 'reload' } : undefined).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
