const CACHE_NAME = 'sports-arena-v2-cache-v206';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.png',
  './logo-na.png',
  './branding-watermark.css',
  './watermark-na.png',
  './logo-na-royal-blue.png',
  './result-card-bg.webp',
  './tpl-bkss-2027.webp',
  './tpl-univ-achieve.webp',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './style.css',
  './config.js',
  './dict-names.json',
  './dict-tts.json',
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
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('sports-arena-v2-cache-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;

  const isFreshAsset =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    /\/(favicon|logo-na|logo-na-royal-blue|watermark-na|apple-touch-icon|icon-192|icon-512|icon-maskable-192|icon-maskable-512|result-card-bg|tpl-bkss-2027|tpl-univ-achieve)\.(png|ico|svg|webp)$/i.test(url.pathname);

  if (isSameOrigin && isFreshAsset) {
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok && isSameOrigin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
