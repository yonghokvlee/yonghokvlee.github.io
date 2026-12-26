// La marimba. Suena solo en la feria, bajito, y se agacha cuando habla la voz.
// Notas grabadas: FluidR3 GM de Frank Wen, CC BY 3.0, tomadas de github.com/gleitz/midi-js-soundfonts. La melodía es propia.
const MUESTRAS = { C3: 48, G3: 55, C4: 60, G4: 67, C5: 72, G5: 79 };
let ctx = null, sal = null, notas = null, reloj = null, sigue = 0, paso = 0, tensa = false, quiere = false;
const ALTO = .3, BAJO = .1;

// Seis por ocho, en sol. Cada número es una nota MIDI; 0 es silencio. Ocho compases de melodía y su bajo.
const MELODIA = [
  [79, 0, 83, 86, 0, 83], [84, 0, 81, 78, 0, 0], [81, 0, 78, 74, 0, 78], [79, 0, 0, 74, 76, 78],
  [79, 0, 83, 86, 0, 88], [84, 0, 88, 86, 0, 84], [83, 81, 78, 81, 0, 78], [79, 0, 0, 79, 0, 0],
];
const BAJOS = [[55, 62, 67], [57, 60, 66], [50, 60, 66], [55, 59, 67], [55, 62, 67], [60, 64, 67], [50, 60, 66], [55, 62, 67]];

async function cargar(c) {
  const out = []; for (const [n, midi] of Object.entries(MUESTRAS)) { const r = await fetch(`musica/${n}.mp3`); out.push([midi, await c.decodeAudioData(await r.arrayBuffer())]); } return out;
}
function toca(midi, t, v) {
  const [m, b] = notas.reduce((a, x) => Math.abs(x[0] - midi) < Math.abs(a[0] - midi) ? x : a), s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; s.playbackRate.value = 2 ** ((midi - m) / 12); g.gain.value = v; s.connect(g).connect(sal); s.start(t);
}
/** Prepara el instrumento en el aparato de audio que esté en uso. */
export async function usar(c) {
  if (!c || ctx === c) return; ctx = c; sal = c.createGain(); sal.gain.value = ALTO; sal.adorno = true; sal.connect(c.destination); sigue = 0;
  if (!notas) try { notas = await cargar(c); } catch { notas = null; }
}
export const agachar = si => { if (sal) sal.gain.setTargetAtTime(si ? BAJO : ALTO, ctx.currentTime, .06); };
/** Un poco más rápido cuando a alguien le falta una. */
export const tension = si => { tensa = si; };
function vuelta() {
  if (!quiere || !notas || ctx?.state !== "running") return; const t = ctx.currentTime; if (sigue < t) sigue = t + .08;
  while (sigue < t + .5) {
    const compas = Math.floor(paso / 6) % 8, k = paso % 6, n = MELODIA[compas][k], v = .8 + Math.random() * .2;
    if (n) toca(n, sigue, .55 * v); if (k % 2 === 0) toca(BAJOS[compas][k / 2], sigue, (k ? .3 : .45) * v);
    sigue += tensa ? .155 : .19; paso++;
  }
}
export function empezar() { quiere = true; paso = 0; sigue = 0; tensa = false; reloj ??= setInterval(vuelta, 120); }
export function parar() { quiere = false; clearInterval(reloj); reloj = null; }
/** Una sola nota ahora mismo. */
export const nota = (midi, v = 1) => { if (notas && ctx?.state === "running") toca(midi, ctx.currentTime + .005, v); };
/** Golpes sueltos para los premios y las derrotas. Contesta false si todavía no hay instrumento. */
export function golpe(k) {
  if (!notas || ctx?.state !== "running") return false; const t = ctx.currentTime + .01;
  ({ gana: [[79, 0], [83, .1], [86, .2], [91, .3], [86, .42], [91, .52], [95, .62]], pierde: [[74, 0], [71, .2], [67, .42]], carta: [[79, 0], [86, .09], [91, .18]] })[k]?.forEach(([n, d]) => { toca(n, t + d, 1.3); toca(n - 12, t + d, .7); }); return true;
}
