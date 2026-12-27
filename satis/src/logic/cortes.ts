/** Cuándo se permite un anuncio de pantalla completa. Solo en cortes naturales: al terminar algo y salir de su resultado, nunca antes ni en medio de una pregunta. */
export type Cortes = { dia: number; n: number; hora: number };
export const MAX_DIA = 4, ESPERA_MIN = 3;
export function tocaCorte(c: Cortes, dia: number, ahora: number, hechos: number): boolean {
  // La primera vez nadie ve anuncios: primero hay que ver que la app sirve.
  if (hechos <= 1) return false;
  return !(c.dia === dia && (c.n >= MAX_DIA || ahora - c.hora < ESPERA_MIN * 60000));
}
export const anotarCorte = (c: Cortes, dia: number, ahora: number): Cortes => ({ dia, n: c.dia === dia ? c.n + 1 : 1, hora: ahora });
