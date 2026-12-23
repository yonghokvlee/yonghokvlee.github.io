import type { Datos } from '../guardado';
import { POR_DIA } from './reto.ts';

type Dia = Pick<Datos, 'retoDia' | 'retoRes' | 'diaHecho' | 'redondoDia' | 'redondos' | 'sillas'>;
export const retoHecho = (d: Dia, hoy: number) => d.retoDia === hoy && d.retoRes.length >= POR_DIA;
export const diarioHecho = (d: Dia, hoy: number) => d.diaHecho === hoy;
export const TOPE_SILLAS = 3;
/** El reto y el rompecabezas en el mismo día: se premia una sola vez, con un lugar más en la parada para cuando haga falta. */
export function redondear(d: Dia, hoy: number) {
  if (!retoHecho(d, hoy) || !diarioHecho(d, hoy) || d.redondoDia >= hoy) return null;
  return { redondoDia: hoy, redondos: d.redondos + 1, sillas: Math.min(TOPE_SILLAS, d.sillas + 1) };
}
