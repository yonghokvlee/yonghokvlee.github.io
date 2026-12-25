import { ITEMS, POR_ID, type Item } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { DE_SUBTEMA, estado, SUBTEMA } from './alcance.ts';
import { mezclar, type Azar } from './azar.ts';
import type { Memoria } from './repaso.ts';

/**
 * Dónde está la persona hoy, en puntos de 0 a 100, con lo que contestó a la primera.
 * Un modelo de respuesta al ítem: nivel de la persona contra dificultad, con 25 % de acertar por suerte.
 * Las dificultades son nuestras y no se han medido con estudiantes: por eso se muestra una franja y no una nota.
 */
export const PASA = 61;
const N = 31, NIVEL = Array.from({ length: N }, (_, i) => -3 + (6 * i) / (N - 1)), DIFICIL = { 1: -1.1, 2: 0, 3: 1.1 } as const;
/** Cuánto varía una prueba de otra en la misma persona, y cuánto pesa cada respuesta más vieja que la anterior. */
const ENTRE = 0.7, OLVIDO = 0.975, ULTIMAS = 60;
const sig = (x: number) => 1 / (1 + Math.exp(-x)), campana = (x: number, s: number) => Math.exp(-(x * x) / (2 * s * s));
const acierta = (nivel: number, i: Item) => 0.25 + 0.75 * sig(1.3 * (nivel - (i.facil ? -1.8 : DIFICIL[i.d])));
const norma = (v: number[]) => { const s = v.reduce((a, b) => a + b, 0) || 1; return v.map((x) => x / s); };

/** Puntos esperados en cada nivel, con el peso de cada tema en la guía. */
const PUNTOS = Object.fromEntries((Object.keys(MATERIAS) as Materia[]).map((m) => {
  const { pesos } = MATERIAS[m], total = pesos.reduce((a, b) => a + b, 0), por = pesos.map((_, t) => ITEMS.filter((i) => i.m === m && i.t === t));
  return [m, NIVEL.map((n) => 100 * pesos.reduce((a, p, t) => a + (p / total) * (por[t].reduce((s, i) => s + acierta(n, i), 0) / por[t].length), 0))];
})) as Record<Materia, number[]>;

export type Punto = { m: Materia; /** Franja donde cae 8 de cada 10 veces. */ de: number; a: number; medio: number; n: number; donde: 'arriba' | 'cerca' | 'abajo'; nivel: number };
/** Cada prueba aprende también de las otras: con cuatro respuestas por prueba, sola no alcanza. */
export function puntos(mem: Memoria, mats: Materia[]): Punto[] {
  const de = Object.fromEntries(mats.map((m) => [m, [] as [Item, boolean][]]));
  // Las llaves guardan el orden en que se vio cada pregunta por primera vez.
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i && de[i.m]) de[i.m].push([i, f.p === undefined ? f.c >= 2 : f.p === 1]); }
  const vero = mats.map((m) => { const l = de[m].slice(-ULTIMAS), v = NIVEL.map((n) => l.reduce((s, [i, b], k) => { const p = acierta(n, i); return s + OLVIDO ** (l.length - 1 - k) * Math.log(b ? p : 1 - p); }, 0)), x = Math.max(...v); return v.map((y) => Math.exp(y - x)); });
  const desde = vero.map((v) => NIVEL.map((g) => NIVEL.reduce((s, t, k) => s + v[k] * campana(t - g, ENTRE), 0)));
  return mats.map((m, x) => {
    const g = NIVEL.map((n, k) => campana(n + 0.2, 1) * desde.reduce((s, d, y) => (y === x ? s : s * d[k]), 1)), post = norma(NIVEL.map((t, k) => vero[x][k] * NIVEL.reduce((s, y, j) => s + g[j] * campana(t - y, ENTRE), 0)));
    const corte = (q: number) => { let s = 0; for (let k = 0; k < N; k++) { if (s + post[k] >= q) return PUNTOS[m][Math.max(0, k - 1)] + (PUNTOS[m][k] - PUNTOS[m][Math.max(0, k - 1)]) * ((q - s) / post[k]); s += post[k]; } return PUNTOS[m][N - 1]; };
    const a = Math.round(corte(0.1)), b = Math.round(corte(0.9)), medio = Math.round(post.reduce((s, p, k) => s + p * PUNTOS[m][k], 0));
    return { m, de: a, a: b, medio, n: de[m].length, donde: a >= PASA ? 'arriba' : b < PASA ? 'abajo' : 'cerca', nivel: post.reduce((s, p, k) => s + p * NIVEL[k], 0) };
  });
}

