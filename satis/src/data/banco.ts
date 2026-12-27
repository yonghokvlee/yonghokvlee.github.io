import { junta } from '../texto.ts';
import { conSemilla, mezclar } from '../logic/azar.ts';
import { BIOLOGIA } from './biologia.ts';
import { CALCULOS, type Calculo } from './calculo.ts';
import { CUARTA } from './cuarta.ts';
import { FACILES } from './faciles.ts';
import { FISICA } from './fisica.ts';
import { LENGUAJE } from './lenguaje.ts';
import { LENGUAJE_TABLAS } from './lenguaje2.ts';
import { MATEMATICA } from './matematica.ts';
import { MATEMATICA_MAS } from './matematica2.ts';
import { QUINTA } from './quinta.ts';
import { QUIMICA } from './quimica.ts';
import { SEXTA } from './sexta.ts';
import { SEPTIMA } from './septima.ts';
import { OCTAVA } from './octava.ts';
import { NOVENA } from './novena.ts';
import { DECIMA } from './decima.ts';
import type { Fila, Materia, Pregunta } from './tipos.ts';

const FILAS: Record<Materia, Fila[][]> = { len: LENGUAJE.map((f, t) => [...f, ...LENGUAJE_TABLAS[t]]), mat: MATEMATICA.map((f, t) => [...f, ...MATEMATICA_MAS[t]]), fis: FISICA, qui: QUIMICA, bio: BIOLOGIA };
for (const [m, t, ...f] of [...FACILES, ...CUARTA, ...QUINTA]) FILAS[m][t] = [...FILAS[m][t], f];
for (const [m, t, , fs] of [...SEXTA, ...SEPTIMA, ...OCTAVA, ...NOVENA, ...DECIMA]) FILAS[m][t] = [...FILAS[m][t], ...fs];
/** La llave sale del texto: así se pueden agregar preguntas sin revolver el avance ya guardado. */
export const llave = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); return (h >>> 0).toString(36); };
export const FIJAS: Pregunta[] = (Object.keys(FILAS) as Materia[]).flatMap((m) => FILAS[m].flatMap((ts, t) => ts.map(([d, q, ok, a, b, c, x, l, f]) => ({ id: `${m}-${t}-${llave(q + ok)}`, m, t, d, q, ok, no: [a, b, c] as [string, string, string], x, l, ...(f ? { f } : {}) }))));
export type Item = { id: string; m: Materia; t: number; d: 1 | 2 | 3; calc?: Calculo; fija?: Pregunta; facil?: boolean };
const SUAVES = new Set(FACILES.map(([m, t, , q, ok]) => `${m}-${t}-${llave(q + ok)}`));
export const ITEMS: Item[] = [...FIJAS.map((p) => ({ id: p.id, m: p.m, t: p.t, d: p.d, fija: p, facil: SUAVES.has(p.id) })), ...CALCULOS.map((c) => ({ id: c.id, m: c.m, t: c.t, d: c.d, calc: c }))];
export const POR_ID = new Map(ITEMS.map((i) => [i.id, i]));
export type Vista = Pregunta & { op: string[]; /** Números de una pregunta de cálculo, para el paso a paso. */ v?: Record<string, number> };
/** La pregunta lista para mostrar, con sus opciones revueltas. La misma semilla da siempre la misma. */
export function abrir(id: string, semilla: number): Vista {
  const i = POR_ID.get(id)!, r = conSemilla(semilla ^ parseInt(llave(id), 36));
  let p = i.fija, v: Vista['v'];
  if (i.calc) { const h = i.calc.hacer(r); v = h.v; p = { id, m: i.m, t: i.t, d: i.d, q: h.q, ok: h.ok, no: h.no as [string, string, string], x: h.x, f: h.f }; }
  return { ...p!, v, x: junta(p!.x), op: mezclar([p!.ok, ...p!.no], r) };
}
