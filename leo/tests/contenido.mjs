import fs from "fs"; import { UNIDADES, TRAZA, CUENTOS } from "../www/js/datos.js"; import { TRAZOS } from "../www/js/trazos.js"; import { RAMAS } from "../www/js/ramas.js"; import { SECRETOS, ACCIONES } from "../www/js/escenas.js"; import { requisitos, partes, silabas } from "../www/js/lengua.js";
let mal = 0; const err = m => { mal++; console.log("✗", m); }; const sabe = new Set(), vistas = new Map();
// Palabras cortas que se leen "de vista" antes de estudiar la sílaba cerrada.
const VISTA = new Set(["el", "es", "está", "un", "en", "por", "son", "las", "tiene"]);
const cp = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
for (const u of UNIDADES) {
  u.nuevas.forEach(n => sabe.add(n));
  const v = (w, donde) => { if (VISTA.has(w)) return; const f = [...requisitos(w)].filter(x => !sabe.has(x)); if (f.length) err(`${u.id}: ${donde} pide ${f}`); };
  for (const p of u.palabras) { v(p.t, p.t); if (silabas(p.t).join("-") !== p.s.join("-")) err(`división ${p.s.join("-")} / ${silabas(p.t).join("-")}`); if (vistas.has(p.t)) err(`${u.id}: ${p.t} repetida de ${vistas.get(p.t)}`); vistas.set(p.t, u.id); }
  for (const s of u.sil) if (!["ie","ue","ia","io","ua","ai"].includes(s)) v(s, "sílaba " + s);
  for (const f of u.frases) { for (const w of partes(f.t)) v(w, `«${f.t}» ${w}`); if (f.d.length !== 2 || new Set([f.e, ...f.d]).size !== 3) err(f.t + " distractores"); }
  if (!CUENTOS[u.id] || CUENTOS[u.id].length < 3) err("sin cuento " + u.id); for (const x of CUENTOS[u.id]) for (const w of partes(x.t)) if (w !== "y") v(w, `cuento «${x.t}» ${w}`);
  for (const e of [...CUENTOS[u.id].map(x => x.e), ...u.palabras.map(p => p.e), ...u.frases.flatMap(f => [f.e, ...f.d])]) if (!fs.existsSync(new URL(`../www/img/${cp(e)}.webp`, import.meta.url)) ) err(`falta dibujo ${e} ${cp(e)}`);
  const i = UNIDADES.indexOf(u); for (const x of SECRETOS.filter(x => x.u === i)) { for (const w of [...partes(x.pista), ...partes(x.fin)]) if (w !== "y") v(w, `secreto «${x.pista}» «${x.fin}» ${w}`); if (!vistas.has(x.q)) err("secreto con personaje sin aprender " + x.id); if (!vistas.has(x.d) && !/\p{Extended_Pictographic}/u.test(x.pista)) err("secreto con lugar sin aprender " + x.id); if (!fs.existsSync(new URL(`../www/img/${cp(x.e)}.webp`, import.meta.url))) err("falta dibujo " + x.e); }
  for (const c of RAMAS.filter(c => c.u === i)) { for (const w of partes(c.titulo + " " + Object.values(c.n).map(x => x.t + " " + (x.op || "")).join(" "))) if (w !== "y") v(w, `cuento «${c.titulo}» ${w}`); if (Object.keys(c.n).sort().join() !== ",A,AA,AB,B,BA,BB") err("ramas incompletas " + c.titulo); for (const e of Object.values(c.n).flatMap(x => x.e)) if (!fs.existsSync(new URL(`../www/img/${cp(e)}.webp`, import.meta.url))) err("falta dibujo " + e + " " + c.titulo); }
  for (const a of ACCIONES.filter(a => a.u === i)) for (const w of partes(a.t)) v(w, "verbo " + a.t);
  if (u.palabras.length < 4) err(u.id + " pocas palabras");
  const es = u.palabras.map(p => p.e); if (new Set(es).size !== es.length) err(u.id + " dibujo repetido");
}
if (new Set(SECRETOS.map(x => x.id)).size !== SECRETOS.length) err("secreto repetido");
const letras = "abcdefghijklmnñopqrstuvwxyz"; for (const l of letras) if (!sabe.has(l)) err("falta la letra " + l);
const escritas = new Set(Object.values(TRAZA).flat()); for (const l of letras) { if (!TRAZOS[l]) err("sin trazo " + l); if (!escritas.has(l)) err("no se escribe la " + l); }
console.log(`${UNIDADES.length} unidades, ${vistas.size} palabras, ${UNIDADES.reduce((a, u) => a + u.frases.length, 0)} frases, ${new Set(UNIDADES.flatMap(u => u.sil)).size} sílabas, ${SECRETOS.length} secretos. Errores: ${mal}`); process.exit(mal ? 1 : 0);
