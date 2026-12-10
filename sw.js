/* Service worker AEERTT : application installable + affichage des rappels. */
'use strict';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

// Les pages sont toujours chargées depuis le réseau (pas de cache : le site reste à jour)
self.addEventListener('fetch', function () {});

self.addEventListener('push', function (event) {
  event.waitUntil(
    self.registration.showNotification('AEERTT — Rappel de cotisation', {
      body: 'La fin du mois approche : pensez à payer votre cotisation.',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: 'rappel-cotisation',
      renotify: true,
      data: { url: self.registration.scope + '#payer' },
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (fenetres) {
      for (var i = 0; i < fenetres.length; i++) {
        if (fenetres[i].url.indexOf(self.registration.scope) === 0 && 'focus' in fenetres[i]) return fenetres[i].focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
