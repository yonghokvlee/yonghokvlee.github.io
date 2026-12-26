import { ITEMS, POR_ID } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { DE_SUBTEMA, estado, estados, SUBTEMA, type Estado } from './alcance.ts';
import { mezclar, type Azar } from './azar.ts';
import { deTema, ESPERA, parecidas, type Memoria } from './repaso.ts';

/** Un subtema de la guía. */
export type Paso = { m: Materia; t: number; s: number };
/** Cuántas acertó la primera vez que las vio, por prueba. Es un conteo, no una nota: con pocas respuestas no se puede calcular una. */
export function aLaPrimera(mem: Memoria, mats: Materia[]): Record<string, { bien: number; n: number }> {
  const r = Object.fromEntries(mats.map((m) => [m, { bien: 0, n: 0 }]));
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i && r[i.m]) { r[i.m].n++; r[i.m].bien += f.p ?? (f.c >= 2 ? 1 : 0); } }
  return r;
}
/** Qué día se practicó cada tema por última vez, por `m-t-s`. */
export type Hechos = Record<string, number>;
export const clave = (x: Paso) => `${x.m}-${x.t}-${x.s}`;
/** El orden en que conviene aprender, donde no es el de la guía: primero lo que hace falta para lo que sigue. */
const ANTES: Record<string, number[]> = { 'qui-5': [1, 2, 0, 3, 4], 'qui-1': [2, 4, 0, 5, 3, 1], 'qui-3': [1, 0, 2, 3, 4, 5], 'mat-1': [0, 2, 1, 3, 4], 'mat-2': [4, 0, 5, 6, 3, 2, 1] };
const turno = (m: Materia, t: number, s: number) => { const i = ANTES[`${m}-${t}`]?.indexOf(s) ?? -1; return i < 0 ? s : i; };
/** Días que descansa un tema practicado antes de volver a salir como sugerencia. Sin esto, a quien le cuesta le tocaban siempre los mismos. */
const DESCANSO = 4;
/** Los cuadros que ve la persona: una pregunta suelta de ubicar o de un simulacro no cuenta como haber visto el tema. */
export const avance = (mem: Memoria, hechos: Hechos, m: Materia): Estado[][] => estados(mem, m).map((l, t) => l.map((v, s) => (v === 1 && hechos[clave({ m, t, s })] === undefined ? 0 : v)));
/** Cuánto baja una unidad por cada tema suyo de estos días. Las 12 preguntas señalan bien a la primera la mitad de las veces: así, si no era esa, al otro día se prueba con la siguiente. */
const SEGUIDO = 0.5;
/** Qué tan seguido acierta, por dificultad, quien sabe una unidad y quien no (contando las que se atinan). Son supuestos, no medidas: con respuestas de personas habría que ajustarlos. */
const SABE = [0, 0.9, 0.78, 0.62], NO_SABE = [0, 0.5, 0.35, 0.27], SOSPECHA = 0.25;
/** Qué tan probable es que cada unidad esté floja, según lo contestado la primera vez. Una sola falla pesa poco; dos en la misma unidad, mucho. */
export function flojas(mem: Memoria, m: Materia): number[] {
  const l = MATERIAS[m].pesos.map(() => Math.log(SOSPECHA / (1 - SOSPECHA)));
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i?.m === m) l[i.t] += (f.p ?? (f.c >= 2 ? 1 : 0)) ? Math.log(NO_SABE[i.d] / SABE[i.d]) : Math.log((1 - NO_SABE[i.d]) / (1 - SABE[i.d])); }
  return l.map((x) => 1 / (1 + Math.exp(-Math.max(-3, Math.min(3, x)))));
}
/** Por dónde seguir. Primero la unidad: la que más pesa en la guía y más floja está. Después su tema: el que falló, luego lo que no ha visto. No repite lo que se practicó en estos días: de lo fallado se encargan los repasos. Uno por unidad, para no dar tres casi iguales. */
export function siguientes(mem: Memoria, mats: Materia[], hoy: number, cuantos = 3, hechos: Hechos = {}): (Paso & { mal: number; vio: number })[] {
  const pr = aLaPrimera(mem, mats), l: (Paso & { mal: number; vio: number; v: number })[] = [];
  for (const m of mats) {
    const { pesos } = MATERIAS[m], total = pesos.reduce((a, b) => a + b, 0), nivel = (pr[m].bien + 1.2) / (pr[m].n + 2), urge = 1 + 2 * Math.max(0, 0.8 - nivel), floja = flojas(mem, m), sabemos = pr[m].n ? 1 : 0.5; // De una prueba sin ninguna respuesta no se sabe nada: primero lo que ya se vio fallar.
    DE_SUBTEMA[m].forEach((ss, t) => {
      const temas = ss.flatMap((ids, s) => {
        if (estado(mem, ids) === 2) return [];
        const vistas = ids.filter((id) => mem[id]), ultimo = hechos[clave({ m, t, s })], practicado = ultimo !== undefined, mal = vistas.filter((id) => mem[id].e).length;
        return [{ s, mal, vio: vistas.length, k: mal && !practicado ? 0 : practicado ? 2 : 1, descansa: practicado && hoy - ultimo < DESCANSO }];
      }), x = temas.filter((y) => !y.descansa).sort((a, b) => a.k - b.k || turno(m, t, a.s) - turno(m, t, b.s))[0];
      if (x) l.push({ m, t, s: x.s, mal: x.mal, vio: x.vio, v: (pesos[t] / total) * floja[t] * urge * sabemos * (temas.length / ss.length) * SEGUIDO ** ss.filter((_, s) => hoy - (hechos[clave({ m, t, s })] ?? -99) < DESCANSO).length });
    });
  }
  return l.sort((a, b) => b.v - a.v).slice(0, cuantos).map(({ v: _, ...x }) => x);
}
/** Hasta cuántos repasos acompañan a un tema. Con más, lo que se escogió quedaba enterrado. */
export const REPASOS = 3;
const toca = (mem: Memoria, mats: Materia[], hoy: number, r: Azar) => mezclar(Object.keys(mem).filter((id) => { const i = POR_ID.get(id); return i && mats.includes(i.m) && mem[id].v <= hoy; }), r).sort((a, b) => mem[a].c - mem[b].c);
const otra = (id: string, m: Materia) => +!id.startsWith(m), visto = (f: Memoria[string]) => f.v - ESPERA[f.c];
/** Para repasar un tema se pregunta otra cosa del mismo tema: con la misma pregunta se aprende la respuesta y no el tema. Primero una que no ha visto; si ya las vio todas, la que hace más tiempo no sale. */
const hermana = (mem: Memoria, id: string): string => {
  const i = POR_ID.get(id)!, k = SUBTEMA.get(id); if (!k || i.calc) return id;
  const [m, t, s] = k.split('-'), c = DE_SUBTEMA[m as Materia][+t][+s].filter((x) => x !== id).sort((a, b) => +parecidas(POR_ID.get(a)!, i) - +parecidas(POR_ID.get(b)!, i));
  return c.find((x) => !mem[x]) ?? c.filter((x) => visto(mem[x]) < visto(mem[id]) - 1).sort((a, b) => visto(mem[a]) - visto(mem[b]))[0] ?? id;
};
/** Los repasos: de cada tema uno solo, y cambiado por otra pregunta suya. `por` dice cuál le tocaba, para que esa también descanse. */
function cambiados(mem: Memoria, ids: string[], cuantos: number, menos: string[] = []): { ids: string[]; por: Record<string, string> } {
  const sale: string[] = [], por: Record<string, string> = {}, temas = new Set<string | undefined>();
  for (const id of ids) { const k = SUBTEMA.get(id); if (sale.length >= cuantos || (k && temas.has(k))) continue; const x = hermana(mem, id); if (menos.includes(x) || sale.includes(x)) continue; temas.add(k); sale.push(x); if (x !== id) por[x] = id; }
  return { ids: sale, por };
}
/** La que se cambió por otra vuelve en una semana, sin contar como acertada. */
export const descansar = (mem: Memoria, id: string | undefined, hoy: number): Memoria => (id && mem[id] ? { ...mem, [id]: { ...mem[id], v: hoy + 7 } } : mem);
/** La práctica: primero todo lo del tema que dice el botón y al final unos repasos de otros días, primero los de la misma prueba. */
export function practica(mem: Memoria, x: Paso, mats: Materia[], hoy: number, r: Azar): { ids: string[]; propias: number; por: Record<string, string> } {
  const suyas = deTema(mem, x.m, x.t, hoy, r, DE_SUBTEMA[x.m][x.t][x.s]);
  const rep = cambiados(mem, toca(mem, mats, hoy, r).filter((id) => SUBTEMA.get(id) !== clave(x)).sort((a, b) => otra(a, x.m) - otra(b, x.m)), REPASOS, suyas);
  return { ids: [...suyas, ...rep.ids], propias: suyas.length, por: rep.por };
}
/** Solo repasos, para cuando ya no queda tema por empezar. Si nada toca hoy, lo que toca más pronto. */
export function repasos(mem: Memoria, mats: Materia[], hoy: number, r: Azar, cuantos = 8): { ids: string[]; por: Record<string, string> } {
  const l = toca(mem, mats, hoy, r); return cambiados(mem, [...l, ...Object.keys(mem).filter((id) => POR_ID.has(id) && mats.includes(id.slice(0, 3) as Materia) && !l.includes(id)).sort((a, b) => mem[a].v - mem[b].v)], cuantos);
}

