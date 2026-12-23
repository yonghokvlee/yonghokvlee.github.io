import { figuraDe } from './semana.ts';
import { barajar, type Rng } from './mazo.ts';
import { conSemilla, semanaDe } from './reto.ts';

/** ¡Suban, suban!: cada quien se sube a la camioneta de su color. Quien no puede, espera en la parada, que tiene pocos lugares. */
export const ASIENTOS = 3, LUGARES = 5, VACIO = -1, CANASTO = -2;
export type Nivel = { C: number; g: number[]; buses: number[]; tapados: number[]; dificil: boolean };
/** `g` es la fila (color, VACIO o CANASTO); `w` es la parada, y guarda de qué casilla vino cada quien. */
export type Estado = { g: number[]; w: number[]; b: number; s: number };
export type Paso = { q: 'sube' | 'espera'; i: number; b: number; s: number; h: number };

export const empezar = (n: Nivel, silla = 0): Estado => ({ g: [...n.g], w: Array(LUGARES + silla).fill(VACIO), b: 0, s: 0 });
/** De qué casilla se llega a cada una entrando por arriba. -2: no hay paso; -1: es la primera fila. */
export function pasos(g: readonly number[], C: number): number[] {
  const de = Array<number>(g.length).fill(-2), q: number[] = [];
  for (let x = 0; x < C; x++) if (g[x] !== CANASTO) { de[x] = -1; q.push(x); }
  for (let k = 0; k < q.length; k++) {
    const i = q[k], x = i % C; if (g[i] !== VACIO) continue;
    for (const j of [i - C, i + C, x ? i - 1 : -1, x < C - 1 ? i + 1 : -1]) if (j >= 0 && j < g.length && de[j] === -2 && g[j] !== CANASTO) { de[j] = i; q.push(j); }
  }
  return de;
}
export const conPaso = (n: Nivel, e: Estado) => { const d = pasos(e.g, n.C); return e.g.flatMap((c, i) => (c >= 0 && d[i] !== -2 ? [i] : [])); };
export const gano = (n: Nivel, e: Estado) => e.b >= n.buses.length;
/** Una jugada. Devuelve null si la persona no tiene paso o ya no cabe en la parada. */
export function tocar(n: Nivel, e: Estado, i: number): { e: Estado; pasos: Paso[] } | null {
  if (!(e.g[i] >= 0) || pasos(e.g, n.C)[i] === -2) return null;
  const x: Estado = { g: [...e.g], w: [...e.w], b: e.b, s: e.s }, p: Paso[] = [];
  if (e.g[i] === n.buses[x.b]) { p.push({ q: 'sube', i, b: x.b, s: x.s, h: -1 }); x.s++; } else { const h = x.w.indexOf(VACIO); if (h < 0) return null; x.w[h] = i; p.push({ q: 'espera', i, b: -1, s: -1, h }); }
  x.g[i] = VACIO;
  // Llena, arranca; y de la parada se suben solos los que iban en la que sigue.
  while (x.s === ASIENTOS) {
    x.b++; x.s = 0;
    for (let h = 0; h < x.w.length && x.s < ASIENTOS; h++) if (x.w[h] >= 0 && n.g[x.w[h]] === n.buses[x.b]) { p.push({ q: 'sube', i: x.w[h], b: x.b, s: x.s, h }); x.w[h] = VACIO; x.s++; }
  }
  return { e: x, pasos: p };
}
export const atorado = (n: Nivel, e: Estado) => !gano(n, e) && !e.w.includes(VACIO) && !conPaso(n, e).some((i) => e.g[i] === n.buses[e.b]);
/** Una lista de toques que gana, o null. Quien ya puede subirse siempre se sube primero: nunca estorba. */
export function solucion(n: Nivel, desde: Estado = empezar(n), tope = 4000): number[] | null {
  const ya = new Set<string>(); let vueltas = 0;
  const f = (e: Estado, r: number[]): number[] | null => {
    if (gano(n, e)) return r;
    const k = `${e.g.join()}|${e.w.map((i) => (i < 0 ? -1 : n.g[i])).sort().join()}|${e.b}${e.s}`;
    if (ya.has(k) || vueltas++ > tope) return null; ya.add(k);
    const l = conPaso(n, e), si = l.find((i) => e.g[i] === n.buses[e.b]);
    for (const i of si === undefined ? l : [si]) { const x = tocar(n, e, i), y = x && f(x.e, [...r, i]); if (y) return y; }
    return null;
  };
  return f(desde, []);
}
/** Cada cuánto gana quien sube a los que puede y con los demás no piensa: así se mide qué tan difícil es. */
export function aciegas(n: Nivel, rng: Rng, veces = 24): number {
  let g = 0;
  for (let z = 0; z < veces; z++) {
    let e = empezar(n);
    while (!gano(n, e)) { const l = conPaso(n, e), si = l.find((i) => e.g[i] === n.buses[e.b]), x = tocar(n, e, si ?? l[Math.floor(rng() * l.length)]); if (!x) break; e = x.e; }
    if (gano(n, e)) g++;
  }
  return g / veces;
}

