// Bump this on any deploy that changes index.html/style.css/app.js/config.js
// — it's the only thing that makes the browser notice sw.js changed and
// re-fetch the shell instead of serving what it already cached.
const CACHE_NAME = 'health-log-shell-v3';
const SHELL_PATHS = [
  '',
  'index.html',
  'style.css',
  'app.js',
  'config.js',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(
        // {cache: 'reload'} bypasses the browser's own HTTP cache for these
        // fetches -- without it, a stale heuristically-cached response can
        // get baked into the SW cache even right after bumping CACHE_NAME.
        SHELL_PATHS.map((p) => new Request(new URL(p, self.registration.scope).href, { cache: 'reload' }))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const shellUrls = SHELL_PATHS.map((p) => new URL(p, self.registration.scope).href);
  // Only cache-first our own known shell files. Everything else (in particular the
  // cross-origin Apps Script GET/POST calls) passes straight through to the network.
  if (request.method !== 'GET' || !shellUrls.includes(request.url)) {
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});
