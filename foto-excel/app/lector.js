/* lector.js: 화면이 멈추지 않도록 따로 도는 작업자. 사진에서 글자를 읽는다. 사진은 이 기기 밖으로 나가지 않는다. */
import * as ort from "./modelos/ort.js";
import "./ocr.js";

const BYTES = { "ort.wasm": 14848852, "buscar.onnx": 5062937, "leer.onnx": 10743359, "leer-ko.onnx": 6810246 };
const got = {};
async function bajar(name, main) {
  const r = await fetch(new URL("./modelos/" + name, import.meta.url)); if (!r.ok) throw new Error("download " + r.status);
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[name] = n; if (main) postMessage({ t: "bajando", n: Object.entries(got).reduce((s, [k, v]) => s + (k in PRINCIPAL ? Math.min(v, BYTES[k]) : 0), 0), de: TOTAL }); }
  const u = new Uint8Array(n); let o = 0; for (const p of parts) { u.set(p, o); o += p.length; } return u;
}
const PRINCIPAL = { "ort.wasm": 1, "buscar.onnx": 1, "leer.onnx": 1 }, TOTAL = Object.keys(PRINCIPAL).reduce((s, k) => s + BYTES[k], 0);
const texto = async (name) => (await (await fetch(new URL("./modelos/" + name, import.meta.url))).text()).replace(/\n$/, "").split("\n");
const sesion = async (bytes) => { const s = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"], graphOptimizationLevel: "all" }); return async (x, dims) => { const r = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", x, dims) }); return r[s.outputNames[0]]; }; };

// 코어와 메모리가 넉넉한 기기에서만 두 번째 작업자를 쓴다. 안 되면 혼자 한다
function compa(wasm, modelo) {
  const c = { listo: false }; if (self.crossOriginIsolated || (navigator.hardwareConcurrency || 1) < 4 || (navigator.deviceMemory || 4) < 4 || typeof Worker === "undefined") return c; // 여러 코어를 함께 쓸 수 있으면 둘째 작업자는 필요 없다
  try {
    const w = new Worker(new URL("./lector.js", import.meta.url), { type: "module", name: "ayudante" }), esp = new Map(); let n = 0;
    w.onerror = (e) => { e.preventDefault(); c.listo = false; for (const p of esp.values()) p.no(new Error("ayudante")); esp.clear(); };
    w.onmessage = ({ data: m }) => { if (m.t === "ayudaLista") c.listo = true; else if (m.t === "dato") { esp.get(m.n)?.ok({ data: m.data, dims: m.dims }); esp.delete(m.n); } else if (m.t === "error") { c.listo = false; esp.get(m.n)?.no(new Error(m.msg)); esp.delete(m.n); } };
    w.postMessage({ t: "ayudar", wasm: wasm.slice(), modelo: modelo.slice() }); c.pide = (x, dims) => new Promise((ok, no) => { const k = ++n; esp.set(k, { ok, no }); w.postMessage({ t: "tanda", n: k, x, dims }); });
  } catch { /* 혼자 한다 */ }
  return c;
}
let ayudante = null;
let motor = null;
function listo() {
  return (motor = motor || (async () => {
    const [w, d, r, dict] = await Promise.all([bajar("ort.wasm", 1), bajar("buscar.onnx", 1), bajar("leer.onnx", 1), texto("letras.txt")]);
    ort.env.wasm.wasmBinary = w.buffer; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1; ort.env.logLevel = "error";
    const ayuda = compa(w, r); // 두 번째 일꾼은 뒤에서 준비되고, 준비되면 글자 읽기를 나눠 맡는다
    const det = await sesion(d), propio = await sesion(r); let ko = null;
    const rec = (x, dims, puesto) => (puesto && ayuda.listo ? ayuda.pide(x, dims) : propio(x, dims)); Object.defineProperty(rec, "par", { get: () => (ayuda.listo ? 2 : 1) });
    postMessage({ t: "listo" });
    return { det: async (x, s) => (await det(x, s)).data, rec, dict, ko: () => (ko = ko || (async () => { postMessage({ t: "coreano" }); const [b, k] = await Promise.all([bajar("leer-ko.onnx"), texto("letras-ko.txt")]); return { rec: await sesion(b), dict: k }; })()) };
  })().catch((e) => { motor = null; throw e; }));
}
let img = null;
onmessage = async ({ data: m }) => {
  try {
    if (m.t === "ayudar") { ort.env.wasm.wasmBinary = m.wasm.buffer; ort.env.wasm.numThreads = 1; ort.env.logLevel = "error"; ayudante = await sesion(m.modelo); postMessage({ t: "ayudaLista" }); return; }
    if (m.t === "tanda") { const r = await ayudante(m.x, m.dims); postMessage({ t: "dato", n: m.n, data: r.data, dims: r.dims }); return; }
    if (m.t === "preparar") { await listo(); return; }
    const e = await listo();
    if (m.t === "leer") { img = m.img; let giro = 0; const cajas = await self.OCR.run(img, e, { giro: (g) => { giro = g; postMessage({ t: "giro", id: m.id, g }); }, boxes: (q) => postMessage({ t: "cajas", id: m.id, q }), done: (i) => postMessage({ t: "leidas", id: m.id, i }), progress: (p) => postMessage({ t: "leyendo", id: m.id, p }) }); if (giro) img = self.OCR.rotate(img, giro); postMessage({ t: "leido", id: m.id, cajas }); }
    if (m.t === "releer") { if (m.img) img = m.img; postMessage({ t: "leido", id: m.id, cajas: await self.OCR.readAt(img, m.quads, e) }); }
  } catch (err) { postMessage({ t: "error", id: m.id, n: m.n, msg: String(err && err.message || err) }); }
};
