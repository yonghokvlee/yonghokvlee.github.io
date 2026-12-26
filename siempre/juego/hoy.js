// La bolsa de hoy: una sola lista por día, igual para todos. Se vale aplastar; cuenta cuántas cosas caben antes de amarrar.
import { S, W, x, I, lim, rebote, dib, txt, caja, boton, chispas, borde } from './lienzo.js';
import { BOLSAS, DIAS, dia, bolsaDe, quedan } from './diario.js';
export * from './diario.js';
const BX = W / 2;
let h = null;
export const actual = () => h;
export function abrir(a, { C, L, sil, IDI, res = null }) {
  const d = dia();
  h = { a, d, C, L, sil, IDI, res, t: 0, b: bolsaDe(d), man: bolsaDe(d + 1) };
}
const nombre = d =>
  new Intl.DateTimeFormat({ es: 'es-GT', en: 'en', ko: 'ko' }[h.IDI], { weekday: 'narrow', timeZone: 'UTC' }).format(new Date(d * 864e5));
// Una bolsa guardada, chiquita, con todo como quedó.
export function bolsita(px, py, an, v, col = '#4aa3b8') {
  const k = an / 250;
  x.save();
  x.translate(px, py);
  x.scale(k, k);
  x.lineWidth = 9;
  x.strokeStyle = col;
  x.fillStyle = v?.[2] ? '#c9f1f7' : '#ffffff1c';
  x.beginPath();
  x.moveTo(-34, -140);
  x.bezierCurveTo(-120, -128, -124, -70, -122, 0);
  x.quadraticCurveTo(-128, 122, -98, 126);
  x.lineTo(98, 126);
  x.quadraticCurveTo(128, 122, 122, 0);
  x.bezierCurveTo(124, -70, 120, -128, 34, -140);
  x.closePath();
  x.fill();
  if (v?.[2]) {
    x.save();
    x.clip();
    for (const [n, cx, cy, ...M] of v[2]) if (h.C[n]) dib(h.C[n][0], cx, cy, h.sil(n).w, { M });
    x.fillStyle = '#ffffff30';
    x.fillRect(-104, -90, 16, 170);
    x.restore();
  }
  x.stroke();
  if (v?.[2]) {
    x.fillStyle = '#c9f1f7';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.ellipse(s * 34, -166, 38, 19, s * -0.6, 0, 7);
      x.fill();
      x.stroke();
    }
  }
  x.restore();
}
export function cuadro(dt, T) {
  h.t += dt;
  const { a, d, L, b, C, sil, res } = h,
    hoy = a[d],
    q = quedan(a, d),
    e = (t0, dur = 0.3) => rebote(lim((h.t - t0) / dur, 0, 1));
  dib(b.calle, BX - 40, 260, 900);
  x.fillStyle = '#2a1c3ab8';
  x.fillRect(-90, -120, 580, 1100);
  txt(L.hoy, BX, 48, 38, '#ffd23f', { e: e(0) });
  // la semana
  caja(14, 82, W - 28, 100, 20, '#2a1c3a');
  for (let i = 0; i < DIAS; i++) {
    const k = d - DIAS + 1 + i,
      v = a[k],
      px = 45 + i * 50;
    bolsita(px, 133, 37, v, k === d ? '#ffd23f' : v?.[0] ? '#7fdcf0' : '#6b5a80');
    txt(nombre(k), px, 95, 13, k === d ? '#ffd23f' : '#cbbfe0', { g: 0 });
    if (v?.[0]) txt('' + v[0], px, 167, 20, '#fff');
  }
  if (res) {
    // cómo le fue en la última
    dib(`g-${b.q}-${res.n ? 'feliz' : 'boca'}`, BX, res.n ? 396 - Math.abs(Math.sin(T * 6)) * 10 : 540, res.n ? 190 : 270, { ay: 1 });
    if (!res.n) caja(30, 526, W - 60, 72, 24, '#fff6e4');
    if (res.n) bolsita(BX, 462, 210 * e(0.1), [res.n, 0, res.dib], '#1b86b8');
    if (res.n) txt('' + res.n, BX + 118, 380, 78 * e(0.4), '#ffd23f');
    txt(res.n ? (res.rec ? L.rec : L.caben(res.n)) : L.trono0, BX, res.n ? 592 : 562, 30, res.n ? '#fff' : '#2a1c3a', {
      e: e(0.5),
      g: res.n ? 6 : 0,
    });
    if (res.rec && !h.f && h.t > 0.5) {
      h.f = 1;
      S.fiesta();
      chispas(BX, 420, 70, { v: 620, d: 1.4 });
    }
  } else {
    dib(`g-${b.q}-normal`, BX, 452, 236 * e(0.1), { ay: 1, sy: 1 + 0.012 * Math.sin(T * 4) });
    caja(30, 440, W - 60, 128, 24, '#fff6e4');
    b.l.slice(0, 4).forEach((k, i) => {
      const s = sil(k);
      dib(C[k][0], 78 + i * 78, 484, ((s.w * 62) / Math.max(s.w, s.h)) * e(0.25 + i * 0.07), { r: Math.sin(T * 3 + i) * 0.06 });
    });
    txt(L.cuantas, BX, 540, 22, '#2a1c3a', { g: 0 });
  }
  if (q) {
    x.save();
    x.translate(BX, 664);
    x.scale(e(0.4), e(0.4));
    boton(-140, -38, 280, 76, '#ffd23f', '#c98a10');
    txt(hoy?.[1] ? L.otra : L.jugar, 0, 0, 33, '#2a1c3a', { g: 0 });
    x.restore();
    for (let i = 0; i < BOLSAS; i++) bolsita(BX + (i - 1) * 34, 722, 22, null, i < q ? '#ffd23f' : '#6b5a80');
  } else {
    // mañana: quién viene y con qué
    caja(30, 614, W - 60, 92, 24, '#fff6e4');
    dib(`g-${h.man.q}-feliz`, 84, 706, 100, { ay: 1 });
    const s = sil(h.man.l[0]);
    dib(C[h.man.l[0]][0], 310, 660, (s.w * 70) / Math.max(s.w, s.h), { r: Math.sin(T * 3) * 0.08 });
    txt(L.manana, 198, 660, 24, '#2a1c3a', { g: 0 });
  }
  txt(L.fiestas, BX, 752, 23, '#fff');
}
export const toca = (px, py) => {
  if (h.t < 0.5) return null;
  if (py > 732) return 'sale';
  if (quedan(h.a, h.d) && Math.abs(py - 664) < 46 && Math.abs(px - BX) < 145) return 'juega';
  return null;
};
// El botón de la portada: quien viene hoy, asomado.
export function botonPortada(a, L, T, { C, sil }) {
  const d = dia(),
    b = bolsaDe(d),
    q = quedan(a, d);
  x.save();
  x.translate(W - 62, 734);
  x.rotate(0.05 * Math.sin(T * 2.4));
  dib(`g-${b.q}-feliz`, -14, -12, 78, { ay: 1 });
  const s = sil(b.l[0]);
  dib(C[b.l[0]][0], 32, -40, (s.w * 40) / Math.max(s.w, s.h));
  caja(-56, -20, 112, 42, 14, '#b9aec6');
  caja(-56, -24, 112, 42, 14, q ? '#ffd23f' : '#fff');
  txt(q ? L.hoyCorto : `${a[d]?.[0] || 0}`, 0, -3, 21, '#2a1c3a', { g: 0 });
  x.restore();
}
