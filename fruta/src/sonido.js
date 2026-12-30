// Música y efectos con Web Audio. Los efectos cambian un poco de tono para no cansar.
import datos from '../sonido/sonido.json';

const U = import.meta.glob('../sonido/{musica,efectos}/**/*.mp3', { eager: true, query: '?url', import: 'default' });
const url = (a) => U['../sonido/' + a];
let ctx, busM, busE, musica = null, quiere = null, efectos = {}, cargados = {};
export const volumen = { musica: 1, efectos: 1 };

async function decodificar(a) {
  const b = await (await fetch(url(a))).arrayBuffer();
  return new Promise((ok, mal) => ctx.decodeAudioData(b, ok, mal));
}

// Los navegadores solo dejan sonar después de un toque.
export function despertar() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    busM = ctx.createGain(); busE = ctx.createGain(); const c = ctx.createDynamicsCompressor(); busM.connect(c); busE.connect(c); c.connect(ctx.destination);
    ajustar();
    for (const [n, d] of Object.entries(datos.efectos)) decodificar(d.archivo).then((b) => { efectos[n] = b; }).catch(() => {});
    if (quiere) tocar(quiere, true);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export function ajustar() { if (!ctx) return; busM.gain.value = 0.5 * volumen.musica; busE.gain.value = 0.9 * volumen.efectos; }

export function son(n, { v = 1, tono = 0, varia = 0.05, espera = 0 } = {}) {
  if (!ctx || !efectos[n] || !volumen.efectos) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = efectos[n];
  s.playbackRate.value = 2 ** (tono / 12) * (1 + (Math.random() - 0.5) * 2 * varia); g.gain.value = v; s.connect(g); g.connect(busE); s.start(ctx.currentTime + espera);
}

const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export const nota = (i, v = 0.7) => son('nota', { tono: ESCALA[Math.max(0, Math.min(i, ESCALA.length - 1))] - 5, varia: 0, v });

export async function tocar(n, forzar) {
  if (quiere === n && !forzar) return; quiere = n; for (const k of Object.keys(cargados)) if (k !== n && !['mapa1', 'victoria', 'arbol1', 'arbol2'].includes(k)) delete cargados[k];
  if (!ctx) return;
  const d = datos.musica[n];
  const parar = () => { if (musica) { const m = musica; musica = null; m.g.gain.setTargetAtTime(0, ctx.currentTime, 0.18); m.s.stop(ctx.currentTime + 1); } };
  if (!d) { parar(); return; }
  try { cargados[n] ||= decodificar(d.archivo); const b = await cargados[n]; if (quiere !== n) return; parar();
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
    if (d.bucle_fin) { s.loop = true; s.loopStart = d.bucle_inicio; s.loopEnd = d.bucle_fin; }
    g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 0.15); s.connect(g); g.connect(busM); s.start(0, d.bucle_inicio || 0); musica = { s, g, n, t0: ctx.currentTime, d };
  } catch { /* sin música se juega igual */ }
}
// Segundos de música desde que empezó, contando lo que tarda el parlante. Sirve para los árboles con ritmo.
// En el frenesí la canción también corre.
export function acelerar(k) { if (musica) musica.s.playbackRate.setTargetAtTime(k, ctx.currentTime, 0.12); }
export const compas = () => (musica && ctx?.state === 'running' ? ctx.currentTime - musica.t0 - (ctx.outputLatency || ctx.baseLatency || 0) : null);
// Ambiente que suena mientras se está dentro de algo: viento, lava, agua.
const lazos = {};
export function lazo(n, v) {
  if (!ctx || !efectos[n]) return; let l = lazos[n];
  if (!l) { if (!v) return; const s = ctx.createBufferSource(), g = ctx.createGain(), d = datos.efectos[n]; s.buffer = efectos[n]; s.loop = true; if (d.bucle_fin) { s.loopStart = d.bucle_inicio; s.loopEnd = d.bucle_fin; } g.gain.value = 0; s.connect(g); g.connect(busE); s.start(); l = lazos[n] = { g, v: 0 }; }
  if (Math.abs(l.v - v) > 0.02) { l.v = v; l.g.gain.setTargetAtTime(v, ctx.currentTime, 0.15); }
}
export const sinLazos = () => { for (const n in lazos) lazo(n, 0); };
// Baja la música un momento cuando suena algo importante
export function agachar(t = 0.6, a = 0.35) { if (!ctx) return; const g = busM.gain, n = ctx.currentTime, b = 0.5 * volumen.musica; g.cancelScheduledValues(n); g.setTargetAtTime(b * a, n, 0.04); g.setTargetAtTime(b, n + t, 0.25); }
export function callar(si) { if (ctx) si ? ctx.suspend() : ctx.resume(); }
