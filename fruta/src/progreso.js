// Qué está abierto, qué sigue y qué se ha ganado. Todo sale de lo guardado en el teléfono.
import { G } from './guardar.js';
import { RECETAS } from './niveles/recetas.js';
import { arboles, ZONAS_N } from './niveles/indice.js';

export const hecho = (id) => !!G.niveles[id]?.hecho;
export const regionDe = (id) => +id[1];
const reto = (z, i) => !!RECETAS[z][i]?.[5]?.reto;
export const cuantos = (z) => arboles(z).filter(hecho).length;
export const PARA_JEFE = 8;
export const zonaAbierta = (z) => z === 1 || hecho(`r${z - 1}v`);
export const zonas = () => Array.from({ length: ZONAS_N }, (_, i) => i + 1).filter(zonaAbierta);

// Siempre hay dos árboles abiertos: si uno se atora, el otro espera.
export function abierta(id) {
  const z = regionDe(id), q = id.slice(2); if (!zonaAbierta(z)) return false;
  if (q[0] === 'a') { const i = +q.slice(1) - 1; if (reto(z, i)) return hecho(`r${z}c`); return i === 0 || (i === 1 ? hecho(`r${z}a1`) : cuantos(z) >= i - 1); }
  if (q === 'c') return cuantos(z) >= PARA_JEFE; if (q === 'v') return hecho(`r${z}c`); return true;
}
export const orden = (z) => { const l = arboles(z); const r = [...l.slice(0, 10), `r${z}c`, ...l.slice(10)]; if (z < ZONAS_N) r.push(`r${z}v`); return r; };
// Lo próximo por hacer: primero lo que sigue en el camino y, si no hay, el jefe o el viaje.
export function siguiente(id) {
  const z = regionDe(id), l = orden(z).filter((k) => !hecho(k) && abierta(k)), i = orden(z).indexOf(id);
  if (l.includes(`r${z}c`)) return `r${z}c`; if (hecho(`r${z}c`) && l.includes(`r${z}v`)) return `r${z}v`;
  return l.find((k) => orden(z).indexOf(k) > i) || l[0] || null;
}
export const falta = (id) => { const z = regionDe(id), q = id.slice(2); if (q === 'c') return ['arboles', PARA_JEFE - cuantos(z)]; if (q === 'v' || (q[0] === 'a' && reto(z, +q.slice(1) - 1))) return ['jefe', 0]; const i = +q.slice(1) - 1; return ['arboles', Math.max(1, (i === 1 ? 1 : i - 1) - cuantos(z))]; };
export const hojasDe = (z) => orden(z).reduce((s, id) => s + (G.niveles[id]?.hojas || []).filter(Boolean).length, 0);
export const ANIMALES_LISTA = () => ['coati', 'capibara', 'rana', 'jaguar', ...(hecho('r3c') ? ['armadillo'] : []), ...(hecho('r5c') ? ['perezoso'] : [])];
