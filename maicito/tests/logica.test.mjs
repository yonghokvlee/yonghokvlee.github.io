import test from "node:test"; import assert from "node:assert/strict"; import { existsSync, readFileSync } from "node:fs";
import { CARTAS } from "../www/cartas.js"; import { dibujo, IDS } from "../www/dibujos.js"; import { Cantador, barajar } from "../www/motor.js"; import * as J from "../www/juego.js"; import { TXT } from "../www/textos.js";
const ya = async () => {};
const armar = (voz, x = {}) => new Cantador({ voz: { callar() {}, revivir: async () => true, ...voz }, esperar: ya, ...x });

test("las 54 de siempre, cada una con dibujo, voz y dicho", () => {
  assert.equal(CARTAS.length, 54); assert.deepEqual(CARTAS.map(c => c.n), [...Array(54)].map((_, i) => i + 1)); assert.deepEqual(new Set(IDS), new Set(CARTAS.map(c => c.id))); assert.equal(new Set(CARTAS.map(c => c.dicho)).size, 54);
  for (const c of CARTAS) { assert.ok(dibujo(c.id).length > 200); for (const k of ["n", "d"]) assert.ok(existsSync(new URL(`../www/voz/${k}${c.n}.mp3`, import.meta.url)), k + c.n); }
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
