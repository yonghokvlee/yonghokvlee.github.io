// Todo se sintetiza aquí: no hay archivos de audio.
let A, out, ruido, mudo = false, pulso = 0, prox = 0; try { mudo = localStorage["tragon.m"] === "1"; } catch {}
export const listo = () => { if (A) return A.resume(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); out = A.createGain(); out.gain.value = mudo ? 0 : .5; const k = A.createDynamicsCompressor(); out.connect(k).connect(A.destination);
  ruido = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
export const callar = () => { mudo = !mudo; try { localStorage["tragon.m"] = mudo ? "1" : "0"; } catch {} if (out) out.gain.value = mudo ? 0 : .5; return mudo; }; export const estaMudo = () => mudo;
export const dormir = () => A?.suspend();
const env = (g, t, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
const tono = (f0, f1, d, v = .3, tipo = "sine", en = 0) => { if (!A) return; const t = A.currentTime + en, o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
const soplo = (f0, f1, d, v = .3, q = 1, en = 0) => { if (!A) return; const t = A.currentTime + en, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = ruido; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .4); s.stop(t + d + .02); };
// voz del monstruo: diente de sierra con dos formantes
const voz = (f0, f1, d, a, b, v = .5, tiembla = 0, en = 0) => { if (!A) return; const t = A.currentTime + en, o = A.createOscillator(), g = A.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + d); if (tiembla) { const l = A.createOscillator(), lg = A.createGain(); l.type = "square"; l.frequency.value = tiembla; lg.gain.value = f0 * .35; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
  for (const [x, y] of [a, b]) { const f = A.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 5; f.frequency.setValueAtTime(x, t); f.frequency.linearRampToValueAtTime(y, t + d); o.connect(f).connect(g); } env(g, t, v, d); g.connect(out); o.start(t); o.stop(t + d + .02); };
const ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28], nota = n => 262 * 2 ** (ESC[Math.min(n, 12)] / 12);
const madera = (f, v, en = 0) => { tono(f, f * .995, .32, v, "sine", en); tono(f * 3.93, f * 3.9, .07, v * .4, "sine", en); };
export const S = {
  lengua: () => { tono(260, 900, .08, .16, "triangle"); soplo(900, 3200, .07, .1); },
  come: n => { soplo(1500, 400, .07, .5, 1.5); soplo(1100, 300, .08, .4, 1.5, .09); madera(nota(n % 13), .34); },
  mal: (m = 0) => { if (m === 1) { voz(80, 240, .3, [400, 900], [800, 1500], .9); voz(300, 60, .7, [900, 300], [1500, 500], 1.3, 38, .35); return; } if (m === 3) { voz(150, 120, .6, [900, 850], [1300, 1250], 1.1, 14); soplo(700, 300, .3, .4); return; } voz(210, 90, .5, [700, 350], [1200, 700], 1.2); soplo(500, 120, .22, .6, .7); },
  diente: () => { tono(2300, 1900, .12, .25, "triangle"); tono(3100, 2500, .1, .14, "sine", .05); },
  golpe: () => { tono(130, 42, .25, .8); soplo(300, 90, .16, .5, .6); }, salpica: () => soplo(900, 200, .2, .5, .8),
  eructo: () => voz(95, 62, .75, [500, 750], [900, 1150], 1.5, 27), traga: () => { tono(420, 120, .2, .4); tono(190, 330, .1, .25, "sine", .2); }, hambre: () => voz(70, 95, .35, [300, 420], [700, 600], .8, 17),
  chile: () => { voz(180, 520, .7, [800, 1100], [1500, 2200], 1.1); soplo(300, 2600, .9, .5, .6); }, sube: n => madera(nota(n), .3), premio: () => [0, 2, 4, 7].forEach((n, i) => madera(nota(n + 2), .34, i * .09)), tic: () => madera(880, .1)
};
// marimba de fondo; "prisa" 0..1 acelera el compás
const BAJO = [0, 0, 7, 5], MEL = [4, 7, 9, 7, 4, 2, 4, -9, 5, 9, 12, 9, 7, 5, 4, -9];
export const musica = prisa => { if (!A || A.state !== "running") return; const t = A.currentTime; if (prox < t - .3) prox = t + .05; while (prox < t + .12) { const i = pulso % 64, en = prox - t; if (!(i % 4)) madera(131 * 2 ** (BAJO[i >> 4] / 12) * (i % 8 ? 1.5 : 1), .13, en); const m = MEL[(i + (i >> 4) * 3) % 16]; if (m > -9 && i % 3 !== 2) madera(262 * 2 ** (m / 12), .05, en); if (i % 2) soplo(6000, 5000, .03, .03, 1, en); pulso++; prox += .17 - .065 * prisa; } };
