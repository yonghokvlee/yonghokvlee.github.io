// Guardado. Dos lugares que se turnan, cada uno con su firma: si uno queda a medias, el otro sigue entero.
// En el teléfono hay además dos archivos iguales. Lo que no se puede leer se dice y se aparta; nunca se pisa callado.
import { cleanBackup } from "./logic.js";

const LUGAR = ["cuchubal.a", "cuchubal.b"], ANTES = "cuchubal.v2", ROTO = "cuchubal.roto.", MARCA = "cuchubal3";
const obj = x => !!x && typeof x === "object" && !Array.isArray(x);

export function firma(s) { let a = 0x811c9dc5, b = 0x1505; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36); }
export const empaca = (s, rev, at = Date.now()) => { const j = JSON.stringify(s); return [MARCA, rev, at, firma(j), j].join("|"); };
const cabeza = x => { const m = /^cuchubal3\|(\d+)\|(\d+)\|([0-9a-z]+)\|/.exec(x); return m && { rev: +m[1], at: +m[2], f: m[3], j: x.slice(m[0].length) }; };

/** Un grupo entero pasa tal cual; a uno con pedazos ilegibles se le dejan los buenos y se marca. */
function revisa(g) {
  let c = null; try { c = cleanBackup({ app: "cuchubal", v: 2, groups: [g] })?.[0]; } catch {} if (!c) return null;
  const igual = Array.isArray(g.pays) && c.pays.length === g.pays.length && g.people.every(p => typeof p?.name === "string" && typeof p.id === "string") && Number.isInteger(g.round) && c.round === g.round && (g.from || 0) === c.from && obj(g.out) && obj(g.old) && Object.keys(c.out).length === Object.keys(g.out).length
    && typeof g.id === "string" && typeof g.name === "string" && typeof g.amount === "number" && Array.isArray(g.changes ?? []) && obj(g.rem ?? {}) && Array.isArray(g.swaps ?? []) && Array.isArray(g.told ?? []) && Object.values(g.old).every(obj);
  return igual ? g : { ...c, ...(g.ex ? { ex: 1 } : {}), dudoso: 1 };
}
/** Un texto bien guardado. null si está cortado o cambiado. */
export function abre(x) {
  try {
    const h = cabeza(x); if (h) { if (firma(h.j) !== h.f) return null; const s = JSON.parse(h.j); return Array.isArray(s.groups) ? { s, rev: h.rev, at: h.at } : null; }
    const s = JSON.parse(x); if (!Array.isArray(s.groups)) return null; // como guardaban las versiones anteriores, sin firma
    const l = s.groups.map(revisa); return l.every((g, i) => g === s.groups[i]) ? { s, rev: 0, at: 0 } : null;
  } catch { return null; }
}
/** Cierra un JSON cortado en el último dato completo. */
export function cierra(x) {
  const pila = []; let str = false, esc = false, fin = null;
  for (let i = 0; i < x.length; i++) {
    const c = x[i]; if (str) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') str = false; continue; }
    if (c === '"') str = true; else if (c === "{") pila.push("}"); else if (c === "[") pila.push("]");
    else if (c === "}" || c === "]") { if (pila.pop() !== c) break; if (!pila.length) return x.slice(0, i + 1); fin = [i + 1, [...pila]]; }
    else if (c === ",") fin = [i, [...pila]];
  }
  return fin ? x.slice(0, fin[0]) + fin[1].reverse().join("") : "";
}
/** Lo que todavía se entiende de un texto dañado. Todo lo que sale de aquí queda marcado para que la persona lo compare. */
export function rescata(x) {
  const j = cabeza(x)?.j ?? x.slice(Math.max(0, x.indexOf("{"))), sale = gs => (Array.isArray(gs) ? gs : []).map(g => (g?.ex ? null : revisa(g))).filter(Boolean).map(g => ({ ...g, dudoso: 1 }));
  let s = null; for (const y of [j, cierra(j)]) { try { s = JSON.parse(y); } catch { continue; } const l = sale(s?.groups); if (l.length) return { s: { ...s, groups: l }, n: l.length }; }
  const l = []; for (let i = j.indexOf('{"id":'); i >= 0; i = j.indexOf('{"id":', i + 1)) { const y = cierra(j.slice(i)); let g = null; try { g = JSON.parse(y); } catch { continue; } if (Array.isArray(g.turns)) { const [c] = sale([g]); if (c) { l.push(c); i += y.length - 1; } } } // golpe en medio: grupo por grupo
  return { s: { ...(obj(s) ? s : {}), groups: l }, n: l.length };
}
/** De todo lo que se pudo leer, qué usar y qué decir. */
export function elige(textos) {
  const hay = textos.filter(x => typeof x === "string" && x.length), ok = hay.map(abre).filter(Boolean).sort((a, b) => b.rev - a.rev), mal = hay.filter(x => !abre(x));
  const mejor = ok[0], peor = mal.filter(x => { const h = cabeza(x); return !h || !mejor || h.rev > mejor.rev; }); // lo dañado que podía ser más nuevo
  if (!hay.length) return { s: null, rev: 0, estado: "nueva", rotos: [] };
  if (mejor && !peor.length) return { ...mejor, estado: "bien", rotos: [] };
  const rev = Math.max(0, ...hay.map(x => cabeza(x)?.rev || 0));
  if (mejor?.rev) return { ...mejor, rev, estado: "anterior", rotos: peor };
  const r = mal.map(rescata).sort((a, b) => b.n - a.n)[0]; if (mejor && mejor.s.groups.length >= r.n) return { ...mejor, rev, estado: "anterior", rotos: peor };
  return { s: r.s, rev, at: 0, estado: r.n ? "partes" : "perdida", rotos: mal };
}

