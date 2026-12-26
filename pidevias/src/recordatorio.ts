import type { Estado, Hora } from './guardado.ts';
import type { Item } from './data/tipos.ts';
import { aFecha, mostrarFecha } from './fechas.ts';
import { flojas, hecha, hojasDe, minutosHoja, numDia } from './motor.ts';
import { deTres, tx } from './textos.ts';
/** Un aviso ya escrito. `id` es la pregunta con la que se abre la app al tocarlo. */
export type Aviso = { cuando: Date; t: string; d: string; id?: string };
export const HORAS: Record<Hora, [number, number]> = { 7: [7, 0], 12: [12, 30], 19: [19, 0] };
/** Si no se abre la app, los avisos se van espaciando y a los ocho días se acaban. */
const DIAS = [1, 2, 3, 5, 8];
/** Preguntas que caben en un aviso y se entienden sin dibujo ni opciones. */
const cabe = (i: Item, e: Estado) => i.f === 'texto' && !i.img && !i.raya && !/cuál(es)? de est[ao]s/i.test(i.txt.es[0]) && i.txt[e.idioma][0].length <= (e.idioma === 'ko' ? 34 : 62);
/** El ejemplo que se enseña en los ajustes: una pregunta de verdad, de las que ya vio si hay. */
export function ejemplo(e: Estado, hoy: number): Item { const ya = flojas(e.mem, e.lic, hoy + 99).find((i) => cabe(i, e)); return ya ?? hojasDe(e.lic).flatMap((h) => h.preguntas).find((i) => cabe(i, e))!; }
/** Todos los avisos que faltan, uno al día como mucho. Solo se avisa si ese día hay algo por olvidarse, un tema a medias o el examen encima. */
export function planear(e: Estado, practicoHoy: boolean, ahora: Date): Aviso[] {
  const sale: Aviso[] = [], hoy = numDia(ahora), i = e.idioma;
  const pon = (a: Aviso) => { if (a.cuando > ahora) sale.push(a); };
  if (e.vence) for (const d of [30, 7]) { const f = aFecha(e.vence); f.setDate(f.getDate() - d); pon({ cuando: f, t: tx(i, 'avisoVenceT'), d: tx(i, 'avisoVenceD', { n: mostrarFecha(e.vence) }) }); }
  if (!e.avisos) return sale.sort((a, b) => +a.cuando - +b.cuando);
  const [h, min] = HORAS[e.hora ?? 19], examen = e.examen ? numDia(aFecha(e.examen)) : null, el = (dia: number, hh = h, mm = min) => { const f = new Date(ahora); f.setDate(f.getDate() + dia - hoy); f.setHours(hh, mm, 0, 0); return f; };
  if (examen !== null && examen >= hoy) {
    if (!(practicoHoy && examen - 1 === hoy)) pon({ cuando: el(examen - 1), t: tx(i, 'avisoVisperaT'), d: tx(i, 'avisoVisperaD') });
    pon({ cuando: el(examen, 6, 30), t: tx(i, 'avisoExamenT'), d: tx(i, 'avisoExamenD') });
  }
  const base = practicoHoy ? hoy : hoy - 1, dichas = new Set<string>(), tema = hojasDe(e.lic).find((x) => !hecha(e.mem, x));
  // Quien ya puso su fecha recibe además los tres días de antes.
  const dias = [...new Set([...DIAS.map((x) => base + x), ...(examen !== null ? [examen - 3, examen - 2] : [])])].filter((x) => x >= hoy && !(practicoHoy && x === hoy) && (examen === null || x < examen - 1)).sort((a, b) => a - b);
  for (const dia of dias) {
    const toca = flojas(e.mem, e.lic, dia), q = toca.find((x) => cabe(x, e) && !dichas.has(x.id));
    if (q && q.f === 'texto') { dichas.add(q.id); pon({ cuando: el(dia), t: q.txt[i][0], d: tx(i, toca.length > 1 ? 'avisoPregD' : 'avisoPreg1', { n: Math.min(10, toca.length) }), id: q.id }); }
    else if (tema && examen !== null) pon({ cuando: el(dia), t: tx(i, 'avisoTemaT', { n: tema.n, x: tema.t[deTres(i)] }), d: tx(i, 'avisoTemaD', { m: minutosHoja(tema) }) });
  }
  return sale.sort((a, b) => +a.cuando - +b.cuando);
}
