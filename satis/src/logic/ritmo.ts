/** Segundos por pregunta de cada quien, para decir cuánto va a tardar la práctica. */
/** Nadie lee y contesta en menos: quien va tocando al azar no debe ver «1 minuto». */
const MINIMO = 20;
export const RITMO_INICIAL = 22.5, TOPE_PASO = 90;
export const minutos = (n: number, ritmo = RITMO_INICIAL) => Math.max(1, Math.round((n * Math.max(MINIMO, ritmo > 0 ? ritmo : RITMO_INICIAL)) / 60));
/** seg: segundos de toda la práctica (con las repetidas); n: preguntas que traía. */
export const nuevoRitmo = (ritmo: number, seg: number, n: number) => (n > 0 && seg > 0 ? 0.6 * ritmo + 0.4 * (seg / n) : ritmo);
/** «24:05», lo que queda de un simulacro. */
export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
