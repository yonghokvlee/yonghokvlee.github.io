// Marimba hecha con el propio teléfono: cada acierto toca la nota que sigue de una tonada original.
const TONADA = [0, 4, 7, 9, 7, 4, 5, 9, 12, 9, 7, 5, 4, 7, 12, 11, 9, 7, 9, 5, 4, 2, 4, 0]; // semitonos sobre do
let ctx, van = 0;
function nota(semi, cuando = 0, fuerza = .2) {
  const t = ctx.currentTime + cuando, f = 392 * 2 ** (semi / 12);
  for (const [k, v, d] of [[1, 1, .75], [3.93, .28, .16], [9.2, .08, .06]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fuerza * v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .05); }
}
export function suena(que) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    if (que === 'bien') { const n = TONADA[van++ % TONADA.length]; nota(n); nota(n - 12, .02, .1); }
    else if (que === 'ronda') { const n = TONADA[van++ % TONADA.length]; nota(n); nota(n + 4, .11); nota(n + 7, .22); }
    else if (que === 'mal') nota(-15, 0, .13);
    else if (que === 'final') [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => { nota(n, i * .13); if (i % 2 === 0) nota(n - 12, i * .13, .1); });
    else nota(-5, 0, .06);
  } catch { }
}
