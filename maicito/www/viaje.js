// El viaje: seis pueblos en feria, cuatro manos en cada uno. Reglas puras, sin pantalla.
// Al ganar una mano se escoge una carta de poder. Tres corazones: si se acaban, termina el viaje.
import * as J from "./juego.js";
export const PUEBLOS = ["jocotenango", "sumpango", "coban", "xela", "chichi", "esquipulas"], MANOS = 4, VIDAS = 3, MAX_VIDAS = 5;
/** La última mano de cada pueblo es contra el campeón y trae su maña. ventaja: empieza con un maíz. rapido: cantan más seguido. tapado: tres figuras boca abajo. */
export const MANAS = [["ventaja"], ["rapido"], ["tapado"], ["ventaja", "rapido"], ["tapado", "rapido"], ["ventaja", "tapado", "rapido"]];
const FIGURAS = [["linea", "esquinas", "linea"], ["te", "linea", "esquinas"], ["ele", "esquinas", "cruz"], ["equis", "te", "ele"], ["cruz", "lleno", "te"], ["ele", "equis", "lleno"]], GRANDES = ["equis", "cruz", "ele", "equis", "cruz", "lleno"];
/** Poderes: hasta qué nivel suben y en qué pueblo aparecen por primera vez. Cada uno usa la carta del mismo nombre. */
export const PODERES = {
  sol: { max: 1, desde: 0 }, luna: { max: 1, desde: 0 }, rana: { max: 1, desde: 0 }, soldado: { max: 2, desde: 0 }, corazon: { max: Infinity, desde: 0 }, mano: { max: 2, desde: 0 },
  arana: { max: 3, desde: 1 }, catrin: { max: Infinity, desde: 1 }, campana: { max: 1, desde: 2 }, paraguas: { max: 1, desde: 2 }, estrella: { max: 1, desde: 3 }, diablito: { max: 1, desde: 4 },
};
const VENTAJA = 15; // maíces que ya traen puestos los vecinos al final del mapa, entre los tres
export const OTRA_VEZ = 5; // maíces que cuesta ver otras tres cartas
export const nuevo = (vuelta = 0, semilla = Math.random().toString(36).slice(2)) => ({ semilla, vuelta, pueblo: 0, mano: 0, vidas: VIDAS, poderes: {}, maices: 0, jugadas: 0, ganadas: 0, seguidas: 0 });
export const nivel = (V, p) => V.poderes[p] || 0;
export const campeon = V => V.mano === MANOS - 1;
/** De 0 (primera mano) a 1 (última); cada vuelta al mapa empieza más arriba. */
export const dificultad = V => Math.min(1.25, (V.pueblo * MANOS + V.mano) / (PUEBLOS.length * MANOS - 1) + V.vuelta * .3);
export const azarDe = (V, para) => J.semilla(`${V.semilla}|${para}|${V.jugadas}`);

