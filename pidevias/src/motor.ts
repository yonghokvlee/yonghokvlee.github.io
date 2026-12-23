import { type Card, createEmptyCard, fsrs, Rating, State } from 'ts-fsrs';
import { P1 } from './data/preguntas1.ts';
import { P2 } from './data/preguntas2.ts';
import { P3 } from './data/preguntas3.ts';
import { CALLES, CRUCES, VELOS } from './data/cruces.ts';
import { SENALES } from './data/senales.ts';
import type { Item, Licencia, Tema } from './data/tipos.ts';

export const TEMAS: Tema[] = ['senales', 'cruces', 'velocidad', 'rebasar', 'parqueo', 'luces', 'personas', 'papeles', 'carro'];
export const ITEMS: Item[] = [
  ...SENALES.flatMap((s): Item[] => [false, true].map((alReves) => ({ id: `${alReves ? 'r' : 's'}-${s.id}`, t: 'senales', a: s.c === 'regla' ? 'M125' : s.c === 'peligro' ? 'M125' : 'M126', f: 'senal', senal: s.id, otras: s.parecida ?? [], alReves }))),
  ...CRUCES.map((c): Item => ({ id: c.id, t: c.t, a: c.a, f: 'cruce', c })),
  ...VELOS.map((v): Item => ({ id: v.id, t: v.t, a: v.a, f: 'velo', v })),
  ...CALLES.map((k): Item => ({ id: k.id, t: k.t, a: k.a, f: 'calle', k })),
  ...[...P1, ...P2, ...P3].map((p): Item => ({ id: p.id, t: p.t, a: p.a, lic: p.lic, f: 'texto', img: p.img, txt: { es: p.es, en: p.en, ko: p.ko } })),
];
const POR_ID = new Map(ITEMS.map((i) => [i.id, i]));
export const item = (id: string) => POR_ID.get(id)!;
export const itemsDe = (lic: Licencia) => ITEMS.filter((i) => !i.lic || i.lic === lic);

