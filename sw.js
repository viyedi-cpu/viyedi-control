// VIYEDI Control: permite instalar la app y abrirla sin conexión.
// Siempre intenta traer la versión nueva primero (no deja versiones viejas pegadas); usa la copia solo sin internet.
const CACHE = 'viyedi-v2';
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
