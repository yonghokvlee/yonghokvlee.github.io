// Guarda la app completa para usarla sin internet (versión web).
const C = "leo-14";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("leo-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && e.request.url.startsWith(self.registration.scope)) e.respondWith(caches.open(C).then(async c => { const r = await c.match(e.request, { ignoreSearch: true }); if (r) return r; const n = await fetch(e.request); if (n.status === 200) c.put(e.request, n.clone()); return n; })); });
