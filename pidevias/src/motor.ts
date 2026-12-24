import { type Card, createEmptyCard, fsrs, Rating, State } from 'ts-fsrs';
import { P1 } from './data/preguntas1.ts';
import { P2 } from './data/preguntas2.ts';
import { P3 } from './data/preguntas3.ts';
import { P4 } from './data/preguntas4.ts';
import { CALLES, CRUCES, VELOS } from './data/cruces.ts';
import { SENALES } from './data/senales.ts';
import type { Bloque, Item, Licencia } from './data/tipos.ts';

/** Cuántas preguntas saca el examen de cada tema, según la guía de estudio de la evaluación teórica (50 en total). */
export const REPARTO: Record<Licencia, Partial<Record<Bloque, number>>> = {
  C: { vertical: 10, via: 7, horizontal: 5, deberes: 5, transito: 5, seguridad: 5, riesgo: 5, vehiculo: 5, equipo: 3 },
  M: { vertical: 10, via: 7, horizontal: 7, deberes: 6, transito: 5, seguridad: 5, riesgo: 5, moto: 5 },
  B: { riesgo: 7, vertical: 5, via: 5, horizontal: 5, deberes: 5, transito: 5, seguridad: 5, vehiculo: 5, equipo: 5, revision: 3 },
  A: { seguridad: 8, riesgo: 7, vertical: 5, horizontal: 5, carga: 5, pasajeros: 5, via: 3, deberes: 3, transito: 3, vehiculo: 3, equipo: 3 },
};
export const PREGUNTAS_EXAMEN = 50;
/** La más alta de las notas mínimas publicadas (71, 72 y 75): quien llega aquí pasa con cualquiera. */
export const META = 75;
export const bloquesDe = (lic: Licencia) => Object.keys(REPARTO[lic]) as Bloque[];
export const ITEMS: Item[] = [
  ...SENALES.map((s): Item => ({ id: `s-${s.id}`, t: 'vertical', a: s.c === 'info' ? 'M126' : 'M125', f: 'senal', senal: s.id, otras: s.parecida ?? [] })),
  ...CRUCES.map((c): Item => ({ id: c.id, t: c.t, a: c.a, f: 'cruce', c })),
  ...VELOS.map((v): Item => ({ id: v.id, t: v.t, a: v.a, f: 'velo', v })),
  ...CALLES.map((k): Item => ({ id: k.id, t: k.t, a: k.a, f: 'calle', k })),
  ...[...P1, ...P2, ...P3, ...P4].map((p): Item => ({ id: p.id, t: p.t, a: p.a, lic: p.lic, f: 'texto', img: p.img, raya: p.raya, txt: { es: p.es, en: p.en, ko: p.ko } })),
];
const POR_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const item = (id: string) => POR_ID.get(id)!;
const POR_LIC = Object.fromEntries((['C', 'M', 'B', 'A'] as const).map((l) => [l, ITEMS.filter((i) => REPARTO[l][i.t] && (!i.lic || i.lic.includes(l)))])) as Record<Licencia, Item[]>;
export const itemsDe = (lic: Licencia, t?: Bloque) => (t ? POR_LIC[lic].filter((i) => i.t === t) : POR_LIC[lic]);

