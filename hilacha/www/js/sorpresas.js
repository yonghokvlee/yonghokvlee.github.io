// Lo que cambia de un nivel a otro: hilos con el color escondido, el hilo dorado, el regalo y los parches.
import { reposo, estudiar, pista } from './nucleo.js';
import { CAPS, capDe, fieltro } from './mundo.js';

const azar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Hilos que empiezan sin enseñar su color. Solo los que tienen algo encima: así siempre se pueden destapar. */
export function ocultosDe(n, i) {
  if (i < 17 || i % 5 !== 2) return [];
  const az = azar(i * 7919 + 11), ab = [...new Set(n.nivel.x.filter((x) => x[0] !== x[2]).map((x) => x[2]))], tantos = i < 60 ? 1 : i < 140 ? 2 : 3;
  for (let k = ab.length - 1; k > 0; k--) { const j = Math.floor(az() * (k + 1)); [ab[k], ab[j]] = [ab[j], ab[k]]; }
  return ab.slice(0, tantos);
}
export const tapado = (n, i, vis) => n.nivel.x.some(([a, sa, b, sb]) => b === i && a !== i && vis[a] < sa && vis[b] < sb);
/** Hilo dorado: uno con algo encima que, en una solución comprobada, sale entero sin detenerse. */
export function doradoDe(n, i, est = estudiar(n)) {
  if (i < 12 || i % 5 !== 3) return null;
  let jal = [], bueno = null; for (let k = 0; k < n.hilos.length; k++) {
    const q = pista(n, est, jal); if (q === null) return null; jal = [...jal, q];
    if (reposo(n, jal)[q] >= n.hilos[q].largo && n.nivel.x.some((x) => x[2] === q && x[0] !== q)) bueno = q;
  }
  return bueno;
}

/* ---------- Regalo y parches ---------- */
export const LLENO = 3;
export const PARCHES = [...new Set(CAPS.flatMap((c) => c.dib))];
/** Parche nuevo para quien va en el nivel i. Nunca repite mientras falten; después salen con orilla dorada. */
export function parcheNuevo(tengo, i, r = Math.random()) {
  const k = capDe(i).k, cerca = [...new Set(CAPS.slice(0, k + 2).flatMap((c) => c.dib.slice(0, -1)))], falta = (l, v) => l.filter((d) => (tengo[d] || 0) < v);
  const de = [falta(cerca, 1), falta(cerca, 2), PARCHES].find((l) => l.length); return de[Math.floor(r * de.length)];
}
export function pintarParche(g, id, x, y, t, cuantos = 1) {
  const base = CAPS.find((c) => c.dib.includes(id)).mapa, r = t / 2; g.save();
  g.fillStyle = 'rgba(12,16,34,.32)'; g.beginPath(); g.arc(x + t * 0.012, y + t * 0.03, r, 0, 7); g.fill();
  g.fillStyle = base; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = cuantos > 1 ? '#F2B827' : '#F7F1E4'; g.lineWidth = t * (cuantos > 1 ? 0.07 : 0.03); g.setLineDash(cuantos > 1 ? [] : [t * 0.05, t * 0.035]); g.beginPath(); g.arc(x, y, r * 0.9, 0, 7); g.stroke(); g.setLineDash([]);
  fieltro(g, id, x, y, t * 0.62); g.restore();
}
/** Caja con moño de hilo. u: 0 cerrada, 1 abierta y vacía. */
export function pintarCaja(g, x, y, t, u = 0) {
  const w = t * 0.72, h = t * 0.46, sube = u * t * 0.62; g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(12,16,34,.3)'; g.beginPath(); g.ellipse(0, h * 0.98, w * 0.58, t * 0.06, 0, 0, 7); g.fill();
  const punt = (a, b, c, d) => { g.strokeStyle = 'rgba(255,244,214,.75)'; g.lineWidth = t * 0.011; g.setLineDash([t * 0.028, t * 0.02]); g.strokeRect(a, b, c, d); g.setLineDash([]); };
  g.fillStyle = '#C93A2E'; g.fillRect(-w / 2, 0, w, h); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(w * 0.2, 0, w * 0.3, h); punt(-w / 2 + t * 0.03, t * 0.06, w - t * 0.06, h - t * 0.09);
  if (u < 0.35) { g.fillStyle = '#F6BE33'; g.fillRect(-t * 0.05, 0, t * 0.1, h); }
  g.translate(u * t * 0.34, -sube); g.rotate(u * 0.75); g.globalAlpha = Math.max(0, 1 - Math.max(0, u - 0.6) * 2.5);
  g.fillStyle = '#E04B3A'; g.fillRect(-w * 0.56, -t * 0.13, w * 1.12, t * 0.16); punt(-w * 0.56 + t * 0.02, -t * 0.11, w * 1.12 - t * 0.04, t * 0.12); g.fillStyle = '#F6BE33'; g.fillRect(-t * 0.05, -t * 0.13, t * 0.1, t * 0.16);
  g.strokeStyle = '#A66A00'; g.lineCap = 'round'; for (const [c, a] of [['#A66A00', 0.085], ['#F6BE33', 0.06]]) { g.strokeStyle = c; g.lineWidth = t * a; g.beginPath(); for (const q of [-1, 1]) { g.moveTo(0, -t * 0.15); g.bezierCurveTo(q * t * 0.1, -t * 0.36, q * t * 0.34, -t * 0.3, 0, -t * 0.15); } g.stroke(); }
  g.fillStyle = '#F6BE33'; g.beginPath(); g.arc(0, -t * 0.155, t * 0.05, 0, 7); g.fill(); g.restore();
}
