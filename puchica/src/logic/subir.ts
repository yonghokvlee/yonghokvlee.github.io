import { barajar, type Rng } from './mazo.ts';
import { conSemilla, semanaDe } from './reto.ts';
import { SEMILLAS } from '../data/semillas.ts';
import { figuraDe, TODAS, type Figura } from './semana.ts';

/** ¡Suban, suban!: se llama una camioneta y todos los de su color que tengan paso corren a subirse.
 * Cuando unos se van, dejan pasar a otros: una sola llamada puede llenar varias. */
export const VACIO = -1, CANASTO = -2, BAHIAS = 4;
export type Bus = { c: number; n: number };
/** `mejor` es cuántas camionetas pueden salir juntas, hasta tres: con eso se gana la tercera estrella. */
export type Nivel = { C: number; g: number[]; filas: Bus[][]; dificil: boolean; mejor: number };
export type Parada = (Bus & { van: number; id: number }) | null;
/** `g` es la gente (color, VACIO o CANASTO); `p` son los lugares de la calle; `k`, cuántas han salido de cada fila. */
export type Estado = { g: number[]; p: Parada[]; k: number[]; id: number };
/** `r` es la vuelta: lo de una misma vuelta pasa al mismo tiempo. */
export type Paso = { q: 'sube'; r: number; i: number; h: number; camino: number[] } | { q: 'sale'; r: number; h: number; cadena: number };

export const empezar = (n: Nivel, extra = 0): Estado => ({ g: [...n.g], p: Array(BAHIAS + extra).fill(null), k: n.filas.map(() => 0), id: 0 });
export const gano = (e: Estado) => e.g.every((c) => c < 0);
/** De qué casilla se sale desde cada una hacia la calle. -2: no hay paso; -1: es la primera fila. */
function salidas(g: readonly number[], C: number) {
  const de = new Int16Array(g.length).fill(-2), q: number[] = [];
  for (let x = 0; x < C; x++) if (g[x] !== CANASTO) { de[x] = -1; q.push(x); }
  for (let k = 0; k < q.length; k++) {
    const i = q[k], x = i % C; if (g[i] !== VACIO) continue;
    for (const j of [i - C, x ? i - 1 : -1, x < C - 1 ? i + 1 : -1, i + C]) if (j >= 0 && j < g.length && de[j] === -2 && g[j] !== CANASTO) { de[j] = i; q.push(j); }
  }
  return { de, q };
}
export const conPaso = (n: Nivel, g: readonly number[]) => { const { q } = salidas(g, n.C); return new Set(q.filter((i) => g[i] >= 0)); };
export const puede = (n: Nivel, e: Estado, f: number) => e.k[f] < n.filas[f].length && e.p.includes(null);
/** Llama a la primera camioneta de una fila. Devuelve cómo queda todo y lo que fue pasando, o null si no se puede. */
export function llamar(n: Nivel, e0: Estado, f: number): { e: Estado; pasos: Paso[]; h: number; cadena: number } | null {
  if (!puede(n, e0, f)) return null;
  const e: Estado = { g: [...e0.g], p: e0.p.map((x) => x && { ...x }), k: [...e0.k], id: e0.id + 1 }, pasos: Paso[] = [], h = e.p.indexOf(null);
  e.p[h] = { ...n.filas[f][e.k[f]++], van: 0, id: e0.id }; let cadena = 0;
  for (let r = 0; ; r++) {
    let algo = false; const orden = e.p.map((_, k) => k).filter((k) => e.p[k]).sort((a, b) => e.p[a]!.id - e.p[b]!.id);
    for (const k of orden) {
      const b = e.p[k]!, { de, q } = salidas(e.g, n.C), i = q.find((j) => e.g[j] === b.c); if (i === undefined) continue;
      const camino: number[] = []; for (let j = i; j >= 0; j = de[j]) camino.push(j);
      e.g[i] = VACIO; b.van++; algo = true; pasos.push({ q: 'sube', r, i, h: k, camino });
      if (b.van === b.n) { e.p[k] = null; pasos.push({ q: 'sale', r, h: k, cadena: ++cadena }); }
    }
    if (!algo) break;
  }
  return { e, pasos, h, cadena };
}
export const atorado = (n: Nivel, e: Estado) => !gano(e) && !n.filas.some((_, f) => puede(n, e, f));
/** Una lista de llamadas que gana, o null. */
export function solucion(n: Nivel, desde: Estado = empezar(n), tope = 3000): number[] | null {
  const ya = new Set<string>(); let vueltas = 0;
  const f = (e: Estado, r: number[]): number[] | null => {
    if (gano(e)) return r; const k = e.k.join(); if (ya.has(k) || vueltas++ > tope) return null; ya.add(k);
    const l = n.filas.map((_, i) => ({ i, x: llamar(n, e, i) })).filter((o) => o.x).sort((a, b) => b.x!.cadena - a.x!.cadena);
    for (const { i, x } of l) { const y = f(x!.e, [...r, i]); if (y) return y; }
    return null;
  };
  return f(desde, []);
}
/** Jugando al azar: cada cuánto gana, cuántas salen juntas en promedio y cuántas, lo más, en una partida ganada. */
export function aciegas(n: Nivel, rng: Rng, veces = 30) {
  let g = 0, media = 0, cadena = 0;
  for (let z = 0; z < veces; z++) {
    let e = empezar(n), c = 0;
    while (!atorado(n, e) && !gano(e)) { const l = n.filas.flatMap((_, f) => (puede(n, e, f) ? [f] : [])), x = llamar(n, e, l[Math.floor(rng() * l.length)])!; if (x.cadena > 1) media += x.cadena; c = Math.max(c, x.cadena); e = x.e; }
    if (gano(e)) { g++; cadena = Math.max(cadena, c); }
  }
  return { gana: g / veces, media: media / veces, cadena };
}

