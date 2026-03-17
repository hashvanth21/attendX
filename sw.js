const CACHE_NAME = 'attendx-cache-v2';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/pages/login.html',
  '/src/styles/globals.css',
  '/src/js/auth.js',
  '/src/services/api.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
