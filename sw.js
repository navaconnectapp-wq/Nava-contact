const h = 'https' + '://';
const CDN = h + 'www.gstatic.' + 'com/firebasejs/10.12.2/';

importScripts(CDN + 'firebase-app-compat.js');
importScripts(CDN + 'firebase-messaging-compat.js');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(clients.claim()));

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
let bgUnreadCount = 0;

self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    d = { data: { title: '💬 پیام جدید در نوا', body: event.data ? event.data.text() : '' } };
  }

  const n = d.notification || {};
  const dt = d.data || {};
  const rawTitle = n.title || dt.title || dt.callerName || '';
  const rawBody = n.body || dt.body || '';
  const isCall = dt.type === 'call' || dt.isVideo === true || dt.isVideo === 'true' || rawTitle.includes('تماس') || rawBody.includes('تماس');

  const title = isCall
    ? (rawTitle || '📞 تماس ورودی نوا (Nava)')
    : (rawTitle || '💬 پیام جدید در نوا');
  const body = isCall
    ? (rawBody || 'برای پاسخ به تماس ضربه بزنید...')
    : (rawBody && !rawBody.includes('پاسخ') ? rawBody : 'یک پیام جدید برای شما ارسال شده است');

  const callUrl = dt.url || './';
  const longCallVibrate = isCall
    ? [800, 300, 800, 300, 800, 300, 800, 300, 800]
        : null;

  if (!isCall) {
    bgUnreadCount++;
    if (self.navigator && self.navigator.setAppBadge) {
      self.navigator.setAppBadge(bgUnreadCount).catch(() => {});
    }
  }

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: isCall ? 'nava-call-' + Date.now() : 'nava-msg-' + Date.now(),
      renotify: false,
      requireInteraction: !!isCall,
      silent: false,
      vibrate: longCallVibrate,
      data: { url: callUrl },
      actions: isCall ? [
        { action: 'answer', title: '📞 پاسخ به تماس' },
        { action: 'decline', title: '❌ رد تماس' }
      ] : []
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  bgUnreadCount = 0;
  if (self.navigator && self.navigator.clearAppBadge) {
    self.navigator.clearAppBadge().catch(() => {});
  }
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
