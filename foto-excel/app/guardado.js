/* guardado.js: 이 기기에 남기는 것(IndexedDB)과, PC 연결에만 쓰는 본인 전용 비공개 저장소(db). 사진은 db에 올리지 않는다. */
(function (root) {
  "use strict";
  // 앱 이름이 Hoja Lista로 바뀌었지만 저장소 이름 "foto-excel"은 그대로 둔다. 바꾸면 이미 저장한 엑셀과 기록이 사라진다
  let abierta = null; const memoria = new Map();
  const db = () => (abierta = abierta || new Promise((ok, no) => { const r = indexedDB.open("foto-excel", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const con = async (modo, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction("kv", modo), r = f(t.objectStore("kv")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const leer = async (k) => { try { const v = await con("readonly", (s) => s.get(k)); return v === undefined ? memoria.get(k) : v; } catch { return memoria.get(k); } };
  const poner = async (k, v) => { memoria.set(k, v); try { await con("readwrite", (s) => s.put(v, k)); memoria.delete(k); return true; } catch { return false; } };
  const quitar = async (k) => { memoria.delete(k); try { await con("readwrite", (s) => s.delete(k)); } catch { /* 저장이 막힌 기기 */ } };

  // 본인 전용 저장소: data/users/<id>/link_…, job_…
  let nube = null;
  const conectar = () => (nube = nube || (async () => {
    if (!root.claude?.use) return null;
    const [d, u] = await Promise.all([root.claude.use("db"), root.claude.use("user")]); if (!d || !u) return null;
    const id = await u.id(); return id ? { col: d.collection("data/users/" + id), doc: (n) => d.doc("data/users/" + id + "/" + n) } : null;
  })().catch(() => null));
  const api = { leer, poner, quitar, conectar, id: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7) };
  root.GUARDADO = api;
})(self);
