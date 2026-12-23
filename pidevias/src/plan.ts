import type { Estado } from './guardado.ts';
import { aFecha } from './fechas.ts';
import { itemsDe, LARGO, numDia } from './motor.ts';
export const diasPara = (iso: string | null, hoy: number) => (iso ? numDia(aFecha(iso)) - hoy : null);
/** Cuántas vueltas por día hacen falta para ver todo una vez y repasarlo antes del examen. */
export function vueltasPorDia(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) {
  const d = diasPara(e.examen, hoy); if (!d || d < 1) return 1;
  const faltan = itemsDe(e.lic).filter((i) => !e.mem[i.id]).length;
  return Math.max(1, Math.min(6, Math.ceil((faltan * 1.35) / LARGO / d)));
}
