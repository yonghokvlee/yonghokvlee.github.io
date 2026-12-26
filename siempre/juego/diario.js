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
const MODOS = ['gira', '', 'tira', 'salta', '', 'gira', 'salta'];
// Lo que toca ese día. La primera cosa es la que se anuncia desde la víspera.
export function bolsaDe(d) {
  const r = azar(d * 104729 + 7),
    mezcla = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), // prettier-ignore
    gente = [...new Set(FIESTAS.flatMap(f => f.b.map(b => b.q)))],
    q = gente[(d * 5) % gente.length],
    grande = ['sandiaG', 'gatoG', 'lecheG', 'pastelG', 'guitarraG', 'huevosG'][(d * 5) % 6],
    l = mezcla(COSAS.filter(k => k !== grande.slice(0, -1)));
  l.unshift(grande);
  return { q, m: MODOS[d % 7], f: [0, 5, 3, 7, 1][d % 5], l, j: null, calle: FIESTAS[d % FIESTAS.length].calle };
}
// ---- lo guardado: { día: [récord, bolsas usadas, cómo quedó la mejor] } ----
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
  const v = (a[d] ||= [0, 0, null]);
  v[1]++;
  return v;
};
// Devuelve true si es lo mejor del día.
export function anotar(a, d, n, dibujo) {
  const v = (a[d] ||= [0, 0, null]);
  if (n <= v[0]) return false;
  v[0] = n;
  v[2] = dibujo;
  return true;
}
