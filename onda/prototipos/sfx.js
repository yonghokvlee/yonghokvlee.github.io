// Sonidos hechos al momento: tambor, martillo de juguete, aire y aviso. No hay archivos de audio.
let C, mudo = false;
export const silencio = v => { mudo = v; };
export const ctx = () => { if (mudo) return null; try { C = C || new (window.AudioContext || window.webkitAudioContext)(); C.resume(); return C; } catch { return null; } };
function tono(tipo, f0, f1, dur, vol, t = 0) { const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f0, a); o.frequency.exponentialRampToValueAtTime(f1, a + dur); g.gain.setValueAtTime(vol, a); g.gain.exponentialRampToValueAtTime(.001, a + dur); o.connect(g).connect(c.destination); o.start(a); o.stop(a + dur + .02); }
function ruido(f, dur, vol, t = 0) { const c = ctx(); if (!c) return; const n = c.sampleRate * dur | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = "bandpass"; q.frequency.value = f; g.gain.value = vol; s.connect(q).connect(g).connect(c.destination); s.start(c.currentTime + t); }
export const tambor = fuerte => { tono("sine", fuerte ? 170 : 130, 55, .2, fuerte ? .5 : .32); ruido(fuerte ? 1400 : 700, .04, .25); };
export const pio = () => { ruido(900, .06, .5); tono("square", 520, 1250, .07, .12); tono("square", 1250, 480, .13, .1, .07); };
export const aire = () => ruido(1800, .14, .35);
export const burla = () => { tono("triangle", 330, 300, .11, .22); tono("triangle", 262, 235, .2, .22, .13); };
export const papel = () => ruido(3200, .1, .3);
export const triunfo = g => (g ? [392, 494, 587, 784] : [392, 349, 294, 247]).forEach((f, i) => tono("triangle", f, f * .99, .26, .25, i * .12));
export const nota = i => tono("triangle", [294, 392, 440, 587][i], [292, 390, 438, 584][i], .22, .3);
export const canta = () => [[520, 620, .14, 0], [660, 700, .12, .17], [620, 930, .2, .32], [930, 560, .5, .54]].forEach(([a, b, d, t]) => tono("sawtooth", a, b, d, .07, t));