const letras = (t: string) => [...t.replace(/\s/g, '')].map((c) => (c === '.' ? VACIO : c === '#' ? CANASTO : Number(c)));
/** Los primeros se dibujaron a mano: en el primero, la tercera llamada llena tres camionetas de un jalón. */
const A_MANO: Nivel[] = [
  { C: 6, g: letras('110044 000000 111444 111444'), filas: [[{ c: 1, n: 8 }, { c: 4, n: 8 }, { c: 0, n: 8 }]], dificil: false, mejor: 3 },
];
type Molde = { C: number; F: number; colores: number; filas: number; gana: number; canastos?: number };
export function moldeDe(k: number): Molde {
  const M: Molde[] = [
    { C: 6, F: 4, colores: 3, filas: 1, gana: 1 }, { C: 6, F: 5, colores: 3, filas: 2, gana: 0.95 }, { C: 7, F: 6, colores: 4, filas: 3, gana: 0.75 }, { C: 7, F: 7, colores: 4, filas: 3, gana: 0.55 }, { C: 8, F: 7, colores: 5, filas: 3, gana: 0.3 },
    { C: 8, F: 7, colores: 4, filas: 3, gana: 0.6, canastos: 4 }, { C: 8, F: 8, colores: 5, filas: 3, gana: 0.4, canastos: 4 }, { C: 8, F: 8, colores: 5, filas: 3, gana: 0.3 }, { C: 8, F: 8, colores: 6, filas: 3, gana: 0.35 }, { C: 8, F: 8, colores: 6, filas: 3, gana: 0.12 },
  ];
  if (k < M.length) return M[k];
  const r = conSemilla(k * 31 + 7), v = k % 5; return { C: 8, F: 8, colores: v === 0 ? 5 : 6, filas: v === 2 ? 4 : 3, gana: [0.5, 0.35, 0.3, 0.2, 0.07][v], canastos: r() < 0.5 ? 2 + Math.floor(r() * 5) : 0 };
}
/** Reparte a la gente en camionetas y las camionetas en filas. */
function formar(C: number, g: number[], filas: number, gana: number, r: Rng): Nivel {
  const buses: Bus[] = [];
  for (const c of new Set(g.filter((x) => x >= 0))) { let n = g.filter((x) => x === c).length; while (n > 0) { const q = n <= 10 ? (n > 7 && r() < 0.5 ? Math.ceil(n / 2) : n) : 4 + Math.floor(r() * 5); buses.push({ c, n: q }); n -= q; } }
  const f: Bus[][] = Array.from({ length: filas }, () => []); barajar(buses, r).forEach((b, k) => f[k % filas].push(b));
  return { C, g, filas: f, dificil: gana <= 0.12, mejor: 1 };
}
function manchas(m: Molde, r: Rng) {
  const { C, F, colores } = m, N = C * F, semillas = Array.from({ length: colores * 2 + 2 }, (_, k) => ({ x: r() * C, y: r() * F, c: k % colores }));
  const g = Array.from({ length: N }, (_, i) => { let d = 99, c = 0; for (const s of semillas) { const q = Math.hypot((i % C) + 0.5 - s.x, (Math.floor(i / C) + 0.5 - s.y) * 1.25) + r() * 0.7; if (q < d) { d = q; c = s.c; } } return c; });
  for (const i of barajar([...Array(N).keys()].filter((i) => i >= C && i < N - C), r).slice(0, m.canastos ?? 0)) g[i] = CANASTO;
  return g;
}
/** La gente formada como un tejido, con gente de otro color alrededor. La fila de abajo es la que queda junto a la calle. */
const ROPA_DE = [0, 1, 4, 3, 5, 2];
function dibujo(f: Figura) {
  const l = f.d.split('/').filter((x) => /[1-6]/.test(x)), usa = new Set([...f.d].filter((x) => x >= '1' && x <= '6').map((x) => ROPA_DE[Number(x) - 1])), fondo = [2, 1, 4, 5, 3, 0].find((c) => !usa.has(c))!;
  return ['........', ...l, '........'].reverse().flatMap((x) => [...x].map((c) => (c === '.' ? fondo : ROPA_DE[Number(c) - 1])));
}
const hechos = new Map<string, Nivel>();
/** `n12` es el nivel 13; `d5`, el rompecabezas del día 5, y `x5` su versión difícil. Siempre sale el mismo para todos. */
export function nivelDe(clave: string, buscar?: (gana: number, armar: (s: number) => Nivel, vale: (n: Nivel) => boolean) => Nivel): Nivel {
  const ya = hechos.get(clave); if (ya) return ya; const num = Number(clave.slice(1)), t = clave[0];
  if (t === 'n' && A_MANO[num]) return A_MANO[num];
  const m: Molde = t === 'n' ? moldeDe(num) : t === 'x' ? { C: 8, F: 8, colores: 6, filas: 3, gana: 0.05, canastos: 4 } : { C: 8, F: 0, colores: 0, filas: 3, gana: 0.45 };
  // Después de cada nivel difícil también hay un dibujo. El del día, el lunes, es el de la semana.
  const f = t === 'd' ? (num - 6) % 7 === 0 || num < 0 ? figuraDe(semanaDe(num)) : TODAS[(num * 5) % TODAS.length] : t === 'n' && num > 9 && num % 5 === 0 ? TODAS[Math.floor(num / 5) % TODAS.length] : undefined;
  const base = t === 'n' ? num + 1 : t === 'x' ? num * 2 + 90001 : num * 2 + 50000;
  const armar = (s: number) => { const r = conSemilla(base * 1009 + s); return formar(m.C, f ? dibujo(f) : manchas(m, r), m.filas, m.gana, r); };
  // Buscar un buen reparto tarda en un teléfono: ya viene escogido (scripts/semillas.mjs). Fuera de la tabla sirve el primero que tenga solución.
  const v = buscar ? '' : (SEMILLAS[t as 'n'] ?? '').slice(num * 2, num * 2 + 2); let n: Nivel;
  if (v.length === 2 && num >= 0) n = { ...armar(CIFRAS.indexOf(v[0])), mejor: Number(v[1]) };
  else { let s = 0; const vale = (x: Nivel) => !x.g.some((c, i) => c >= 0 && encerrado(x, i)) && !!solucion(x); do n = armar(s++); while (!vale(n)); if (buscar) n = buscar(m.gana, armar, vale); }
  hechos.set(clave, n); return n;
}
export const CIFRAS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const encerrado = (n: Nivel, i: number) => { const v = n.g.map((c) => (c === CANASTO ? c : VACIO)); return salidas(v, n.C).de[i] === -2; };

