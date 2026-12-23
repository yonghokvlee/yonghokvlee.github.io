import type { Datos } from '../guardado';
import { POR_DIA } from './reto.ts';

type Dia = Pick<Datos, 'retoDia' | 'retoRes' | 'cargaDia' | 'cargaFin' | 'redondoDia' | 'redondos' | 'regalos'>;
export const retoHecho = (d: Dia, hoy: number) => d.retoDia === hoy && d.retoRes.length >= POR_DIA;
export const cargaHecha = (d: Dia, hoy: number) => d.cargaDia === hoy && d.cargaFin;
export const TOPE_REGALOS = 3;
/** El reto y la carga en el mismo día: se premia una sola vez, con un cambio de bultos para el próximo viaje. */
export function redondear(d: Dia, hoy: number) {
  if (!retoHecho(d, hoy) || !cargaHecha(d, hoy) || d.redondoDia >= hoy) return null;
  return { redondoDia: hoy, redondos: d.redondos + 1, regalos: Math.min(TOPE_REGALOS, d.regalos + 1) };
}
