// Elige el juego de hoy. Sin red y sin pantalla: lo usan la app y las pruebas.
import { JUEGOS, POR } from "./juegos.js";
export const AREAS = ["len", "sen", "aba", "soc", "mot", "auto"];
export const PRIMERO = "aba-tambor";
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// Seguridad primero: estas reglas nunca se relajan.
const NO = { nowalk: ["walk", "jump"], nohear: ["hear"], nosee: ["see"], nohands: ["hands"], choke: ["food"], seizure: ["breath"] };
// Mientras la familia no haya contestado, solo salen juegos que le convienen a cualquiera.
const NADIE = { ageM: 18, flags: Object.fromEntries(Object.keys(NO).map(k => [k, true])) };
export function seguro(j, h) {
  const { flags = {}, ageM } = h || NADIE;
  if (j.tags.includes("face") && ageM < 18) return false;
  return !Object.keys(NO).some(k => flags[k] && NO[k].some(t => j.tags.includes(t)));
}
export const seguros = h => JUEGOS.filter(j => seguro(j, h) || (!h && j.id === PRIMERO));

// Nivel por área: sale de la edad y se corrige con lo que pasó. r: 0 no quiso, 1 todavía no, 2 un poco, 3 sí.
export function nivel(h, log, area) {
  let n = !h || h.ageM < 36 ? 1 : h.ageM < 72 ? 2 : 3;
  for (const e of log) { const j = POR[e.id]; if (!j || j.area !== area) continue; if (e.r === 3 && j.paso >= n - .5) n += .5; else if (e.r === 1 && j.paso <= n + .5) n -= .5; n = Math.max(1, Math.min(3, n)); }
  return n;
}
// Todos los juegos seguros, del más indicado al menos indicado para hoy.
export function orden(h, log, hoy) {
  const ult = log[log.length - 1], areaU = ult && POR[ult.id]?.area, nv = Object.fromEntries(AREAS.map(a => [a, nivel(h, log, a)]));
  return seguros(h).map(j => {
    const v = log.filter(e => e.id === j.id), u = v[v.length - 1], hace = u ? hoy - u.d : 99;
    let s = -2.2 * Math.abs(j.paso - nv[j.area]) + j.gana * .6 + hash(j.id + hoy) * .9;
    if (h?.prio === j.area) s += 2.4;
    if (areaU === j.area) s -= 1.6;
    if (!u) s += 1.2; else if (hace === 0) s -= 20; else if (hace === 1) s -= 12; else if (u.r === 0) s -= hace < 14 ? 6 : 1; else if (u.r === 3) s -= hace < 6 ? 5 : .5; else s += hace <= 8 ? 1.8 : .6;
    return { j, s };
  }).sort((a, b) => b.s - a.s).map(x => x.j);
}
