/* Silbenschnitt – Dateien für den Start ohne Netz merken. Neueste Fassung aus dem Netz hat immer Vorrang. */
var C = 'silbenschnitt';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.mp4$|\/ki\//.test(new URL(e.request.url).pathname)) return; var seite = e.request.mode === 'navigate';
  e.respondWith((seite ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(function (r) { if (r.ok && r.status === 200) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); } return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); }); }));
});
