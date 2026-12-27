// Las reglas de la lotería de gestos, sin pantalla: dos lados, las mismas nueve cartas en distinto orden, y se la lleva quien la toca primero.
import { barajar } from "./motor.js";

/** Familias que se confunden al actuarlas. El cartón junta tres de cada una: ahí están la duda y la risa. */
export const FAMILIAS = { aves: ["gallo", "garza", "pajaro", "cotorro"], musica: ["bandolon", "violoncello", "arpa", "tambor", "musico"], agua: ["camaron", "pescado", "sirena", "chalupa", "rana"], gente: ["dama", "catrin", "borracho", "soldado", "valiente"], susto: ["muerte", "calavera", "diablito", "arana", "alacran", "venado"], cielo: ["sol", "luna", "mundo", "estrella", "palma"], cosas: ["paraguas", "botella", "campana", "escalera", "corona", "bota"] };
export const TURNO = 30, VENTAJA = 5, APURO = 10; // los de quien actúa buscan solos cinco segundos; después el otro lado se la puede robar. Si un lado falla, al otro le quedan diez
export const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** Las que cualquiera actúa al ponerse de pie. La primera partida solo lleva de estas; después, una de las dos que se ofrecen, mientras queden. */
export const FACILES = ["gallo", "garza", "rana", "pescado", "soldado", "borracho", "tambor", "musico", "campana", "escalera", "paraguas", "corona", "venado", "diablito"];
/** Actúa un lado y después el otro (act). Cada lado tiene un solo toque por carta (fuera): si falla, queda viendo. car: las nueve cartas. ord[lado][casilla]: cuál de ellas va ahí. de[carta]: de qué lado es, o null. */
export function nuevo(rnd = Math.random, act = 0, primera = false) {
  const car = primera ? barajar(FACILES, rnd).slice(0, 9) : barajar(Object.keys(FAMILIAS), rnd).slice(0, 3).flatMap(f => barajar(FAMILIAS[f], rnd).slice(0, 3)), n = [...car.keys()];
  return { car, ord: [barajar(n, rnd), barajar(n, rnd)], de: Array(9).fill(null), k: null, act, fuera: [false, false], vistas: [] };
}
export const linea = (G, l) => LINEAS.find(x => x.every(p => G.de[G.ord[l][p]] === l)) || null;
/** Dos cartas libres para que escoja quien actúa: no las que acaban de salir, y de familias distintas mientras se pueda. */
export function dos(G, rnd = Math.random) {
  const todas = G.car.map((_, k) => k).filter(k => G.de[k] == null), otras = todas.filter(k => !G.vistas.includes(k)), libres = barajar(otras.length > 1 ? otras : todas, rnd), fam = k => Object.keys(FAMILIAS).find(f => FAMILIAS[f].includes(G.car[k])), facil = k => FACILES.includes(G.car[k]), a = libres.find(facil) ?? libres[0];
  return G.vistas = barajar([a, libres.find(k => k !== a && fam(k) !== fam(a)) ?? libres.find(k => k !== a)].filter(k => k != null), rnd);
}
/** El lado l toca la casilla p. Si acierta, la carta es suya; gana con tres en línea o con cinco cartas. */
export function toca(G, l, p) {
  const k = G.ord[l][p]; if (k !== G.k) { G.fuera[l] = true; return { bien: false, nadie: G.fuera[1 - l] }; } G.de[k] = l; const x = linea(G, l); return { bien: true, k, linea: x, gana: !!x || G.de.filter(d => d === l).length === 5 };
}
/** Termina la carta: le toca actuar al otro lado. */
export function pasa(G) { G.k = G.par = null; G.fuera = [false, false]; G.act = 1 - G.act; }
