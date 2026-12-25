const C = "calenturita-10";
const F = ["./", "index.html", "style.css", "app.js", "core.js", "i18n.js", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest", "fonts/b4.woff2", "fonts/b6.woff2", "fonts/bc5.woff2"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("calenturita-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