export type Primero = { m: Materia; t: number; s: number; /** Falladas y vistas a la primera. */ mal: number; vio: number; peso: number | null };
/** Por dónde empezar: lo que más puntos deja, según cuánto pesa el tema, qué tan flojo está y qué tan lejos queda esa prueba de 61. */
export function primeros(mem: Memoria, ps: Punto[], cuantos = 3): Primero[] {
  const l: (Primero & { v: number })[] = [];
  for (const { m, medio, nivel } of ps) {
    const { pesos } = MATERIAS[m], total = pesos.reduce((a, b) => a + b, 0), urge = 1 + Math.max(0, PASA + 12 - medio) / 12, publica = new Set(pesos).size > 1;
    DE_SUBTEMA[m].forEach((ss, t) => ss.forEach((ids, s) => {
      if (estado(mem, ids) === 2) return;
      const vistas = ids.filter((id) => mem[id]), mal = vistas.filter((id) => mem[id].c < 2 || mem[id].e).length, base = ids.reduce((a, id) => a + acierta(nivel, POR_ID.get(id)!), 0) / ids.length;
      const p = (2 * base + (vistas.length - mal)) / (2 + vistas.length);
      l.push({ m, t, s, mal, vio: vistas.length, peso: publica ? pesos[t] : null, v: (pesos[t] / total / ss.length) * (1 - p) * urge * (mal ? 2 : 1) });
    }));
  }
  l.sort((a, b) => b.v - a.v); const sale: Primero[] = [], ya = new Set<string>();
  // Uno por tema, para que los tres no sean casi el mismo.
  for (const { v, ...x } of l) { if (sale.length >= cuantos) break; const k = `${x.m}-${x.t}`; if (ya.has(k)) continue; ya.add(k); sale.push(x); void v; }
  return sale;
}
export const llaveDe = (x: { m: Materia; t: number; s: number }) => `${x.m}-${x.t}-${x.s}`;

/** Las primeras preguntas de todas: parejas entre las pruebas, de temas distintos y sin lecturas largas, para ubicar a la persona en cinco minutos. */
export const CUANTAS = [12, 12, 15, 16, 20];
export function diagnostico(mats: Materia[], r: Azar): string[] {
  const total = CUANTAS[mats.length - 1], sale: Item[] = [];
  mats.forEach((m, x) => {
    const n = Math.floor(total / mats.length) + (x < total % mats.length ? 1 : 0), { pesos } = MATERIAS[m], usados: number[] = [];
    for (let k = 0; k < n; k++) {
      const d = ([2, 1, 3, 2] as const)[k % 4], libres = pesos.map((p, t) => ({ t, p: p / (1 + 3 * usados.filter((u) => u === t).length) * (0.6 + 0.8 * r()) })).sort((a, b) => b.p - a.p);
      for (const { t } of libres) { const c = ITEMS.filter((i) => i.m === m && i.t === t && i.d === d && !i.facil && SUBTEMA.has(i.id) && !sale.includes(i) && !(i.fija && (i.fija.l || i.fija.q.length > 110))); if (c.length) { usados.push(t); sale.push(c[Math.floor(r() * c.length)]); break; } }
    }
  });
  return mezclar(sale, r).sort((a, b) => a.d - b.d).map((i) => i.id);
}
