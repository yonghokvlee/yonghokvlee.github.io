const C = "letra-1", F = ["./", "index.html", "style.css", "app.js", "juez.js", "reglas.js", "textos.js", "datos-es.js", "datos-en.js", "datos-ko.js", "icon.svg", "manifest.webmanifest", "fonts/besley-latin-600-normal.woff2", "fonts/kalam-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("letra-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Primero la red para recibir mejoras; sin internet, lo guardado.
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