/** Cuántas preguntas trae la ubicación de una prueba. */
export const CUANTAS = 12;
/** La siguiente pregunta de la ubicación. Va de una prueba a la vez y se acomoda a lo contestado: pasa por las unidades que más pesan y vuelve a las que fallaron con otro tema, más fácil, para distinguir un tropiezo de algo que no se sabe. Nunca dos del mismo tema ni dos seguidas de la misma unidad: la explicación de una daba la respuesta de la otra. Repartir 16 preguntas entre cuatro pruebas encontraba la unidad floja 5 de cada 100 veces. */
export function otraDeUbicar(mem: Memoria, m: Materia, hechas: string[], r: Azar): string | undefined {
  if (hechas.length >= CUANTAS) return undefined;
  const { pesos } = MATERIAS[m], floja = flojas(mem, m), ya = hechas.map((id) => POR_ID.get(id)!), temas = new Set(hechas.map((id) => SUBTEMA.get(id)));
  const unidades = pesos.map((p, t) => { const n = ya.filter((i) => i.t === t).length; return { t, n, v: n > 3 ? 0 : p * (n ? floja[t] * (floja[t] > 0.93 ? 0.3 : 1) : 0.4) * (0.95 + 0.1 * r()) }; }).sort((a, b) => b.v - a.v);
  for (const seguida of [false, true]) for (const { t, n } of unidades) {
    if (!seguida && ya.at(-1)?.t === t) continue;
    const c = ITEMS.filter((i) => i.m === m && i.t === t && !i.facil && !mem[i.id] && SUBTEMA.has(i.id) && !temas.has(SUBTEMA.get(i.id)) && !(i.fija && (i.fija.l || i.fija.q.length > 110)) && !ya.some((x) => parecidas(x, i)));
    if (c.length) return c.map((i) => ({ i, k: Math.abs(i.d - (n ? 1.6 : 2)) + 0.5 * r() })).sort((a, b) => a.k - b.k)[0].i.id;
  }
  return undefined;
}
