// La bolsa de hoy: una sola lista por día, igual para todos. Se vale aplastar; cuenta cuántas cosas caben antes de amarrar.
import { S, W, x, I, lim, rebote, dib, txt, caja, boton, chispas, borde } from './lienzo.js';
import { BOLSAS, DIAS, dia, bolsaDe, quedan, mejor, linda, cumplio } from './diario.js';
export * from './diario.js';
const BX = W / 2;
let h = null;
export const actual = () => h;
export function abrir(a, { C, L, sil, IDI, res = null, sigue = null }) {
  const d = dia();
  h = { a, d, C, L, sil, IDI, res, sigue, t: 0, b: bolsaDe(d, Math.min(BOLSAS - 1, BOLSAS - quedan(a, d))), man: bolsaDe(d + 1) };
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
    x.scale(0.88, 0.88); // que nada quede cortado por la orilla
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
  txt(L.hoy, BX, 32, 26, '#fff');
  txt(b.tema.t[h.IDI], BX, 62, 32, '#ffd23f', { e: e(0) });
  // la semana (la primera vez, nada de números todavía)
  const nueva = !Object.values(a).some(v => v?.[0]);
  if (!nueva) {
    caja(14, 82, W - 28, 100, 20, '#2a1c3a');
    for (let i = 0; i < DIAS; i++) {
      const k = d - DIAS + 1 + i,
        v = a[k],
        li = linda(v),
        px = 45 + i * 50;
      bolsita(px, 133, 37, [0, 0, li?.[1]], cumplio(a, k) ? '#ffb21e' : v?.[0] ? '#7fdcf0' : k === d ? '#ffd23f' : '#6b5a80');
      if (cumplio(a, k)) txt('★', px + 15, 117, 19, '#ffd23f');
      txt(nombre(k), px, 95, 13, k === d ? '#ffd23f' : '#cbbfe0', { g: 0 });
      if (v?.[0]) txt('' + v[0], px, 167, 20, '#fff');
    }
  }
  // las tres de hoy
  const usadas = BOLSAS - q;
  for (let i = 0; i < BOLSAS; i++) {
    const v = hoy?.[2]?.[i],
      px = 75 + i * 120,
      ult = res && i === usadas - 1,
      k = ult ? e(0.15) : 1;
    if (i >= usadas) dib(`g-${bolsaDe(d, i).q}-normal`, px, 262, 74, { ay: 1 });
    bolsita(px, 290, 92 * k, [0, 0, v?.[1]], i === usadas ? '#ffd23f' : i < usadas ? '#1b86b8' : '#8d7ba6');
    if (i >= usadas) txt(`${i + 1}`, px, 290, 34, i === usadas ? '#ffd23f' : '#cbbfe0', { g: 0 });
    if (v) txt(`${v[0]}`, px + 34, 330, 40 * (ult ? e(0.45) : 1), v[1] ? '#fff' : '#ff8a6b');
  }
  const tot = hoy?.[0] || 0,
    re = Math.max(mejor(a, d), tot);
  const lema = [usadas && L.total3(tot), cumplio(a, d) ? L.logro : L.meta(b.tema.meta)].filter(Boolean).join('  ·  ');
  if (lema && !nueva) txt(lema, BX, 374, 23, '#ffd23f', { e: res ? e(0.6) : 1 });
  if (re) txt(res?.rec && mejor(a, d) ? L.rec : L.mejor(re), BX, 398, 17, '#fff');
  if (res && !h.f && h.t > 0.5) {
    h.f = 1;
    S.moneda();
    const paso = cumplio(a, d) && tot - res.n < b.tema.meta;
    if (paso || (res.rec && re)) {
      S.fiesta();
      chispas(BX, 380, 70, { v: 620, d: 1.4 });
    }
  }
  if (q) {
    dib(`g-${b.q}-${res?.trono ? 'boca' : usadas ? 'feliz' : 'normal'}`, BX, 530, 88 * e(0.1), { ay: 1, sy: 1 + 0.012 * Math.sin(T * 4) });
    caja(30, 502, W - 60, 112, 24, '#fff6e4');
    b.l.slice(0, 4).forEach((k, i) => {
      const s = sil(k);
      dib(C[k][0], 78 + i * 78, 542, ((s.w * 58) / Math.max(s.w, s.h)) * e(0.25 + i * 0.07), { r: Math.sin(T * 3 + i) * 0.06 });
    });
    txt(res?.trono ? L.mitad(res.n) : L.cuantas, BX, 593, 21, '#2a1c3a', { g: 0 });
    x.save();
    x.translate(BX, 676);
    x.scale(e(0.4), e(0.4));
    boton(-140, -38, 280, 76, '#ffd23f', '#c98a10');
    txt(h.sigue ? `${L.vuelve} · ${h.sigue.cs.length}` : L.jugar, 0, 0, h.sigue ? 28 : 33, '#2a1c3a', { g: 0 });
    x.restore();
  } else {
    // mañana: quién viene y con qué
    if (res?.trono) txt(L.mitad(res.n), BX, 440, 24, '#ff8a6b');
    caja(30, 560, W - 60, 146, 24, '#fff6e4');
    txt(L.manana, 214, 592, 22, '#8a5fb0', { g: 0 });
    txt(h.man.tema.t[h.IDI], 222, 684, 27, '#2a1c3a', { g: 0 });
    h.man.tema.l.slice(0, 3).forEach((k, i) => {
      const s = sil(k);
      dib(C[k][0], 152 + i * 74, 636, (s.w * 64) / Math.max(s.w, s.h), { r: Math.sin(T * 3 + i) * 0.08 });
    });
    dib(`g-${h.man.q}-feliz`, 78, 706, 104, { ay: 1 });
  }
  txt(L.fiestas, BX, 752, 23, '#fff');
  if (h.ver) {
    // la bolsa de cerca
    h.ver.t += dt;
    x.fillStyle = '#2a1c3ae8';
    x.fillRect(-90, -120, 580, 1100);
    const k = rebote(lim(h.ver.t / 0.25, 0, 1));
    bolsita(BX, 400, 330 * k, [0, 0, h.ver.b[1]], '#1b86b8');
    txt(`${h.ver.b[0]}`, BX, 640, 80 * k, '#ffd23f');
  }
}
export const toca = (px, py) => {
  if (h.t < 0.5) return null;
  if (h.ver) return ((h.ver = null), null);
  const i = Math.round((px - 75) / 120),
    hoy = h.a[h.d]?.[2]?.[i],
    v = linda(h.a[h.d - DIAS + 1 + Math.round((px - 45) / 50)]),
    b = py > 220 && py < 350 ? hoy : py > 80 && py < 185 ? v : null;
  if (b?.[1]) return ((h.ver = { b, t: 0 }), null);
  if (py > 732) return 'sale';
  if (quedan(h.a, h.d) && Math.abs(py - 676) < 46 && Math.abs(px - BX) < 145) return 'juega';
  return null;
};
// El botón de la portada: quien viene hoy, asomado.
export function botonPortada(a, L, T, { C, sil, media }) {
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
  txt(media ? L.aMedias : q ? L.hoyCorto : `${a[d]?.[0] || 0}${cumplio(a, d) ? ' ✓' : ' / ' + b.tema.meta}`, 0, -3, 21, '#2a1c3a', { g: 0 });
  x.restore();
}
