/**
 * Cuándo se puede mostrar un anuncio de pantalla completa. No depende de esta app: sirve igual en otra.
 * Google Play prohíbe los que salen de sorpresa o al empezar algo; se permiten después de la pantalla de resultado.
 */
export type Reglas = { libres: number; porDia: number; separacion: number; arranque: number };
export const REGLAS: Reglas = {
  libres: 3, // las primeras partidas de la vida van sin anuncio (la prueba cuenta como una)
  porDia: 4, // más de cuatro casi no deja más: scripts/ingresos.mjs
  separacion: 150_000, // milisegundos entre uno y otro
  arranque: 60_000, // y desde que se abrió la app
};
export type Cuenta = { dia: number; hoy: number; ultimo: number };
export const CERO: Cuenta = { dia: -1, hoy: 0, ultimo: 0 };

export function toca(c: Cuenta, x: { partidas: number; ahora: number; dia: number; abierta: number }, r: Reglas = REGLAS): boolean {
  // Si alguien atrasó el reloj, lo último queda en el futuro: no se castiga con un anuncio ni se bloquea para siempre.
  const pasaron = x.ahora - c.ultimo;
  return x.partidas > r.libres && (c.dia !== x.dia || c.hoy < r.porDia) && (pasaron < 0 || pasaron >= r.separacion) && x.ahora - x.abierta >= r.arranque;
}
export const anotar = (c: Cuenta, ahora: number, dia: number): Cuenta => ({ dia, hoy: (c.dia === dia ? c.hoy : 0) + 1, ultimo: ahora });
export function leerCuenta(s: string | null): Cuenta {
  try { const c = JSON.parse(s ?? ''); return [c.dia, c.hoy, c.ultimo].every(Number.isFinite) ? { dia: c.dia, hoy: c.hoy, ultimo: c.ultimo } : CERO; } catch { return CERO; }
}
