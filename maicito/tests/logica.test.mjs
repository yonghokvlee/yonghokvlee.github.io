import test from "node:test"; import assert from "node:assert/strict"; import { existsSync, readFileSync } from "node:fs";
import { CARTAS } from "../www/cartas.js"; import { PAPEL } from "../www/papel.js"; import { Cantador, barajar, JUEGOS, letra } from "../www/motor.js"; import * as J from "../www/juego.js"; import { TXT } from "../www/textos.js"; import * as R from "../www/viaje.js";
const ya = async () => {};
const armar = (voz, x = {}) => new Cantador({ voz: { callar() {}, revivir: async () => true, ...voz }, esperar: ya, ...x });

test("las 54 de siempre, cada una con dibujo, voz y dicho", () => {
  assert.equal(CARTAS.length, 54); assert.deepEqual(CARTAS.map(c => c.n), [...Array(54)].map((_, i) => i + 1)); assert.deepEqual(new Set(Object.keys(PAPEL)), new Set([...CARTAS.map(c => c.id), ...R.PUEBLOS])); assert.equal(new Set(CARTAS.map(c => c.dicho)).size, 54);
  for (const c of CARTAS) { for (const x of ["", "-p"]) assert.ok(existsSync(new URL(`../www/cartas/${c.id}${x}.webp`, import.meta.url))); for (const k of ["n", "d"]) assert.ok(existsSync(new URL(`../www/voz/${k}${c.n}.mp3`, import.meta.url)), k + c.n); }
});
test("los tres idiomas tienen los mismos textos", () => { for (const l of ["en", "ko"]) assert.deepEqual(Object.keys(TXT[l]).sort(), Object.keys(TXT.es).sort()); });
test("la baraja es pareja: ninguna carta cae más en un lugar", () => {
  const N = 27000, m = Array.from({ length: 54 }, () => Array(54).fill(0)), base = CARTAS.map(c => c.n - 1); for (let k = 0; k < N; k++) barajar(base).forEach((c, i) => m[c][i]++);
  const e = N / 54, x2 = m.flat().reduce((a, o) => a + (o - e) ** 2 / e, 0), gl = 53 * 53, z = (x2 - gl) / Math.sqrt(2 * gl); assert.ok(Math.abs(z) < 5, "z=" + z);
});
test("canta las 54 sin repetir ni saltarse ninguna", async () => { const d = []; const k = armar({ decir: async c => (d.push(c[0]), "ok") }); await k.seguir(); assert.equal(k.estado, "fin"); const n = d.filter(x => x[0] === "n"); assert.equal(n.length, 54); assert.equal(new Set(n).size, 54); });
test("con fallas al azar, ninguna carta avanza sin oírse", async () => {
  for (let v = 0; v < 300; v++) { const oidas = []; let r = v + 1; const f = () => (r = r * 16807 % 2147483647) / 2147483647; const k = armar({ decir: async c => { if (f() < .3) return "fallo"; oidas.push(c[0]); return "ok"; } }); for (let g = 0; k.estado !== "fin" && g < 500; g++) { if (k.estado === "sinsonido") k.estado = "pausa"; await k.seguir(); } assert.deepEqual(oidas.filter(x => x[0] === "n"), k.mazo.map(n => "n" + n)); }
});
test("sin sonido se detiene y avisa; al volver repite la misma carta", async () => { let sirve = true; const d = []; const k = armar({ decir: async c => { if (c[0] !== "inicio") d.push(c[0]); return sirve ? (d.length === 5 && (sirve = false), "ok") : "fallo"; } }); await k.seguir(); assert.equal(k.estado, "sinsonido"); const n = k.actual; sirve = true; k.estado = "pausa"; d.length = 9; await k.seguir(); assert.equal(d[9], "n" + n); assert.equal(k.estado, "fin"); });
test("cerrar la app a media partida: sigue el mismo orden desde la misma carta", async () => {
  let foto, k; k = armar({ decir: async () => "ok" }, { guardar: f => { foto = JSON.parse(JSON.stringify(f)); if (f.i === 20) k.turno++; } }); await k.seguir(); assert.equal(foto.i, 20);
  const d = [], k2 = armar({ decir: async c => (d.push(c[0]), "ok") }); assert.ok(k2.restaurar(foto)); await k2.seguir(); assert.deepEqual(d.filter(x => x[0] === "n"), foto.mazo.slice(20).map(n => "n" + n));
});
test("un guardado dañado no rompe nada", () => { const k = armar({ decir: ya }); for (const f of [null, {}, { mazo: [1, 2], i: 0 }, { mazo: Array(54).fill(1), i: 3 }, { mazo: CARTAS.map(c => c.n), i: 99 }]) assert.equal(k.restaurar(f), false); });
test("pausar y repetir muchas veces seguidas no deja dos voces a la vez", async () => { let a = 0, max = 0, corta = () => {}; const k = armar({ decir: () => new Promise(r => { a++; max = Math.max(max, a); let v = true; const fin = x => { if (v) { v = false; a--; r(x); } }; corta = () => fin("cortado"); setTimeout(() => fin("ok"), 1); }), callar: () => corta() }); k.seguir(); for (let i = 0; i < 60; i++) { k.repetir(); if (i % 3 === 0) k.pausar(); if (i % 5 === 0) k.seguir(); await new Promise(r => setTimeout(r, i % 4)); } k.pausar(); assert.equal(max, 1); });
test("la feria del día es igual para todos y los cartones se pueden llenar", () => { for (let k = 0; k < 500; k++) { const a = J.repartir("lleno", J.semilla("d" + k)), b = J.repartir("lleno", J.semilla("d" + k)); assert.deepEqual(a.opciones, b.opciones); assert.deepEqual(a.mazo, b.mazo); for (const o of [...a.opciones, ...a.vecinos.map(v => v.carton)]) { assert.equal(new Set(o).size, 9); assert.ok(o.every(n => a.mazo.includes(n))); } } });
test("falta() cuenta bien", () => { const p = Array(9).fill(false); assert.equal(J.falta("linea", p).n, 3); p[0] = p[4] = true; assert.deepEqual(J.falta("linea", p), { n: 1, forma: [0, 4, 8] }); p[8] = true; assert.equal(J.falta("linea", p).n, 0); assert.equal(J.falta("equis", p).n, 2); });
test("el álbum da primero las que faltan", () => { const a = {}, r = J.semilla("x"); for (let k = 0; k < 27; k++) for (const n of J.premio(a, 2, r)) a[n] = (a[n] || 0) + 1; assert.equal(Object.keys(a).length, 54); });
test("racha: fin de mes, año nuevo y día perdido", () => { const s = {}; for (const [d, r] of [["2026-12-30", 1], ["2026-12-31", 2], ["2027-01-01", 3], ["2027-01-01", 3], ["2027-01-03", 1]]) { J.anotarDia(s, d); assert.equal(s.racha, r); } assert.equal(J.rachaViva(s, "2027-01-04"), 1); assert.equal(J.rachaViva(s, "2027-01-05"), 0); });
test("primera versión sin anuncios ni internet", () => { assert.match(readFileSync(new URL("../www/anuncios.js", import.meta.url), "utf8"), /ENCENDIDO = false/); for (const f of ["app.js", "sonido.js", "index.html", "estilo.css"]) assert.doesNotMatch(readFileSync(new URL("../www/" + f, import.meta.url), "utf8"), /https?:\/\/(?!www\.w3\.org)/); });
test("bingo de 75 y de 90: salen todos, una sola vez, y todas las voces existen", async () => { for (const j of ["b75", "b90"]) { const d = [], k = armar({ decir: async c => (d.push(c), "ok") }); k.nueva(j); await k.seguir(); assert.equal(k.estado, "fin"); assert.equal(new Set(k.cantadas).size, JUEGOS[j].total); for (const c of new Set(d.flat())) assert.ok(existsSync(new URL(`../www/voz/${c}.mp3`, import.meta.url)), c); } assert.equal([1, 15, 16, 31, 46, 61, 75].map(letra).join(""), "BBINGOO"); });
test("cartón de bingo: cada número en la columna de su letra y el centro libre", () => { for (let k = 0; k < 300; k++) { const c = J.cartonBingo(J.semilla("b" + k)); assert.equal(c[12], 0); assert.equal(new Set(c).size, 25); c.forEach((n, i) => n && assert.equal(letra(n), "BINGO"[i % 5])); } });
test("a mano: no avanza hasta que lo pidan", async () => { const k = new Cantador({ voz: { decir: async () => "ok", callar() {}, revivir: ya }, esperar: () => new Promise(r => setTimeout(r, 1)) }); k.ritmo = "mano"; k.seguir(); await new Promise(r => setTimeout(r, 40)); assert.equal(k.i, 0); k.siguiente(); await new Promise(r => setTimeout(r, 20)); assert.equal(k.i, 1); k.ajustar({ ritmo: "rapido" }); await new Promise(r => setTimeout(r, 60)); assert.ok(k.i > 1); k.pausar(); });
test("en la feria nunca pasan más de tres cartas seguidas sin algo que poner, y el mazo sigue completo", () => {
  for (let k = 0; k < 2000; k++) { const m = J.repartir(J.MANOS[k % 6], J.semilla("s" + k)), c = m.opciones[k % 3], antes = [...m.mazo].sort().join(); J.acomodar(m, c); assert.equal([...m.mazo].sort().join(), antes); let s = 0, quedan = 9; for (const n of m.mazo) { if (c.includes(n)) { s = 0; quedan--; } else if (quedan) assert.ok(++s <= J.SECO); } }
});
test("los ocho vecinos hablan en los tres idiomas y no repiten frases", async () => {
  const { DICEN } = await import("../www/vecinos.js"); for (const l of ["es", "en", "ko"]) { assert.deepEqual(Object.keys(DICEN[l]).sort(), [...J.VECINOS].sort()); for (const v of Object.values(DICEN[l])) assert.deepEqual(v.map(x => x.length), [3, 3, 3]); assert.equal(new Set(Object.values(DICEN[l]).flat(2)).size, 72); }
});
test("ningún texto sale como «undefined»", () => { const app = readFileSync(new URL("../www/app.js", import.meta.url), "utf8"); assert.doesNotMatch(app, /T\.(finFeria|formas|nombres|mano|racha|nuevas|faltaban|ganoOtro|de|albumSub)\[?\}/); assert.doesNotMatch(app, /T\.(finFeria|mano|racha|nuevas|faltaban|ganoOtro|de|albumSub)\[/); });
test("la figura del día cambia de un día a otro y al jugar otra vez", () => { const f = (d, e) => J.manosDe(d, e)[1]; assert.notEqual(f("2026-12-31"), f("2027-01-01")); assert.notEqual(f("2026-12-31", 0), f("2026-12-31", 1)); for (const l of ["es", "en", "ko"]) for (const m of J.MANOS) assert.ok(TXT[l].formas[m]); for (const m of J.MANOS) assert.ok(J.FORMAS[m]); });
test("la privacidad está completa en los tres idiomas y dice lo que hace la app", () => {
  const h = readFileSync(new URL("../www/privacidad.html", import.meta.url), "utf8"), partes = ["es", "en", "ko"].map(l => h.match(new RegExp(`<section id="${l}"[^]*?</section>`))[0]);
  for (const p of partes) assert.equal(p.match(/<h3>/g).length, 5);
  for (const f of ["app.js", "sonido.js", "nativo.js", "motor.js", "anuncios.js"]) assert.doesNotMatch(readFileSync(new URL("../www/" + f, import.meta.url), "utf8"), /fetch\(["'`]https?:|XMLHttpRequest|sendBeacon/); // si algún día manda datos, hay que cambiar la página
});
test("el viaje: cada pueblo, poder, maña y figura tiene su texto en los tres idiomas", () => { for (const t of Object.values(TXT)) { assert.deepEqual(Object.keys(t.pueblos), R.PUEBLOS); assert.deepEqual(Object.keys(t.poder), Object.keys(R.PODERES)); assert.deepEqual(new Set(Object.keys(t.manas)), new Set(R.MANAS.flat())); assert.deepEqual(new Set(Object.keys(t.formas)), new Set(Object.keys(J.FORMAS))); } for (const p of Object.keys(R.PODERES)) assert.ok(CARTAS.some(c => c.id === p), p); });
test("el viaje: 400 viajes al azar siempre terminan bien, nunca quedan sin cartón ni con corazones negativos", () => {
  for (let k = 0; k < 400; k++) { const V = R.nuevo(0, "t" + k), rnd = J.semilla("u" + k); let g = 0, sigue = "";
    while (sigue !== "fin" && g++ < 400) { const m = R.preparar(JSON.parse(JSON.stringify(V))), otra = R.preparar(V); assert.deepEqual(m.carton, otra.carton, "al volver a abrir sale la misma mano"); assert.equal(new Set(m.carton).size, 9); assert.ok(m.vecinos.every(v => J.falta(m.mano, v.puestas).n >= 1), "nadie empieza ya ganado");
      const n = R.cambiar(m, 4, 5); if (n) { assert.equal(new Set(m.carton).size, 9); assert.ok(m.mazo.indexOf(n) > 5); }
      const antes = [...m.mazo].sort(); R.acercar(m, m.carton.map((_, i) => i !== 0), 3); assert.deepEqual([...m.mazo].sort(), antes);
      const gano = rnd() < .75; sigue = R.cerrar(V, gano, !gano && rnd() < .1); assert.ok(V.vidas >= 0 && V.vidas <= R.MAX_VIDAS && V.pueblo < 6 && V.mano < R.MANOS); assert.equal(sigue === "fin", V.vidas === 0);
      if (gano) { const o = R.ofrecer(V); assert.ok(o.length >= 1 && new Set(o).size === o.length); R.tomar(V, o[0]); } }
    assert.ok(sigue === "fin" || g >= 400); }
});
