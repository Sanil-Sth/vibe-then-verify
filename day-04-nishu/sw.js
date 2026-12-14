// sw.js: tiny service worker so Nishu works offline after the first visit.
// Strategy: serve from cache first, refresh the cache in the background.
// When you deploy a new version, change CACHE (v1 -> v2) so old files are dropped.
const CACHE = 'nishu-v1';
const SHELL = [
  './', 'index.html',
  'styles/base.css', 'styles/components.css', 'styles/screens.css',
  'src/main.js', 'src/test.js', 'src/words.js', 'src/storage.js', 'src/speech.js',
  'data/words.json', 'data/slang.json', 'data/config.json',
  'assets/nishu-wordmark.png', 'assets/nishu-wordmark-light.png', 'assets/nishu-favicon.png',
  'assets/welcome-tvhead-landscape.webp', 'assets/frontpage-hero-landscape.webp',
  'assets/quiz-desk-landscape.webp', 'assets/genz-supplement-landscape.webp',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const fresh = fetch(e.request)
        .then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(e.request, res.clone()); return res; })
        .catch(() => null);
      if (cached) return cached;                       // instant, even offline
      return (await fresh) || (e.request.mode === 'navigate' ? cache.match('index.html') : Response.error());
    })
  );
});
