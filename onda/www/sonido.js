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
  try { C ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); C.resume(); (oro ? [196, 220, 293.7, 329.6, 440] : [196, 293.7, 392]).forEach((f, i) => cuerda(f, i * .13)); } catch {}
}
