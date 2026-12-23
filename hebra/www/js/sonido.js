// Sonidos hechos con Web Audio: nada grabado, nada que descargar.
let ac, sal, ruido, prendido = true, activo = null;
export const sonar = (v) => { prendido = v; if (sal) sal.gain.value = v ? 0.55 : 0; };
export function despertar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); sal = ac.createGain(); sal.gain.value = prendido ? 0.55 : 0;
  const co = ac.createDynamicsCompressor(); sal.connect(co); co.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function dormir() { if (ac && ac.state === 'running') ac.suspend(); }
const ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const nota = (k, base = 262) => base * 2 ** (ESC[Math.min(k, ESC.length - 1)] / 12);
function tocar(f, { t = 0, d = 0.5, v = 0.3, tipo = 'triangle', arm = 3.98 } = {}) {
  if (!ac) return; const T = ac.currentTime + t;
  for (const [m, a, dd] of [[1, 1, d], [arm, 0.22, d * 0.35]]) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f * m;
    g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * a, T + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, T + dd);
    o.connect(g); g.connect(sal); o.start(T); o.stop(T + dd + 0.02);
  }
}
function soplo(f, { t = 0, d = 0.05, v = 0.2, q = 1.2 } = {}) {
  if (!ac) return; const T = ac.currentTime + t, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.0008, T + d); s.connect(b); b.connect(g); g.connect(sal); s.start(T, Math.random() * 0.8); s.stop(T + d + 0.02);
}
/** Roce continuo mientras corre el hilo; sube de tono con el avance. */
export function roce(cuantos, avance) {
  if (!ac) return;
  if (!activo && cuantos) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), am = ac.createGain();
    s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = 2.6; g.gain.value = 0;
    l.type = 'sawtooth'; l.frequency.value = 38; lg.gain.value = 0.5; am.gain.value = 0.6; l.connect(lg); lg.connect(am.gain);
    s.connect(b); b.connect(am); am.connect(g); g.connect(sal); s.start(); l.start(); activo = { s, b, g, l };
  }
  if (!activo) return;
  const T = ac.currentTime;
  activo.g.gain.setTargetAtTime(cuantos ? 0.2 + 0.05 * Math.min(3, cuantos) : 0, T, 0.025);
  if (cuantos) { activo.b.frequency.setTargetAtTime(700 + 2100 * avance, T, 0.03); activo.l.frequency.setTargetAtTime(34 + 40 * avance, T, 0.03); }
}
export const suelta = (k) => { tocar(nota(k), { d: 0.7, v: 0.26 }); soplo(2600, { d: 0.05, v: 0.12 }); };
export const traba = () => { tocar(110, { d: 0.22, v: 0.34, tipo: 'sine', arm: 2.7 }); soplo(420, { d: 0.07, v: 0.3 }); };
export const toque = () => soplo(1700, { d: 0.03, v: 0.18 });
export const nones = () => { tocar(98, { d: 0.14, v: 0.25, tipo: 'sine' }); tocar(92, { t: 0.09, d: 0.16, v: 0.22, tipo: 'sine' }); };
export const maquina = (n = 9) => { for (let i = 0; i < n; i++) { const t = i * 0.052; soplo(950, { t, d: 0.03, v: 0.34, q: 2 }); soplo(3300, { t: t + 0.024, d: 0.018, v: 0.12 }); } };
export const color = (k) => [0, 2, 4].forEach((j) => tocar(nota(k + j, 262), { t: 0.05 * j, d: 0.9, v: 0.2 }));
export const triunfo = () => [0, 2, 3, 5, 7, 8].forEach((k, i) => tocar(nota(k, 262), { t: i * 0.09, d: 1.3, v: 0.24 }));
