import test from "node:test"; import assert from "node:assert/strict"; import { existsSync, readFileSync } from "node:fs";
import { CARTAS } from "../www/cartas.js"; import { PAPEL } from "../www/papel.js"; import { Cantador, barajar, JUEGOS, letra } from "../www/motor.js"; import * as J from "../www/juego.js"; import { TXT } from "../www/textos.js"; import * as GE from "../www/gestos-reglas.js";
const ya = async () => {};
const armar = (voz, x = {}) => new Cantador({ voz: { callar() {}, revivir: async () => true, ...voz }, esperar: ya, ...x });

test("las 54 de siempre, cada una con dibujo, voz y dicho", () => {
  assert.equal(CARTAS.length, 54); assert.deepEqual(CARTAS.map(c => c.n), [...Array(54)].map((_, i) => i + 1)); assert.deepEqual(new Set(Object.keys(PAPEL)), new Set(CARTAS.map(c => c.id))); assert.equal(new Set(CARTAS.map(c => c.dicho)).size, 54);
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
test("el álbum da primero las que faltan", () => { const a = {}, r = J.semilla("x"); for (let k = 0; k < 27; k++) for (const n of J.premio(a, 2, r)) a[n] = (a[n] || 0) + 1; assert.equal(Object.keys(a).length, 54); });
test("racha: fin de mes, año nuevo y día perdido", () => { const s = {}; for (const [d, r] of [["2026-12-30", 1], ["2026-12-31", 2], ["2027-01-01", 3], ["2027-01-01", 3], ["2027-01-03", 1]]) { J.anotarDia(s, d); assert.equal(s.racha, r); } assert.equal(J.rachaViva(s, "2027-01-04"), 1); assert.equal(J.rachaViva(s, "2027-01-05"), 0); });
test("primera versión sin anuncios ni internet", () => { assert.match(readFileSync(new URL("../www/anuncios.js", import.meta.url), "utf8"), /ENCENDIDO = false/); for (const f of ["app.js", "sonido.js", "index.html", "estilo.css"]) assert.doesNotMatch(readFileSync(new URL("../www/" + f, import.meta.url), "utf8"), /https?:\/\/(?!www\.w3\.org)/); });
test("salir durante el saludo y volver: empieza por la primera carta, sin pedir una voz que no existe", async () => { for (const j of ["loteria", "b75"]) { const d = [], k = armar({ decir: async c => { d.push(...c); if (d.length === 1) { k.pausar(); return "cortado"; } return "ok"; } }); k.nueva(j); await k.seguir(); assert.equal(k.i, -1); assert.equal(k.estado, "pausa"); k.oida = false; await k.seguir(); assert.equal(k.estado, "fin"); assert.equal(new Set(k.cantadas).size, JUEGOS[j].total); for (const c of d) assert.doesNotMatch(c, /null|undefined|NaN/); } });
test("bingo de 75 y de 90: salen todos, una sola vez, y todas las voces existen", async () => { for (const j of ["b75", "b90"]) { const d = [], k = armar({ decir: async c => (d.push(c), "ok") }); k.nueva(j); await k.seguir(); assert.equal(k.estado, "fin"); assert.equal(new Set(k.cantadas).size, JUEGOS[j].total); for (const c of new Set(d.flat())) assert.ok(existsSync(new URL(`../www/voz/${c}.mp3`, import.meta.url)), c); } assert.equal([1, 15, 16, 31, 46, 61, 75].map(letra).join(""), "BBINGOO"); });
test("cartón de bingo: cada número en la columna de su letra y el centro libre", () => { for (let k = 0; k < 300; k++) { const c = J.cartonBingo(J.semilla("b" + k)); assert.equal(c[12], 0); assert.equal(new Set(c).size, 25); c.forEach((n, i) => n && assert.equal(letra(n), "BINGO"[i % 5])); } });
test("a mano: no avanza hasta que lo pidan", async () => { const k = new Cantador({ voz: { decir: async () => "ok", callar() {}, revivir: ya }, esperar: () => new Promise(r => setTimeout(r, 1)) }); k.ritmo = "mano"; k.seguir(); await new Promise(r => setTimeout(r, 40)); assert.equal(k.i, 0); k.siguiente(); await new Promise(r => setTimeout(r, 20)); assert.equal(k.i, 1); k.ajustar({ ritmo: "rapido" }); await new Promise(r => setTimeout(r, 60)); assert.ok(k.i > 1); k.pausar(); });
test("ningún texto sale como «undefined»", () => { const app = readFileSync(new URL("../www/app.js", import.meta.url), "utf8"); assert.doesNotMatch(app, /T\.(finFeria|formas|nombres|mano|racha|nuevas|faltaban|ganoOtro|de|albumSub)\[?\}/); assert.doesNotMatch(app, /T\.(finFeria|mano|racha|nuevas|faltaban|ganoOtro|de|albumSub)\[/); });
test("la privacidad está completa en los tres idiomas y dice lo que hace la app", () => {
  const h = readFileSync(new URL("../www/privacidad.html", import.meta.url), "utf8"), partes = ["es", "en", "ko"].map(l => h.match(new RegExp(`<section id="${l}"[^]*?</section>`))[0]);
  for (const p of partes) assert.equal(p.match(/<h3>/g).length, 5);
  for (const f of ["app.js", "sonido.js", "nativo.js", "motor.js", "anuncios.js"]) assert.doesNotMatch(readFileSync(new URL("../www/" + f, import.meta.url), "utf8"), /fetch\(["'`]https?:|XMLHttpRequest|sendBeacon/); // si algún día manda datos, hay que cambiar la página
});
test("gestos: los dos lados tienen las mismas nueve cartas, siempre hay carta que escoger y toda partida la gana alguien", () => {
  const rnd = J.semilla("gestos"), ids = new Set(CARTAS.map(c => c.id)), F = Object.values(GE.FAMILIAS).flat(); let turnos = 0, lineas = 0; assert.ok(F.every(x => ids.has(x)) && new Set(F).size === F.length && Object.values(GE.FAMILIAS).every(f => f.length >= 3));
  assert.ok(GE.FACILES.length > 9 && GE.FACILES.every(x => F.includes(x)));
  for (let q = 0; q < 600; q++) {
    const primera = q % 3 === 0, G = GE.nuevo(rnd, 0, primera); if (primera) assert.ok(G.car.every(x => GE.FACILES.includes(x))); assert.equal(new Set(G.car).size, 9); for (const o of G.ord) assert.deepEqual([...o].sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    for (let n = 1; ; n++) {
      assert.ok(n < 10); const o = GE.dos(G, rnd); assert.ok(o.length && new Set(o).size === o.length && o.every(k => G.de[k] == null)); G.k = o[Math.floor(rnd() * o.length)]; const l = rnd() < .5 ? 0 : 1, p = G.ord[l].indexOf(G.k), antes = G.de.join();
      const mal = rnd() < .5; if (mal) assert.deepEqual(GE.toca(G, 1 - l, (G.ord[1 - l].indexOf(G.k) + 1) % 9), { bien: false, nadie: false }); assert.equal(G.de.join(), antes); const de = G.act, r = GE.toca(G, l, p); GE.pasa(G); assert.equal(G.act, 1 - de); assert.ok(r.bien && G.de[r.k] === l); if (r.gana) { turnos += n; if (r.linea) lineas++; break; }
    }
  }
  console.log("gestos: cartas por partida", (turnos / 600).toFixed(1), "· terminan en línea", (lineas / 6).toFixed(0) + "%");
});
