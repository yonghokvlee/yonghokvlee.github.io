// El álbum: una foto por cada fiesta que ya pasó.
import { W, x, lim, rebote, dib, txt, caja } from './lienzo.js';
import { fiesta, POR_FIESTA } from './fiestas.js';
import { enteras, deFiesta } from './avance.js';
const BX = W / 2,
  ALTO = 214;
let a = null;
export const cuantas = av => {
  let n = 0;
  for (let i = 0; i * POR_FIESTA <= Math.max(av.n, av.max); i++) if (deFiesta(av, i).every(Boolean)) n = i + 1;
  return n;
};
export function abrir(av, IDI, L) {
  const n = cuantas(av);
  a = { av, IDI, L, n, t: 0, y: 0, fin: Math.max(0, Math.ceil(n / 2) * ALTO - 560) };
  a.y = a.fin;
}
export function mini(px, py, an, i, av, r = 0) {
  const F = fiesta(i),
    al = an * 1.16;
  x.save();
  x.translate(px, py);
  x.rotate(r);
  caja(-an / 2 + 3, -al / 2 + 6, an, al, an * 0.05, '#0a061440');
  caja(-an / 2, -al / 2, an, al, an * 0.05, '#fffaf0');
  x.beginPath();
  x.rect(-an * 0.44, -al * 0.45, an * 0.88, al * 0.7);
  x.save();
  x.clip();
  dib(F.calle, 0, -al * 0.12, an * 1.9);
  if (F.noche) {
    x.fillStyle = '#141a4a90';
    x.fillRect(-an, -al, an * 2, al * 2);
  }
  const l = F.b.map(b => b.q).filter(q => q !== F.q);
  [1, 5, 2, 4].forEach((k, j) => dib(`g-${l[k]}-feliz`, [-0.34, 0.34, -0.2, 0.2][j] * an, al * 0.27, an * 0.46, { ay: 1 }));
  dib(`g-${F.q}-${enteras(av, i) > 5 ? 'feliz' : 'apuro'}`, 0, al * 0.3, an * 0.62, { ay: 1 });
  x.restore();
  x.restore();
}
export function boton(av, T) {
  const n = cuantas(av);
  if (!n) return;
  mini(50, 736, 60, n - 1, av, -0.09 + 0.02 * Math.sin(T * 2));
}
export function cuadro(dt) {
  a.t += dt;
  x.fillStyle = '#2a1c3a';
  x.fillRect(-90, -120, 580, 1100);
  for (let i = 0; i < a.n; i++) {
    const px = i % 2 ? 288 : 102,
      py = 190 + ((i / 2) | 0) * ALTO - a.y,
      e = rebote(lim((a.t - (i % 6) * 0.05) / 0.25, 0, 1));
    if (py < -80 || py > 900 || e <= 0) continue;
    x.save();
    x.translate(px, py);
    x.scale(e, e);
    mini(0, 0, 156, i, a.av, i % 2 ? 0.03 : -0.03);
    x.rotate(i % 2 ? 0.03 : -0.03);
    x.font = '15px Poetsen, DoHyeon';
    const s = fiesta(i).t[a.IDI],
      m = x.measureText(s).width;
    txt(s, 0, 62, m > 140 ? (15 * 140) / m : 15, '#2a1c3a', { g: 0 });
    txt(`${enteras(a.av, i)}/8`, 56, -76, 24, '#ffd23f');
    x.restore();
  }
  x.fillStyle = '#2a1c3a';
  x.fillRect(-90, -120, 580, 210);
  txt(a.L.fotos, BX, 48, 38, '#ffd23f');
  x.strokeStyle = '#fff';
  x.lineWidth = 6;
  x.lineCap = x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(40, 32);
  x.lineTo(24, 48);
  x.lineTo(40, 64);
  x.stroke();
  x.lineCap = 'butt';
}
export const baja = (px, py) => {
  a.dedo = { px, py, y: a.y, lejos: 0 };
};
export const mueve = (px, py) => {
  if (!a?.dedo) return;
  a.dedo.lejos = Math.max(a.dedo.lejos, Math.abs(py - a.dedo.py));
  a.y = lim(a.dedo.y - (py - a.dedo.py), 0, a.fin);
};
// Devuelve 'sale', el número de la fiesta tocada, o null.
export const sube = () => {
  const d = a?.dedo;
  if (!d) return null;
  a.dedo = null;
  if (d.lejos > 10) return null;
  if (d.py < 90) return d.px < 90 ? 'sale' : null;
  const i = Math.round((d.py + a.y - 190) / ALTO) * 2 + (d.px > BX ? 1 : 0);
  return i >= 0 && i < a.n ? i : null;
};
