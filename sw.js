/* Mon Planning — alertes (notifications). Ce service worker ne garde rien en cache : il affiche seulement
 * les notifications envoyées par le serveur (chiffrées, RFC 8291) et ouvre l'appli au bon jour quand on les touche. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.t || 'Mon Planning', {
    body: d.b || '',
    tag: d.g || undefined,
    renotify: !!d.g,
    icon: 'icon-192.png',
    badge: 'badge-96.png',
    timestamp: d.ts || Date.now(),
    vibrate: [180, 80, 180],
    data: { u: d.u || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.u) || './', self.registration.scope).href;
  var m = /[?&]d=(\d{4}-\d\d-\d\d)/.exec(url);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
        if (m) c.postMessage({ mp: 'go', d: m[1] }); // appli déjà ouverte : elle va au jour, sans recharger
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
