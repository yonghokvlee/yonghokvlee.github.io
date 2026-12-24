import { ITEMS } from '../data/banco.ts';
import { subtemaDe, SUBTEMAS } from '../data/alcance.ts';
import type { Materia } from '../data/tipos.ts';
import type { Memoria } from './repaso.ts';

/** 0: sin ver, 1: practicando, 2: lo sabe. */
export type Estado = 0 | 1 | 2;
/** Preguntas de cada subtema, en el orden de `SUBTEMAS`. */
export const DE_SUBTEMA = Object.fromEntries((Object.keys(SUBTEMAS) as Materia[]).map((m) => [m, SUBTEMAS[m].map((l) => l.map(() => [] as string[]))])) as Record<Materia, string[][][]>;
export const SUBTEMA = new Map<string, string>();
for (const i of ITEMS) { const s = subtemaDe(i); if (s !== undefined) { DE_SUBTEMA[i.m][i.t][s].push(i.id); SUBTEMA.set(i.id, `${i.m}-${i.t}-${s}`); } }
/** Lo sabe quien acertó dos preguntas distintas del subtema, cada una en dos días (caja 3 o más), y no debe ninguna fallada. */
export function estado(m: Memoria, ids: string[]): Estado {
  let vistas = 0, firmes = 0, debe = false;
  for (const id of ids) { const f = m[id]; if (f) { vistas++; if (f.c >= 3) firmes++; if (f.e) debe = true; } }
  return !vistas ? 0 : firmes >= Math.min(2, ids.length) && !debe ? 2 : 1;
}
export const estados = (m: Memoria, mat: Materia): Estado[][] => DE_SUBTEMA[mat].map((t) => t.map((ids) => estado(m, ids)));
/** Todos los subtemas de las pruebas de la persona, en una sola tira. Sirve para comparar antes y después. */
export const tira = (m: Memoria, mats: Materia[]): string => mats.map((x) => estados(m, x).flat().join('')).join('');
export const contar = (t: string) => ({ total: t.length, sabe: [...t].filter((c) => c === '2').length, sigue: [...t].filter((c) => c === '1').length });
/** Subtemas que subieron de estado entre dos tiras del mismo largo. */
export const subieron = (antes: string | undefined, ahora: string): number[] => (antes?.length === ahora.length ? [...ahora].flatMap((c, i) => (c > antes[i] ? [i] : [])) : []);
