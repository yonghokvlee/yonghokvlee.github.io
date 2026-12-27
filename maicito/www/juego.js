// Lo que comparten los dos juegos: figuras para ganar y cartones. Sin pantalla.
import { CARTAS } from "./cartas.js";
import { barajar } from "./motor.js";
/** Azar con semilla. */
export function semilla(s) { let h = 1779033703 ^ s.length; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const FORMAS = { linea: LINEAS, esquinas: [[0, 2, 6, 8]], equis: [[0, 2, 4, 6, 8]], lleno: [[0, 1, 2, 3, 4, 5, 6, 7, 8]] };
export const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Cartones de papel o para mandar: n casillas sin repetir. */
export const carton = (casillas, rnd) => barajar(CARTAS.map(c => c.n), rnd).slice(0, casillas);
/** Cartón de bingo de 75, por filas: cada columna saca de su letra y el centro (0) es libre. */
export function cartonBingo(rnd) { const col = [0, 1, 2, 3, 4].map(k => barajar(Array.from({ length: 15 }, (_, i) => k * 15 + i + 1), rnd).slice(0, 5)); return Array.from({ length: 25 }, (_, i) => i === 12 ? 0 : col[i % 5][Math.floor(i / 5)]); }
