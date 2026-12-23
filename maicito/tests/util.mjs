import { createRequire } from "module"; import { createServer } from "http"; import { readFile } from "fs/promises"; import { fileURLToPath } from "url";
let pw; try { pw = await import("playwright"); } catch { pw = createRequire("/")("playwright"); }
const chromium = pw.chromium ?? pw.default.chromium, R = process.env.WWW || fileURLToPath(new URL("../www/", import.meta.url)); // WWW: copia congelada, para poder editar mientras corre
const M = { js: "text/javascript", html: "text/html", css: "text/css", svg: "image/svg+xml", mp3: "audio/mpeg", woff2: "font/woff2" };
export async function servidor() { const s = createServer(async (q, r) => { const f = decodeURIComponent(q.url.split("?")[0]).slice(1) || "index.html"; try { const b = await readFile(R + f); r.writeHead(200, { "content-type": M[f.split(".").pop()] || "text/plain" }); r.end(b); } catch { r.writeHead(404); r.end(); } }); await new Promise(r => s.listen(0, r)); return { url: `http://localhost:${s.address().port}/`, cerrar: () => s.close() }; }
export const abrir = () => chromium.launch({ args: ["--autoplay-policy=user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"] });
/** Oído independiente: mide lo que de verdad va a la bocina, sin preguntarle a la app. */
export const oido = () => {
  const con = AudioNode.prototype.connect, oidos = new Map(); window.__oido = { ms: 0, cartas: [], vivos: oidos };
  AudioNode.prototype.connect = function (d, ...r) { if (d instanceof AudioDestinationNode && !this.adorno) { // la marimba y los efectos no cuentan como voz
      let a = oidos.get(this.context); if (!a) { a = this.context.createAnalyser(); a.fftSize = 2048; oidos.set(this.context, a); } con.call(this, a); } return con.call(this, d, ...r); };
  const b = new Float32Array(2048); let ult = performance.now(), dice = null;
  setInterval(() => {
    const t = performance.now(), dt = t - ult; ult = t; let suena = false;
    for (const [c, a] of oidos) { if (c.state !== "running") continue; if (c.__t === c.currentTime) continue; c.__t = c.currentTime; a.getFloatTimeDomainData(b); let s = 0; for (const x of b) s += x * x; if (Math.sqrt(s / b.length) > .012) suena = true; }
    const m = window.maicito; if (!m) return;
    const ya = m.vista === "canto" ? (m.K.i >= 0 ? "c" + m.K.mazo[0] + "." + m.K.i : null) : m.vista === "mano" && m.F ? "f" + m.F.k + "." + m.F.carton[0] + "." + m.F.i : null;
    if (ya !== dice) { dice = ya; if (ya && !ya.endsWith("-1")) __oido.cartas.push({ id: ya, ms: 0, t }); }
    const u = __oido.cartas.at(-1); if (u && m.F?.fase === "fin" && m.F.manos.at(-1) && u.id === ya) u.gano = true; if (u && m.vista === "canto" && document.querySelector(".velo .rev") && u.id === ya) u.gano = true; else if (u && m.vista === "canto" && m.K.estado === "cantando" && u.id === ya) u.gano = false; // la cortó la propia persona al gritar lotería
    if (suena && ya && u?.id === ya) u.ms += dt;
  }, 40);
  // salir de la app y volver, sin cerrar el navegador
  let oculto = false; Object.defineProperty(document, "hidden", { get: () => oculto }); window.__salir = x => { oculto = x; document.dispatchEvent(new Event("visibilitychange")); };
};
