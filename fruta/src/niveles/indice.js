import mano from './region1.js';
import { ZONAS, RECETAS } from './recetas.js';
import { nivel } from './taller.js';
import { arbolDeHoy, otroLado, espejo, CAMBIOS } from './diario.js';
import { jefe, tren, viaje, club, sueno, mapa, VIAJES } from './especiales.js';

const B = import.meta.env ? import.meta.glob('./bosque/*.json', { eager: true, import: 'default' }) : {};
let bosque = Object.assign({}, ...Object.values(B));
export function ponerBosque(b) { bosque = b; }

// Cada nivel se arma la primera vez que se pide.
const hechos = new Map(mano.filter((n) => n.id === 'r1a1' || !/a\d|m$/.test(n.id)).map((n) => [n.id, n]));
export function nivelDe(id) {
  if (hechos.has(id)) return hechos.get(id);
  const z = +id[1], q = id.slice(2); let n;
  if (id[0] === 'h') n = nivel(arbolDeHoy(bosque[origenDe(id)], id, cambioDe(id)));
  else if (id[0] === 't') n = bosque[id] && nivel(bosque[id]);
  else if (id[0] === 'u') { const d = bosque['t' + id.slice(1)]; n = d && nivel({ ...espejo(d), id }); } // un piso del árbol sin fin, en espejo
  else if (id[0] === 'e') { const o = origenDe(id); n = bosque[o] && nivel(otroLado(bosque[o], id, +o.slice(3))); }
  else if (q[0] === 'a') n = bosque[id] && nivel(bosque[id]);
  else if (q === 'c') n = z === 7 ? tren() : jefe(z);
  else if (q === 'v') n = viaje(z); else if (q === 's1') n = club(z); else if (q === 's2') n = sueno(z); else if (q === 'm') n = mapa(z);
  if (n) hechos.set(id, n); return n;
}
// El árbol de hoy se llama h<región>x<número>x<fecha>: sale del árbol r<región>a<número>.
export const origenDe = (id) => { const [z, i] = id.slice(1).split('x'); return `r${z}a${i}`; };
export const cambioDe = (id) => CAMBIOS[+id.split('x')[2].slice(-2) % CAMBIOS.length];
export const ladoB = (id) => `e${id[1]}x${id.slice(3)}`;
export const arboles = (z) => RECETAS[z].map((_, i) => `r${z}a${i + 1}`);
export const ZONAS_N = Object.keys(ZONAS).length;
export const nombreDe = (id, cod) => { const m = /^r(\d)a(\d+)$/.exec(id); if (!m) return null; const r = RECETAS[m[1]][m[2] - 1]; return r[0] === 'mano' ? null : r[{ es: 2, en: 3, ko: 4 }[cod]]; };
export const enBosque = (id) => !!bosque[id];
export const TODOS = () => Object.keys(ZONAS).flatMap((z) => [...arboles(z), `r${z}c`, ...(VIAJES[z] ? [`r${z}v`] : []), `r${z}s1`, `r${z}s2`, `r${z}m`]);
