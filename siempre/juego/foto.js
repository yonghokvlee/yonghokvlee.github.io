// La fiesta: llega todo lo que se empacó, tal como quedó, y el barrio se toma la foto.
import { S, W, x, I, lim, mez, rebote, dib, txt, caja, boton, temblar, chispas, QUIEN, borde } from './lienzo.js';
import { fiesta } from './fiestas.js';
import { deFiesta, enteras, invitados, hayFiesta, EN_FOTO, ENTERO, PERDIDO } from './avance.js';
const BX = W / 2;
// Los vecinos que se van sumando, siempre en el mismo orden para cada fiesta.
export function vienen(i, n) {
  const F = fiesta(i),
    otros = QUIEN.filter(q => q !== F.q && !F.b.some(b => b.q === q)),
    l = [];
  for (let k = 0; l.length < Math.min(n, otros.length); k++) {
    const q = otros[(k * 5 + i * 3 + ((k / otros.length) | 0)) % otros.length];
    if (!l.includes(q)) l.push(q);
  }
  return l;
}
let f = null;
const TX = [-6, 5, -4, 8, 6, -7, 5, -6],
  TY = [4, -9, 6, -5, -4, 10, -8, 7];
export const lugar = k => ({ x: (k < 4 ? 66 + k * 86 : 52 + (k % 4) * 95) + TX[k], y: (k < 4 ? 452 : 552) + TY[k] }); // dónde va cada cosa en la mesa
export function abrir(i, a, { C, sil, L, IDI, hoy }) {
  const F = fiesta(i),
    r = deFiesta(a, i),
    lleva = F.b.map(b => b.q),
    mas = vienen(i, Math.min(EN_FOTO, invitados(a, i)));
  f = {
    i,
    F,
    r,
    lleva,
    mas,
    t: 0,
    n: enteras(a, i),
    gente: [invitados(a, i), new Set(lleva.filter((q, k) => r[k] && r[k][0] !== PERDIDO)).size], // los que trajo cada bolsa y los que trajeron su encargo
    hay: hayFiesta(a, i),
    vieja: (i + 1) * 8 <= a.max,
    C,
    sil,
    L,
    IDI,
    hoy,
    cayo: 0,
    llego: 0,
    foto: 0,
  };
  // los que llegaron con algo dañado se ponen en las orillas, donde se les ve la cara
  const sitios = [0, 7, 1, 6, 2, 5, 3, 4];
  [...r.keys()].sort((p, q) => (r[p]?.[0] === ENTERO) - (r[q]?.[0] === ENTERO) || p - q).forEach((k, n) => ((f.sitio ||= [])[k] = sitios[n]));
  f.tCosas = 0.7 + 8 * 0.34;
  f.tFoto = f.tCosas + 0.5 + f.mas.length * 0.07 + 0.9;
}
const persona = (q, g, px, py, an, t, o = 0) => {
  if (t <= 0) return;
  const e = rebote(lim(t / 0.3, 0, 1)),
    s = f.foto ? 0 : Math.abs(Math.sin(f.t * 6 + o)) * 5;
  dib(`g-${q}-${g}`, px, py - s + (1 - e) * 90, an, { ay: 1 });
};
function banderines(y) {
  const c = ['#ff4f8b', '#ffd23f', '#2ec4a6', '#ff7a3d', '#6a7bff'];
  x.strokeStyle = '#fff6e4';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(-70, y - 10);
  x.quadraticCurveTo(BX, y + 56, W + 70, y - 10);
  x.stroke();
  for (let i = 0; i < 14; i++) {
    const k = (i + 0.5) / 14,
      px = mez(-70, W + 70, k),
      py = y - 10 + 132 * k * (1 - k);
    x.fillStyle = c[i % 5];
    x.beginPath();
    x.moveTo(px - 14, py);
    x.lineTo(px + 14, py + (0.5 - k) * 8);
    x.lineTo(px + 2 * Math.sin(f.t * 3 + i), py + 30);
    x.fill();
  }
}
// Cada fiesta con su mantel y lo que cuelga encima.
const MANTEL = [
    ['#ff86a8', '#e8487c'],
    ['#8fd8ec', '#2f9cc6'],
    ['#fff0d2', '#e3a93c'],
    ['#ffb067', '#e2702a'],
    ['#8468dd', '#5a3fb0'],
    ['#a5d97c', '#4f9b45'],
  ],
  CUELGA = ['pinata', 'r-barrilete', 'r-corazon', 'r-campana', 'd-farol', 'r-canasto'];
