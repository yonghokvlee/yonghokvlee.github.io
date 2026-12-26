// Para que la versión web abra sin internet.
const V = 'silla-19', F = ['./', 'app.css', 'icono.svg', 'manifest.webmanifest', 'privacidad.html', 'fonts/schibsted.woff2', ...['app', 'core', 'textos', 'almacen', 'avisos', 'iconos', 'portada', 'fotos', 'ejemplo', 'frase'].map(x => `js/${x}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('silla-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
