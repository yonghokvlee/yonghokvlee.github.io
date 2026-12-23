/** Número de día según el calendario del teléfono (no la hora UTC). */
export const numDia = (f: Date) => Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 86400000);
export type Racha = { racha: number; mejor: number; ultimo: number; carpas: number; hechos: number };
export const SIN_RACHA: Racha = { racha: 0, mejor: 0, ultimo: 0, carpas: 1, hechos: 0 };
export const MAX_CARPAS = 2, CADA = 5;
/** Una carpa cubre un día sin subir. Se usan solas y se gana una cada 5 días seguidos. */
export function verRacha(r: Racha, hoy: number): { viva: number; carpas: number; hoyHecho: boolean; usadas: number } {
  if (!r.ultimo || hoy <= r.ultimo) return { viva: r.racha, carpas: r.carpas, hoyHecho: r.ultimo > 0 && hoy <= r.ultimo, usadas: 0 };
  const perdidos = hoy - r.ultimo - 1;
  if (perdidos > r.carpas) return { viva: 0, carpas: r.carpas, hoyHecho: false, usadas: 0 };
  return { viva: r.racha, carpas: r.carpas - perdidos, hoyHecho: false, usadas: perdidos };
}
export function marcarDia(r: Racha, hoy: number): Racha & { gano: boolean } {
  const v = verRacha(r, hoy);
  if (v.hoyHecho) return { ...r, gano: false };
  const racha = v.viva + 1, gano = racha % CADA === 0 && v.carpas < MAX_CARPAS;
  return { racha, mejor: Math.max(r.mejor, racha), ultimo: hoy, carpas: v.carpas + (gano ? 1 : 0), hechos: r.hechos + 1, gano };
}