export function preparar(V) {
  const rnd = azarDe(V, "mano"), d = dificultad(V), jefe = campeon(V);
  const m = J.repartir(jefe ? GRANDES[V.pueblo] : FIGURAS[V.pueblo][V.mano], rnd);
  m.carton = m.opciones[0]; m.jefe = jefe; m.manas = jefe ? MANAS[V.pueblo] : [];
  m.despiste = Math.max(.02, .62 - .75 * d) + .08 * nivel(V, "arana"); m.sordos = nivel(V, "soldado") + (V.vuelta ? 0 : [3, 2, 2, 1][V.pueblo * MANOS + V.mano] || 0); m.cada = nivel(V, "rana") ? 2 : J.REGALO; m.gratis = nivel(V, "sol"); m.cambios = nivel(V, "mano"); m.campana = nivel(V, "campana"); m.estrella = nivel(V, "estrella");
  J.acomodar(m, m.carton); const pone = v => { const f = J.falta(m.mano, v.puestas); if (f.n > 1) v.puestas[f.forma.find(k => !v.puestas[k])] = true; };
  for (let k = 0; k < Math.round(d * VENTAJA); k++) pone(m.vecinos[k % 3]); // mientras más lejos, mejores vecinos: ya traen maíces puestos
  if (m.manas.includes("ventaja")) pone(m.vecinos[0]); if (nivel(V, "diablito")) m.vecinos.forEach(pone);
  m.tapadas = m.manas.includes("tapado") ? [...Array(9).keys()].sort(() => rnd() - .5).slice(0, 3) : [];
  return m;
}
/** Estrella: cuando a usted le falta una, esa carta sale entre las tres siguientes. Una vez por mano. */
export function acercar(m, puestas, i) {
  const f = J.falta(m.mano, puestas); if (!m.estrella || f.n !== 1) return false; const n = m.carton[f.forma.find(k => !puestas[k])], j = m.mazo.indexOf(n), a = i + 2; if (j <= a || a >= m.mazo.length) return false;
  m.estrella = 0; [m.mazo[a], m.mazo[j]] = [m.mazo[j], m.mazo[a]]; return true;
}
/** Campana: al primer vecino que quede a una se le cae un maíz. Una vez por mano. */
export function distraer(m) { if (!m.campana) return null; const v = m.vecinos.find(v => J.falta(m.mano, v.puestas).n === 1); if (!v) return null; m.campana = 0; v.puestas[v.puestas.indexOf(true)] = false; return v; }
/** Mano: cambia una figura del cartón por otra que está por salir. Devuelve el número nuevo. */
export function cambiar(m, k, i) { const n = m.mazo.slice(i + 1).find(x => !m.carton.includes(x)); if (!m.cambios || !n) return null; m.cambios--; m.carton[k] = n; m.tapadas = m.tapadas.filter(x => x !== k); return n; }

/** Tres poderes para escoger. El corazón solo sale si hace falta. */
export function ofrecer(V, tiro = 0) {
  const rnd = azarDe(V, "poder" + tiro), hasta = Math.max(V.pueblo, V.vuelta ? 9 : 0), op = Object.keys(PODERES).filter(p => PODERES[p].desde <= hasta && nivel(V, p) < PODERES[p].max && (p !== "corazon" || V.vidas < MAX_VIDAS));
  const out = []; while (out.length < 3 && op.length) out.push(op.splice(Math.floor(rnd() * op.length), 1)[0]);
  if (V.vidas === 1 && !out.includes("corazon")) out[0] = "corazon"; return out; // con un solo corazón siempre hay cómo salvarse
}
export function tomar(V, p) { if (p === "corazon") V.vidas = Math.min(MAX_VIDAS, V.vidas + 1); else V.poderes[p] = nivel(V, p) + 1; }
/** Maíces de un acierto. */
export const vale = (V, rapido) => J.maices(rapido) * (1 + nivel(V, "catrin")) * (nivel(V, "diablito") ? 2 : 1);
/** Cierra la mano. Devuelve qué sigue: "poder", "pueblo" (ganó al campeón), "vuelta" (completó el mapa), "repite" o "fin". */
export function cerrar(V, gano, nadie = false) {
  const jefe = campeon(V); V.jugadas++;
  if (!gano) { V.seguidas = 0; if (nadie) return "repite"; if (V.poderes.paraguas && V.mojado !== V.pueblo) { V.mojado = V.pueblo; return "repite"; } V.vidas--; return V.vidas > 0 ? "repite" : "fin"; }
  V.ganadas++; V.seguidas++; V.maices += (jefe ? 15 : 5) * (1 + nivel(V, "catrin"));
  if (!jefe) { V.mano++; return "poder"; }
  V.mano = 0; V.pueblo++; if (V.pueblo < PUEBLOS.length) return "pueblo"; V.pueblo = 0; V.vuelta++; delete V.mojado; return "vuelta";
}
