// biz-sw.js - My Business (business.html only): network first, the saved copy when there is no internet.
var C = 'biz-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !/business\.html$|fonts\.g|firebasejs/.test(u.host + u.pathname)) return;
  var key = u.pathname.endsWith('business.html') ? u.origin + u.pathname : e.request;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok || r.type === 'opaque') { var c = r.clone(); caches.open(C).then(function (x) { x.put(key, c); }); } return r; }).catch(function () { return caches.match(key); }));
});
