// La bolsa de hoy, lo que se guarda: qué toca cada día y cuántas cosas cupieron.
import { FIESTAS } from './fiestas.js';
const K = 'cabe.hoy';
export const BOLSAS = 3, // bolsas por día
  DIAS = 7;
export const dia = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const azar = s => () => (((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1640531527) ^ (s >>> 13)) >>> 0) / 4294967296;
export const COSAS = [
  'sandia', 'leche', 'pan', 'lata', 'tomate', 'pez', 'banano', 'huevos', 'cereal', 'chorizo', 'maceta', 'balon', 'gato', 'pinata', 'ovillo',
  'tortuga', 'guitarra', 'taxi', 'cubeta', 'moto', 'mazorca', 'taza', 'trompo', 'pato', 'gallina', 'radio', 'pecera', 'escoba', 'pastel', 'farol',
]; // prettier-ignore
const MODOS = ['gira', '', 'pica', 'salta', 'tira'];
// Lo que toca ese día: tres bolsas, cada una con su vecino y su manera de cerrarse. La primera cosa es la que se anuncia desde la víspera.
export function bolsaDe(d, i = 0) {
  const u = d * 3 + i,
    r = azar(u * 104729 + 7),
    mezcla = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), // prettier-ignore
    gente = [...new Set(FIESTAS.flatMap(f => f.b.map(b => b.q)))],
    q = gente[(u * 5) % gente.length],
    grande = ['sandiaG', 'gatoG', 'lecheG', 'pastelG', 'guitarraG', 'huevosG'][(u * 5) % 6],
    l = mezcla(COSAS.filter(k => k !== grande.slice(0, -1)));
  l.unshift(grande);
  return { q, m: MODOS[(d * 3 + i) % 5], f: [0, 5, 3, 7, 1][u % 5], l, j: null, calle: FIESTAS[d % FIESTAS.length].calle };
}
// ---- lo guardado: { día: [total, bolsas usadas, [[cuántas, cómo quedó], ...]] } ----
export const leer = () => {
  try {
    const a = JSON.parse(localStorage.getItem(K));
    if (a && typeof a === 'object' && !Array.isArray(a)) return a;
  } catch {}
  return {};
};
export function guardar(a) {
  const l = Object.keys(a).sort((p, q) => p - q);
  for (const k of l.slice(0, -60)) delete a[k];
  try {
    localStorage.setItem(K, JSON.stringify(a));
  } catch {}
}
export const quedan = (a, d = dia()) => Math.max(0, BOLSAS - (a[d]?.[1] || 0));
export const usar = (a, d) => {
  const v = (a[d] ||= [0, 0, []]);
  v[1]++;
  return v;
};
// Suma la bolsa al día. Devuelve true si el total ya pasó el mejor día de antes.
export function anotar(a, d, n, dibujo) {
  const v = (a[d] ||= [0, 0, []]);
  v[2][v[1] - 1] = [n, dibujo];
  v[0] = v[2].reduce((s, b) => s + (b ? b[0] : 0), 0);
  return n > 0 && v[0] > mejor(a, d);
}
export const mejor = (a, menos) => Math.max(0, ...Object.keys(a).map(k => (+k === menos ? 0 : a[k][0])));
export const linda = v => v?.[2]?.filter(b => b?.[1]).sort((p, q) => q[0] - p[0])[0]; // la bolsa más llena del día
