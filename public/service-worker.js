const CACHE = 'trip-cache-v1';
const ASSETS = [
  '/', '/index.html', '/manifest.webmanifest',
  '/src/main.jsx', '/src/App.jsx', '/src/styles.css',
  '/itinerary.json'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request).then((fres) => {
      const copy = fres.clone();
      caches.open(CACHE).then(cache => cache.put(e.request, copy)).catch(()=>{});
      return fres;
    }).catch(()=> res))
  );
});