function adornos() {
  const n = CUELGA[f.i % CUELGA.length];
  for (const s of [-1, 1]) {
    const px = BX + s * 150,
      r = 0.12 * Math.sin(f.t * 1.8 + s);
    x.save();
    x.translate(px, 136);
    x.rotate(r);
    x.strokeStyle = '#fff6e4';
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, 34);
    x.stroke();
    dib(n, 0, 28, 58, { ay: 0 });
    x.restore();
  }
}
// Lo que le pasó con la bolsa se le queda encima: manchas, leche en la cara, el gato en la cabeza.
function percance(como, px, py, sa, e) {
  const { C } = f;
  if (como.m > 1)
    for (let i = 0; i < como.m; i++) dib(`f-m${['e0301c', 'ffffff', 'ffb21e'][i]}${i}`, px - 24 + i * 23, py - 28 - (i % 2) * 34 - sa, 30 * e);
  if (como.s) for (let i = 0; i < 2; i++) dib(`f-mffffff${i}`, px - 14 + i * 26, py - 96 + i * 16 - sa, 26 * e);
  // se vino con el gato en la cabeza
  (como.h || []).forEach((h, i) => dib(C[h][0], px, py - 142 - i * 28 - sa + (1 - e) * 90, 50, { ay: 1, r: 0.06 * Math.sin(f.t * 3 + i) }));
}
// En la mesa las cosas van paradas: apenas ladeadas, aunque en la bolsa fueran de cabeza.
const derecha = M => {
  if (!M) return M;
  const a = Math.atan2(M[2], M[0]),
    g = lim(a, -0.22, 0.22) - a,
    c = Math.cos(g),
    s = Math.sin(g);
  return [c * M[0] - s * M[2], c * M[1] - s * M[3], s * M[0] + c * M[2], s * M[1] + c * M[3]];
};
function escena(dt) {
  const { F, r, C, sil } = f;
  dib(F.calle, BX - 40, 260, 900);
  if (F.noche) {
    x.fillStyle = '#141a4ab0';
    x.fillRect(-90, -120, 580, 1100);
  }
  banderines(128);
  adornos();
  const tg = f.t - f.tCosas - 0.3;
  // dos filas atrás; la de en medio deja libre a quien hace la fiesta
  const at = f.mas.slice(0, 7),
    me = f.mas.slice(7);
  at.forEach((q, k) => persona(q, 'feliz', BX + (k - (at.length - 1) / 2) * 53, 286, 112, tg - k * 0.07, k));
  me.forEach((q, k) => persona(q, 'feliz', k % 2 ? W - 40 - (k >> 1) * 42 : 40 + (k >> 1) * 42, 330, 114, tg - 0.5 - k * 0.07, k));
  for (const s of [3, 4, 1, 6, 2, 5, 0, 7]) {
    const k = f.sitio.indexOf(s),
      q = f.lleva[k],
      v = r[k],
      n = s < 4 ? s : 7 - s, // de la orilla al centro: adelante, atrás, adelante, atrás
      px = s < 4 ? [32, 66, 98, 136][n] : W - [32, 66, 98, 136][n],
      py = n % 2 ? 378 : 428,
      t = f.t - 0.7 - k * 0.34,
      como = v?.[3] || {};
    if (!v || q === F.q || t <= 0) continue;
    persona(q, v[0] === ENTERO ? 'feliz' : como.m > 2 ? 'boca' : 'apuro', px, py, 130, t, k);
    const sa = f.foto ? 0 : Math.abs(Math.sin(f.t * 6 + k)) * 5,
      e = rebote(lim(t / 0.3, 0, 1));
    percance(como, px, py, sa, e);
  }
  persona(F.q, f.t < f.tCosas ? 'normal' : f.hay ? 'feliz' : 'apuro', BX, 442, 158, f.t, 0);
  {
    const k = f.lleva.indexOf(F.q),
      t = f.t - 0.7 - k * 0.34;
    if (k >= 0 && r[k]?.[3] && t > 0) percance(r[k][3], BX, 436, f.foto ? 0 : Math.abs(Math.sin(f.t * 6)) * 5, rebote(lim(t / 0.3, 0, 1)));
  }
  x.save();
  x.translate(BX, 0);
  x.scale(1 + borde.x / BX, 1);
  x.translate(-BX, 0);
  x.fillStyle = '#2c9f90';
  x.fillRect(-10, 424, 440, 600);
  x.drawImage(I.mesa, -10, 416, 440, 378);
  // el mantel: la mesa vista desde arriba y el borde que cuelga
  const [m1, m2] = MANTEL[f.i % MANTEL.length];
  x.fillStyle = m2;
  x.beginPath();
  x.moveTo(-40, 606);
  x.lineTo(W + 40, 606);
  x.lineTo(W + 40, 660);
  for (let i = 0; i < 12; i++) x.quadraticCurveTo(W + 40 - i * 39.2 - 19.6, 690, W + 40 - (i + 1) * 39.2, 660);
  x.fill();
  x.fillStyle = m1;
  x.beginPath();
  x.moveTo(6, 436);
  x.lineTo(W - 6, 436);
  x.lineTo(W + 40, 610);
  x.lineTo(-40, 610);
  x.fill();
  x.fillStyle = '#ffffff2e';
  for (let i = 0; i < 10; i++) {
    const a = mez(6, W - 6, i / 10),
      b = mez(-40, W + 40, i / 10);
    x.beginPath();
    x.moveTo(a, 436);
    x.lineTo(a + 19, 436);
    x.lineTo(b + 23.5, 610);
    x.lineTo(b, 610);
    x.fill();
  }
  x.fillStyle = '#ffffff55';
  x.fillRect(-40, 606, W + 80, 5);
  x.restore();
  r.forEach((v, k) => {
    const t = f.t - 0.7 - k * 0.34,
      p = lugar(k),
      j = F.b[k].j,
      K = v && v[0] !== ENTERO && C[j + 'R'] ? j + 'R' : j,
      s = sil(K),
      an = (s.w * (k < 4 ? 86 : 94)) / Math.max(s.w, s.h),
      mal = v && v[0] !== ENTERO;
    if (t < 0) return;
    const e = lim(t / 0.24, 0, 1),
      py = mez(-120, p.y, e * e),
      b = t > 0.24 ? Math.exp(-9 * (t - 0.24)) * Math.cos((t - 0.24) * 30) * 0.25 : 0;
    if (k >= f.cayo && e >= 1) {
      f.cayo = k + 1;
      temblar(4);
      if (v && !mal) {
        S.nota(k * 2 + 4);
        chispas(p.x, p.y, 12, { v: 260 });
      } else {
        S.aplastar();
        chispas(p.x, p.y, 16, { v: 240, c: ['#ffffff', '#c9b8d8'] });
      }
    }
    x.fillStyle = '#5a163440';
    x.beginPath();
    const M = derecha(v?.[2]) || [1, 0, 0, 1],
      bajo = ((Math.abs(M[2]) * s.w + Math.abs(M[3]) * s.h) * an) / s.w / 2;
    x.ellipse(p.x, p.y + Math.min(40, bajo * 0.92), an * 0.4, 9, 0, 0, 7);
    x.fill();
    if (!v || v[0] === PERDIDO) {
      x.globalAlpha = 0.45;
      x.filter = 'brightness(0) invert(1)';
      dib(C[j][0], p.x, py, an, { sx: 1 + b, sy: 1 - b });
      x.filter = 'none';
      x.globalAlpha = 1;
    } else dib(C[K][0], p.x, py, an, { sx: 1 + b, sy: 1 - b, M: derecha(v[2]) });
    if (mal && e >= 1) txt('✕', p.x + 30, p.y - 28, 34, '#ff5a3a');
  });
}
const botones = () => {
  const l = [];
  if (f.t < f.tFoto + 0.9) return l;
  const mala = f.r.findIndex(v => !v || v[0] !== ENTERO);
  if (f.hay) {
    l.push({ y: f.hoy ? 690 : 710, que: 'sigue', s: f.vieja ? f.L.vuelve : f.L.sigue, c: '#ffd23f', o: '#c98a10' });
    if (f.hoy) l.push({ y: 757, que: 'hoy', s: f.L.hoy, chico: 1 });
  } else {
    l.push({ y: 690, que: mala, s: f.L.traer, j: f.F.b[mala].j, c: '#ffd23f', o: '#c98a10' });
    l.push({ y: 757, que: 'sigue', s: f.vieja ? f.L.vuelve : f.L.sigue, chico: 1 }); // nadie se queda trabado
  }
  return l;
};
export function cuadro(dt) {
  f.t += dt;
  const tf = f.t - f.tFoto;
  if (tf > 0 && !f.foto) {
    f.foto = 1;
    S.foto?.();
    if (f.hay) S.fiesta();
  }
  const k = rebote(lim(tf / 0.45, 0, 1));
  if (tf > 0) {
    x.fillStyle = '#2a1c3a';
    x.fillRect(-90, -120, 580, 1100);
    x.save();
    x.translate(BX, 366);
    x.rotate(-0.035 * k);
    x.scale(1 - 0.18 * k, 1 - 0.18 * k);
    x.translate(-BX, -390);
    caja(-14, 60, W + 28, 672, 10, '#fffaf0');
    x.beginPath();
    x.rect(0, 74, W, 578);
    x.clip();
  } else x.save();
  escena(dt);
  x.restore();
  if (tf > 0) {
    x.save();
    x.translate(BX, 366);
    x.rotate(-0.035 * k);
    x.scale(1 - 0.18 * k, 1 - 0.18 * k);
    x.translate(-BX, -390);
    txt(f.n === 8 ? f.L.perfecta : f.L.llegaron(f.n), BX, 673, 26, '#2a1c3a', { g: 0 });
    const falta = f.gente[0] > f.mas.length;
    txt(f.L.gente(...f.gente), BX, falta ? 699 : 706, 20, '#8a5fb0', { g: 0 });
    if (falta) txt(f.L.apretados, BX, 721, 18, '#8a5fb0', { g: 0 });
    x.restore();
    if (tf < 0.5) {
      x.fillStyle = `rgba(255,255,255,${1 - tf / 0.5})`;
      x.fillRect(-90, -120, 580, 1100);
    }
  } else if (f.t > f.tFoto - 0.8) txt(f.L.sonrian, BX, 700, 44, '#fff', { e: rebote(lim((f.t - f.tFoto + 0.8) / 0.25, 0, 1)) });
  txt(f.F.t[f.IDI], BX, 44, 38, '#ffd23f', { e: rebote(lim(f.t / 0.3, 0, 1)) });
  for (const b of botones()) {
    const e = rebote(lim((tf - 0.9) / 0.25, 0, 1));
    x.save();
    x.translate(BX, b.y);
    x.scale(e, e);
    if (b.chico) {
      const an = Math.max(150, b.s.length * 13 + 40);
      caja(-an / 2, -17, an, 36, 18, '#4a3560');
      txt(b.s, 0, 0, 23, '#fff');
      x.restore();
      continue;
    }
    boton(-140, -34, 280, 68, b.c, b.o);
    if (b.j) {
      txt(b.s, -22, 0, 28, '#2a1c3a', { g: 0 });
      const s = f.sil(b.j);
      dib(f.C[b.j][0], 104, 0, (s.w * 50) / Math.max(s.w, s.h));
    } else txt(b.s, 0, 0, 30, '#2a1c3a', { g: 0 });
    x.restore();
  }
}
// Devuelve 'sigue', el número de la bolsa que hay que repetir, o null.
export function toca(px, py) {
  const tf = f.t - f.tFoto;
  if (tf < 0) {
    if (f.t > 1) f.t = Math.max(f.t, f.tFoto - 0.8);
    f.cayo = Math.max(f.cayo, f.t > f.tCosas ? 8 : 0);
    return null;
  }
  for (const b of botones()) if (Math.abs(px - BX) < 145 && Math.abs(py - b.y) < (b.chico ? 20 : 36)) return b.que;
  if (tf < 0.9) return null;
  // la foto está encogida y ladeada: se deshace el giro
  const u = (px - BX) / 0.82,
    v = (py - 366) / 0.82,
    c = Math.cos(0.035),
    s = Math.sin(0.035),
    X = BX + u * c - v * s,
    Y = 390 + u * s + v * c;
  const k = f.r.findIndex((r, i) => (!r || r[0] !== ENTERO) && Math.hypot(X - lugar(i).x, Y - lugar(i).y) < 48);
  return k < 0 ? null : k;
}
export const alGrano = () => {
  f.t = f.tFoto - 0.2;
  f.cayo = 8;
};
export const actual = () => f;
