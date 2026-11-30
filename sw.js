// Service worker de Un Minuto de Derecho: guarda la portada para que la app abra sin conexión
// y muestre un aviso claro; el contenido de la biblioteca siempre se pide en línea.
const VERSION = 'umd-v2';
const ARCHIVOS = ['./', 'index.html', 'offline.html', 'privacidad.html', 'ayuda.html', 'manifest.webmanifest', 'favicon.ico',
  'favicon-32.png', 'icono-96.png', 'icono-192.png', 'icono-256.png', 'icono-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('offline.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const copia = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return res;
  })));
});
