// Las doce prendas. Cada una es una imagen tejida sin color: "luz" trae el relieve y "mapa" dice de qué
// color es cada punto y en qué turno se teje. Los colores los pone el nivel. Se hacen con herramientas/punto.
import { dibujo, datos, rampa } from './lana.js';

export const PRENDAS = ['camisa', 'pantalon', 'vestido', 'gorra', 'calcetin', 'chaqueta', 'miton', 'bufanda', 'delantal', 'mochila', 'tenis', 'falda'].map((id) => ({ id }));

/** Accesorios de los regalos: no se tejen en los niveles. En el orden en que van saliendo. */
export const ACCESORIOS = ['mono', 'lentes', 'corona', 'alas', 'flor', 'capa', 'collar', 'bolsa'].map((id) => ({ id }));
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
const medida = (px) => Math.min(608, Math.max(48, Math.ceil((px * 1.06) / 32) * 32));
/** Prendas terminadas ya pintadas: la misma sale en el nivel, el ropero y la gata. */
const hechas = new Map();
function lamina(p, col, tono, px) {
  const n = medida(px), k = p.id + col.join() + '|' + n; let l = hechas.get(k);
  if (l) hechas.delete(k); else {
    const c = document.createElement('canvas'); c.width = c.height = n; const u = n / 106; let g = c.getContext('2d'); g.putImageData(colorear(p, col, tono, n), 0, 0);
    l = document.createElement('canvas'); l.width = l.height = n; g = l.getContext('2d'); g.shadowColor = 'rgba(40,24,60,.3)'; g.shadowBlur = 2.4 * u; g.shadowOffsetY = 1.6 * u; g.drawImage(c, 0, 0);
  }
  hechas.set(k, l); if (hechas.size > 40) hechas.delete(hechas.keys().next().value); return l;
}
/** La prenda como se ve puesta en la gata, en el encuadre de ella. */
const puestas = new Map();
export function encima(id, col, tono, px) {
  const n = medida(px / 1.06), k = id + col.join() + '|' + n; let c = puestas.get(k);
  if (c) puestas.delete(k); else { c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(colorear({ id: 'p-' + id }, col, tono, n), 0, 0); }
  puestas.set(k, c); if (puestas.size > 30) puestas.delete(puestas.keys().next().value); return c;
}
/** Pinta una prenda terminada en una caja de lado `t` con esquina en x,y. */
export function pintarPrenda(g, prenda, x, y, t, colores, tono) {
  const m = g.getTransform(), e = t / 100; g.drawImage(lamina(prenda, colores, tono, t * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d))), x - 3 * e, y - 2 * e, 106 * e, 106 * e);
}

/** La prenda de lana cruda que toma color punto por punto. `teje([0..1 por color])` devuelve el lienzo al día. */
export function enLasAgujas(prenda, colores, tono, px) {
  const n = medida(px), K = colores.length, todo = colorear(prenda, colores, tono, n), im = new ImageData(n, n), { b } = leer(prenda, n), D = todo.data, d = im.data;
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  // Los pixeles de cada color, ordenados por turno.
  const orden = Array.from({ length: K }, () => Array.from({ length: 256 }, () => [])); for (let i = 0; i < D.length; i += 4) if (D[i + 3]) orden[(Math.round(b[i] / 30) & 7) % K][b[i + 1]].push(i);
  let va = colores.map(() => 0), listo = null; const CRUDA = rampa({ base: '#E9D8BA', claro: '#FFF8EA', oscuro: '#9A8468' }), { a } = leer(prenda, n);
  const limpiar = () => { for (let i = 0; i < D.length; i += 4) { const l = a[i] * 3; d[i] = CRUDA[l]; d[i + 1] = CRUDA[l + 1]; d[i + 2] = CRUDA[l + 2]; d[i + 3] = D[i + 3]; } va = colores.map(() => 0); };
  limpiar();
  return { n, teje(av) {
    // El color entra con un borde suave: a medias se ve teñida, no rota.
    const S = 72, hasta = av.map((a) => Math.round(a * (255 + S) / 3) * 3), clave = hasta.join(); if (clave === listo) return c;
    if (hasta.some((h, k) => h < va[k])) limpiar();
    hasta.forEach((h, k) => { if (h !== va[k]) for (let q = Math.max(0, va[k] - S); q < Math.min(256, h); q++) { const m = Math.min(1, (h - q) / S); for (const i of orden[k][q]) { const l = a[i] * 3; d[i] = CRUDA[l] + (D[i] - CRUDA[l]) * m; d[i + 1] = CRUDA[l + 1] + (D[i + 1] - CRUDA[l + 1]) * m; d[i + 2] = CRUDA[l + 2] + (D[i + 2] - CRUDA[l + 2]) * m; } } va[k] = h; }); listo = clave;
    g.clearRect(0, 0, n, n); g.putImageData(im, 0, 0);
    return c;
  } };
}
export { dibujo };
