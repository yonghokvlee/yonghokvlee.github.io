import { ITEMS, POR_ID, type Item } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { DE_SUBTEMA, estado, SUBTEMA } from './alcance.ts';
import { mezclar, type Azar } from './azar.ts';
import { deTema, ESPERA, type Memoria } from './repaso.ts';

/** Un subtema de la guía. */
export type Paso = { m: Materia; t: number; s: number };
/** Cuántas acertó la primera vez que las vio, por prueba. Es un conteo, no una nota: con pocas respuestas no se puede calcular una. */
export function aLaPrimera(mem: Memoria, mats: Materia[]): Record<string, { bien: number; n: number }> {
  const r = Object.fromEntries(mats.map((m) => [m, { bien: 0, n: 0 }]));
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i && r[i.m]) { r[i.m].n++; r[i.m].bien += f.p ?? (f.c >= 2 ? 1 : 0); } }
  return r;
}
const dia = (f: Memoria[string]) => f.v - ESPERA[f.c];
/** Días que descansa un tema practicado antes de volver a salir como sugerencia. Sin esto, a quien le cuesta le tocaban siempre los mismos. */
const DESCANSO = 4;
/** Por dónde seguir: lo que más pesa en la guía y más floja está, sin repetir lo que se practicó en estos días: de lo fallado se encargan los repasos. Uno por unidad, para no dar tres casi iguales. */
export function siguientes(mem: Memoria, mats: Materia[], hoy: number, cuantos = 3): (Paso & { mal: number; vio: number })[] {
  const pr = aLaPrimera(mem, mats), l: (Paso & { mal: number; vio: number; v: number })[] = [];
  for (const m of mats) {
    const { pesos } = MATERIAS[m], total = pesos.reduce((a, b) => a + b, 0), nivel = (pr[m].bien + 1.2) / (pr[m].n + 2), urge = 1 + 2 * Math.max(0, 0.8 - nivel);
    DE_SUBTEMA[m].forEach((ss, t) => ss.forEach((ids, s) => {
      const vistas = ids.filter((id) => mem[id]), reciente = vistas.filter((id) => hoy - dia(mem[id]) < DESCANSO).length, practicado = vistas.length >= Math.min(2, ids.length);
      if (estado(mem, ids) === 2 || (practicado && reciente)) return;
      const mal = vistas.filter((id) => mem[id].e).length, p = (2 * nivel + vistas.length - mal) / (2 + vistas.length);
      l.push({ m, t, s, mal, vio: vistas.length, v: (pesos[t] / total / ss.length) * (1 - p) * urge * (mal && !practicado ? 3 : 1) });
    }));
  }
  l.sort((a, b) => b.v - a.v); const ya = new Set<string>(), sale: (Paso & { mal: number; vio: number })[] = [];
  for (const { v: _, ...x } of l) { const k = `${x.m}-${x.t}`; if (sale.length < cuantos && !ya.has(k)) { ya.add(k); sale.push(x); } }
  return sale;
}
/** Hasta cuántos repasos acompañan a un tema. Con más, lo que se escogió quedaba enterrado. */
export const REPASOS = 3;
const toca = (mem: Memoria, mats: Materia[], hoy: number, r: Azar) => mezclar(Object.keys(mem).filter((id) => { const i = POR_ID.get(id); return i && mats.includes(i.m) && mem[id].v <= hoy; }), r).sort((a, b) => mem[a].c - mem[b].c);
const otra = (id: string, m: Materia) => +!id.startsWith(m);
/** La práctica: primero todo lo del tema que dice el botón y al final unos repasos de otros días, primero los de la misma prueba. */
export function practica(mem: Memoria, x: Paso, mats: Materia[], hoy: number, r: Azar): { ids: string[]; propias: number } {
  const suyas = deTema(mem, x.m, x.t, hoy, r, DE_SUBTEMA[x.m][x.t][x.s]);
  return { ids: [...suyas, ...toca(mem, mats, hoy, r).filter((id) => !suyas.includes(id)).sort((a, b) => otra(a, x.m) - otra(b, x.m)).slice(0, REPASOS)], propias: suyas.length };
}
/** Solo repasos, para cuando ya no queda tema por empezar. Si nada toca hoy, lo que toca más pronto. */
export function repasos(mem: Memoria, mats: Materia[], hoy: number, r: Azar, cuantos = 8): string[] {
  const l = toca(mem, mats, hoy, r); return [...l, ...Object.keys(mem).filter((id) => POR_ID.has(id) && mats.includes(id.slice(0, 3) as Materia) && !l.includes(id)).sort((a, b) => mem[a].v - mem[b].v)].slice(0, cuantos);
}

/** Cuántas preguntas trae la ubicación según cuántas pruebas lleva la persona. */
export const CUANTAS = [12, 12, 15, 16, 20];
/** Las primeras de todas: parejas entre las pruebas, de unidades distintas y sin lecturas largas, para escoger el primer tema en cinco minutos. */
export function ubicacion(mats: Materia[], r: Azar): string[] {
  const total = CUANTAS[mats.length - 1], sale: Item[] = [];
  mats.forEach((m, x) => {
    const n = Math.floor(total / mats.length) + (x < total % mats.length ? 1 : 0), { pesos } = MATERIAS[m], usados: number[] = [];
    for (let k = 0; k < n; k++) {
      const d = ([2, 1, 3, 2] as const)[k % 4], libres = pesos.map((p, t) => ({ t, p: (p / (1 + 3 * usados.filter((u) => u === t).length)) * (0.6 + 0.8 * r()) })).sort((a, b) => b.p - a.p);
      for (const { t } of libres) { const c = ITEMS.filter((i) => i.m === m && i.t === t && i.d === d && !i.facil && SUBTEMA.has(i.id) && !sale.includes(i) && !(i.fija && (i.fija.l || i.fija.q.length > 110))); if (c.length) { usados.push(t); sale.push(c[Math.floor(r() * c.length)]); break; } }
    }
  });
  return mezclar(sale, r).sort((a, b) => a.d - b.d).map((i) => i.id);
}
