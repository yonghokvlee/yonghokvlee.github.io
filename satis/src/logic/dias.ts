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
/** Días que faltan para el primero del mes de la prueba. 0: ya es ese mes. null: no lo puso o ya pasó. */
export const diasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d > 0 ? Math.ceil(d) : a === hoy.getFullYear() && m === hoy.getMonth() + 1 ? 0 : null; };
