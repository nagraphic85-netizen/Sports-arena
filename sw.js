const CACHE_NAME = 'sports-arena-v2-cache-v152';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './style.css',
  './config.js',
  './intra-events.js',
  './db-sync.js',
  './auth-chain.js',
  './biometric.js',
  './qr-engine.js',
  './print-sheets.js',
  './cards-share.js',
  './results-promo.js',
  './judge-live.js',
  './storage-mgr.js',
  './live-tts.js',
  './stage-program.js',
  './ui-entry-edit.js',
  './ui-admin.js',
  './app-shell.js'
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
