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
// El viaje: cada lugar tiene al menos dos maneras de pasar, todo tiene dibujo y voz, y no se puede armar ninguna grosería.
const V = await import("../www/js/viajes.js"), { clave } = await import("../www/js/datos.js"), hay = x => fs.existsSync(new URL("../www/" + x, import.meta.url)), FEAS = /^(put[ao]s?|caca|pito|culo|pedo|teta|coño|verga|pene|cag[ao]|me[ao]|cerote|huec[ao]|joto|moc[ao]|pija|poll?a|bolo|loc[ao]|mor[ao]|pisa|paja|chupa|mamo)$/;
for (const e of V.ESCENAS) { if (V.maneras(e).length < 2) err(`${e.id}: una sola manera`); if (new Set(e.s).size !== 6) err(`${e.id}: no son seis sílabas`); for (const x of e.s) if (!hay(`voz/s-${clave(x)}.mp3`)) err(`${e.id}: sin voz ${x}`); if (!hay(`voz/r-j-${e.tipo}.mp3`)) err("sin voz j-" + e.tipo);
  for (const w of V.arma(e)) { if (!hay(`voz/w-${clave(w)}.mp3`)) err("sin voz " + w); if (!hay(`img/${V.COSAS[w].img}.webp`)) err("sin dibujo " + w); }
  const va = a => { const w = a.join(""); if (a.length > 1 && (FEAS.test(w) || JSON.parse(ocultas).includes(w))) err(`${e.id} puede armar "${w}"`); if (a.length < 3) for (const x of e.s) if (!a.includes(x)) va([...a, x]); }; va([]); }
for (const w of V.LETRERO) if (!hay(`voz/w-${clave(w)}.mp3`)) err("sin voz " + w); const { dicho } = await import("../www/js/dichos.js"); for (const k of [...Object.keys(V.TIPOS), "arme", "noayuda", "noexiste"]) for (const i of ["es", "en", "ko"]) if (!dicho(k, i)) err(`sin letrero ${k} ${i}`); for (const d of V.DESTINOS) if (!hay(`voz/w-${clave(d.t)}.mp3`) || !hay(`img/${V.COSAS[d.t]?.img}.webp`)) err("destino sin voz o dibujo: " + d.t); for (const k of ["noayuda", "noexiste", "falta", "inventado", "puesta", "amigo", "destino", "viene"]) if (!hay(`voz/r-j-${k}.mp3`)) err("sin voz j-" + k); const R = await import("../www/js/paradas.js"); for (const k of [...R.ORDEN, "regalo", "cambio"]) if (!hay(`voz/r-j-${k}.mp3`)) err("sin voz j-" + k);
for (const w of new Set([...R.CLARAS, ...R.SOMBREROS, ...R.GRUPOS.flatMap(g => g.si), ...R.LUGARES.flatMap(g => g.l), ...R.HECHIZOS.flatMap(h => [h.w, ...h.l])])) { if (!V.COSAS[w]) err("parada con palabra desconocida: " + w); else { if (!hay(`voz/w-${clave(w)}.mp3`)) err("sin voz " + w); if (!hay(`img/${V.COSAS[w].img}.webp`)) err("sin dibujo " + w); for (const x of V.COSAS[w].s) if (!hay(`voz/s-${clave(x)}.mp3`)) err("sin voz de sílaba " + x); } }
for (const g of R.LUGARES) if (g.l.some(w => R.un(w).startsWith("una") !== / la$/.test(g.a))) err("artículo mal: " + g.a + " " + g.l);
if (!hay("voz/r-j-lema.mp3")) err("la portada no dice para qué es"); if (R.METAS.length < 30) err("pocas metas para los letreros"); console.log(`${R.ORDEN.length} paradas, ${R.METAS.length} metas de letrero, ${R.HECHIZOS.length} hechizos`);
console.log(`${V.ESCENAS.length} lugares del viaje, ${V.ESCENAS.reduce((a, e) => a + V.maneras(e).length, 0)} maneras de pasar`);
console.log(`${UNIDADES.length} unidades, ${vistas.size} palabras, ${UNIDADES.reduce((a, u) => a + u.frases.length, 0)} frases, ${new Set(UNIDADES.flatMap(u => u.sil)).size} sílabas. Errores: ${mal}`); process.exit(mal ? 1 : 0);
