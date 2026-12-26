// Música de fondo hecha aquí mismo, nota por nota: una marimba suave con bajo y un shaker. Sin archivos ni derechos de nadie.
// Ocho compases por vuelta. La melodía se arma de frases cortas que cambian cada vuelta, para que no canse.
const hz = n => 440 * 2 ** ((n - 69) / 12), PASO = 60 / 104 / 2; // corcheas a 104
const ACORDES = [[48, 64, 67, 72], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 65, 67], [48, 64, 67, 72], [52, 59, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67]];
const FRASES = [[0, , 2, , 4, , 2, ], [4, , , 2, 3, , , ], [2, 3, 4, , , , 1, ], [, 0, , 2, , 4, , 3], [4, , 3, , 2, , , ], [0, , , , 2, , 3, ], [, , 4, 3, , 2, , ]], ESCALA = [72, 74, 76, 79, 81, 84];
export function crea(ctx, salida) {
  const vol = ctx.createGain(), eco = ctx.createDelay(1), reg = ctx.createGain(), suave = ctx.createBiquadFilter(); suave.type = 'lowpass'; suave.frequency.value = 3800; vol.connect(suave).connect(salida); eco.delayTime.value = PASO * 3; reg.gain.value = .2; eco.connect(reg).connect(vol);
  const ruido = ctx.createBuffer(1, 2400, ctx.sampleRate), r = ruido.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * (1 - i / r.length) ** 3;
  // Una tecla de marimba: el tono, su cuarto armónico cortito y el golpe.
  const tecla = (n, t, v, dur = .7) => { for (const [k, g, d] of [[1, v, dur], [3.93, v * .22, dur * .22]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = hz(n) * k; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(vol); if (n > 70) a.connect(eco); o.start(t); o.stop(t + d + .02); } };
  const shaker = (t, v) => { const s = ctx.createBufferSource(), a = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5200; a.gain.value = v; s.buffer = ruido; s.connect(f).connect(a).connect(vol); s.start(t); };
  let c = 0, t = 0, vuelta = 0, plan = [];
  const compas = () => { // agenda un compás entero
    const i = c % 8, [b, ...ac] = ACORDES[i]; if (!i) { const [x, y, z] = [...FRASES.keys()].sort(() => Math.random() - .5); plan = vuelta++ % 4 === 3 ? [x, -1, y, -1, x, -1, z, -1] : [x, y, x, z, x, y, z, -1]; }
    tecla(b, t, .3, .9); tecla(b + 7, t + PASO * 4, .2, .7); tecla(b + 12, t + PASO * 7, .12, .4);
    for (const k of [2, 5]) ac.forEach((n, j) => tecla(n, t + PASO * k + j * .012, .07, .4));
    for (let k = 0; k < 8; k++) shaker(t + PASO * (k + (k % 2 ? .12 : 0)), k % 4 === 2 ? .05 : .022);
    const fr = FRASES[plan[i]]; if (fr) for (let k = 0; k < 8; k++) if (fr[k] != null) { let n = ESCALA[fr[k] + (i === 3 || i === 7 ? 1 : 0)]; if ((i === 3 || i === 7) && n % 12 === 0) n -= 1; tecla(n, t + PASO * (k + (k % 2 ? .12 : 0)), .17); }
    t += PASO * 8; c++;
  };
  return { vol, hasta: fin => { if (t < ctx.currentTime) t = ctx.currentTime + .08; while (t < fin) compas(); } };
}
let ctx, m, reloj, quiere = false;
const NIVEL = .6;
export function pon(si) {
  quiere = si; clearInterval(reloj);
  if (!si || document.hidden) { if (m) { m.vol.gain.cancelScheduledValues(ctx.currentTime); m.vol.gain.setTargetAtTime(0, ctx.currentTime, .08); setTimeout(() => { if (!quiere || document.hidden) ctx.suspend(); }, 400); } return; }
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); if (!m) { m = crea(ctx, ctx.destination); m.vol.gain.value = 0; } m.vol.gain.cancelScheduledValues(ctx.currentTime); m.vol.gain.setTargetAtTime(NIVEL, ctx.currentTime, .6); const s = () => ctx.state === 'running' && m.hasta(ctx.currentTime + 1.5); s(); reloj = setInterval(s, 500); } catch { }
}
document.addEventListener('visibilitychange', () => { if (quiere) pon(true); });
