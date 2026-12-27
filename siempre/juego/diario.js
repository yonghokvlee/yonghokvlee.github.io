// La bolsa de hoy, lo que se guarda: qué toca cada día y cuántas cosas cupieron.
import { FIESTAS } from './fiestas.js';
const K = 'cabe.hoy';
export const BOLSAS = 3, // bolsas por día
  DIAS = 7;
export const dia = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
const azar = s => () => (((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1640531527) ^ (s >>> 13)) >>> 0) / 4294967296;
// Cada día de la semana trae lo suyo.
export const TEMAS = [
  { meta: 20, t: { es: 'Puros gatos', en: 'Nothing but cats', ko: '고양이만 와요' }, l: ['gato', 'gato', 'gatoG', 'gato', 'gato', 'ovillo'] },
  { meta: 42, t: { es: 'Todo chiquito', en: 'Everything tiny', ko: '다 조그매요' }, rara: 'mini', l: ['taxi', 'sandia', 'guitarra', 'moto', 'pinata', 'balon', 'radio', 'gato', 'pan', 'maceta', 'tortuga', 'pastel'] },
  { meta: 33, t: { es: 'Pura comida', en: 'All food', ko: '먹을 것만 와요' }, l: ['sandia', 'huevos', 'pastel', 'leche', 'tomate', 'banano', 'pan', 'mazorca', 'chorizo', 'cereal', 'pez'] },
  { meta: 30, t: { es: 'Pura bulla', en: 'Loud things only', ko: '시끄러운 것만 와요' }, l: ['radio', 'guitarra', 'campana', 'cohetes', 'moto', 'gallina', 'taxi', 'pato'] },
  { meta: 20, t: { es: 'Todo gigante', en: 'Everything giant', ko: '다 커다래요' }, l: ['sandiaG', 'gatoG', 'pastelG', 'guitarraG', 'huevosG', 'lecheG'] },
  { meta: 24, t: { es: 'Puros animales', en: 'All animals', ko: '동물만 와요' }, l: ['gallina', 'pato', 'tortuga', 'gato', 'pez', 'pecera'] },
  { meta: 33, t: { es: 'Juguetes', en: 'Toy box', ko: '장난감만 와요' }, l: ['balon', 'trompo', 'taxi', 'ovillo', 'pinata', 'corazon', 'barrilete', 'moto', 'pato', 'cubeta'] },
]; // prettier-ignore
const MODOS = ['gira', '', 'pica', 'salta', 'tira'];
// Lo que toca ese día: tres bolsas, cada una con su vecino y su manera de cerrarse. La primera cosa es la que se anuncia desde la víspera.
export function bolsaDe(d, i = 0) {
  const u = d * 3 + i,
    r = azar(u * 104729 + 7),
    mezcla = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), // prettier-ignore
    gente = [...new Set(FIESTAS.flatMap(f => f.b.map(b => b.q)))],
    q = gente[(u * 5) % gente.length],
    tema = TEMAS[d % 7],
    l = [];
  while (l.length < 40) l.push(...mezcla(tema.l)); // se vale repetir: doce gatos en una bolsa
  if (tema.l[0] === 'gato' && i === 0) l.unshift('gatoG');
  return {
    q,
    tema,
    rara: tema.rara,
    m: tema.rara ? ['gira', '', 'salta', 'tira'][u % 4] : MODOS[u % 5],
    f: [0, 5, 3, 7, 1][u % 5],
    l,
    j: null,
    calle: FIESTAS[d % FIESTAS.length].calle,
  };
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
export const cumplio = (a, d) => (a[d]?.[0] || 0) >= TEMAS[d % 7].meta;
export const linda = v => v?.[2]?.filter(b => b?.[1]).sort((p, q) => q[0] - p[0])[0]; // la bolsa más llena del día
