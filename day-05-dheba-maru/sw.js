// sw.js - service worker: saves the app shell so dheba.maru works offline.
// To ship an update, change the CACHE name (v1 -> v2). The old cache is deleted on activate.

const CACHE = 'dheba-maru-v1';

// Every file of the app except assets/sample-data.csv (that one is only for testing imports).
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/tokens.css',
  './styles/app.css',
  './src/main.js',
  './src/store.js',
  './src/money.js',
  './src/reports.js',
  './src/csv.js',
  './src/feedback.js',
  './src/wheel.js',
  './src/charts.js',
  './src/ui.js',
  './src/views/entry.js',
  './src/views/reports.js',
  './src/views/statement.js',
  './src/views/settings.js',
  './assets/logo/apple-touch-icon.png',
  './assets/logo/favicon-32.png',
  './assets/logo/favicon.ico',
  './assets/logo/icon-192.png',
  './assets/logo/icon-512.png',
  './assets/logo/icon-maskable-192.png',
  './assets/logo/icon-maskable-512.png',
  './assets/logo/logo-256.png',
  './assets/logo/logo-master.png',
];

// install: download everything into the cache, then take over without waiting.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

// activate: delete caches from older versions, then control open pages right away.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

// fetch: cache first (fast and offline). If a file is not cached, ask the network.
// For page loads that fail offline, fall back to the cached index.html.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).catch(() => (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    }),
  );
});
