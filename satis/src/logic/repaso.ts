import { FIJAS, ITEMS, POR_ID, type Item } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { mezclar, type Azar } from './azar.ts';

/** c: caja 0-5, v: día en que toca repasar, n: veces vista. */
export type Ficha = { c: number; v: number; n: number; /** Se falló y todavía no se ha acertado sin ayuda. */ e?: 1; /** Cómo le fue la primera vez que la vio. */ p?: 0 | 1 };
export type Memoria = Record<string, Ficha>;
/** Días hasta el repaso según la caja: cada acierto aleja más la pregunta. */
export const ESPERA = [1, 1, 3, 7, 16, 35];
export function responder(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  const f = m[id] ?? { c: 0, v: 0, n: 0 };
  // Acertar algo por primera vez cuenta como que ya lo sabía a medias; fallar baja una caja, nunca todo el avance.
  const c = bien ? Math.min(5, f.n ? f.c + 1 : 2) : Math.max(0, f.c - 1);
  return { ...m, [id]: { c, v: hoy + ESPERA[c], n: f.n + 1, ...(f.n ? (f.p === undefined ? {} : { p: f.p }) : { p: bien ? 1 as const : 0 as const }), ...(bien ? {} : { e: 1 as const }) } };
}
/** Un solo tema, cuando la persona lo escoge: lo que toca repasar, luego lo nuevo de lo más fácil a lo más difícil, y al final lo que vence más pronto (ronda 27). */
export const POR_TEMA = 5;
export function deTema(m: Memoria, mat: Materia, t: number, hoy: number, r: Azar, solo?: string[]): string[] {
  const l = mezclar(ITEMS.filter((i) => i.m === mat && i.t === t && (!solo || solo.includes(i.id))), r), va = (i: Item) => (!m[i.id] ? 10 + i.d : m[i.id].v <= hoy ? m[i.id].c : 100 + m[i.id].v - hoy);
  return l.sort((a, b) => va(a) - va(b)).slice(0, POR_TEMA).sort((a, b) => a.d - b.d).map((i) => i.id);
}
/** Cinco preguntas del día, solo de las pruebas que lleva la persona. Quienes llevan las mismas pruebas ven las mismas cinco. */
export function retoDe(dia: number, mats: Materia[], azar: (s: number) => Azar): string[] {
  const orden = (Object.keys(MATERIAS) as Materia[]).filter((m) => mats.includes(m)), listas = orden.map((m) => mezclar(FIJAS.filter((p) => p.m === m && !p.l && p.d < 3), azar(77)));
  // Con menos de cinco pruebas, la que recibe dos cambia cada día.
  return Array.from({ length: 5 }, (_, k) => { const x = (k + dia) % listas.length, l = listas[x], n = Math.floor(k / listas.length); return l[(dia * Math.ceil(5 / listas.length) + n) % l.length].id; });
}
/** Simulacro: cada tema con el peso de la guía, sin repetir, sin las de entrada y con pocas de las sencillas: con ellas la nota salía más alta de lo que era. */
export function simulacro(mat: Materia, r: Azar, cuantas = 20): string[] {
  const { pesos } = MATERIAS[mat], total = pesos.reduce((a, b) => a + b, 0), cupo = pesos.map((p) => Math.floor((p / total) * cuantas));
  const falta = pesos.map((p, t) => ({ t, r: (p / total) * cuantas - cupo[t] })).sort((a, b) => b.r - a.r);
  for (let i = 0; cupo.reduce((a, b) => a + b, 0) < cuantas; i++) cupo[falta[i].t]++;
  return cupo.flatMap((n, t) => mezclar(ITEMS.filter((i) => i.m === mat && i.t === t && !i.facil), r).map((i) => ({ i, k: r() + (i.d === 1 ? 0.5 : 0) })).sort((a, b) => a.k - b.k).slice(0, n).map(({ i }) => i.id));
}
/** Cortas, para la ráfaga: se leen de un vistazo. */
export const CORTAS = FIJAS.filter((p) => !p.l && p.q.length <= 75 && [p.ok, ...p.no].every((o) => o.length <= 24)).map((p) => p.id);
export const existe = (id: string) => POR_ID.has(id);
