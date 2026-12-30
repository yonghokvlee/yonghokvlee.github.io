// Qué está abierto, qué sigue y qué se ha ganado. Todo sale de lo guardado en el teléfono.
import { G } from './guardar.js';
import { RECETAS } from './niveles/recetas.js';
import { arboles, ZONAS_N, enBosque, ladoB } from './niveles/indice.js';

export const hecho = (id) => !!G.niveles[id]?.hecho;
export const regionDe = (id) => +id[1];
const reto = (z, i) => !!RECETAS[z][i]?.[5]?.reto;
export const cuantos = (z) => arboles(z).filter(hecho).length;
export const PARA_JEFE = 8;
export const zonaAbierta = (z) => z === 1 || hecho(`r${z - 1}v`);
export const zonas = () => Array.from({ length: ZONAS_N }, (_, i) => i + 1).filter(zonaAbierta);

// Siempre hay dos árboles abiertos: si uno se atora, el otro espera.
export function abierta(id) {
  if (id === 'sinfin') return hecho('r1c');
  const z = regionDe(id), q = id.slice(2); if (!zonaAbierta(z)) return false;
  if (q[0] === 'a') { const i = +q.slice(1) - 1; if (reto(z, i)) return hecho(`r${z}c`); return i === 0 || (i === 1 ? hecho(`r${z}a1`) : cuantos(z) >= i - 1); }
  if (q === 'c') return cuantos(z) >= PARA_JEFE; if (q === 'v') return hecho(`r${z}c`); return true;
}
export const orden = (z) => { const l = arboles(z); const r = [...l.slice(0, 10), `r${z}c`, ...l.slice(10)]; if (z < ZONAS_N) r.push(`r${z}v`); return r; };
// Lo próximo por hacer: primero lo que sigue en el camino y, si no hay, el jefe o el viaje.
export function siguiente(id) {
  const z = regionDe(id), l = orden(z).filter((k) => !hecho(k) && abierta(k)), i = orden(z).indexOf(id);
  const antes = l.find((k) => orden(z).indexOf(k) < orden(z).indexOf(`r${z}c`)); if (l.includes(`r${z}c`)) return antes || `r${z}c`; /* el jefe va después de los árboles que quedaron atrás */ if (hecho(`r${z}c`) && l.includes(`r${z}v`)) return `r${z}v`;
  return l.find((k) => orden(z).indexOf(k) > i) || l[0] || null;
}
export const falta = (id) => { if (id === 'sinfin') return ['jefe', 0]; const z = regionDe(id), q = id.slice(2); if (q === 'c') return ['arboles', PARA_JEFE - cuantos(z)]; if (q === 'v' || (q[0] === 'a' && reto(z, +q.slice(1) - 1))) return ['jefe', 0]; const i = +q.slice(1) - 1; return ['arboles', Math.max(1, (i === 1 ? 1 : i - 1) - cuantos(z))]; };
export const conLadoB = (id) => id[2] === 'a' && hecho(id) && hecho(`r${id[1]}c`) && enBosque(id);
// Al vencer al jefe, cada árbol estrena su otro lado y la región tiene más hojas por ganar.
const conHojas = (z) => (hecho(`r${z}c`) ? [...orden(z), ...arboles(z).filter(enBosque).map(ladoB)] : orden(z));
export const hojasTotal = (z) => conHojas(z).length * 3;
export const hojasDe = (z) => conHojas(z).reduce((s, id) => s + (G.niveles[id]?.hojas || []).filter(Boolean).length, 0);
export const ANIMALES_LISTA = () => ['coati', 'capibara', 'rana', 'jaguar', ...(hecho('r3c') ? ['armadillo'] : []), ...(hecho('r5c') ? ['perezoso'] : [])];

// ---- el árbol de hoy ----
// Se abre después de tres árboles. Los días que no se juega no cuentan en contra: el calendario solo suma.
export const fecha = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dado = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
export function deHoy() {
  const f = fecha(); if (G.hoy.f === f && G.hoy.id) return G.hoy.id;
  const l = zonas().flatMap(arboles).filter((id) => hecho(id) && enBosque(id)); if (l.length < 2) return null;
  const antes = G.hoy.id?.split('x').slice(0, 2).join('x').replace('h', 'r').replace('x', 'a'), k = l.filter((id) => id !== antes), id = k[dado(f) % k.length];
  G.hoy = { ...G.hoy, f, id: `h${id[1]}x${id.slice(3)}x${f}` }; return G.hoy.id;
}
export const hoyHecho = () => !!G.hoy.dias?.[fecha()];
// Apunta el día y regala una pista clara de un secreto que falte. Devuelve la pista, o null si ese día ya estaba.
export function marcarHoy(lista) {
  const f = fecha(), D = (G.hoy.dias ||= {}); if (D[f]) return null; D[f] = 1;
  const p = zonas().flatMap((z) => lista[z].map((s, i) => [`${z}_${i}`, s, z])).filter(([k]) => !G.secretos[k] && !G.hoy.pistas?.[k])[0]; if (p) (G.hoy.pistas ||= {})[p[0]] = 1; return p || [];
}
