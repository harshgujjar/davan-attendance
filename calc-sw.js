// calc-sw.js - Price Calculator (calculator.html only): network first, the saved copy when there is no internet.
var C = 'calc-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !/calculator\.html$|icon-calc-/.test(u.pathname)) return;
  var key = u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(C).then(function (x) { x.put(key, c); }); } return r; }).catch(function () { return caches.match(key); }));
});
