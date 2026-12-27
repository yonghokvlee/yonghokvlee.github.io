/** Número de día según el calendario del teléfono (no la hora UTC). */
export const numDia = (f: Date) => Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 86400000);
export type Racha = { racha: number; mejor: number; ultimo: number; hechos: number };
export const SIN_RACHA: Racha = { racha: 0, mejor: 0, ultimo: 0, hechos: 0 };
/** Faltar un día no corta la racha; faltar dos seguidos, sí. Antes se guardaban días libres que se ganaban, y nadie entendía cuándo se cortaba. */
export function verRacha(r: Racha, hoy: number): { viva: number; hoyHecho: boolean; falto: boolean } {
  if (!r.ultimo || hoy <= r.ultimo) return { viva: r.racha, hoyHecho: r.ultimo > 0 && hoy <= r.ultimo, falto: false };
  const perdidos = hoy - r.ultimo - 1;
  return { viva: perdidos > 1 ? 0 : r.racha, hoyHecho: false, falto: perdidos === 1 };
}
export function marcarDia(r: Racha, hoy: number): Racha {
  const v = verRacha(r, hoy);
  if (v.hoyHecho) return r;
  const racha = v.viva + 1;
  return { racha, mejor: Math.max(r.mejor, racha), ultimo: hoy, hechos: r.hechos + 1 };
}
/** La fecha que puso, si todavía no pasa: una vieja no debe quedar marcada mientras el inicio pregunta por la nueva. */
export const vigente = (prueba: string, hoy: Date) => (diasPara(prueba, hoy) === null ? '' : prueba);
/** Desde aquí conviene más un simulacro y volver a lo fallado que ver temas nuevos. */
export const CERCA = 14;
/** Días que faltan para la prueba. Si solo puso el mes, se cuenta hasta el primero, para no prometer de más. 0: ya es ese mes. null: no lo puso o ya pasó. */
export function diasPara(prueba: string, hoy: Date): number | null {
  const x = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(prueba); if (!x) return null;
  const a = +x[1], m = +x[2] - 1, d = numDia(new Date(a, m, x[3] ? +x[3] : 1)) - numDia(hoy);
  return d > 0 ? d : x[3] ? (d === 0 ? 0 : null) : a === hoy.getFullYear() && m === hoy.getMonth() ? 0 : null;
}
