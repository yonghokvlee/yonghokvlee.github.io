// La voz de la familia. Cada carta grabada se guarda en este teléfono (IndexedDB) y no sale de aquí.
// Se guarda el sonido ya recortado, en 16 bits, para no depender de qué formato sabe leer cada teléfono.
export const propias = new Set(); let usar = true, base = null, viva = null;
const abrir = () => base ??= new Promise((si, no) => { const r = indexedDB.open("maicito-voces", 1); r.onupgradeneeded = () => r.result.createObjectStore("v"); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); }).catch(e => { base = null; throw e; });
const pedir = async (modo, f) => { const d = await abrir(); return new Promise((si, no) => { const t = d.transaction("v", modo), r = f(t.objectStore("v")); t.oncomplete = () => si(r.result); t.onerror = t.onabort = () => no(t.error); }); };
export async function leer() { try { for (const n of await pedir("readonly", s => s.getAllKeys())) propias.add(n); } catch {} }
export const encender = si => { usar = si; };
export const hay = n => usar && propias.has(n);
export async function buffer(ctx, n) { const { d, hz } = await pedir("readonly", s => s.get(n)), b = ctx.createBuffer(1, d.length, hz), c = b.getChannelData(0); for (let i = 0; i < d.length; i++) c[i] = d[i] / 32768; return b; }
export async function borrarTodo() { propias.clear(); await pedir("readwrite", s => s.clear()).catch(() => {}); }

/** Quita el silencio de los lados y empareja el volumen con la voz de la app. Devuelve null si no se oyó a nadie. */
export function recortar(x, hz) {
  const w = Math.round(hz * .01), e = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += x[k] * x[k]; e.push(Math.sqrt(s / w)); }
  const max = Math.max(0, ...e), piso = [...e].sort((a, b) => a - b)[Math.floor(e.length * .1)] || 0, u = Math.max(.006, piso * 3, max * .07), suena = e.map(v => v > u), a = suena.indexOf(true), b = suena.lastIndexOf(true);
  if (max < .015 || max < piso * 4 || (b - a) < 12) return null;
  const y = x.slice(Math.max(0, (a - 7) * w), Math.min(x.length, (b + 18) * w)), fuerte = e.slice(a, b + 1).filter(v => v > u), rms = Math.sqrt(fuerte.reduce((s, v) => s + v * v, 0) / fuerte.length); let pico = 0; for (const v of y) pico = Math.max(pico, Math.abs(v));
  const g = Math.min(.14 / rms, .95 / pico, 12), n = Math.round(hz * .012), d = new Int16Array(y.length); for (let i = 0; i < y.length; i++) d[i] = Math.round(y[i] * g * Math.min(1, i / n, (y.length - 1 - i) / n) * 32767); return d;
}
/** Graba hasta que la persona termina de hablar (o 6 segundos). Contesta "ok", "nada" (no se oyó) o "permiso" (no hay micrófono). */
export async function grabar(ctx, n, nivel = () => {}) {
  if (viva) return "ocupado"; let mic; viva = { alto: () => {} };
  try {
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch { return "permiso"; }
    const g = new MediaRecorder(mic), trozos = [], fuente = ctx.createMediaStreamSource(mic), an = ctx.createAnalyser(), m = new Float32Array(an.fftSize = 1024); fuente.connect(an); g.ondataavailable = e => trozos.push(e.data);
    const acabo = new Promise(r => { g.onstop = r; }); let hablo = 0, calla = 0, t = 0; g.start(); viva.alto = () => { t = 1e9; };
    for (; t < 6000; t += 60) { await new Promise(r => setTimeout(r, 60)); an.getFloatTimeDomainData(m); const v = Math.sqrt(m.reduce((s, x) => s + x * x, 0) / m.length); nivel(Math.min(1, v * 7)); if (t < 1e8 && v > .03) { hablo += 60; calla = 0; } else calla += 60; if (hablo >= 180 && calla >= 900) break; }
    if (g.state !== "inactive") g.stop(); await acabo; fuente.disconnect();
    const b = await ctx.decodeAudioData(await new Blob(trozos, { type: g.mimeType }).arrayBuffer()), d = recortar(b.getChannelData(0), b.sampleRate); if (!d) return "nada";
    await pedir("readwrite", s => s.put({ d, hz: b.sampleRate }, n)); propias.add(n); return "ok";
  } catch { return "nada"; } finally { mic?.getTracks().forEach(x => x.stop()); viva = null; }
}
export const parar = () => viva?.alto();
