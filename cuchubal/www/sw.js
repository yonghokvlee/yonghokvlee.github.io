const C = "cuchubal-2", F = ["./", "index.html", "style.css", "app.js", "logic.js", "i18n.js", "card.js", "ads.js", "icon.svg", "fonts/alegreya-sans-latin-500-normal.woff2", "fonts/alegreya-sans-latin-800-normal.woff2", "manifest.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("cuchubal-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