/** Memoria de una pregunta: estabilidad y dificultad (FSRS), último día, día en que toca repasar, veces vista, si se acertó la primera vez, si se acertó el último repaso y cuántas seguidas van bien. */
export type Marca = { s: number; d: number; u: number; v: number; n: number; p: 0 | 1; k?: 0 | 1; c?: number };
export type Memoria = Record<string, Marca>;
/** FSRS (ts-fsrs, MIT) calcula cuándo se olvida cada pregunta. Aquí se cuenta por días, no por minutos. */
const plan = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9, maximum_interval: 60 }), fecha = (dia: number) => new Date(dia * 864e5);
const tarjeta = (x: Marca): Card => ({ ...createEmptyCard(fecha(x.u)), stability: x.s, difficulty: x.d, last_review: fecha(x.u), due: fecha(x.v), reps: x.n, state: State.Review });
const seguidas = (x: Marca) => x.c ?? (x.k === undefined ? x.p : x.k * 2);
export function anotar(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  const x = m[id];
  // Acertar otra vez el mismo día no cuenta como saberla más.
  if (x && bien && x.u === hoy) return { ...m, [id]: { ...x, n: x.n + 1, c: seguidas(x) + 1 } };
  const c = plan.next(x ? tarjeta(x) : createEmptyCard(fecha(hoy)), fecha(hoy), bien ? Rating.Good : Rating.Again).card;
  return { ...m, [id]: { s: +c.stability.toFixed(3), d: +c.difficulty.toFixed(3), u: hoy, v: bien ? Math.max(hoy + 1, Math.round(c.due.getTime() / 864e5)) : hoy + 1, n: (x?.n ?? 0) + 1, p: x ? x.p : bien ? 1 : 0, c: bien ? (x ? seguidas(x) : 0) + 1 : 0, ...(x && { k: bien ? 1 as const : 0 as const }) } };
}
const recuerda = (x: Marca, hoy: number) => plan.get_retrievability(tarjeta(x), fecha(Math.max(hoy, x.u) + 1), false);
/** Cada quien olvida a su ritmo: se compara cómo le fue en los repasos con lo que FSRS esperaba (cerca de 0.93 con todo y adivinar). */
const memoriaPropia = (m: Memoria) => { const x = Object.values(m).filter((y) => y.k !== undefined), ok = (x.reduce((s, y) => s + y.k!, 0) + 6 * 0.85) / (x.length + 6); return Math.max(0.4, Math.min(1, (ok - 1 / 3) / 0.6)); };
/** Se da por aprendida si salió bien a la primera o, después de fallarla, dos veces seguidas. */
const aprendida = (x: Marca) => seguidas(x) >= (x.p ? 1 : 2);
export type Nivel = 'nueva' | 'casi' | 'sabida';
/** Cómo va una pregunta. Una aprendida vuelve a "casi" cuando ya toca repasarla y se está olvidando. */
export const nivel = (m: Memoria, id: string, hoy: number): Nivel => { const x = m[id]; return !x ? 'nueva' : aprendida(x) && (x.u >= hoy || plan.get_retrievability(tarjeta(x), fecha(hoy), false) >= 0.8) ? 'sabida' : 'casi'; };
export const cuantasSabe = (m: Memoria, lic: Licencia, hoy: number, t?: Bloque) => itemsDe(lic, t).filter((i) => nivel(m, i.id, hoy) === 'sabida').length;
/** Las que ya se vieron y conviene repasar hoy: falladas, olvidadas o que ya tocan. */
export const porRepasar = (m: Memoria, lic: Licencia, hoy: number) => itemsDe(lic).filter((i) => m[i.id] && (nivel(m, i.id, hoy) === 'casi' || (m[i.id].u < hoy && m[i.id].v <= hoy))).length;
const AL_AZAR = 1 / 3, SABIDA = AL_AZAR + (2 / 3) * 0.9;
/** Probabilidad de acertar, contando un día más de olvido y que se puede adivinar una de tres. Lo que no se ha visto cuenta solo como adivinado. */
const sabe = (x: Marca | undefined, hoy: number, propia: number) => (x ? AL_AZAR + (2 / 3) * recuerda(x, hoy) * propia * (aprendida(x) ? 0.9 : 0.6) : AL_AZAR);
export const probabilidad = (m: Memoria, id: string, hoy: number) => sabe(m[id], hoy, memoriaPropia(m));
/** Puntos del examen que vale, en promedio, cada pregunta de un tema. */
const valor = (lic: Licencia, t: Bloque) => (100 / PREGUNTAS_EXAMEN) * (REPARTO[lic][t]! / itemsDe(lic, t).length);
const VALOR = Object.fromEntries((['C', 'M', 'B', 'A'] as const).map((l) => [l, Object.fromEntries(bloquesDe(l).map((t) => [t, valor(l, t)]))])) as Record<Licencia, Record<Bloque, number>>;
const puntos = (m: Memoria, lic: Licencia, hoy: number) => { const propia = memoriaPropia(m); return itemsDe(lic).reduce((s, i) => s + VALOR[lic][i.t] * sabe(m[i.id], hoy, propia), 0); };
/** Nota que sacaría hoy en un examen armado con estas preguntas, adivinando lo que todavía no ha visto. Es una estimación, no una promesa. */
export const notaEstimada = (m: Memoria, lic: Licencia, hoy: number) => Math.round(puntos(m, lic, hoy));
/** Cuántas preguntas más hay que aprender para llegar a la meta, empezando por las que más valen y adivinando el resto. */
export function faltanParaMeta(m: Memoria, lic: Licencia, hoy: number, meta = META) {
  // Aquí una memorizada siempre vale lo mismo: así la meta no se aleja mientras la persona avanza.
  let p = 0, n = 0; const gana: number[] = [];
  for (const i of itemsDe(lic)) { const v = VALOR[lic][i.t]; if (nivel(m, i.id, hoy) === 'sabida') p += v * SABIDA; else { p += v * AL_AZAR; gana.push(v * (SABIDA - AL_AZAR)); } }
  gana.sort((a, b) => b - a);
  while (p < meta && n < gana.length) p += gana[n++];
  return n;
}