type Molde = { C: number; F: number; colores: number; meta: number; canastos?: number; tapados?: number; forma?: string };
/** Los primeros diez enseñan una cosa a la vez; después, cada cinco viene uno difícil. */
const MOLDES: Molde[] = [
  { C: 3, F: 2, colores: 2, meta: 1 }, { C: 4, F: 3, colores: 3, meta: 0.95 }, { C: 4, F: 3, colores: 4, meta: 0.85 }, { C: 5, F: 3, colores: 4, meta: 0.7 }, { C: 5, F: 4, colores: 4, meta: 0.5 },
  { C: 5, F: 4, colores: 4, meta: 0.75, canastos: 2 }, { C: 5, F: 4, colores: 5, meta: 0.5, canastos: 2 }, { C: 6, F: 4, colores: 5, meta: 0.4, canastos: 3 }, { C: 5, F: 4, colores: 4, meta: 0.7, tapados: 4 }, { C: 6, F: 4, colores: 5, meta: 0.2, tapados: 5 },
];
export function moldeDe(k: number): Molde {
  if (k < MOLDES.length) return MOLDES[k];
  const r = conSemilla(k * 31 + 7), v = k % 5;
  return { C: 6, F: v === 0 ? 4 : r() < 0.5 ? 4 : 5, colores: v === 0 ? 5 : r() < 0.5 ? 5 : 6, meta: [0.55, 0.4, 0.3, 0.25, 0.08][v], canastos: r() < 0.5 ? 1 + Math.floor(r() * 4) : 0, tapados: r() < 0.5 ? 3 + Math.floor(r() * 5) : 0 };
}
function armarUno({ C, F, colores, canastos = 0, tapados = 0, forma, meta }: Molde, rng: Rng): Nivel {
  const libres = [...Array(C * F).keys()].filter((i) => !forma || forma[i] === 'X'), quietos = new Set(barajar(libres.filter((i) => i >= C && i < C * (F - 1)), rng).slice(0, canastos));
  const sitios = libres.filter((i) => !quietos.has(i)), grupos = Math.floor(sitios.length / ASIENTOS);
  const buses = barajar(Array.from({ length: grupos }, (_, i) => i % colores), rng), gente = barajar(buses.flatMap((c) => Array<number>(ASIENTOS).fill(c)), rng);
  const g = Array<number>(C * F).fill(VACIO); quietos.forEach((i) => { g[i] = CANASTO; }); gente.forEach((c, k) => { g[sitios[k]] = c; });
  return { C, g, buses, dificil: meta <= 0.12, tapados: barajar(sitios.slice(0, gente.length).filter((i) => i >= C), rng).slice(0, tapados) };
}
/** Prueba varias y se queda con la que mejor le atina a la dificultad. Todas tienen solución. */
function escoger(m: Molde, semilla: number, intentos: number): Nivel {
  let mejor: Nivel | null = null, d = 9;
  for (let s = 0; s < intentos || !mejor; s++) {
    const r = conSemilla(semilla * 1009 + s), n = armarUno(m, r); if (!solucion(n, undefined, s > 200 ? 9000 : 1500)) continue;
    const q = Math.abs(aciegas(n, r) - m.meta); if (q < d) { d = q; mejor = n; } if (d < 0.05) break;
  }
  return mejor!;
}
const hechos = new Map<string, Nivel>();
/** `n12` es el nivel 13; `d5`, el rompecabezas del día 5, y `x5` su versión difícil. Siempre sale el mismo para todos. */
export function nivelDe(clave: string): Nivel {
  const ya = hechos.get(clave); if (ya) return ya;
  const num = Number(clave.slice(1)), forma = clave[0] === 'd' ? figuraDe(semanaDe(num)).fila : undefined;
  const n = clave[0] === 'n' ? escoger(moldeDe(num), num + 1, 24)
    : clave[0] === 'x' ? escoger({ C: 6, F: 5, colores: 6, meta: 0.05, canastos: 3 }, num * 2 + 90001, 24)
    : escoger({ C: forma ? 7 : 6, F: forma ? 5 : 4, colores: 5, meta: 0.5, forma }, num * 2 + 50000, 24);
  hechos.set(clave, n); return n;
}

/** Lo que se guarda: qué nivel, los toques en orden, cuántas veces se regresó y si se puso un lugar más. */
export type Partida = { k: string; t: number[]; u: number; s: 0 | 1 };
export const nueva = (k: string): Partida => ({ k, t: [], u: 0, s: 0 });
export function repetir(n: Nivel, p: Partida): Estado | null {
  let e = empezar(n, p.s);
  for (const i of p.t) { const x = tocar(n, e, i); if (!x) return null; e = x.e; }
  return e;
}
export function leerPartida(txt: string, k: string): Partida {
  try {
    const p = JSON.parse(txt) as Partida;
    if (p.k === k && Array.isArray(p.t) && p.t.every(Number.isInteger) && Number.isInteger(p.u) && p.u >= 0 && (p.s === 0 || p.s === 1) && repetir(nivelDe(k), p)) return p;
  } catch { /* se empieza de nuevo */ }
  return nueva(k);
}
/** Tres estrellas sin regresar ninguna jugada, dos con una o dos. */
export const estrellasDe = (p: Partida) => (p.u === 0 ? 3 : p.u <= 2 ? 2 : 1);
