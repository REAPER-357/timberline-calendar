// Timberline Calendar service worker. Local files only: no CDN.
// Bump CACHE_NAME whenever you change any cached file so old copies are replaced.
const CACHE_NAME = 'timberline-calendar-v3.1';

const CORE_ASSETS = [
  './',
  './index.html',
  './css/app.css',
  './assets/libs/xlsx.full.min.js',
  './manifest.json',
  './icon.png',
  './small-icon.png'
];

// Install: pre-cache the app shell. A missing optional file (e.g. manifest) won't block install.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

// Activate: delete caches from older versions.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Fetch: same-origin GET only, cache-first with a background refresh.
// Everything else (Google Apps Script sync, any other origin, POST) goes straight to the network.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
      return cached || refresh;
    })
  );
});
