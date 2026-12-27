import type { Estado } from './guardado.ts';
import { aFecha } from './fechas.ts';
import { minutosPara, numDia } from './motor.ts';
export const diasPara = (iso: string | null, hoy: number) => (iso ? numDia(aFecha(iso)) - hoy : null);
function minutosJustos(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) { const d = diasPara(e.examen, hoy); return d === null || d < 0 ? null : minutosPara(e.mem, e.lic, hoy, 95) / Math.max(1, d); }
/** Minutos de estudio por día para llegar al examen con margen: casi todos los temas vistos y repasados. */
export function minutosPorDia(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) {
  const m = minutosJustos(e, hoy); return m === null ? null : Math.max(5, Math.ceil(m / 5) * 5);
}
/** Preguntas distintas para hoy: 20 sin fecha y, con fecha, las que hacen falta para llegar, sin pasar de 60: una meta de 100 no se cumple, se abandona. El día del examen, 20. A unos 25 segundos cada una, contando la lectura. Sale de los minutos sin redondear, para que no salte de 40 a 20 de un día a otro. */
export function metaHoy(e: Pick<Estado, 'examen' | 'mem' | 'lic'>, hoy: number) { const m = minutosJustos(e, hoy); return m === null || diasPara(e.examen, hoy) === 0 ? 20 : Math.max(20, Math.min(60, Math.ceil((m * 60) / 25 / 5) * 5)); }
export const hechasHoy = (e: Pick<Estado, 'mem'>, hoy: number) => Object.values(e.mem).filter((x) => x.u === hoy).length;
