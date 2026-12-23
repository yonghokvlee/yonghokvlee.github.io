// Las reglas de la lotería de gestos, sin pantalla.
import { barajar } from "./motor.js";

/** Las que se pueden actuar sin hablar. */
export const ACTUABLES = "gallo diablito dama catrin paraguas sirena escalera botella valiente gorrito muerte bandolon violoncello garza pajaro mano bota cotorro borracho soldado musico arana camaron jaras cazo alacran calavera campana venado corona chalupa pescado palma rana tambor arpa mundo luna sol rosa corazon estrella".split(" ");
export const TURNO = 45, L = 4;
export const LINEAS = [...[0, 1, 2, 3].map(f => [0, 1, 2, 3].map(c => f * L + c)), ...[0, 1, 2, 3].map(c => [0, 1, 2, 3].map(f => f * L + c)), [0, 5, 10, 15], [3, 6, 9, 12]];
/** La línea completa de un equipo, o null. */
export const linea = (de, eq) => LINEAS.find(l => l.every(k => de[k] === eq)) || null;
/** Dos cartas para que escoja quien actúa: si se puede, una le sirve a su equipo y otra le estorba al contrario. */
export function dos(de, eq, rnd = Math.random) {
  const libres = barajar(de.map((x, k) => x == null ? k : -1).filter(k => k >= 0), rnd), vale = (k, e) => Math.max(...LINEAS.filter(l => l.includes(k) && l.every(x => de[x] == null || de[x] === e)).map(l => l.filter(x => de[x] === e).length), -1);
  if (libres.length < 3) return libres; const a = [...libres].sort((x, y) => vale(y, eq) - vale(x, eq))[0], b = libres.filter(k => k !== a).sort((x, y) => vale(y, 1 - eq) - vale(x, 1 - eq))[0]; return barajar([a, b], rnd);
}
export const nuevo = (rnd = Math.random, sale = 0) => ({ car: barajar(ACTUABLES, rnd).slice(0, L * L), de: Array(L * L).fill(null), eq: sale, k: null });
/** El equipo que actúa toca la casilla t. Si se equivoca, la carta es del otro. */
export function toca(G, t) { const bien = t === G.k, duena = bien ? G.eq : 1 - G.eq; G.de[G.k] = duena; const l = linea(G.de, duena), llena = G.de.every(x => x != null); return { bien, duena, k: G.k, linea: l, llena }; }
