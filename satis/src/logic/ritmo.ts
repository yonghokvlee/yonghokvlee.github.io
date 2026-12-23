/** Cuántas preguntas caben en unos 5 minutos según lo que tarda cada quien. Así la subida dura lo mismo para todos. */
export const META_SEG = 270, MIN_PREG = 5, MAX_PREG = 14, RITMO_INICIAL = 22.5, TOPE_PASO = 90;
export const cuantasCaben = (ritmo: number, largo = META_SEG) => Math.max(MIN_PREG, Math.min(Math.round((MAX_PREG * largo) / META_SEG), Math.round(largo / (ritmo > 0 ? ritmo : RITMO_INICIAL))));
/** Quien casi siempre pide otra subida recibe subidas un poco más largas, hasta 8 minutos; si deja de pedirlas, vuelven a 5 (ronda 20). */
export const MAX_LARGO = 480, nuevoLargo = (largo: number, extra: boolean) => Math.max(META_SEG, Math.min(MAX_LARGO, largo + (extra ? 45 : -20)));
export const minutos = (largo: number) => Math.max(5, Math.round(largo / 60));
/** Una subida extra es corta: tres minutos, para que quepa en el rato que queda (ronda 22). */
export const EXTRA_SEG = 180;
/** seg: segundos de toda la subida (con las repetidas); n: preguntas nuevas o de repaso que traía. */
export const nuevoRitmo = (ritmo: number, seg: number, n: number) => (n > 0 && seg > 0 ? 0.6 * ritmo + 0.4 * (seg / n) : ritmo);
