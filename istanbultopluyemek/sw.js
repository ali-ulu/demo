const VERSION = 'itp-v8';
const CORE = [
  './', './index.html', './app.html', './ekranlar.html', './kvkk.html', './gizlilik.html',
  './assets/css/app.css', './mirror.css',
  './assets/js/seed.js', './assets/js/store.js', './assets/js/store-actions.js', './assets/js/core.js', './assets/js/core-layout.js', './assets/js/views-home.js', './assets/js/views-request.js', './assets/js/views-wizard.js', './assets/js/views-lookup.js', './assets/js/views-track.js', './assets/js/views-track-body.js', './assets/js/views-supplier-login.js', './assets/js/views-supplier-dash.js', './assets/js/views-supplier-request.js', './assets/js/views-checkout.js', './assets/js/views-admin-core.js', './assets/js/views-admin-suppliers.js', './assets/js/views-admin-extra.js', './assets/js/handlers.js', './assets/js/pwa.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './assets/images/new/hero-3.webp', './assets/images/new/catering-buffet.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.allSettled(CORE.map((u) => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    const fallback = url.pathname.endsWith('/app.html') ? './app.html' : './index.html';
    e.respondWith(fetch(req).catch(() => caches.match(fallback)));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && (url.pathname.match(/\.(?:css|js|webp|png|jpg|jpeg|svg|woff2?)$/) || url.pathname.endsWith('/'))) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
