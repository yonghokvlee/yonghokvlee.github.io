// Qué se sirve por cada árbol. Una sola lista: la usan el dibujo, la mesa y los nombres.
import { ZONAS, RECETAS } from './niveles/recetas.js';
export const FORMAS = ['batido', 'pastel', 'paletas', 'ensalada', 'donas', 'gelatina', 'helado', 'pay', 'brochetas', 'ponche', 'panqueques', 'mermelada', 'flan', 'torre'];
export const PLATOS = {}; const usado = new Set();
for (const z of Object.keys(ZONAS)) {
  const F = [...new Set(ZONAS[z].F)], T = Object.values(ZONAS).flatMap((q) => q.F), cuenta = {};
  PLATOS[z] = RECETAS[z].map((_, i) => {
    const o = FORMAS[(i + (z - 1) * 3) % 14], l = [...F, ...new Set(T)].filter((f) => !usado.has(o + f)).sort((a, b) => (cuenta[a] || 0) - (cuenta[b] || 0) + (F.includes(a) ? 0 : 9) - (F.includes(b) ? 0 : 9)), f = l[0];
    usado.add(o + f); cuenta[f] = (cuenta[f] || 0) + 1; return [o, f];
  });
}
export const platoDe = (id) => { const m = /^r(\d)a(\d+)$/.exec(id); return m ? PLATOS[m[1]][m[2] - 1] : null; };