const cap = () => globalThis.Capacitor?.isNativePlatform?.() && globalThis.capacitorExports?.registerPlugin("Filesystem");
const ruta = i => ({ path: `datos/${i}.json`, directory: "DATA", encoding: "utf8" });
let rev = 0, turno = 0, pausa = false, pend = null, cola = null;

const lee = k => { try { return localStorage.getItem(k); } catch { return null; } };
export async function carga() {
  const fs = cap(), arch = fs ? await Promise.race([Promise.all([0, 1].map(i => fs.readFile(ruta(i)).then(r => r.data, () => null))), new Promise(r => setTimeout(() => r([]), 2000))]) : [];
  const l = LUGAR.map(lee), v = l.map(x => (x && abre(x)?.rev) ?? -1), r = elige([...l, lee(ANTES), ...arch]);
  rev = r.rev; turno = v[0] < v[1] ? 0 : v[1] < v[0] ? 1 : 0;
  try { r.rotos.forEach((x, i) => localStorage.setItem(ROTO + Date.now() + i, x)); } catch { pausa = r.rotos.length > 0; } // sin lugar para apartarlo: no se escribe encima hasta que la persona decida
  if (fs) for (const [i, x] of r.rotos.entries()) fs.writeFile({ ...ruta("roto" + i), data: x, recursive: true }).catch(() => {});
  return r;
}
/** Guarda y vuelve a leer lo escrito. Lanza si el teléfono no dejó. */
export function guarda(s) {
  if (pausa) throw new Error("lo dañado aún no se pudo apartar"); const x = empaca(s, ++rev), k = LUGAR[turno];
  localStorage.setItem(k, x); if (localStorage.getItem(k) !== x) throw new Error("no quedó escrito");
  turno = 1 - turno; if (turno === 0) localStorage.removeItem(ANTES); // ya hay dos copias nuevas
  const fs = cap(); if (fs) { pend = [rev % 2, x]; cola ??= (async () => { while (pend) { const [i, y] = pend; pend = null; await fs.writeFile({ ...ruta(i), data: y, recursive: true }).catch(() => {}); } cola = null; })(); }
}
/** La persona ya vio el aviso: los dos lugares quedan sanos. */
export const sigue = s => { pausa = false; guarda(s); guarda(s); };
/** Al borrar un cuchubal no queda en ninguna copia. */
export async function olvida(s) {
  guarda(s); await cola; guarda(s); await cola; const fs = cap();
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(ROTO)) localStorage.removeItem(k); } catch {}
  if (fs) for (let i = 0; i < 5; i++) fs.deleteFile({ path: ruta("roto" + i).path, directory: "DATA" }).catch(() => {});
}
/** Otra ventana guardó algo más nuevo. */
export const ajeno = e => LUGAR.includes(e.key) && (cabeza(e.newValue || "")?.rev || 0) > rev;
