// Un arpegio de cuerda pulsada, como un gayageum, y un toque de vibración. Se calcula al momento: no hay archivo de audio.
let C;
function cuerda(f, t) {
  const n = Math.round(C.sampleRate / f), b = C.createBuffer(1, C.sampleRate * 1.6, C.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  for (let i = n; i < d.length; i++) d[i] = .497 * (d[i - n] + d[i - n + 1]); // Karplus-Strong
  const s = C.createBufferSource(), g = C.createGain(); s.buffer = b; g.gain.value = .22; s.connect(g).connect(C.destination); s.start(C.currentTime + t);
}
export function celebra(oro) {
  try { navigator.vibrate?.(oro ? [30, 60, 30, 60, 60] : [25, 70, 40]); } catch {}
  try { C = C || new (globalThis.AudioContext || globalThis.webkitAudioContext)(); C.resume(); (oro ? [196, 220, 293.7, 329.6, 440] : [196, 293.7, 392]).forEach((f, i) => cuerda(f, i * .13)); } catch {}
}
const abre = () => { C = C || new (globalThis.AudioContext || globalThis.webkitAudioContext)(); C.resume(); return C; };
// Cuatro palitos de madera que caen uno tras otro.
export function palos() {
  try { abre(); for (const t of [.34, .4, .47, .56]) { const n = C.sampleRate * .05, b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .14)); const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 700; f.Q.value = 5; g.gain.value = .9; s.connect(f).connect(g).connect(C.destination); s.start(C.currentTime + t); } } catch {}
}
// Un paso en el tablero: sube por la escala de cinco notas. Con -3, una nota grave.
export function nota(i) { try { abre(); cuerda(i < 0 ? 98 : [196, 220, 261.6, 293.7, 329.6][i - 1], 0); } catch {} }
