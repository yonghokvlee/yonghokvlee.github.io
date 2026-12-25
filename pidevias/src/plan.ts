import type { Estado } from './guardado.ts';
import { aFecha } from './fechas.ts';
import { minutosPara, numDia } from './motor.ts';
export const diasPara = (iso: string | null, hoy: number) => (iso ? numDia(aFecha(iso)) - hoy : null);
/** Minutos de estudio por día para llegar al examen con margen: casi todas las hojas vistas y repasadas. */
export function minutosPorDia(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) {
  const d = diasPara(e.examen, hoy); if (d === null || d < 0) return null;
  return Math.max(5, Math.ceil(minutosPara(e.mem, e.lic, hoy, 90) / Math.max(1, d) / 5) * 5);
}
