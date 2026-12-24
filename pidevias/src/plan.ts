import type { Estado } from './guardado.ts';
import { aFecha } from './fechas.ts';
import { itemsDe, LARGO, nivel, numDia } from './motor.ts';
export const diasPara = (iso: string | null, hoy: number) => (iso ? numDia(aFecha(iso)) - hoy : null);
/** Cuántas vueltas por día hacen falta para aprenderlas todas y repasarlas antes del examen. */
export function vueltasPorDia(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) {
  const d = diasPara(e.examen, hoy); if (!d || d < 1) return 1;
  const faltan = itemsDe(e.lic).filter((i) => nivel(e.mem, i.id, hoy) !== 'sabida').length;
  return Math.max(1, Math.min(9, Math.ceil((faltan * 1.8) / LARGO / d)));
}
