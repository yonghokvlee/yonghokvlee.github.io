// La Parrilla: acomodar bultos en el techo de la camioneta. Fila o columna llena, se vacía.
import { barajar, type Rng } from './mazo.ts';

export const LADO = 8, MANO = 3, TANDAS_DIA = 24;
/** Cada bulto: sus cuadros [x, y], qué tan seguido sale y su color (1 a 6). */
export type Bulto = { c: readonly (readonly [number, number])[]; peso: number; color: number };
const b = (dibujo: string, peso: number, color: number): Bulto => ({ c: dibujo.split('/').flatMap((f, y) => [...f].flatMap((k, x) => (k === '#' ? [[x, y] as const] : []))), peso, color });
export const BULTOS: readonly Bulto[] = [
  b('#', 2, 1), b('##', 4, 2), b('#/#', 4, 2), b('###', 5, 3), b('#/#/#', 5, 3), b('####', 3, 4), b('#/#/#/#', 3, 4), b('#####', 1, 5), b('#/#/#/#/#', 1, 5),
  b('##/##', 6, 6), b('###/###', 2, 1), b('##/##/##', 2, 1), b('###/###/###', 0.6, 2),
  b('##/#.', 3, 5), b('##/.#', 3, 5), b('#./##', 3, 5), b('.#/##', 3, 5),
  b('#./#./##', 2, 4), b('.#/.#/##', 2, 4), b('###/#..', 2, 4), b('###/..#', 2, 4),
  b('###/.#.', 2, 3), b('.#./###', 2, 3), b('##./.##', 1, 6), b('.##/##.', 1, 6), b('###/#../#..', 0.6, 2), b('###/..#/..#', 0.6, 2),
];
export type Viaje = { g: number[]; mano: number[]; pts: number; filas: number; combo: number; sin: number; tandas: number; cambios: number };
/** La cadena aguanta: se corta hasta que tres bultos seguidos no vacían nada. La idea es de block-puzzle-engine (ver LICENCIAS.md). */
export const AGUANTA = 3, CADENA_MAX = 5;

export const cabe = (g: readonly number[], p: number, x: number, y: number) => BULTOS[p].c.every(([a, d]) => x + a >= 0 && x + a < LADO && y + d >= 0 && y + d < LADO && !g[(y + d) * LADO + x + a]);
export const hayLugar = (g: readonly number[], p: number) => { for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(g, p, x, y)) return true; return false; };

/** Pone un bulto y quita todo lo que quedó lleno. */
export function acomodar(g: readonly number[], p: number, x: number, y: number) {
  const n = [...g]; for (const [a, d] of BULTOS[p].c) n[(y + d) * LADO + x + a] = BULTOS[p].color;
  const van = new Set<number>(); let filas = 0;
  for (let i = 0; i < LADO; i++) {
    const f = Array.from({ length: LADO }, (_, k) => i * LADO + k), c = Array.from({ length: LADO }, (_, k) => k * LADO + i);
    for (const l of [f, c]) if (l.every((q) => n[q])) { filas++; l.forEach((q) => van.add(q)); }
  }
  return { lleno: n, g: van.size ? n.map((v, i) => (van.has(i) ? 0 : v)) : n, van: [...van], filas };
}
/** Un punto por cuadro. Varias filas de un solo, y seguir la cadena, valen más. */
export const vale = (cuadros: number, filas: number, combo: number) => cuadros + 10 * filas * filas * Math.min(CADENA_MAX, Math.max(1, combo));