export type Azar = () => number;
export function azar(semilla: number): Azar {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function revolver<T>(x: readonly T[], r: Azar): T[] {
  const y = [...x];
  for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; }
  return y;
}
/** La primera vuelta es fija: enseña todas las formas de contestar y trae varias que casi todos fallan. */
export const PRIMERA = ['s-curvas', 'h3', 'x2', 'w1', 'k1', 's-te', 'e5', 'g4'];
export const LARGO = 8;
/** De las 8, cuántas pueden ser de repaso. Con 5 pasan más personas inventadas que con 2, 3 o 4, y con más ya no mejora (npm run simular). */
export const REPASOS = 5;
const separar = (x: Item[]): Item[] => {
  const y = [...x], z: Item[] = [];
  while (y.length) { const k = y.findIndex((i) => i.t !== z.at(-1)?.t); z.push(y.splice(k < 0 ? 0 : k, 1)[0]); }
  return z;
};
export function armarVuelta(m: Memoria, lic: Licencia, hoy: number, r: Azar, tema?: Bloque, faltan: number | null = null): Item[] {
  if (!tema && !Object.keys(m).length) return PRIMERA.map(item);
  const base = itemsDe(lic, tema);
  // En los últimos dos días antes del examen se repasa lo más flojo aunque todavía no toque.
  const cerca = faltan !== null && faltan >= 0 && faltan <= 2;
  const orden = (x: Item[]) => revolver(x, r).sort((a, b) => recuerda(m[a.id], hoy) - recuerda(m[b.id], hoy));
  // Primero lo que se falló, después lo que toca repasar y al final lo nuevo.
  const fallidas = orden(base.filter((i) => nivel(m, i.id, hoy) === 'casi')), tocan = orden(base.filter((i) => nivel(m, i.id, hoy) === 'sabida' && m[i.id].u < hoy && (cerca || m[i.id].v <= hoy)));
  const nuevas = revolver(base.filter((i) => !m[i.id]), r), sale: Item[] = [];
  const mete = (i?: Item) => { if (i && sale.length < LARGO && !sale.includes(i)) sale.push(i); };
  [...fallidas, ...tocan].slice(0, cerca && !tema ? 7 : REPASOS).forEach(mete);
  if (!tema) {
    // Lo nuevo sale de los temas donde cada pregunta vale más en el examen, dos de cada uno para no cansar.
    const mejores = bloquesDe(lic).sort((a, b) => VALOR[lic][b] - VALOR[lic][a]);
    for (const t of mejores) nuevas.filter((i) => i.t === t).slice(0, 2).forEach(mete);
  }
  nuevas.forEach(mete); fallidas.forEach(mete); tocan.forEach(mete);
  revolver(base, r).sort((a, b) => (m[a.id]?.v ?? 0) - (m[b.id]?.v ?? 0)).forEach(mete);
  return separar(revolver(sale, r));
}
/** Examen de prueba con el mismo reparto por temas que describe la guía de estudio. */
export const armarExamen = (lic: Licencia, r: Azar): Item[] => separar(revolver(bloquesDe(lic).flatMap((t) => revolver(itemsDe(lic, t), r).slice(0, REPARTO[lic][t])), r));

export const numDia = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
export type Racha = { n: number; ultimo: number; mejor: number };
export const sumarDia = (r: Racha, hoy: number): Racha => {
  if (r.ultimo === hoy) return r;
  const n = r.ultimo === hoy - 1 ? r.n + 1 : 1;
  return { n, ultimo: hoy, mejor: Math.max(r.mejor, n) };
};
export const rachaViva = (r: Racha, hoy: number) => (r.ultimo >= hoy - 1 ? r.n : 0);
