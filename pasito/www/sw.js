const C = "pasito-12";
const F = ["./", "index.html", "style.css", "app.js", "engine.js", "i18n.js", "data-a.js", "data-b.js", "data-c.js", "data-en.js", "vacunas.js", "ads.js", "tejido.js", "figuras.js", "iconos.js", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png", "privacidad.html", "LICENCIAS.txt", "fonts/pasito-kr-400.woff2", "fonts/pasito-kr-700.woff2", "manifest.webmanifest", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("pasito-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET") e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
