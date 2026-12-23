/* 인터넷이 약해도 열리게: 먼저 새 파일을 받고, 안 되면 저장해 둔 파일을 써요 */
var CACHE = 'byeolbit-v8';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(function (res) {
      if (res && res.status === 200) { var c = res.clone(); caches.open(CACHE).then(function (ch) { ch.put(r, c); }); }
      return res;
    }).catch(function () { return caches.match(r, { ignoreSearch: true }); })
  );
});

/* 부모 폰 '오늘 공부 끝' 알림 */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || '별빛공부', { body: d.b || '오늘 공부를 마쳤어요.', icon: 'icon-192.png', badge: 'icon-192.png', data: { u: d.u || '/?pl=1' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var u = (e.notification.data && e.notification.data.u) || '/?pl=1';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('navigate' in cs[i]) return cs[i].navigate(u).then(function (c) { return c && c.focus(); }); }
    return self.clients.openWindow(u);
  }));
});