const TOTAL = BULTOS.reduce((a, x) => a + x.peso, 0);
function uno(rng: Rng) { let r = rng() * TOTAL; for (let i = 0; i < BULTOS.length; i++) if ((r -= BULTOS[i].peso) < 0) return i; return 0; }
/** ¿Se pueden poner los tres, en algún orden, sin contar con suerte? */
function sePuede(g: readonly number[], mano: readonly number[]): boolean {
  if (!mano.length) return true;
  return mano.some((p, i) => { for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(g, p, x, y)) return sePuede(acomodar(g, p, x, y).g, mano.filter((_, k) => k !== i)); return false; });
}
/** ¿Algún bulto de la mano puede llenar una fila ya mismo? */
const alivia = (g: readonly number[], mano: readonly number[]) => mano.some((p) => { for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(g, p, x, y) && acomodar(g, p, x, y).filas) return true; return false; });
/**
 * Tres bultos nuevos. Siempre se buscan unos que quepan, y con la parrilla cargada, unos que ayuden a vaciarla:
 * que se pierda por cómo se acomodó y no por mala suerte. Entre más lejos va el viaje, menos ayuda hay.
 * A quien todavía no ha pasado de Tecpán (`suave`), los bultos grandes le salen más tarde y la ayuda le dura más.
 */
export function tanda(g: readonly number[], rng: Rng = Math.random, tandas = 0, suave = false): number[] {
  const carga = g.filter(Boolean).length, ayuda = carga > 12 && rng() < Math.max(suave ? 0.85 : 0.5, 1 - tandas / 90);
  let plan: number[] | null = null;
  for (let i = 0; i < 30; i++) {
    const m = Array.from({ length: MANO }, () => uno(rng));
    // Al principio, sin bultos grandes: el primer viaje tiene que rendir.
    if ((tandas < (suave ? 30 : 14) && m.some((p) => BULTOS[p].c.length > 4)) || !sePuede(g, m)) continue;
    if (!ayuda || alivia(g, m)) return m;
    plan ??= m;
  }
  // Si nada cabe con holgura, salen los más chicos.
  return plan ?? [0, 1, 2];
}
/** Una parrilla ya casi llena: con el bulto `p` en el hueco se vacía algo de una vez. Es la forma de enseñar el juego sin explicarlo. */
export function conHueco(rng: Rng, forma = Math.floor(rng() * 3)) {
  const g = Array<number>(LADO * LADO).fill(0), i = Math.floor(rng() * (LADO - 1)), h = Math.floor(rng() * (LADO - 2)), color = () => 1 + Math.floor(rng() * 6);
  // Dos filas con un hueco cuadrado, o una fila o columna con un hueco de tres.
  const lineas = forma === 0 ? [i, i + 1] : [i], hueco = forma === 0 ? 2 : 3, p = [9, 3, 4][forma];
  for (const l of lineas) { let c = color(); for (let k = 0; k < LADO; k++) { if (k % 2 === 0) c = color(); if (k < h || k >= h + hueco) g[forma === 2 ? k * LADO + l : l * LADO + k] = c; } }
  return { g, p };
}
/** Hasta qué récord se reparte suave. */
export const NOVATO = 1500;
/** El primer viaje de la vida: el primer bulto ya tiene su lugar y vacía dos filas. */
export function primerViaje(rng: Rng = Math.random): Viaje {
  const { g, p } = conHueco(rng, 0); return { ...nuevoViaje([1, p, 3]), g };
}
/** La carga del día: a todos les toca la misma parrilla y los mismos bultos en el mismo orden. Los grandes salen hasta después. */
export function cargaDelDia(rng: Rng) {
  const { g, p } = conHueco(rng), chico = (): number => { const q = uno(rng); return BULTOS[q].c.length > 4 ? chico() : q; };
  const manos = Array.from({ length: TANDAS_DIA }, (_, n) => (n === 0 ? barajar([p, chico(), chico()], rng) : Array.from({ length: MANO }, () => (n < 8 ? chico() : uno(rng)))));
  return { v: { ...nuevoViaje(manos[0]), g } as Viaje, manos };
}

/** Estrellas de la carga del día: dos es lo de alguien torpe, tres sale cuatro de cada diez días a alguien normal y casi siempre a alguien con maña (medido con las 36 personas de prueba en 24 cargas). */
export const ESTRELLAS_CARGA = [0, 420, 800];
export const estrellasCarga = (pts: number) => ESTRELLAS_CARGA.filter((x) => pts >= x).length;

/**
 * Cómo quedó la carga del día contra las anteriores: la mejor de siempre o la mejor de la semana.
 * La de la semana empieza de cero cada lunes, así quien juega tranquilo también tiene algo que ganar.
 */
