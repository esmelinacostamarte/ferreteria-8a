const CACHE_NOMBRE = 'ferreteria8a-v14';
const ARCHIVOS_CACHE = [
  './',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NOMBRE).then((cache) => cache.addAll(ARCHIVOS_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_NOMBRE)
          .map((nombre) => caches.delete(nombre))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evento) => {
  // Solo controlamos peticiones GET de nuestro propio origen (dejamos pasar
  // llamadas a CDNs externas como html2canvas directo a la red).
  if (evento.request.method !== 'GET') return;

  evento.respondWith(
    caches.match(evento.request).then((respuestaCache) => {
      return (
        respuestaCache ||
        fetch(evento.request)
          .then((respuestaRed) => {
            const copia = respuestaRed.clone();
            caches.open(CACHE_NOMBRE).then((cache) => {
              if (evento.request.url.startsWith(self.location.origin)) {
                cache.put(evento.request, copia);
              }
            });
            return respuestaRed;
          })
          .catch(() => respuestaCache)
      );
    })
  );
});
