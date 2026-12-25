// Las doce prendas. Cada una es una imagen tejida sin color: "luz" trae el relieve y "mapa" dice de qué
// color es cada punto y en qué turno se teje. Los colores los pone el nivel. Se hacen con herramientas/punto.
import { dibujo, datos, rampa } from './lana.js';

/** bot: botones [x, y, r], en una caja de 100x100. cordon: agujetas. */
export const PRENDAS = [
  { id: 'camisa' },
  { id: 'pantalon', bot: [[50, 11.5, 2.3]] },
  { id: 'vestido' },
  { id: 'gorra' },
  { id: 'calcetin' },
  { id: 'chaqueta', bot: [[50.5, 38, 2.5], [50.5, 50, 2.5], [50.5, 62, 2.5], [50.5, 74, 2.5]] },
  { id: 'miton' },
  { id: 'bufanda' },
  { id: 'delantal' },
  { id: 'mochila', bot: [[36.5, 54, 2], [63.5, 54, 2]] },
  { id: 'tenis', cordon: [[36, 38, 47, 31], [41, 44, 52, 36], [47, 50, 58, 42], [53, 55, 64, 47]] },
  { id: 'falda', bot: [[50, 17, 2.2]] },
];

/** Accesorios de los regalos: no se tejen en los niveles. En el orden en que van saliendo. */
export const ACCESORIOS = ['mono', 'lentes', 'corona', 'alas', 'flor', 'capa', 'collar', 'bolsa'].map((id) => ({ id, bot: id === 'bolsa' ? [[73, 76, 3]] : undefined }));
export const piezaDe = (id) => PRENDAS.find((p) => p.id === id) || ACCESORIOS.find((p) => p.id === id);

/** Lee la prenda al tamaño pedido: brillo, transparencia, color y turno de cada pixel. */
const leidas = new Map();
function leer(p, n) {
  const k = p.id + n; let l = leidas.get(k);
  if (!l) { const a = datos(p.id + '-luz', n, true), b = datos(p.id + '-mapa', n, false); l = { a, b }; leidas.set(k, l); if (leidas.size > 14) leidas.delete(leidas.keys().next().value); }
  return l;
}
function colorear(p, col, tono, n) {
  const { a, b } = leer(p, n), im = new ImageData(n, n), d = im.data, K = col.length, r = Array.from({ length: 8 }, (_, i) => rampa(tono(col[i % K])));
  for (let i = 0; i < d.length; i += 4) { const v = a[i + 3]; if (!v) continue; const q = r[Math.round(b[i] / 30) & 7], l = a[i] * 3; d[i] = q[l]; d[i + 1] = q[l + 1]; d[i + 2] = q[l + 2]; d[i + 3] = v; }
  return im;
}
const medida = (px) => Math.min(594, Math.max(48, Math.ceil((px * 1.06) / 32) * 32));
/** Botones y agujetas, encima del tejido. */
function remates(g, p) {
  g.lineCap = 'round';
  for (const [x1, y1, x2, y2] of p.cordon || []) for (const [c, w, s] of [['rgba(8,12,30,.45)', 3.2, 0.9], ['#CFC2A6', 2.7, 0.2], ['#FFFBF0', 2, -0.1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1 + s); g.quadraticCurveTo((x1 + x2) / 2 - 1, (y1 + y2) / 2 - 1 + s, x2, y2 + s); g.stroke(); }
  for (const [x, y, q] of p.bot || []) {
    const r = q * 1.25, l = g.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r); l.addColorStop(0, '#FFF6E0'); l.addColorStop(0.7, '#E2C48F'); l.addColorStop(1, '#9A7340');
    g.fillStyle = 'rgba(8,12,30,.4)'; g.beginPath(); g.arc(x + 0.4, y + 1, r, 0, 7); g.fill(); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = '#5A4326'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(x + a * r * 0.3, y + b * r * 0.3, r * 0.15, 0, 7); g.fill(); }
  }
}

/** Prendas terminadas ya pintadas: la misma sale en el nivel, el ropero y la gata. */
const hechas = new Map();
function lamina(p, col, tono, px) {
  const n = medida(px), k = p.id + col.join() + '|' + n; let l = hechas.get(k);
  if (l) hechas.delete(k); else {
    const c = document.createElement('canvas'); c.width = c.height = n; const u = n / 106; let g = c.getContext('2d'); g.putImageData(colorear(p, col, tono, n), 0, 0); g.setTransform(u, 0, 0, u, 3 * u, 2 * u); remates(g, p);
    l = document.createElement('canvas'); l.width = l.height = n; g = l.getContext('2d'); g.shadowColor = 'rgba(4,10,24,.5)'; g.shadowBlur = 2.4 * u; g.shadowOffsetY = 1.6 * u; g.drawImage(c, 0, 0);
  }
  hechas.set(k, l); if (hechas.size > 40) hechas.delete(hechas.keys().next().value); return l;
}
/** Pinta una prenda terminada en una caja de lado `t` con esquina en x,y. */
export function pintarPrenda(g, prenda, x, y, t, colores, tono) {
  const m = g.getTransform(), e = t / 100; g.drawImage(lamina(prenda, colores, tono, t * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d))), x - 3 * e, y - 2 * e, 106 * e, 106 * e);
}

/** La prenda de lana cruda que toma color punto por punto. `teje([0..1 por color])` devuelve el lienzo al día. */
export function enLasAgujas(prenda, colores, tono, px) {
  const n = medida(px), K = colores.length, todo = colorear(prenda, colores, tono, n), im = new ImageData(n, n), { b } = leer(prenda, n), D = todo.data, d = im.data;
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), u = n / 106;
  // Los pixeles de cada color, ordenados por turno.
  const orden = Array.from({ length: K }, () => Array.from({ length: 256 }, () => [])); for (let i = 0; i < D.length; i += 4) if (D[i + 3]) orden[(Math.round(b[i] / 30) & 7) % K][b[i + 1]].push(i);
  let va = colores.map(() => 0), listo = null; const CRUDA = rampa({ base: '#DCCBA9', claro: '#FFF6E2', oscuro: '#6B5836' }), { a } = leer(prenda, n);
  const limpiar = () => { for (let i = 0; i < D.length; i += 4) { const l = a[i] * 3; d[i] = CRUDA[l]; d[i + 1] = CRUDA[l + 1]; d[i + 2] = CRUDA[l + 2]; d[i + 3] = D[i + 3]; } va = colores.map(() => 0); };
  limpiar();
  return { n, teje(av) {
    const hasta = av.map((a) => Math.round(a * 255)), clave = hasta.join(); if (clave === listo) return c;
    if (hasta.some((h, k) => h < va[k])) limpiar();
    hasta.forEach((h, k) => { for (let q = va[k]; q < h; q++) for (const i of orden[k][q + 1] || []) { d[i] = D[i]; d[i + 1] = D[i + 1]; d[i + 2] = D[i + 2]; } va[k] = h; }); listo = clave;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.putImageData(im, 0, 0); g.setTransform(u, 0, 0, u, 3 * u, 2 * u);
    remates(g, prenda);
    return c;
  } };
}
export { dibujo };
