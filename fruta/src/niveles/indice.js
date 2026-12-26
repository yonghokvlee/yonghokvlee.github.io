import mano from './region1.js';
import { ZONAS, RECETAS } from './recetas.js';
import { nivel } from './taller.js';
import { jefe, tren, viaje, club, sueno, mapa, VIAJES } from './especiales.js';

const B = import.meta.glob ? import.meta.glob('./bosque/*.json', { eager: true, import: 'default' }) : {};
let bosque = Object.assign({}, ...Object.values(B));
export function ponerBosque(b) { bosque = b; }

// Cada nivel se arma la primera vez que se pide.
const hechos = new Map(mano.filter((n) => n.id === 'r1a1' || !/a\d|m$/.test(n.id)).map((n) => [n.id, n]));
export function nivelDe(id) {
  if (hechos.has(id)) return hechos.get(id);
  const z = +id[1], q = id.slice(2); let n;
  if (q[0] === 'a') n = bosque[id] && nivel(bosque[id]);
  else if (q === 'c') n = z === 7 ? tren() : jefe(z);
  else if (q === 'v') n = viaje(z); else if (q === 's1') n = club(z); else if (q === 's2') n = sueno(z); else if (q === 'm') n = mapa(z);
  if (n) hechos.set(id, n); return n;
}
export const arboles = (z) => RECETAS[z].map((_, i) => `r${z}a${i + 1}`);
export const ZONAS_N = Object.keys(ZONAS).length;
export const nombreDe = (id, cod) => { const m = /^r(\d)a(\d+)$/.exec(id); if (!m) return null; const r = RECETAS[m[1]][m[2] - 1]; return r[0] === 'mano' ? null : r[{ es: 2, en: 3, ko: 4 }[cod]]; };
export const TODOS = () => Object.keys(ZONAS).flatMap((z) => [...arboles(z), `r${z}c`, ...(VIAJES[z] ? [`r${z}v`] : []), `r${z}s1`, `r${z}s2`, `r${z}m`]);
