import { ITEMS, POR_ID, type Item } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { mezclar, type Azar } from './azar.ts';

/** c: caja 0-5, v: día en que toca repasar, n: veces vista. */
export type Ficha = { c: number; v: number; n: number; /** Se falló y todavía no se ha acertado sin ayuda. */ e?: 1; /** Cómo le fue la primera vez que la vio. */ p?: 0 | 1; /** Día en que la falló por última vez. */ f?: number };
export type Memoria = Record<string, Ficha>;
/** Días hasta el repaso según la caja: cada acierto aleja más la pregunta. */
export const ESPERA = [1, 1, 3, 7, 16, 35];
export function responder(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  const f = m[id] ?? { c: 0, v: 0, n: 0 };
  // Acertar el mismo día algo que se acaba de fallar es memoria corta: no cuenta como aprendido y vuelve mañana.
  if (bien && f.e && f.f === hoy) return { ...m, [id]: { ...f, v: hoy + 1, n: f.n + 1 } };
  // Acertar algo por primera vez cuenta como que ya lo sabía a medias; fallar baja una caja, nunca todo el avance.
  const c = bien ? Math.min(5, f.n ? f.c + 1 : 2) : Math.max(0, f.c - 1);
  return { ...m, [id]: { c, v: hoy + ESPERA[c], n: f.n + 1, ...(f.n ? (f.p === undefined ? {} : { p: f.p }) : { p: bien ? 1 as const : 0 as const }), ...(bien ? {} : { e: 1 as const, f: hoy }) } };
}
const palabras = (i: Item) => new Set(`${i.fija?.q ?? i.id} ${i.fija?.ok ?? ''}`.toLowerCase().match(/[\p{L}\d]{4,}/gu) ?? []);
/** Dos preguntas que se leen casi igual: empiezan igual o comparten la mitad de sus palabras. */
export function parecidas(a: Item, b: Item): boolean {
  if (!a.fija || !b.fija) return false;
  const x = palabras(a), y = palabras(b), n = [...x].filter((w) => y.has(w)).length;
  return n >= 3 && n >= 0.5 * Math.min(x.size, y.size);
}
/** Un solo tema, cuando la persona lo escoge: lo que toca repasar, luego lo nuevo de lo más fácil a lo más difícil, y al final lo que vence más pronto (ronda 27). */
export const POR_TEMA = 5;
export function deTema(m: Memoria, mat: Materia, t: number, hoy: number, r: Azar, solo?: string[], cuantas = POR_TEMA): string[] {
  const l = mezclar(ITEMS.filter((i) => i.m === mat && i.t === t && (!solo || solo.includes(i.id))), r), nuevas = new Map(l.map((i) => [i.id, 10 + r() + (i.d === 1 ? 0.6 : 0) + (i.facil ? 1 : 0)])), va = (i: Item) => (!m[i.id] ? nuevas.get(i.id)! : m[i.id].v <= hoy ? m[i.id].c : 100 + m[i.id].v - hoy);
  // Dos casi iguales en la misma práctica («Un carro frena…» dos veces) se sienten como un error: la segunda pasa al final de la fila.
  const fila = l.sort((a, b) => va(a) - va(b)), sale: Item[] = [], luego: Item[] = [];
  for (const i of fila) (sale.some((x) => parecidas(x, i)) ? luego : sale).push(i);
  return [...sale, ...luego].slice(0, cuantas).sort((a, b) => a.d - b.d).map((i) => i.id);
}
/** Simulacro: cada tema con el peso de la guía, sin repetir, sin las de entrada y con pocas de las sencillas: con ellas la nota salía más alta de lo que era. Primero las que no ha visto: repetidas medirían memoria. */
export function simulacro(mat: Materia, r: Azar, m: Memoria = {}, cuantas = 20): string[] {
  const { pesos } = MATERIAS[mat], total = pesos.reduce((a, b) => a + b, 0), cupo = pesos.map((p) => Math.floor((p / total) * cuantas));
  const falta = pesos.map((p, t) => ({ t, r: (p / total) * cuantas - cupo[t] })).sort((a, b) => b.r - a.r);
  for (let i = 0; cupo.reduce((a, b) => a + b, 0) < cuantas; i++) cupo[falta[i].t]++;
  return cupo.flatMap((n, t) => mezclar(ITEMS.filter((i) => i.m === mat && i.t === t && !i.facil), r).map((i) => ({ i, k: r() + (i.d === 1 ? 1.5 : 0) + (m[i.id] && !i.calc ? 3 : 0) })).sort((a, b) => a.k - b.k).slice(0, n).map(({ i }) => i.id));
}
export const existe = (id: string) => POR_ID.has(id);