export function marcaCarga(pts: number, siempre: number, d: { semana: number; mejorSemana: number }, semana: number) {
  const antes = d.semana === semana ? d.mejorSemana : 0;
  return { marca: siempre > 0 && pts > siempre ? 'siempre' as const : antes > 0 && pts > antes ? 'semana' as const : null, semana, mejorSemana: Math.max(antes, pts) };
}
export const nuevoViaje = (mano: number[], regalos = 0): Viaje => ({ g: Array(LADO * LADO).fill(0), mano, pts: 0, filas: 0, combo: 0, sin: 0, tandas: 1, cambios: 1 + regalos });
export const acabado = (v: Viaje) => v.mano.every((p) => p < 0) || v.mano.every((p) => p < 0 || !hayLugar(v.g, p));

/** Una jugada completa. `repartir` da los tres que siguen, o null si ya no hay más. */
export function jugar(v: Viaje, i: number, x: number, y: number, repartir: (g: number[], tandas: number) => number[] | null) {
  const p = v.mano[i]; if (p === undefined || p < 0 || !cabe(v.g, p, x, y)) return null;
  const r = acomodar(v.g, p, x, y), sin = r.filas ? 0 : v.sin + 1, combo = r.filas ? v.combo + 1 : sin >= AGUANTA ? 0 : v.combo, gana = vale(BULTOS[p].c.length, r.filas, combo);
  let mano = v.mano.map((q, k) => (k === i ? -1 : q)), tandas = v.tandas;
  if (mano.every((q) => q < 0)) { const m = repartir(r.g, tandas); if (m) { mano = m; tandas++; } }
  return { v: { g: r.g, mano, pts: v.pts + gana, filas: v.filas + r.filas, combo, sin, tandas, cambios: v.cambios } as Viaje, lleno: r.lleno, van: r.van, filas: r.filas, gana };
}

/** Una vez por viaje, Chepe cambia los bultos por otros tres que sí ayudan. */
export function cambiar(v: Viaje, rng: Rng = Math.random): Viaje {
  if (v.cambios <= 0) return v;
  let mano = [0, 0, 0];
  for (let i = 0; i < 60; i++) { const m = Array.from({ length: MANO }, () => uno(rng)); if (sePuede(v.g, m) && alivia(v.g, m)) { mano = m; break; } }
  return { ...v, mano, cambios: v.cambios - 1 };
}

/** La ruta por la Interamericana, de la capital a la frontera: a cuántos puntos se llega a cada parada. */
export const PARADAS = [
  { t: 'Ciudad de Guatemala', pts: 0 }, { t: 'Mixco', pts: 60 }, { t: 'San Lucas', pts: 180 }, { t: 'Sumpango', pts: 400 }, { t: 'El Tejar', pts: 650 }, { t: 'Chimaltenango', pts: 1000 },
  { t: 'Tecpán', pts: 1500 }, { t: 'Los Encuentros', pts: 2200 }, { t: 'Nahualá', pts: 3200 }, { t: 'Cuatro Caminos', pts: 4800 }, { t: 'Huehuetenango', pts: 7500 }, { t: 'La Mesilla', pts: 12000 },
];
export const parada = (pts: number) => PARADAS.findLastIndex((p) => pts >= p.pts);

/** Lo guardado se lee con desconfianza: si no tiene la forma correcta, se empieza de nuevo. */
export function leerViaje(s: string): Viaje | null {
  try {
    const v = { sin: 0, ...JSON.parse(s) } as Viaje, n = (x: unknown) => typeof x === 'number' && Number.isInteger(x) && x >= 0;
    const bien = Array.isArray(v.g) && v.g.length === LADO * LADO && v.g.every((x) => n(x) && x <= 6) && Array.isArray(v.mano) && v.mano.length === MANO && v.mano.every((p) => p === -1 || (n(p) && p < BULTOS.length)) && [v.pts, v.filas, v.combo, v.sin, v.tandas, v.cambios].every(n);
    return bien ? v : null;
  } catch { return null; }
}
