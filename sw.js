const h = 'https' + '://';
const DB_URL = h + 'nava-7e52d-default-rtdb.' + 'firebaseio.com';
const CDN = h + 'www.gstatic.' + 'com/firebasejs/10.12.2/';

importScripts(CDN + 'firebase-app-compat.js');
importScripts(CDN + 'firebase-messaging-compat.js');

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

firebase.initializeApp({
  apiKey: "AIzaSyBLUqBI43nueDt7lrsia948rMqCGLa1Bvw",
  authDomain: "nava-7e52d." + "firebaseapp.com",
  databaseURL: DB_URL,
  projectId: "nava-7e52d",
  storageBucket: "nava-7e52d.firebasestorage.app",
  messagingSenderId: "259217276930",
  appId: "1:259217276930:web:271427b6c8eed6a90fe71b"
});

const messaging = firebase.messaging();
let activeRingLoop = null;

function stopBgRingLoop() {
  if (activeRingLoop) {
    clearInterval(activeRingLoop);
    activeRingLoop = null;
  }
}

// پخش یک‌بار اعلان زنگ‌دار یا پیام در پس‌زمینه
function triggerSingleNotif(title, body, callUrl, isCall, step) {
  const ringVibrate = isCall
    ? [700, 350, 700, 350, 700, 1000]
    :;

  return self.registration.showNotification(title, {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: isCall ? 'nava-incoming-call' : 'nava-msg-' + Date.now(),
    renotify: true,
    requireInteraction: !!isCall,
    silent: false,
    vibrate: ringVibrate,
    data: { url: callUrl || './', isCall: !!isCall },
    actions: isCall ? [
      { action: 'answer', title: '📞 پاسخ به تماس' },
      { action: 'decline', title: '❌ رد تماس' }
    ] : []
  });
}

// حلقه زنگ ممتد در پس‌زمینه (تا ۳۰ ثانیه هر ۳.۵ ثانیه زنگ می‌زند مگر تماس قطع شود)
async function startContinuousBgRing(title, body, callUrl, targetUid) {
  stopBgRingLoop();
  await triggerSingleNotif(title, body, callUrl, true, 0);

  let count = 0;
  activeRingLoop = setInterval(async () => {
    count++;
    if (count > 8) {
      stopBgRingLoop();
      return;
    }

    // بررسی در دیتابیس که آیا تماس هنوز برقرار است یا طرف مقابل قطع کرده است
    if (targetUid) {
      try {
        const res = await fetch(DB_URL + '/calls/' + targetUid + '/offer.json');
        const offer = await res.json();
        if (!offer) {
          stopBgRingLoop();
          const list = await self.registration.getNotifications({ tag: 'nava-incoming-call' });
          list.forEach(n => n.close());
          return;
        }
      } catch (e) {}
    }

    triggerSingleNotif(title, body, callUrl, true, count);
  }, 3500);
}

// مدیریت یکپارچه پیام‌های پس‌زمینه (بدون تداخل دوگانه)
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
  const targetUid = dt.targetId || '';
  const isCall = title.includes('تماس') || body.includes('تماس') || dt.isVideo !== undefined;

  if (isCall) {
    event.waitUntil(startContinuousBgRing(title, body, callUrl, targetUid));
  } else {
    event.waitUntil(triggerSingleNotif(title, body, callUrl, false, 0));
  }
});

self.addEventListener('notificationclick', (event) => {
  stopBgRingLoop();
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

self.addEventListener('notificationclose', () => {
  stopBgRingLoop();
});
