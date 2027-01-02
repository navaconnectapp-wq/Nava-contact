self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if (client.url.includes('clean.html') && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('/Nava-contact/clean.html');
    })
  );
});
