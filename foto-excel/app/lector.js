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

let motor = null;
function listo() {
  return (motor = motor || (async () => {
    const [w, d, r, dict] = await Promise.all([bajar("ort.wasm", 1), bajar("buscar.onnx", 1), bajar("leer.onnx", 1), texto("letras.txt")]);
    ort.env.wasm.wasmBinary = w.buffer; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1; ort.env.logLevel = "error";
    const det = await sesion(d), rec = await sesion(r); let ko = null;
    postMessage({ t: "listo" });
    return { det: async (x, s) => (await det(x, s)).data, rec, dict, ko: () => (ko = ko || (async () => { postMessage({ t: "coreano" }); const [b, k] = await Promise.all([bajar("leer-ko.onnx"), texto("letras-ko.txt")]); return { rec: await sesion(b), dict: k }; })()) };
  })().catch((e) => { motor = null; throw e; }));
}
let img = null;
onmessage = async ({ data: m }) => {
  try {
    if (m.t === "preparar") { await listo(); return; }
    const e = await listo();
    if (m.t === "leer") { img = m.img; const cajas = await self.OCR.run(img, e, { progress: (p) => postMessage({ t: "leyendo", id: m.id, p }) }); postMessage({ t: "leido", id: m.id, cajas }); }
    if (m.t === "releer") { if (m.img) img = m.img; postMessage({ t: "leido", id: m.id, cajas: await self.OCR.readAt(img, m.quads, e) }); }
  } catch (err) { postMessage({ t: "error", id: m.id, msg: String(err && err.message || err) }); }
};
