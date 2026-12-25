import { FIJAS, ITEMS, POR_ID, type Item } from '../data/banco.ts';
import { subtemaDe } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { mezclar, type Azar } from './azar.ts';

/** c: caja 0-5, v: día en que toca repasar, n: veces vista. */
export type Ficha = { c: number; v: number; n: number; /** Se falló y todavía no se ha acertado sin ayuda. */ e?: 1; /** Cómo le fue la primera vez que la vio. */ p?: 0 | 1 };
export type Memoria = Record<string, Ficha>;
/** Días hasta el repaso según la caja: cada acierto aleja más la pregunta. */
export const ESPERA = [1, 1, 3, 7, 16, 35];
export const POR_SUBIDA = 12;
const SUB = new Map(ITEMS.map((i) => [i.id, `${i.m}-${i.t}-${subtemaDe(i) ?? ''}`]));
/** Empujón a los subtemas de la guía que nunca se han visto: la lista de la primera pantalla se llena antes. */
const SIN_VER = 0.8;
/** Cada cuántas preguntas vuelven las falladas dentro de la misma subida. */
export const CADA = 4;
/** Hasta cuánto de la subida pueden ser repasos. Con menos, lo aprendido se olvidaba antes de volver a verlo (ronda 7). */
const RETA = 60, TOPE = 0.88, REPASOS = 0.7, SUAVE = 0.75, FUERZA = 3;

export function responder(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  const f = m[id] ?? { c: 0, v: 0, n: 0 };
  // Acertar algo por primera vez cuenta como que ya lo sabía a medias; fallar baja una caja, nunca todo el avance.
  const c = bien ? Math.min(5, f.n ? f.c + 1 : 2) : Math.max(0, f.c - 1);
  return { ...m, [id]: { c, v: hoy + ESPERA[c], n: f.n + 1, ...(f.n ? (f.p === undefined ? {} : { p: f.p }) : { p: bien ? 1 as const : 0 as const }), ...(bien ? {} : { e: 1 as const }) } };
}
const VALE = [0, 0.3, 0.55, 0.8, 1, 1];
/** Preguntas dominadas que hacen falta para dar por subido un tema. */
export const META = 14;
export function dominio(m: Memoria, mat: Materia, t: number): number {
  let s = 0, n = 0;
  for (const i of ITEMS) if (i.m === mat && i.t === t) { n++; const f = m[i.id]; if (f) s += VALE[f.c]; }
  return Math.min(1, s / Math.min(n, Math.max(META, 0.45 * n)));
}
/** Metros subidos: cada tema pesa lo que pesa en la guía oficial. */
export function altura(m: Memoria, mat: Materia): number {
  const { pesos, metros } = MATERIAS[mat], total = pesos.reduce((a, b) => a + b, 0);
  return Math.round(metros * pesos.reduce((a, p, t) => a + (p / total) * dominio(m, mat, t), 0));
}

/** Qué tan firme está un tema según lo respondido: 0.4 mientras no se sabe nada, y se mueve con cada respuesta. */
function nivel(m: Memoria, mat: Materia, t: number): { visto: number; nivel: number } {
  let n = 0, s = 0;
  for (const i of ITEMS) if (i.m === mat && i.t === t) { const f = m[i.id]; if (f) { n++; s += f.c >= 2 ? 1 : 0; } }
  return { visto: n, nivel: (s + 0.8) / (n + 2) };
}