/** Lo que se guarda: qué nivel, las filas que se llamaron en orden, cuántas veces se regresó y si se puso un lugar más. */
export type Partida = { k: string; t: number[]; u: number; s: 0 | 1 };
export const nueva = (k: string): Partida => ({ k, t: [], u: 0, s: 0 });
export function repetir(n: Nivel, p: Partida): { e: Estado; cadena: number } | null {
  let e = empezar(n, p.s), cadena = 0;
  for (const f of p.t) { const x = llamar(n, e, f); if (!x) return null; e = x.e; cadena = Math.max(cadena, x.cadena); }
  return { e, cadena };
}
export function leerPartida(txt: string, k: string): Partida {
  try {
    const p = JSON.parse(txt) as Partida;
    if (p.k === k && Array.isArray(p.t) && p.t.every(Number.isInteger) && Number.isInteger(p.u) && p.u >= 0 && (p.s === 0 || p.s === 1) && repetir(nivelDe(k), p)) return p;
  } catch { /* se empieza de nuevo */ }
  return nueva(k);
}
/** Una por terminar, otra por no regresar y otra por mandar tres juntas (o las que ese nivel dé). */
export const estrellasDe = (p: Partida) => { const n = nivelDe(p.k); return 1 + (p.u ? 0 : 1) + ((repetir(n, p)?.cadena ?? 0) >= n.mejor ? 1 : 0); };
