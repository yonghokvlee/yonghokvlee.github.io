const V = 'mequedo-3', F = ['./', 'index.html', 'app.css', 'icono.svg', 'manifest.webmanifest', ...['app', 'cuentas', 'i18n', 'telefono', 'dibujo', 'privacidad', 'capacitor'].map(x => `js/${x}.js`), 'fonts/sofia-sans-latin-wght-normal.woff2', 'fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mequedo-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
