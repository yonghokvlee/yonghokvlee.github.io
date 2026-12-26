// Solo para la versión web: guarda la app para abrirla sin internet
const V = 'membrete-11';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'app.css', 'icono.svg', 'js/app.js', 'js/core.js', 'js/textos.js', 'js/hoja.js', 'js/iconos.js', 'js/libro.js', 'js/telefono.js', 'js/cobertura.js', 'vendor/capacitor.js', 'vendor/signature_pad.min.js', 'vendor/pdf-lib.min.js', 'vendor/fontkit.umd.min.js', ...['R', 'S', 'TN', 'T1', 'T2', 'T3', 'KR', 'KS'].flatMap(f => [`fonts/${f}.ttf`, `fonts/${f}.woff2`]), 'privacidad.html'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('membrete-') && x !== V).map(x => caches.delete(x))))));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
