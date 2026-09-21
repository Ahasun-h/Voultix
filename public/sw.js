// FinVault AI Service Worker for PC and Mobile Web Push Notifications
const SW_VERSION = 'finvault-sw-v1.0.0';

self.addEventListener('install', (event) => {
  // Activate worker immediately
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Handle real Web Push notifications
self.addEventListener('push', (event) => {
  let data = {
    title: 'FinVault AI Alert',
    body: 'You have a new financial update.',
    icon: '/assets/icon.png',
    badge: '/assets/icon.png',
    tag: 'finvault-general',
    url: '/',
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      data = { ...data, ...payload };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/assets/icon.png',
    badge: data.badge || '/assets/icon.png',
    vibrate: [150, 80, 150],
    data: {
      url: data.url || '/',
      timestamp: Date.now(),
      category: data.category || 'general',
    },
    actions: [
      { action: 'open', title: 'Open FinVault' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
    tag: data.tag || `finvault-${Date.now()}`,
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// Handle notification click (PC and Mobile)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') {
    return;
  }

  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if there is already a window/tab open with the target URL
      for (let client of windowClients) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      // If no window is open, open a new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// Handle messages from the client to show instant or scheduled local push notifications
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_PUSH_NOTIFICATION') {
    const { title, body, icon, tag, data, actions } = event.data.payload || {};
    self.registration.showNotification(title || 'FinVault AI Notification', {
      body: body || 'New update available',
      icon: icon || '/assets/icon.png',
      badge: icon || '/assets/icon.png',
      vibrate: [200, 100, 200],
      tag: tag || `finvault-${Date.now()}`,
      renotify: true,
      data: data || { url: '/' },
      actions: actions || [
        { action: 'open', title: 'Open FinVault' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });
  }
});
