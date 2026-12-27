import { paso, periodoEn, proximaVez, type Evento } from './logica.ts';
/** Los días para los que la familia guardó un plan y que todavía no pasan. Si ya pasaron, o lo guardó sin fijarse en el día, el próximo que abra. */
export function diasGuardados(e: Evento, fechas: Record<string, string[]>, hoy: string, ahora: number): string[] {
  const suyos = (fechas[e.id] ?? []).filter((f) => { const p = f >= hoy ? periodoEn(e, f) : null; return p && !(f === hoy && paso(e, p, ahora)); }).sort();
  if (suyos.length) return suyos;
  const f = proximaVez(e, hoy, ahora);
  return f ? [f] : [];
}
