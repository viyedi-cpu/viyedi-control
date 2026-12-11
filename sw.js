// VIYEDI Control: permite instalar la app y abrirla sin conexión.
// Siempre intenta traer la versión nueva primero (no deja versiones viejas pegadas); usa la copia solo sin internet.
const CACHE = 'viyedi-v3';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './manifest.webmanifest', './icons/icon-192.png', './icons/favicon.ico'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;  // Supabase y otros: siempre directo
  e.respondWith(fetch(r).then(res => {
    const copia = res.clone();
    if (res.ok) caches.open(CACHE).then(c => c.put(r, copia)).catch(() => {});
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
});

// Avisos push (Abastecimiento): llegan aunque la app esté cerrada. Al tocarlos abren la pantalla indicada.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (_) { d = { b: e.data ? e.data.text() : '' } }
  e.waitUntil(self.registration.showNotification(d.t || 'VIYEDI Control', {
    body: d.b || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png',
    tag: d.tag || 'viyedi', renotify: true, data: { u: d.u || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = new URL((e.notification.data && e.notification.data.u) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => {
    for (const c of L) if ('navigate' in c) return c.navigate(u).then(w => (w || c).focus()).catch(() => clients.openWindow(u));
    return clients.openWindow(u);
  }));
});
