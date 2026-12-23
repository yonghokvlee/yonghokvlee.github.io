// Anuncios: no hay en el primer lanzamiento. Se encienden cuando la app pase de 100 usuarios al día (decisión del 2026-12-23).
// Único lugar permitido: al cerrar "Tu día" o el resultado de Relámpago. Nunca entre letras, nunca con el reloj corriendo.
export const ENCENDIDO = false;
export const TOPE = 3, ESPERA = 3 * 60e3;
export const puede = (S, hoy, ahora = Date.now()) => { if (!ENCENDIDO || S.primero === hoy) return false; const a = S.ad?.j === hoy ? S.ad : { n: 0, t: 0 }; return a.n < TOPE && ahora - a.t >= ESPERA; };
