// BLOB PWA service worker + Monetag integration
// Monetag zone configuration
self.options = {
  "domain": "5gvci.com",
  "zoneId": 12398771
};
self.lary = "";

// Load Monetag's service-worker integration.
importScripts('https://5gvci.com/act/files/service-worker.min.js?r=sw');

// BLOB offline cache
const CACHE = 'blob-mvp-v7';
const ASSETS = ['/', '/index.html', '/manifest.json', '/blob.svg', '/blob-180.png', '/blob-512.png', '/robots.txt', '/sitemap.xml'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).then(response => {
        if (
          response.ok &&
          new URL(event.request.url).origin === self.location.origin
        ) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match('/index.html'))
    )
  );
});
