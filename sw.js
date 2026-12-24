const h = 'https' + '://';
const CDN = h + 'www.gstatic.' + 'com/firebasejs/10.12.2/';
importScripts(CDN + 'firebase-app-compat.js');
importScripts(CDN + 'firebase-messaging-compat.js');

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

firebase.initializeApp({
  apiKey: "AIzaSyBLUqBI43nueDt7lrsia948rMqCGLa1Bvw",
  authDomain: "nava-7e52d." + "firebaseapp.com",
  databaseURL: h + "nava-7e52d-default-rtdb." + "firebaseio.com",
  projectId: "nava-7e52d",
  storageBucket: "nava-7e52d.firebasestorage.app",
  messagingSenderId: "259217276930",
  appId: "1:259217276930:web:271427b6c8eed6a90fe71b"
});

const messaging = firebase.messaging();

function showNavaBgNotif(title, body, callUrl, isCall) {
  const ringVibrate = [];
  for (let i = 0; i < (isCall ? 30 : 2); i++) ringVibrate.push(600, 300);

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: isCall ? 'nava-incoming-call' : 'nava-msg-' + Date.now(),
    renotify: true,
    requireInteraction: !!isCall,
    silent: false,
    vibrate: ringVibrate,
    data: { url: callUrl || './' },
    actions: isCall ? [
      { action: 'answer', title: '📞 پاسخ دادن' },
      { action: 'decline', title: '❌ رد تماس' }
    ] : []
  });
}

messaging.onBackgroundMessage((payload) => {
  const n = payload.notification || {};
  const dt = payload.data || {};
  const title = n.title || dt.title || dt.callerName || '📞 تماس ورودی نوا (Nava)';
  const body = n.body || dt.body || 'شما یک تماس دریافتی دارید...';
  const callUrl = dt.url || './';
  const isCall = title.includes('تماس') || body.includes('تماس') || dt.isVideo !== undefined;
  return showNavaBgNotif(title, body, callUrl, isCall);
});

self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    d = { data: { title: '📞 تماس ورودی نوا', body: event.data ? event.data.text() : '' } };
  }
  const n = d.notification || {};
  const dt = d.data || {};
  const title = n.title || dt.title || dt.callerName || '📞 تماس ورودی نوا (Nava)';
  const body = n.body || dt.body || 'شما یک تماس دریافتی دارید...';
  const callUrl = dt.url || './';
  const isCall = title.includes('تماس') || body.includes('تماس') || dt.isVideo !== undefined;

  event.waitUntil(showNavaBgNotif(title, body, callUrl, isCall));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'decline') return;

  const targetUrl = event.notification.data?.url || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
