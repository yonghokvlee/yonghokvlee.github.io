// Palabras y antojos: que nunca falte qué comer, que nada discutible salga como malo, y que nada grosero aparezca.
import * as R from "../www/reglas.js"; import P from "../www/palabras.js"; import D from "../www/dibujos.js"; import { T, VEC, PRENDAS } from "../www/textos.js"; import V, { visita } from "../www/vecinos.js"; import { cabeza } from "../www/caras.js";
let mal = 0; const ok = (c, m) => { console.log(c ? "✓" : "✗", m); mal += !c; }, hojas = (o, p = "") => Object.entries(o).flatMap(([k, v]) => v && typeof v === "object" ? hojas(v, p + k + ".") : [p + k]);
ok(P.every(p => D[p[0]]), `${P.length} dibujos completos`); ok(typeof cabeza === "function" && V.length === 24, "24 vecinos");
for (const l of ["en", "ko"]) ok(hojas(T.es).sort().join() === hojas(T[l]).sort().join(), `mismos textos en es y ${l}`); ok(["es", "en", "ko"].every(l => V.every(v => VEC[l][v.id]?.length === 3)), "cada vecino habla los tres idiomas"); ok(PRENDAS.length >= 16, "ropero");
for (const l of ["es", "en", "ko"]) {
  R.idioma(l); let n = 0, pocos = 0, mezcla = 0; const vis = [...Array(400).keys()].map(d => visita(20800 + d));
  for (const v of [...V, ...V, ...V, ...vis]) for (let i = 0; i < 12; i++) { const g = R.antojo(v.pide, [], v.id === "pelusa"); n++; if (g.tipo === "grande") continue; if (g.si.length < (g.tipo === "nombre" ? 1 : 4) || g.no.length < 5) pocos++; if (g.si.some(o => g.no.includes(o))) mezcla++; }
  ok(!pocos && !mezcla, `${l}: ${n} antojos con comida de sobra`);
  const letra = l === "ko" ? "ㅂ" : "C", malas = R.COSAS.filter(o => R.clase({ tipo: "letra", l: letra }, o) === 0 && o.l.includes(letra)); ok(!malas.length, `${l}: ningún nombre válido con ${letra} cuenta como error`);
}
R.idioma("es"); const c = k => R.COSAS.find(o => o.n.includes(k)); ok(R.clase({ tipo: "letra", l: "T" }, c("búho")) !== 0, "búho también es tecolote"); ok(R.clase({ tipo: "menos", l: "C" }, c("carro")) !== 1, "«que no empiece con C» no acepta carro");
if (mal) { console.log("FALLÓ", mal); process.exit(1); }
