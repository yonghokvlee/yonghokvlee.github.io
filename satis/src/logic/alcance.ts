import { ITEMS } from '../data/banco.ts';
import { subtemaDe, SUBTEMAS } from '../data/alcance.ts';
import type { Materia } from '../data/tipos.ts';
import type { Memoria } from './repaso.ts';

/** 0: por aprender, 1: a medias, 2: bien. */
export type Estado = 0 | 1 | 2;
/** Preguntas de cada subtema, en el orden de `SUBTEMAS`. */
export const DE_SUBTEMA = Object.fromEntries((Object.keys(SUBTEMAS) as Materia[]).map((m) => [m, SUBTEMAS[m].map((l) => l.map(() => [] as string[]))])) as Record<Materia, string[][][]>;
export const SUBTEMA = new Map<string, string>();
for (const i of ITEMS) { const s = subtemaDe(i); if (s !== undefined) { DE_SUBTEMA[i.m][i.t][s].push(i.id); SUBTEMA.set(i.id, `${i.m}-${i.t}-${s}`); } }
/** Preguntas distintas que hay que acertar para dar por bueno un subtema. */
const PIDE = 3;
/** Cuentan solo las que hoy salen bien: haberlo abierto o fallado no llena nada. Bien: tres distintas (o todas, si trae menos) y por lo menos tres de cada cuatro vistas, para que un tropiezo no borre lo ganado. */
export function estado(m: Memoria, ids: string[]): Estado {
  const v = ids.filter((id) => m[id]), salen = v.filter((id) => !m[id].e).length;
  return !salen ? 0 : salen >= Math.min(PIDE, ids.length) && salen >= 0.75 * v.length ? 2 : 1;
}
/** Preguntas distintas que ya le salen: sube con cada acierto nuevo. */
export const salen = (m: Memoria, mats: Materia[]) => Object.keys(m).filter((id) => !m[id].e && SUBTEMA.has(id) && mats.includes(id.slice(0, 3) as Materia)).length;
export const estados = (m: Memoria, mat: Materia): Estado[][] => DE_SUBTEMA[mat].map((t) => t.map((ids) => estado(m, ids)));
/** Todos los subtemas de las pruebas de la persona, en una sola tira. Sirve para comparar antes y después. */
export const tira = (m: Memoria, mats: Materia[]): string => mats.map((x) => estados(m, x).flat().join('')).join('');
export const contar = (t: string) => ({ total: t.length, bien: [...t].filter((c) => c === '2').length, medias: [...t].filter((c) => c === '1').length });
/** Subtemas que subieron de estado entre dos tiras del mismo largo. */
export const subieron = (antes: string | undefined, ahora: string): number[] => (antes?.length === ahora.length ? [...ahora].flatMap((c, i) => (c > antes[i] ? [i] : [])) : []);
