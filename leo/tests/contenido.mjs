import fs from "fs"; import { UNIDADES, TRAZA, CUENTOS } from "../www/js/datos.js"; import { TRAZOS } from "../www/js/trazos.js"; import { requisitos, partes, silabas } from "../www/js/lengua.js";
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
  if (u.palabras.length < 4) err(u.id + " pocas palabras");
  const es = u.palabras.map(p => p.e); if (new Set(es).size !== es.length) err(u.id + " dibujo repetido");
}
const letras = "abcdefghijklmnñopqrstuvwxyz"; for (const l of letras) if (!sabe.has(l)) err("falta la letra " + l);
const escritas = new Set(Object.values(TRAZA).flat()); for (const l of letras) { if (!TRAZOS[l]) err("sin trazo " + l); if (!escritas.has(l)) err("no se escribe la " + l); }
const ocultas = fs.readFileSync("www/js/app.js", "utf8").match(/NUEVAS = (\[.*?\])/)[1]; const salen = new Set(UNIDADES.flatMap(u => [...u.palabras.map(p => p.t), ...u.frases.flatMap(f => f.t.toLowerCase().match(/[a-záéíóúüñ]+/g))]).concat(Object.values(CUENTOS).flat().flatMap(x => x.t.toLowerCase().match(/[a-záéíóúüñ]+/g)), fs.readFileSync("www/js/regalos.js", "utf8").match(/[a-záéíóúüñ]+/g))); for (const w of JSON.parse(ocultas)) if (salen.has(w)) err(`${w} ya sale en la app: no sirve para la prueba de palabras nuevas`);
console.log(`${UNIDADES.length} unidades, ${vistas.size} palabras, ${UNIDADES.reduce((a, u) => a + u.frases.length, 0)} frases, ${new Set(UNIDADES.flatMap(u => u.sil)).size} sílabas. Errores: ${mal}`); process.exit(mal ? 1 : 0);
