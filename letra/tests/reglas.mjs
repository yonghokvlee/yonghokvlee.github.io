// Reglas sin pantalla: racha, semana, días pendientes, puntos y enlace del reto. node tests/reglas.mjs
import assert from "node:assert"; import { usar, juzgar } from "../www/juez.js"; import * as R from "../www/reglas.js";
const LUN = R.dia(new Date(2026, 11, 28)); // lunes
for (const i of ["es", "en", "ko"]) {
  await usar(i);
  for (let j = LUN; j < LUN + 371; j++) { const ls = R.letrasDe(j); assert.equal(new Set(ls).size, 3); ls.forEach(l => { const c = R.catsDe(j, l); assert.equal(c.length, 5); assert.equal(new Set(c).size, 5); }); const q = R.relampagoDe(j); assert.deepEqual(q, R.relampagoDe(j)); assert(R.sirve(q.c, q.l, 15)); }
  for (let w = 0; w < 53; w++) assert.equal(new Set(Array.from({ length: 7 }, (_, k) => R.letrasDe(LUN + w * 7 + k)).flat()).size, R.letras().length, i);
}
await usar("es");
// racha: seguida, un descanso por semana, y se corta con dos
const S = {}; const j = LUN; R.jugoHoy(S, j); R.jugoHoy(S, j); assert.equal(S.racha.n, 1); R.jugoHoy(S, j + 1); assert.equal(S.racha.n, 2); assert.equal(R.rachaViva(S, j + 3), 2); R.jugoHoy(S, j + 3); assert.equal(S.racha.n, 3); assert.equal(R.rachaViva(S, j + 5), 0); R.jugoHoy(S, j + 5); assert.equal(S.racha.n, 1);
const S2 = {}; R.jugoHoy(S2, j); R.jugoHoy(S2, j + 3); assert.equal(S2.racha.n, 1);
// semana y pendientes
const X = { dias: {} }; assert.equal(R.pendientes(X, j), null); assert.deepEqual(R.pendientes(X, j + 1), { j, ls: R.letrasDe(j) }); X.dias[j] = [1, 1]; assert.deepEqual(R.pendientes(X, j + 1).ls, R.letrasDe(j).slice(2)); assert.equal(R.hechasSemana(X, j + 3).size, 2);
X.dias = Object.fromEntries(Array.from({ length: 7 }, (_, k) => [j + k, [1, 1, 1]])); assert.equal(R.hechasSemana(X, j + 6).size, 21); assert.equal(R.hechasSemana(X, j + 7).size, 0);
// puntos
const f = R.catsDe(j, R.letrasDe(j)[0]).map(c => { const w = R.ejemplos(c, R.letrasDe(j)[0], [], () => .3, 1)[0]; return { c, t: w, ...juzgar(c, R.letrasDe(j)[0], w) }; }); assert.equal(R.puntos(f), 60); assert.equal(R.puntos([{ r: "vacia" }]), 0);
// el enlace va y vuelve, y uno roto no truena
for (const i of ["es", "ko"]) { await usar(i); const ls = R.letrasDe(j), rs = ls.map(l => ({ f: R.catsDe(j, l).map(c => ({ r: "bien", t: R.ejemplos(c, l, [], Math.random, 1)[0] })) })), k = R.empacar(j, "Ñoño <b>", rs), v = R.abrir(k); assert.equal(R.idiomaReto(k), i); assert.equal(v.j, j); assert.equal(v.nom, "Ñoño <b>"); assert.deepEqual(v.rs, rs.map(r => r.f.map(x => x.t))); }
for (const mal of ["", "abc", "W10", btoa('["xx",1,"a",[]]'), btoa('["es","x",5,7]'), btoa('["es",1,"a",[[1]]]')]) assert(!R.idiomaReto(mal) || !R.abrir(mal), mal);
console.log("reglas: TODO BIEN");
{ // nombre del juego y trato según el país
  const { pais, juego, adaptar } = await import("../www/region.js"), { TX } = await import("../www/textos.js"), ver = p => adaptar({ ...TX.es }, p);
  assert.equal(pais("America/Guatemala", "es-US"), "GT"); assert.equal(pais("America/Argentina/Cordoba", "es-419"), "AR"); assert.equal(pais("Asia/Seoul", "ko-KR"), "KR"); assert.equal(pais("", "es"), "GT"); assert.equal(juego("CO"), "stop"); assert.equal(juego("GT"), "basta");
  assert.equal(ver("GT").senoBasta, "¡Basta!, dijo la seño"); assert.equal(ver("CO").basta, "¡Stop!"); assert.equal(ver("MX").semSeno(1, 2), "Esta semana: tú 1, la profe 2"); assert.equal(ver("MX").cuaAyuda.includes("Toca una"), true);
  for (const p of ["MX", "ES"]) for (const [k, v] of Object.entries(ver(p))) { const s = typeof v === "function" ? v(1, 2, 3) : v; if (typeof s === "string") assert.ok(!/(^|[^\p{L}])([Vv]os|\p{L}+(ás|í) (una|los|y)|seño|ganás|Terminás|Escribila)(?!\p{L})/u.test(s) || /Así/.test(s), k + ": " + s); }
}
console.log("región: TODO BIEN");