/** Las preguntas de hoy: primero lo que toca repasar y luego lo nuevo, empezando por los temas más flojos. */
export function armar(m: Memoria, mats: Materia[], hoy: number, r: Azar, cuantas = POR_SUBIDA, /** Subtemas por donde conviene empezar. */ foco3: Set<string> = new Set()): string[] {
  // Quien vuelve después de una semana o más empieza por lo que mejor sabía: regresar y fallar casi todo desanima (ronda 16).
  let ultimo = -Infinity; for (const f of Object.values(m)) ultimo = Math.max(ultimo, f.v - ESPERA[f.c]);
  const vuelve = hoy - ultimo >= 7 ? -1 : 1;
  const toca = mezclar(ITEMS.filter((i) => mats.includes(i.m) && m[i.id] && m[i.id].v <= hoy), r).sort((a, b) => vuelve * (m[a.id].c - m[b.id].c));
  // Mientras haya temas sin ver, los repasos dejan más lugar: con cinco pruebas o pocos días por semana, si no, tardaban más de 14 días en salir todos (ronda 9).
  const faltan = mats.some((x) => MATERIAS[x].temas.some((_, t) => !ITEMS.some((i) => i.m === x && i.t === t && m[i.id])));
  let vio = 0, sabe = 0; for (const i of ITEMS) if (mats.includes(i.m) && m[i.id]) { vio++; if (m[i.id].c >= 2) sabe++; }
  const elegidas: Item[] = toca.slice(0, Math.floor(cuantas * (faltan ? 0.4 : REPASOS)));
  const veces: Record<string, number> = {}, deMat: Record<string, number> = {};
  const clave = (i: Item) => `${i.m}-${i.t}`;
  const vistos = new Set(Object.keys(m).map((id) => SUB.get(id)));
  const sumar = (i: Item) => { vistos.add(SUB.get(i.id)); veces[SUB.get(i.id)!] = (veces[SUB.get(i.id)!] ?? 0) + 1; veces[clave(i)] = (veces[clave(i)] ?? 0) + 1; deMat[i.m] = (deMat[i.m] ?? 0) + 1; };
  elegidas.forEach(sumar);
  const nuevas = mezclar(ITEMS.filter((i) => mats.includes(i.m) && !m[i.id]), r), temas = new Map<string, { visto: number; nivel: number; peso: number }>();
  for (const mat of mats) { const { pesos } = MATERIAS[mat], prom = pesos.reduce((a, b) => a + b, 0) / pesos.length; pesos.forEach((p, t) => temas.set(`${mat}-${t}`, { ...nivel(m, mat, t), peso: p / prom })); }
  // Si en general se falla mucho, lo nuevo sale más suave hasta agarrar confianza (ronda 11).
  const suave = vio >= 12 ? Math.max(0, SUAVE - sabe / vio) * FUERZA : 0;
  // Y quien ya domina casi todo después de semanas recibe lo más difícil: si no, a los cuatro meses acertaba más de 9 de cada 10 y se aburría (ronda 13).
  const reta = vio >= RETA && sabe / vio > TOPE ? 3 : 0;
  // Quien va bien se concentra en lo que más pesa en la prueba; a quien le cuesta, eso le juntaba demasiadas difíciles (ronda 15).
  const foco = suave ? 1 : 1.6;
  // La primera subida abre con tres muy fáciles: empezar ganando invita a seguir (ronda 18).
  if (!vio) for (const i of nuevas.filter((x) => x.facil).slice(0, 3)) { nuevas.splice(nuevas.indexOf(i), 1); elegidas.push(i); sumar(i); }
  const peso = (i: Item) => {
    const k = clave(i), { visto, nivel: n, peso: p } = temas.get(k)!, ya = veces[k] ?? 0;
    // 1) Un tema que nunca se ha visto va primero. 2) Luego los flojos que más pesan. 3) La dificultad sigue a la persona: ni regalado ni imposible.
    return (visto + ya === 0 ? 3 : 0) + (vistos.has(SUB.get(i.id)) || SUB.get(i.id)!.endsWith('-') ? 0 : SIN_VER) + (foco3.has(SUB.get(i.id)!) ? 4 - 1.2 * (veces[SUB.get(i.id)!] ?? 0) : 0) + 3 * (1 - n) * p ** foco - (suave ? 0.7 : 0.4) * ya - 0.25 * (deMat[i.m] ?? 0) - 0.6 * Math.abs(i.d - (0.3 + 2.2 * n + reta * Math.max(0, n - 0.8) - suave));
  };
  while (elegidas.length < cuantas && nuevas.length) {
    let b = 0, mejor = -Infinity;
    nuevas.forEach((i, k) => { const p = peso(i); if (p > mejor) { mejor = p; b = k; } });
    const [i] = nuevas.splice(b, 1); elegidas.push(i); sumar(i);
  }
  // Si ya no hay nuevas, siguen los repasos pendientes, luego las de cálculo (salen con otros números, así que no se repiten) y al final lo que vence más pronto (ronda 22).
  if (elegidas.length < cuantas) {
    const ya = new Set(elegidas.map((i) => i.id));
    const resto = [...toca.filter((i) => !ya.has(i.id)), ...ITEMS.filter((i) => mats.includes(i.m) && m[i.id] && m[i.id].v > hoy && !ya.has(i.id)).sort((a, b) => +!!b.calc - +!!a.calc || m[a.id].v - m[b.id].v)];
    elegidas.push(...resto.slice(0, cuantas - elegidas.length));
  }
  const orden = mezclar(elegidas, r).sort((a, b) => a.d - b.d || (vio ? 0 : +!!b.facil - +!!a.facil));
  // Nunca más de dos seguidas del mismo tema si hay otra que poner: se sentía repetitivo (ronda 31).
  for (let k = 2; k < orden.length; k++) if (clave(orden[k]) === clave(orden[k - 1]) && clave(orden[k]) === clave(orden[k - 2])) { const j = orden.findIndex((x, n) => n > k && clave(x) !== clave(orden[k])); if (j > 0) orden.splice(k, 0, ...orden.splice(j, 1)); }
  return orden.map((i) => i.id);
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
/** Simulacro: cada tema con el peso de la guía, sin repetir. */
export function simulacro(mat: Materia, r: Azar, cuantas = 20): string[] {
  const { pesos } = MATERIAS[mat], total = pesos.reduce((a, b) => a + b, 0), cupo = pesos.map((p) => Math.floor((p / total) * cuantas));
  const falta = pesos.map((p, t) => ({ t, r: (p / total) * cuantas - cupo[t] })).sort((a, b) => b.r - a.r);
  for (let i = 0; cupo.reduce((a, b) => a + b, 0) < cuantas; i++) cupo[falta[i].t]++;
  return cupo.flatMap((n, t) => mezclar(ITEMS.filter((i) => i.m === mat && i.t === t), r).slice(0, n).map((i) => i.id));
}
/** Cortas, para la ráfaga: se leen de un vistazo. */
export const CORTAS = FIJAS.filter((p) => !p.l && p.q.length <= 75 && [p.ok, ...p.no].every((o) => o.length <= 24)).map((p) => p.id);
export const existe = (id: string) => POR_ID.has(id);
