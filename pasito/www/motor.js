// Elige el juego de hoy. Sin red y sin pantalla: lo usan la app y las pruebas.
import { JUEGOS, POR } from "./juegos.js";
export const AREAS = ["len", "sen", "aba", "soc", "mot", "auto"];
export const PRIMERO = "aba-tambor";
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// Seguridad primero: estas reglas nunca se relajan.
const NO = { nowalk: ["walk", "jump"], nohear: ["hear"], nosee: ["see"], nohands: ["hands"], choke: ["food"], seizure: ["breath"] };
// Mientras la familia no haya contestado, solo salen juegos que le convienen a cualquiera.
const NADIE = { habla: 1, flags: Object.fromEntries(Object.keys(NO).map(k => [k, true])) };
export function seguro(j, h) {
  const { flags = {} } = h || NADIE;
  return !Object.keys(NO).some(k => flags[k] && NO[k].some(t => j.tags.includes(t)));
}
export const seguros = h => JUEGOS.filter(j => seguro(j, h) || (!h && j.id === PRIMERO));

// Nivel por área: sale de cómo se comunica y se corrige con lo que pasó. r: 0 no quiso, 1 todavía no, 2 un poco, 3 sí.
export function nivel(h, log, area) {
  let n = h?.habla || 1;
  for (const e of log) { const j = POR[e.id]; if (!j || j.area !== area) continue; if (e.r === 3 && j.paso >= n - .5) n += .5; else if (e.r === 1 && j.paso <= n + .5) n -= .5; n = Math.max(1, Math.min(3, n)); }
  return n;
}
// Le queda por cómo se comunica. A un niño que casi no habla nunca se le propone una adivinanza. Vestirse no depende de hablar: si es la meta, entra siempre.
export const apto = (j, h) => { if (j.area === "auto" && h?.prio === "auto") return true; const n = h?.habla || 1, [a, z] = j.habla || [1, 3]; return n >= a && n <= z; };
// Lo que se prometió al terminar es lo que sale la próxima vez: -1 la forma fácil, 0 como es, 1 con el reto. Un «un poco» se repite igual. Cada partida guarda en m cómo se jugó.
export function modo(log, id) { const e = log.findLast(e => e.id === id); if (!e) return 0; const m = e.m || 0; return Math.max(-1, Math.min(1, m + (e.r === 3 ? 1 : e.r === 2 ? 0 : -1))); }
export const domina = (log, id) => { const e = log.findLast(e => e.id === id); return !!e && e.m === 1 && e.r === 3; };
export const cuesta = log => log.length > 1 && log.slice(-2).every(e => e.r < 2);
// Una mala racha larga: ya no es cosa de cambiar de juego, y hay que decírselo a quien lo intenta.
export const racha = log => log.length > 4 && log.slice(-5).filter(e => e.r < 2).length > 3;
// «La próxima vez» es la próxima vez: lo de ayer vuelve una vez más, con lo que se prometió. Dos días seguidos y descansa.
export function continua(log, hoy, hora = 12, h = null) {
  const e = log[log.length - 1]; if (!e || !e.r || e.d >= hoy || hoy - e.d > 4 || domina(log, e.id) || !POR[e.id] || hora >= 19 && POR[e.id].mov || e.id === PRIMERO && h && h.prio !== "aba") return null; // el tambor es la puerta de entrada: si la meta es otra, se pasa a ella
  return new Set(log.filter(x => x.id === e.id && hoy - x.d < 8).map(x => x.d)).size < 2 ? e.id : null;
}
// Todos los juegos seguros, del más indicado al menos indicado para hoy.
export function orden(h, log, hoy, hora = 12) {
  const areaU = POR[log[log.length - 1]?.id]?.area, nv = Object.fromEntries(AREAS.map(a => [a, nivel(h, log, a)])), mal = cuesta(log), meta = log.slice(-3).filter(e => POR[e.id]?.area === h?.prio).length;
  const sigue = continua(log, hoy, hora, h);
  return seguros(h).map(j => {
    const v = log.filter(e => e.id === j.id), u = v[v.length - 1], hace = u ? hoy - u.d : 99, veces = v.filter(e => hoy - e.d < 21).length;
    let s = -2 * Math.abs(j.paso - nv[j.area]) + j.gana * .6 + hash(j.id + hoy) * .9;
    if (h?.prio === j.area) s += meta < 2 ? 6.5 : 1.5; else if (areaU === j.area) s -= 1.6;
    if (hora >= 19) s += j.calma ? 1.5 : j.mov ? -5 : 0; // de noche, nada de saltar
    if (mal) s += (j.paso === 1 ? 1 : -1) + (v.some(e => e.r === 3) ? 3 : 0) - (modo(log, j.id) > 0 ? 12 : 0) - (j.paso - 1) * 3 - (j.min > 5 ? 3 : 0); // después de días difíciles, algo que ya le salió
    // Descansa antes de volver: tres días siempre, más si lo rechazó o si ya le sale con todo y reto.
    if (!u) s += 1.5; else { const pausa = domina(log, j.id) ? 12 : u.r === 0 ? 10 : u.r === 3 ? 5 : 3; s -= hace === 0 ? 24 : hace === 1 ? 20 : hace <= pausa ? 9 : 0; s -= veces * 1.4; if (hace > pausa && hace < 12 && (u.r === 1 || u.r === 2)) s += 1.2; }
    if (j.id === sigue) s += 100;
    if (!apto(j, h)) s -= 40;
    return { j, s };
  }).sort((a, b) => b.s - a.s).map(x => x.j);
}
