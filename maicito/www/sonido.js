// La voz. Todos los audios vienen dentro de la app: no usa internet ni la voz del teléfono (que a veces no está instalada).
// "Se oyó" quiere decir que el reloj del audio avanzó y el clip terminó. Si no, contesta "fallo" y el cantador repite.
const cache = new Map(); let ctx = null, sal = null, vivas = [], corte = null;
export const estado = () => ctx?.state ?? "nada";
export const reloj = () => ctx?.currentTime ?? 0;
export const contador = { dichas: 0, fallos: 0, revividas: 0 };
const dormir = ms => new Promise(r => setTimeout(r, ms));

function abrir() {
  if (ctx && ctx.state !== "closed") return;
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "playback" });
  sal = ctx.createDynamicsCompressor(); sal.threshold.value = -10; sal.ratio.value = 6; sal.connect(ctx.destination);
  // Un ruido que no se oye (−80 dB): las bocinas Bluetooth se duermen en el silencio y se comen el principio de cada carta.
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() - .5) * 2e-4;
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(ctx.destination); s.start();
}
/** Hay que llamarla dentro de un toque: el teléfono no deja sonar nada antes. */
export async function despertar() { abrir(); if (ctx.state !== "running") await Promise.race([ctx.resume().catch(() => {}), dormir(800)]); return ctx.state === "running"; }
/** Aparato de audio nuevo: arregla el silencio después de una llamada o de cambiar de bocina. */
export async function revivir() { contador.revividas++; callar(); const v = ctx; ctx = null; try { v?.close(); } catch {} await dormir(150); return despertar(); }

async function cargar(id) {
  if (cache.has(id)) return cache.get(id);
  const r = await fetch(`voz/${id}.mp3`); if (!r.ok) throw new Error(id);
  const b = await ctx.decodeAudioData(await r.arrayBuffer());
  if (cache.size > 40) cache.delete(cache.keys().next().value); // teléfonos con poca memoria
  cache.set(id, b); return b;
}
export const adelantar = ids => { if (ctx) for (const i of ids) cargar(i).catch(() => {}); };

export async function decir(ids) {
  callar(); let fin; const cortado = new Promise(r => { fin = r; }); corte = () => fin("cortado");
  const mio = corte;
  const suena = (async () => {
    try {
      if (!await despertar()) return "fallo";
      const bs = await Promise.all(ids.map(cargar)); if (corte !== mio) return "cortado";
      const t0 = ctx.currentTime, c0 = ctx; let t = t0 + .03;
      const ns = bs.map(b => { const s = c0.createBufferSource(); s.buffer = b; s.connect(sal); s.start(t); t += b.duration + .22; return s; }); vivas = ns;
      const dur = (t - t0) * 1000; let fallo = false;
      const acabo = new Promise(r => { ns.at(-1).onended = () => r("ok"); });
      const guardia = (async () => { // el reloj del audio debe caminar; si se queda quieto, nadie está oyendo
        let a = c0.currentTime, quieto = 0;
        for (let p = 0; p < dur + 1500; p += 250) { await dormir(250); if (corte !== mio) return "cortado"; const b = c0.currentTime; if (b - a < .02) { if (++quieto >= 3) { fallo = true; break; } } else quieto = 0; a = b; }
        return "fallo";
      })();
      const x = await Promise.race([acabo, guardia]);
      return x === "ok" && !fallo && c0.currentTime - t0 >= dur / 1000 - .4 ? "ok" : x === "cortado" ? x : "fallo";
    } catch (e) { return "fallo"; }
  })();
  const x = await Promise.race([suena, cortado]);
  if (x === "ok") contador.dichas++; else if (x === "fallo") contador.fallos++;
  if (corte === mio) corte = null; return x;
}
export function callar() { for (const s of vivas) try { s.onended = null; s.stop(); } catch {} vivas = []; corte?.(); corte = null; }

/** Efectos cortitos hechos aquí mismo. Van aparte de la voz y nunca la interrumpen. */
export function efecto(k) {
  if (!ctx || ctx.state !== "running") return; const t = ctx.currentTime;
  const nota = (f, a, d, v = .16, tipo = "triangle") => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t + a); g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(v, t + a + .008); g.gain.exponentialRampToValueAtTime(.001, t + a + d); o.connect(g).connect(ctx.destination); o.start(t + a); o.stop(t + a + d + .02); return o; };
  if (k === "maiz") nota(520, 0, .09).frequency.exponentialRampToValueAtTime(180, t + .08);
  if (k === "volada") { nota(520, 0, .09).frequency.exponentialRampToValueAtTime(180, t + .08); nota(1318, .05, .16, .09); }
  if (k === "no") nota(150, 0, .14, .1);
  if (k === "gana") [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * .11, .3, .13));
  if (k === "pierde") [392, 330].forEach((f, i) => nota(f, i * .16, .3, .09));
  if (k === "carta") [784, 988, 1318].forEach((f, i) => nota(f, i * .07, .35, .09));
}
