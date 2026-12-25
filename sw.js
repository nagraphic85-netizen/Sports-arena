const CACHE_NAME = 'sports-arena-v2-cache-v150';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/config.js',
  './js/intra-events.js',
  './js/db-sync.js',
  './js/auth-chain.js',
  './js/biometric.js',
  './js/qr-engine.js',
  './js/print-sheets.js',
  './js/cards-share.js',
  './js/results-promo.js',
  './js/judge-live.js',
  './js/storage-mgr.js',
  './js/live-tts.js',
  './js/stage-program.js',
  './js/ui-entry-edit.js',
  './js/ui-admin.js',
  './js/app-shell.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('sports-arena-v2-cache-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
