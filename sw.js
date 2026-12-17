const V = 'cc-c4a06cf652073abd', BASE = ['./', 'manifest.webmanifest', 'icone.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.json$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && e.request.mode === 'navigate') { const cp = r.clone(); caches.open(V).then((c) => c.put('./', cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./'))));
});
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Command Center', { body: m.body || '', tag: m.tag || undefined, icon: 'icone.png', badge: 'icone.png', data: { url: m.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const u = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L[0]; if (w) { w.navigate(u).catch(() => {}); return w.focus(); } return self.clients.openWindow(u); }));
});
