// La feria: tres manos cortas contra tres vecinos. Reglas puras, sin pantalla.
import { CARTAS } from "./cartas.js";
import { barajar } from "./motor.js";
/** Azar con semilla: la feria del día es igual para todos. */
export function semilla(s) { let h = 1779033703 ^ s.length; for (const x of s) h = Math.imul(h ^ x.charCodeAt(0), 3432918353), h = h << 13 | h >>> 19; let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** La figura de la segunda mano cambia cada día, para que la feria de hoy no sea la de ayer. */
const DEL_DIA = ["equis", "cruz", "te", "ele"];
export const manosDe = (hoy, extra = 0) => { const [a, m, d] = hoy.split("-").map(Number); return ["linea", DEL_DIA[(Math.round(Date.UTC(a, m - 1, d) / 864e5) + extra) % 4], "lleno"]; };
export const MANOS = ["linea", "esquinas", ...DEL_DIA, "lleno"];
const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const FORMAS = { linea: LINEAS, esquinas: [[0, 2, 6, 8]], equis: [[0, 2, 4, 6, 8]], cruz: [[1, 3, 4, 5, 7]], te: [[0, 1, 2, 4, 7]], ele: [[0, 3, 6, 7, 8]], lleno: [[0, 1, 2, 3, 4, 5, 6, 7, 8]] };
/** Cuántas casillas faltan para ganar, y cuáles son las del mejor camino. */
export function falta(mano, puestas) { let m = 9, f = []; for (const l of FORMAS[mano]) { const x = l.filter(k => !puestas[k]); if (x.length < m) { m = x.length; f = l; } } return { n: m, forma: f }; }
export const VECINOS = ["dama", "catrin", "musico", "rana", "valiente", "sirena", "soldado", "gallo"];
export const DESPISTE = .17; // los vecinos platican: a veces no oyen y ponen el maíz dos cartas después
export const REGALO = 3;     // cada 3 maíces puestos a tiempo, uno gratis donde uno quiera: así poner atención sí vale
/** A tiempo = antes de que salgan dos cartas más. Da chance a la gente mayor. */
export const aTiempo = (salio, ahora) => ahora - salio <= 1;
export const MAZO = 21;      // veintiuna cartas: con más, uno pasaba hasta 13 segundos sin nada que hacer

export function repartir(mano, rnd) {
  const mazo = barajar(CARTAS.map(c => c.n), rnd).slice(0, MAZO), carton = () => barajar(mazo, rnd).slice(0, 9);
  return { mano, mazo: barajar(mazo, rnd), opciones: [carton(), carton(), carton()], vecinos: barajar(VECINOS, rnd).slice(0, 3).map(id => ({ id, carton: carton(), puestas: Array(9).fill(false), tarde: [] })), rnd };
}
export const SECO = 3; // nunca salen más de tres cartas seguidas que no estén en su cartón
/** Acomoda lo que falta del mazo para que la persona siempre tenga algo que poner. Se dice en docs/기준.md. */
export function acomodar(m, carton) { let s = 0; m.mazo.forEach((n, i) => { if (carton.includes(n)) s = 0; else if (++s > SECO) { const j = m.mazo.findIndex((x, k) => k > i && carton.includes(x)); if (j > 0) { [m.mazo[i], m.mazo[j]] = [m.mazo[j], m.mazo[i]]; s = 0; } } }); return m; }
/** Los vecinos oyen la carta i. Devuelve el que completó, si hay. */
export function vecinosOyen(m, i) {
  let gana = null; if (i < (m.sordos || 0)) return null; // el soldado los tiene distraídos al principio
  for (const v of m.vecinos) {
    v.tarde = v.tarde.filter(([k, cuando]) => { if (i >= cuando) { v.puestas[k] = true; return false; } return true; });
    const k = v.carton.indexOf(m.mazo[i]); if (k >= 0) { if (m.rnd() < (m.despiste ?? DESPISTE)) v.tarde.push([k, i + 2]); else v.puestas[k] = true; }
    if (!gana && !falta(m.mano, v.puestas).n) gana = v;
  }
  return gana;
}
export const VOLADA = 2600; // ms desde que sale la carta; con menos, una persona mayor no lo lograba nunca
export const maices = rapido => rapido ? 2 : 1;

/** Cartas nuevas para el álbum: primero las que faltan. */
export function premio(album, cuantas, rnd) {
  const out = []; for (let k = 0; k < cuantas; k++) {
    const min = Math.min(...CARTAS.map(c => (album[c.n] || 0) + (out.includes(c.n) ? 1 : 0)));
    const op = CARTAS.filter(c => (album[c.n] || 0) + (out.includes(c.n) ? 1 : 0) === min); out.push(op[Math.floor(rnd() * op.length)].n);
  } return out;
}
export const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const ayer = h => { const [a, m, d] = h.split("-").map(Number); return dia(new Date(a, m - 1, d - 1)); };
export const rachaViva = (S, hoy) => S.ultimo === hoy || S.ultimo === ayer(hoy) ? S.racha : 0;
export function anotarDia(S, hoy) { if (S.ultimo === hoy) return; S.racha = S.ultimo === ayer(hoy) ? (S.racha || 0) + 1 : 1; S.ultimo = hoy; S.mejor = Math.max(S.mejor || 0, S.racha); }
/** Cartones de papel o para mandar: n casillas sin repetir. */
export const carton = (casillas, rnd) => barajar(CARTAS.map(c => c.n), rnd).slice(0, casillas);
/** Cartón de bingo de 75, por filas: cada columna saca de su letra y el centro (0) es libre. */
export function cartonBingo(rnd) { const col = [0, 1, 2, 3, 4].map(k => barajar(Array.from({ length: 15 }, (_, i) => k * 15 + i + 1), rnd).slice(0, 5)); return Array.from({ length: 25 }, (_, i) => i === 12 ? 0 : col[i % 5][Math.floor(i / 5)]); }
/** Cuál de las tres frases toca: cambia cada día y en cada mano, para que un vecino no repita chiste. */
export const cual = (hoy, mano, extra = 0) => { const [a, m, d] = hoy.split("-").map(Number); return (Math.round(Date.UTC(a, m - 1, d) / 864e5) + mano + extra) % 3; };
