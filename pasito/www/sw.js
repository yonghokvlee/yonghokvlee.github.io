const C = "pasito-19", V = "pasito-voz-2";
const F = ["./", "index.html", "style.css", "app.js", "juegos.js", "motor.js", "escena.js", "escenas.js", "sonido.js", "textos.js", "iconos.js", "vacunas.js", "voz/indice.js", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png", "privacidad.html", "LICENCIAS.txt", "manifest.webmanifest", "fonts/pasito-kr-400.woff2", "fonts/pasito-kr-700.woff2", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("pasito-") && x !== C && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET") e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
// La voz del idioma elegido (menos de 2 MB) se guarda aparte después de la primera vez, para jugar sin internet.
self.addEventListener("message", e => e.waitUntil(caches.open(V).then(async c => { for (const f of e.data) if (!await c.match(f)) await c.add(f).catch(() => {}); })));
