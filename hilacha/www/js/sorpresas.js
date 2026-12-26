// Lo que cambia de un nivel a otro: hilos con el color escondido, el hilo dorado, el regalo y los parches.
import { reposo, estudiar, pista } from './nucleo.js';
import { CAPS, fieltro } from './mundo.js';
import { ACCESORIOS } from './prendas.js';
import { dibujo } from './lana.js';

/** Los vecinos, en el orden en que llegan. */
export const VECINOS = ['pollito', 'conejo', 'rana', 'oso', 'cerdito', 'zorro', 'vaca', 'perro', 'pinguino', 'koala', 'mapache', 'elefante', 'leon', 'quetzal'];
const azar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Hilos que empiezan sin enseñar su color. Solo los que tienen algo encima: así siempre se pueden destapar. */
export function ocultosDe(n, i) {
  if (i < 17 || i % 5 !== 2) return [];
  const az = azar(i * 7919 + 11), ab = [...new Set(n.nivel.x.filter((x) => x[0] !== x[2]).map((x) => x[2]))].filter((k) => n.hilos[k].color < 9 && n.par[k] === undefined && k !== n.extra), tantos = i < 60 ? 1 : 2;
  for (let k = ab.length - 1; k > 0; k--) { const j = Math.floor(az() * (k + 1)); [ab[k], ab[j]] = [ab[j], ab[k]]; }
  const van = []; // dos grises que se cruzan no se distinguen
  for (const k of ab) if (van.length < tantos && !n.nivel.x.some((x) => (x[0] === k && van.includes(x[2])) || (x[2] === k && van.includes(x[0])))) van.push(k);
  return van;
}
export const tapado = (n, i, vis) => n.nivel.x.some(([a, sa, b, sb]) => b === i && a !== i && vis[a] < sa && vis[b] < sb);
/** Hilo dorado: uno con algo encima que, en una solución comprobada, sale entero sin detenerse. */
export function doradoDe(n, i, est = estudiar(n)) {
  if (i < 12 || i % 5 !== 3) return null;
  let jal = [], bueno = null; for (let k = 0; k < n.hilos.length; k++) {
    const q = pista(n, est, jal); if (q === null) return null; jal = [...jal, q];
    if (n.hilos[q].color < 9 && q !== n.extra && reposo(n, jal)[q] >= n.hilos[q].largo && n.nivel.x.some((x) => x[2] === q && x[0] !== q)) bueno = q;
  }
  return bueno;
}

/* ---------- Regalo y parches ---------- */
export const LLENO = 3;
/** Un parche por capítulo. */
export const PARCHES = CAPS.map((c) => c.dib.at(-1));
const PARES = [[7, 1], [5, 2], [1, 0], [4, 2], [6, 1], [3, 2], [6, 5], [2, 0], [5, 0], [5, 1], [4, 7], [3, 1], [6, 2], [7, 4], [1, 3], [2, 5]];
/** El accesorio número n: nunca repite forma y color antes de 128 regalos. */
export const regaloNum = (n) => { const k = n % ACCESORIOS.length; return { id: ACCESORIOS[k].id, c: PARES[(k + Math.floor(n / ACCESORIOS.length) * 3) % PARES.length] }; };
export function pintarParche(g, id, x, y, t, cuantos = 1) {
  const base = CAPS.find((c) => c.dib.includes(id)).mapa, r = t / 2; g.save();
  g.fillStyle = 'rgba(12,16,34,.32)'; g.beginPath(); g.arc(x + t * 0.012, y + t * 0.03, r, 0, 7); g.fill();
  g.fillStyle = base; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = cuantos > 1 ? '#F2B827' : '#F7F1E4'; g.lineWidth = t * (cuantos > 1 ? 0.07 : 0.03); g.setLineDash(cuantos > 1 ? [] : [t * 0.05, t * 0.035]); g.beginPath(); g.arc(x, y, r * 0.9, 0, 7); g.stroke(); g.setLineDash([]);
  fieltro(g, id, x, y, t * 0.62); g.restore();
}
/** Caja tejida con moño. u: 0 cerrada, 1 abierta y vacía. */
export function pintarCaja(g, x, y, t, u = 0) {
  const c = dibujo('caja'), p = dibujo('tapa'), w = t * 0.78, h = (w * c.height) / c.width, a = t * 0.86, b = (a * p.height) / p.width, e = Math.max(0, Math.min(1, u));
  g.save(); g.translate(x, y); g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(12,16,34,.28)'; g.beginPath(); g.ellipse(0, h * 0.99, w * 0.5, t * 0.05, 0, 0, 7); g.fill();
  g.globalAlpha = 1 - Math.max(0, e - 0.7) / 0.3; g.drawImage(c, -w / 2, 0, w, h);
  g.translate(e * t * 0.2, -Math.sin(e * Math.PI * 0.6) * t * 0.24); g.rotate(e * 0.5); g.globalAlpha = 1 - Math.max(0, Math.min(1, (e - 0.3) * 2)); g.drawImage(p, -a / 2, -b * 0.86, a, b); g.restore();
}
