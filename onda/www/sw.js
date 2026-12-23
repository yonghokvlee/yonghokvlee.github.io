const C = "onda-4", F = ["./", "index.html", "style.css", "app.js", "saju.js", "lectura.js", "ads.js", "palabras.js", "bolsitas.js", "animales.js", "suenos.js", "iconos.js", "txt-es.js", "txt-en.js", "txt-ko.js", "icon.svg", "manifest.webmanifest", "fonts/hahmlet-latin.woff2", "fonts/hahmlet-coreano.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("onda-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Primero la red para recibir mejoras; sin internet, lo guardado.
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
