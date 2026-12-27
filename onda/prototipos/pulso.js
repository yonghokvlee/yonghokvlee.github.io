// El pulso del duelo: un compás con percusión y cuerda pulsada hechas al momento. Todo lo que pasa en el duelo cae en un golpe.
import { ctx } from "./sfx.js";
// Escala pentatónica coreana (pyeongjo) y tres frases propias; -1 es silencio.
const ESC = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3], FRASES = [[0, -1, 2, 3, 4, -1, 3, 2], [4, 3, -1, 2, 3, 0, -1, 1], [5, -1, 4, 3, 5, 4, 3, -1]];
let on = false, t0 = 0, n0 = 0, dur = 550, sig = 0, id = 0, vol = 1, frase = 0;
const ahora = () => performance.now(), hora = n => t0 + (n - n0) * dur;
function cuerda(c, f, t, v) {
  const N = Math.round(c.sampleRate / f), n = c.sampleRate * .5 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = i < N ? Math.random() * 2 - 1 : (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]) * .4965;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + .48); s.connect(g).connect(c.destination); s.start(t);
}
function parche(c, f, t, v, seco) {
  const o = c.createOscillator(), g = c.createGain(); o.type = seco ? "triangle" : "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (seco ? .8 : .45), t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (seco ? .07 : .22)); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .25);
}
function toca(n) {
  const c = ctx(); if (!c || vol === 0) return; const t = c.currentTime + Math.max(0, (hora(n) - ahora()) / 1000), m = dur / 2000, k = ((n % 4) + 4) % 4;
  parche(c, k === 0 ? 120 : 150, t, (k % 2 ? .16 : .3) * vol); if (k % 2) parche(c, 520, t + m, .07 * vol, true); parche(c, 640, t + (k === 2 ? m * 1.33 : 0), .06 * vol, true);
  if (n % 16 === 0) frase = (frase + 1) % FRASES.length; const f = FRASES[frase], i = ((n % 4) + 4) % 4 * 2; [0, 1].forEach(j => f[i + j] >= 0 && cuerda(c, ESC[f[i + j]], t + j * m, .13 * vol));
}
const bucle = () => { while (hora(sig) < ahora() + 140) toca(sig++); };
export const pulso = {
  get dur() { return dur; },
  arranca(ms) { this.para(); on = true; dur = ms; t0 = ahora() + 120; n0 = 0; sig = 0; id = setInterval(bucle, 40); },
  para() { on = false; clearInterval(id); },
  volumen(v) { vol = v; },
  // Cambia de velocidad sin perder el golpe.
  ritmo(ms) { if (ms === dur) return; const n = Math.ceil((ahora() - t0) / dur) + n0; t0 = hora(n); n0 = n; dur = ms; sig = Math.max(sig, n); },
  // Número del próximo golpe, contando de par en par para que siempre empiece en tiempo fuerte.
  proximo(par = 1) { let n = Math.ceil((ahora() - t0) / dur + n0 + .15); while (n % par) n++; return n; },
  hasta(n) { return new Promise(r => setTimeout(r, Math.max(0, hora(n) - ahora()))); },
  falta: n => hora(n) - ahora(), on: () => on,
};
