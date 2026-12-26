/* sw.js: 공개 주소에서 인터넷 없이도 앱이 열리게 한다. 화면 파일은 늘 새것을 먼저 받고, 못 받을 때만 저장해 둔 것을 쓴다. 읽기 도구는 한 번 받으면 다시 받지 않는다. 사진이나 서류 내용은 여기를 지나지 않는다. */
const APP = "hoja-lista-app", PESADO = "hoja-lista-modelos-1"; // modelos/의 파일을 바꾸면 끝의 숫자를 올린다
addEventListener("install", () => skipWaiting());
addEventListener("activate", (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("hoja-lista-") && k !== APP && k !== PESADO) await caches.delete(k); await clients.claim(); })()));
// 이 두 머리글이 있으면 브라우저가 여러 코어를 함께 쓰게 해 준다. 사진 읽는 시간이 절반 넘게 줄어든다
const abre = (r) => { if (!r || r.status !== 200 || r.type === "opaque") return r; const h = new Headers(r.headers); h.set("Cross-Origin-Opener-Policy", "same-origin"); h.set("Cross-Origin-Embedder-Policy", "require-corp"); return new Response(r.body, { status: 200, statusText: r.statusText, headers: h }); };
const tope = (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), base = new URL("./", location.href).href; if (e.request.method !== "GET" || !u.href.startsWith(base)) return;
  const fijo = /\/modelos\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(fijo ? PESADO : APP), k = u.origin + u.pathname, guardado = await c.match(k); if (fijo && guardado) return abre(guardado);
    try {
      const r = await fetch(e.request, fijo ? {} : { cache: "no-cache", ...(guardado ? { signal: tope(5000) } : {}) }); if (r.status === 200) c.put(k, r.clone()).catch(() => {}); return abre(r);
    } catch (x) { if (guardado) return abre(guardado); throw x; }
  })());
});
