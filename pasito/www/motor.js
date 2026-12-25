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
// Cómo empieza un juego que ya hicieron: -1 por la forma fácil, 0 como es, 1 con el reto.
export function modo(log, id) { let m = 0; for (const e of log) if (e.id === id) m = Math.max(-1, Math.min(1, e.r === 3 ? m + 1 : e.r === 1 ? m - 1 : m)); return m; }
// Qué le funciona: juegos de moverse o tranquilos. Solo habla cuando hay suficiente y la diferencia es clara.
export function gusta(log) {
  const c = [[0, 0], [0, 0]]; for (const e of log) { const j = POR[e.id]; if (j) { c[j.mov][1]++; if (e.r >= 2) c[j.mov][0]++; } }
  const [q, m] = c; if (q[1] < 3 || m[1] < 3) return null; const d = m[0] / m[1] - q[0] / q[1]; return Math.abs(d) < .3 ? null : { mov: d > 0 ? 1 : 0, a: m[0], b: m[1], c: q[0], d: q[1] };
}
export const cuesta = log => log.length > 1 && log.slice(-2).every(e => e.r < 2);
// Todos los juegos seguros, del más indicado al menos indicado para hoy.
export function orden(h, log, hoy, hora = 12) {
  const areaU = POR[log[log.length - 1]?.id]?.area, nv = Object.fromEntries(AREAS.map(a => [a, nivel(h, log, a)])), g = gusta(log), mal = cuesta(log), meta = log.slice(-3).filter(e => POR[e.id]?.area === h?.prio).length;
  return seguros(h).map(j => {
    const v = log.filter(e => e.id === j.id), u = v[v.length - 1], hace = u ? hoy - u.d : 99, dos = v.length > 1 && v.slice(-2).every(e => e.r < 2);
    let s = -2 * Math.abs(j.paso - nv[j.area]) + j.gana * .6 + hash(j.id + hoy) * .9;
    if (h?.prio === j.area) s += meta < 2 ? 4 : 1.5; else if (areaU === j.area) s -= 1.6;
    if (hora >= 19 && j.mov) s -= 5; // de noche, nada de saltar
    if (g) s += g.mov === j.mov ? .8 : -.8;
    if (mal) s += (j.paso === 1 ? 1 : -1) + (v.some(e => e.r === 3) ? 3 : 0); // después de días difíciles, algo que ya le salió
    if (!u) s += 1.2; else if (hace === 0) s -= 20; else if (hace === 1) s -= 12; else if (dos) s -= hace < 14 ? 9 : 1; else if (u.r === 0) s -= hace < 14 ? 6 : 1; else if (u.r === 3) s -= hace < 6 ? 5 : mal ? 0 : .5; else s += hace <= 8 ? 1.4 : .6;
    return { j, s };
  }).sort((a, b) => b.s - a.s).map(x => x.j);
}
