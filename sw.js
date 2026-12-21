/* INCENTIFY LITE — service worker: deja el cascarón instalado para abrir
   al instante; los datos SIEMPRE van al servidor (nunca se cachean). */
const CACHE = 'incentify-lite-v2';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest',
  './iconos/icon-192-v2.png', './iconos/icon-512-v2.png', './iconos/icon-maskable-512-v2.png', './iconos/apple-touch-icon-v2.png', './iconos/favicon-32.png'];
self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return; /* la API y Google pasan directo */
  ev.respondWith(
    fetch(ev.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(ev.request, copia)).catch(() => {});
      return r;
    }).catch(() => caches.match(ev.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
