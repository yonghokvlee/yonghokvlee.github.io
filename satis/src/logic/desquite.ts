import { ITEMS } from '../data/banco.ts';
import type { Materia } from '../data/tipos.ts';
import { mezclar, type Azar } from './azar.ts';
import type { Memoria } from './repaso.ts';
/** Desquite: un tema que le ganó a la persona. Se cobra con tres preguntas DISTINTAS del mismo tema, no repitiendo la que falló. */
export const POR_DESQUITE = 3;
export type Deudas = Record<string, number>;
export const deber = (d: Deudas, id: string): Deudas => { const k = id.split('-').slice(0, 2).join('-'); return { ...d, [k]: (d[k] ?? 0) + 1 }; };
export const partir = (k: string): { m: Materia; t: number } => ({ m: k.slice(0, 3) as Materia, t: Number(k.slice(4)) });
/** El tema con más fallas pendientes de las pruebas que lleva, si todavía hay con qué cobrársela. */
export function pendiente(d: Deudas, mats: Materia[], mem: Memoria, hoy: number): { k: string; m: Materia; t: number; n: number } | null {
  const l = Object.entries(d).filter(([k, n]) => n > 0 && mats.includes(partir(k).m)).sort((a, b) => b[1] - a[1]);
  for (const [k, n] of l) { const { m, t } = partir(k); if (candidatas(m, t, mem, hoy).length >= POR_DESQUITE) return { k, m, t, n }; }
  return null;
}
/** Nuevas, de cálculo (salen con otros números) o que ya toca repasar. */
const candidatas = (m: Materia, t: number, mem: Memoria, hoy: number) => ITEMS.filter((i) => i.m === m && i.t === t && (!mem[i.id] || i.calc || mem[i.id].v <= hoy));
export function armarDesquite(m: Materia, t: number, mem: Memoria, hoy: number, r: Azar): string[] {
  const va = (id: string) => (mem[id] ? 1 : 0);
  return mezclar(candidatas(m, t, mem, hoy), r).sort((a, b) => va(a.id) - va(b.id) || a.d - b.d).slice(0, POR_DESQUITE).sort((a, b) => a.d - b.d).map((i) => i.id);
}
/** Con dos de tres a la primera, la deuda queda saldada. */
export const cobrada = (bien: number) => bien >= 2;
