/** Cuántas preguntas caben en unos 5 minutos según lo que tarda cada quien. Así la subida dura lo mismo para todos. */
export const META_SEG = 270, MIN_PREG = 7, MAX_PREG = 14, RITMO_INICIAL = 22.5, TOPE_PASO = 90;
export const cuantasCaben = (ritmo: number) => Math.max(MIN_PREG, Math.min(MAX_PREG, Math.round(META_SEG / (ritmo > 0 ? ritmo : RITMO_INICIAL))));
/** seg: segundos de toda la subida (con las repetidas); n: preguntas nuevas o de repaso que traía. */
export const nuevoRitmo = (ritmo: number, seg: number, n: number) => (n > 0 && seg > 0 ? 0.6 * ritmo + 0.4 * (seg / n) : ritmo);
