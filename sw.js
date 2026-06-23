// STACK service worker — cache-first offline support.
// Upload this file in the same folder as stack.html (renamed to index.html if you like).
const CACHE = 'stack-v1';

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      try {
        const res = await fetch(e.request);
        // cache successful same-origin and CDN (CORS) responses for offline reuse
        if (res && res.status === 200 && (res.type === 'basic' || res.type === 'cors')) {
          cache.put(e.request, res.clone());
        }
        return res;
      } catch (err) {
        return hit || Response.error();
      }
    })
  );
});