/** Memoria de una pregunta: estabilidad y dificultad (FSRS), último día, día en que toca repasar, veces vista, si se acertó la primera vez y si se acertó el último repaso. */
export type Marca = { s: number; d: number; u: number; v: number; n: number; p: 0 | 1; k?: 0 | 1 };
export type Memoria = Record<string, Marca>;
/** FSRS (ts-fsrs, MIT) calcula cuándo se olvida cada pregunta. Aquí se cuenta por días, no por minutos. */
const plan = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9, maximum_interval: 60 }), fecha = (dia: number) => new Date(dia * 864e5);
const tarjeta = (x: Marca): Card => ({ ...createEmptyCard(fecha(x.u)), stability: x.s, difficulty: x.d, last_review: fecha(x.u), due: fecha(x.v), reps: x.n, state: State.Review });
export function anotar(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  const x = m[id];
  // Acertar otra vez el mismo día no cuenta como saberla más.
  if (x && bien && x.u === hoy) return { ...m, [id]: { ...x, n: x.n + 1 } };
  const c = plan.next(x ? tarjeta(x) : createEmptyCard(fecha(hoy)), fecha(hoy), bien ? Rating.Good : Rating.Again).card;
  return { ...m, [id]: { s: +c.stability.toFixed(3), d: +c.difficulty.toFixed(3), u: hoy, v: bien ? Math.max(hoy + 1, Math.round(c.due.getTime() / 864e5)) : hoy + 1, n: (x?.n ?? 0) + 1, p: x ? x.p : bien ? 1 : 0, ...(x && { k: bien ? 1 as const : 0 as const }) } };
}
const recuerda = (x: Marca, hoy: number) => plan.get_retrievability(tarjeta(x), fecha(Math.max(hoy, x.u) + 1), false);
/** Cada quien olvida a su ritmo: se compara cómo le fue en los repasos con lo que FSRS esperaba (cerca de 0.93 con todo y adivinar). */
const memoriaPropia = (m: Memoria) => { const x = Object.values(m).filter((y) => y.k !== undefined), ok = (x.reduce((s, y) => s + y.k!, 0) + 6 * 0.85) / (x.length + 6); return Math.max(0.4, Math.min(1, (ok - 1 / 3) / 0.6)); };
/** Probabilidad de acertar una pregunta ya vista, contando un día más de olvido y que se puede adivinar una de tres. */
const sabe = (x: Marca, hoy: number, propia: number) => 1 / 3 + (2 / 3) * recuerda(x, hoy) * (x.n > 1 ? 0.9 * propia : x.p ? 0.9 * propia : 0.72 * propia);
export const probabilidad = (m: Memoria, id: string, hoy: number) => sabe(m[id], hoy, memoriaPropia(m));
const primeras = (x: Marca[]) => x.reduce((s, m) => s + (m.p ?? 0), 0);
/** Lo no visto se calcula con los aciertos a la primera: con pocas respuestas pesa más la suposición (0.55, supuesta y no medida con gente real), para que la nota no salte los primeros días. */
const general = (m: Memoria) => { const x = Object.values(m); return (primeras(x) + 24 * 0.55) / (x.length + 24); };
/** De 0 a 1: qué tanto se domina un tema. */
export function dominio(m: Memoria, t: Tema, lic: Licencia, hoy: number) {
  const del = itemsDe(lic).filter((i) => i.t === t), vistas = del.filter((i) => m[i.id]).map((i) => m[i.id]), g = general(m), propia = memoriaPropia(m);
  const nuevo = (primeras(vistas) + 8 * g) / (vistas.length + 8);
  return (vistas.reduce((s, x) => s + sabe(x, hoy, propia), 0) + nuevo * (del.length - vistas.length)) / del.length;
}
/** Nota que la persona sacaría hoy, según lo que ha contestado aquí. Es una estimación, no una promesa. */
export const notaEstimada = (m: Memoria, lic: Licencia, hoy: number) => Math.round((100 * TEMAS.reduce((s, t) => s + dominio(m, t, lic, hoy), 0)) / TEMAS.length);
export const NOTA_MINIMA: Record<Licencia, number> = { C: 72, M: 72, B: 75 };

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
/** La primera vuelta es fija: enseña todas las formas de jugar y trae dos que casi todos fallan. */
export const PRIMERA = ['x1', 's-curvas', 'x2', 'k1', 'g4', 'q1', 's-te', 'x9'];
export const LARGO = 8;
const separar = (x: Item[]): Item[] => {
  const y = [...x], z: Item[] = [];
  while (y.length) { const k = y.findIndex((i) => i.t !== z.at(-1)?.t); z.push(y.splice(k < 0 ? 0 : k, 1)[0]); }
  return z;
};
export function armarVuelta(m: Memoria, lic: Licencia, hoy: number, r: Azar, tema?: Tema, faltan: number | null = null): Item[] {
  if (!tema && !Object.keys(m).length) return PRIMERA.map(item);
  const base = itemsDe(lic).filter((i) => !tema || i.t === tema);
  // En los últimos dos días antes del examen se repasa lo más flojo aunque todavía no toque.
  const cerca = faltan !== null && faltan >= 0 && faltan <= 2;
  const tocan = revolver(base.filter((i) => m[i.id] && m[i.id].u < hoy && (cerca || m[i.id].v <= hoy)), r).sort((a, b) => recuerda(m[a.id], hoy) - recuerda(m[b.id], hoy));
  const nuevas = revolver(base.filter((i) => !m[i.id]), r);
  const sale: Item[] = tocan.slice(0, tema ? LARGO : cerca ? 7 : 5);
  const mete = (i?: Item) => { if (i && sale.length < LARGO && !sale.includes(i)) sale.push(i); };
  if (!tema) {
    // Siempre hay algo para tocar, no solo para leer.
    if (!sale.some((i) => i.f === 'cruce')) mete(nuevas.find((i) => i.f === 'cruce'));
    if (!sale.some((i) => i.f === 'velo' || i.f === 'calle')) mete(nuevas.find((i) => i.f === 'velo' || i.f === 'calle'));
    // Lo nuevo sale del tema que va más flojo.
    const flojos = [...TEMAS].sort((a, b) => dominio(m, a, lic, hoy) - dominio(m, b, lic, hoy) || r() - 0.5);
    for (let vueltas = 0; vueltas < 4 && sale.length < LARGO; vueltas++) for (const t of flojos) mete(nuevas.find((i) => i.t === t && !sale.includes(i)));
  }
  nuevas.forEach(mete); tocan.forEach(mete);
  revolver(base, r).sort((a, b) => (m[a.id]?.v ?? 0) - (m[b.id]?.v ?? 0)).forEach(mete);
  return separar(revolver(sale, r));
}
export const PREGUNTAS_EXAMEN = 25;
/** Reparte las preguntas entre todos los temas. El Departamento de Tránsito no publica cómo las reparte el examen real. */
export function armarExamen(lic: Licencia, r: Azar, cuantas = PREGUNTAS_EXAMEN): Item[] {
  const grupos = TEMAS.map((t) => { const g = revolver(itemsDe(lic).filter((i) => i.t === t), r), ya = new Set<string>(); return g.filter((i) => i.f !== 'senal' || (!ya.has(i.senal) && ya.add(i.senal))); });
  const sale: Item[] = [];
  for (let k = 0; sale.length < cuantas; k++) for (const g of revolver(grupos, r)) if (g[k] && sale.length < cuantas) sale.push(g[k]);
  return separar(revolver(sale, r));
}

export const numDia = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
export type Racha = { n: number; ultimo: number; mejor: number };
export const sumarDia = (r: Racha, hoy: number): Racha => {
  if (r.ultimo === hoy) return r;
  const n = r.ultimo === hoy - 1 ? r.n + 1 : 1;
  return { n, ultimo: hoy, mejor: Math.max(r.mejor, n) };
};
export const rachaViva = (r: Racha, hoy: number) => (r.ultimo >= hoy - 1 ? r.n : 0);
