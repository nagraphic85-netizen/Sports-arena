/* Sports Arena service worker — দ্রুত লোড ও অটো-আপডেট (v8 / v194) */
const CACHE = 'sports-arena-v8';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './supabase-config.js',
  './supabase-sync.js'
];

/* বাইরের লাইব্রেরি/ফন্ট: একবার ক্যাশ হলে সরাসরি ক্যাশ থেকেই লোড হবে (অ্যাপ দ্রুত খুলবে) */
const EXT = [
  'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
];
const EXT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

/* রিডাইরেক্ট হয়ে আসা উত্তর সাধারণ উত্তরে রূপান্তর */
const clean = res => (res && res.redirected)
  ? res.blob().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }))
  : Promise.resolve(res);

const WAIT = 2000; // নেটওয়ার্ক ধীর হলে ২ সেকেন্ড পরই ক্যাশ থেকে খুলবে (আগে ৪ সেকেন্ড ছিল)

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => Promise.all(
      CORE.map(u => fetch(u, { cache: 'no-cache' }).then(clean).then(r => r && r.ok && c.put(u, r)).catch(() => {})).concat(
        EXT.map(u => fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {}))
      )
    )).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  if (u.hostname.endsWith('supabase.co')) return; // ডেটা সবসময় নেটওয়ার্ক থেকে
  if (u.pathname.startsWith('/api/tts')) return;  // TTS অডিও IndexedDB-তে ক্যাশ হয়

  const same = u.origin === location.origin;
  const isExt = !same && EXT_HOSTS.includes(u.hostname);
  if (!same && !isExt) return;

  /* ১. বাইরের লাইব্রেরি, ফন্ট ও আইকন: Cache-First (তাৎক্ষণিক লোড, নেটওয়ার্কে অপেক্ষা করবে না) */
  const isStatic = isExt || /\.(png|jpg|jpeg|webp|svg|ico|woff2?|webmanifest)$/i.test(u.pathname);
  if (isStatic) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(r);
      if (cached) return cached;
      try {
        const res = await fetch(r, isExt ? { mode: 'no-cors' } : undefined);
        const cleaned = await clean(res);
        if (cleaned && (cleaned.status === 200 || cleaned.type === 'opaque')) {
          cache.put(r, cleaned.clone());
        }
        return cleaned;
      } catch (err) {
        return Response.error();
      }
    })());
    return;
  }

  /* ২. index.html ও মূল JS ফাইল: Network-First (no-cache সহ) + ২ সেকেন্ড টাইমআউট */
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fromCache = () => cache.match(r).then(m =>
      m || (r.mode === 'navigate' ? cache.match('./index.html').then(x => x || cache.match('./')) : undefined)
    );

    const net = fetch(r, { cache: 'no-cache' }).then(clean).then(res => {
      if (res && res.status === 200) {
        cache.put(r, res.clone());
        if (r.mode === 'navigate') cache.put('./index.html', res.clone());
      }
      return res;
    });
    net.catch(() => {});

    const timer = new Promise(ok => setTimeout(ok, WAIT, null));
    try {
      const first = await Promise.race([net, timer]);
      if (first) return first;
      return (await fromCache()) || net;
    } catch (err) {
      return (await fromCache()) || Response.error();
    }
  })());
});
