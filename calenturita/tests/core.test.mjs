import test from "node:test"; import assert from "node:assert/strict"; import * as C from "../www/core.js"; import { KEYS } from "../www/i18n.js";
const { H, DAY } = C, N = new Date(2026, 11, 23, 3, 0).getTime(); let q = 0;
const T = (h, v, w = "axila") => ({ i: "t" + q++, k: "t", v, w, t: N - h * H }), M = (h, m, n = "") => ({ i: "m" + q++, k: "m", m, n, q: "", t: N - h * H }), S = (h, ...s) => ({ i: "s" + q++, k: "s", s, t: N - h * H });
const K = (b, log, iv = {}) => ({ id: "k", n: "", b, iv, log }), A = (b, ...l) => C.assess(K(b, l), N), old = "2023-01";
test("temperatura escrita sin punto y en Fahrenheit", () => {
  assert.equal(C.parseTemp("385").v, 38.5); assert.equal(C.parseTemp("38").v, 38); assert.equal(C.parseTemp("1013").v, 38.5); assert.equal(C.parseTemp("986").v, 37); assert.equal(C.parseTemp("104").v, 40);
  assert.equal(C.parseTemp("3"), null); assert.equal(C.parseTemp("10"), null); for (const x of ["3855", "550", "250", "200", "440"]) assert.ok(C.parseTemp(x).err, x);
});
test("edad con el mes solamente cuenta la más baja posible", () => { assert.equal(C.ageMonths("2026-09", N), 2); assert.equal(C.ageMonths("2026-09", new Date(2026, 11, 31).getTime()), 3); assert.equal(C.ageMonths("2026-12", N), 0); assert.equal(C.ageMonths("2024-12", N), 23); });
test("menor de 3 meses con calentura: rojo", () => { assert.equal(A("2026-10", T(0, 37.5)).level, "rojo"); assert.equal(A("2026-10", T(0, 37.4)).level, "nada"); assert.equal(A("2026-10", T(0, 37.9, "recto")).level, "nada"); assert.equal(A("2026-10", T(0, 38, "recto")).level, "rojo"); assert.equal(A("2026-10", { i: "x", k: "t", hot: 1, w: "axila", t: N }).level, "rojo"); assert.equal(A("2026-10", T(0, 35.5)).level, "rojo"); });
test("bajar no borra el rojo del bebé en 24 horas", () => assert.equal(A("2026-10", T(5, 38.4), T(0, 37)).level, "rojo"));
test("3 a 5 meses: con calentura consulte hoy, con 39 emergencia", () => { assert.equal(A("2026-08", T(0, 39)).level, "rojo"); assert.equal(A("2026-08", T(0, 38.5)).level, "ambar"); assert.equal(A("2026-08", T(0, 37)).level, "nada"); });
test("menos de 36 antes de los 5 años: rojo hasta que otra medida lo descarte", () => { assert.equal(A("2024-06", T(0, 35.9)).level, "rojo"); assert.equal(A("2024-06", T(0.1, 35.9), T(0, 36.4)).level, "nada"); assert.equal(A("2024-06", T(0, 36)).level, "nada"); });
test("boca 37.8", () => { assert.ok(C.isFever(T(0, 37.8, "boca"))); assert.ok(!C.isFever(T(0, 37.7, "boca"))); });
test("sin horas anotadas, avisa de toda dosis de las últimas 24 horas y no propone horas", () => { const f = h => C.medWarnings(K(old, [M(h, "ace")]), { t: N, ...M(0, "ace") }, N).map(w => [w.id, w.iv]); assert.deepEqual(f(20), [["reciente", 0]]); assert.deepEqual(f(24), []); assert.equal(C.meds(K(old, [M(3, "ace")]), N)[0].next, 0); });
test("40 una vez y repetido", () => { assert.equal(A(old, T(0, 40)).level, "ambar"); assert.equal(A(old, T(2, 40.1), T(0, 40)).level, "rojo"); });
test("duración por edad", () => {
  assert.equal(A("2025-06", T(25, 38.5), T(12, 38.2), T(0, 38.4)).level, "ambar"); assert.equal(A(old, T(25, 38.5), T(12, 38.2), T(0, 38.4)).level, "verde");
  assert.equal(A(old, T(73, 38.5), T(50, 38.5), T(27, 38.5), T(4, 38.5)).level, "ambar"); assert.equal(A(old, T(1, 38.5), { i: "z", k: "since", t: N, from: N - 73 * H }).level, "ambar");
});
test("señales", () => { for (const s of C.RED) assert.equal(A(old, S(0, s)).level, "rojo", s); for (const s of C.AMB) assert.equal(A(old, S(0, s)).level, "ambar", s); assert.equal(A(old, S(3, "conv"), S(0)).level, "rojo"); assert.equal(A(old, S(3, "vomita"), S(0)).level, "nada"); });
test("el médico ya lo vio; lo nuevo vuelve a contar", () => { const d = { i: "d", k: "doc", t: N - 2 * H }; assert.equal(A(old, S(3, "conv"), T(3, 38.5), d).level, "verde"); assert.equal(A(old, S(3, "conv"), d, S(0, "sangre")).level, "rojo"); });
test("bajó: 48 horas de vigilancia", () => { assert.equal(A(old, T(20, 39), T(0, 36.8)).level, "bajo"); assert.equal(A(old, T(0, 36.8)).level, "nada"); });
test("episodio se cierra a las 72 horas", () => { assert.equal(A(old, T(80, 39)).ep, undefined); assert.equal(C.episodes([T(300, 39), T(200, 38), T(1, 38)]).length, 3); });
test("avisos de medicina", () => {
  const ids = (k, d) => C.medWarnings(k, { t: N, ...d }, N).map(w => w.id);
  assert.deepEqual(ids(K(old, [M(3, "ace")], { ace: 6 }), M(0, "ace")), ["antes"]); assert.deepEqual(ids(K(old, [M(6, "ace")], { ace: 6 }), M(0, "ace")), []); assert.deepEqual(ids(K(old, [M(3, "ace")]), M(0, "ace")), ["reciente"]);
  assert.deepEqual(ids(K(old, []), M(0, "ibu")), ["dengue"]); assert.deepEqual(ids(K(old, [M(3, "ace")]), M(0, "ibu")), ["dengue", "alternar"]); assert.deepEqual(ids(K("2026-10", []), M(0, "ace")), ["bebe"]); assert.deepEqual(ids(K(old, []), M(0, "asp")), ["aspirina"]);
  // Anotar tarde una dosis vieja también se compara con las que vienen después.
  assert.deepEqual(ids(K(old, [M(1, "ace")], { ace: 6 }), M(3, "ace")), ["antes"]);
});
test("tope del día, antigripal y horas del ibuprofeno", () => {
  const ids = (l, d, iv = {}) => C.medWarnings(K(old, l, iv), { t: N, ...d }, N).map(w => w.id);
  assert.deepEqual(ids([M(22, "ace"), M(17, "ace"), M(12, "ace"), M(7, "ace")], M(0, "ace"), { ace: 6 }), ["tope"]); assert.deepEqual(ids([M(23, "ibu"), M(15, "ibu"), M(7, "ibu")], M(0, "ibu"), { ibu: 6 }), ["tope", "dengue"]);
  assert.deepEqual(ids([M(2, "otra", "Virogrip")], M(0, "ace")), ["mezcla"]); assert.equal(C.horas(K(old, [], { ibu: 4, ace: 4 }), "ibu"), 6); assert.equal(C.horas(K(old, [], { ace: 4 }), "ace"), 4);
});
test("el bebé con calentura sigue en rojo hasta que lo vea el médico", () => { assert.equal(A("2026-10", T(30, 38.4)).level, "rojo"); assert.equal(A("2026-10", T(30, 38.4), { i: "d", k: "doc", t: N - H }).level !== "rojo", true); });
test("volvió después de más de un día sin calentura", () => {
  assert.deepEqual(A(old, T(40, 38.5), T(20, 36.8), T(0, 38.4)).why, ["volvio"]); assert.equal(A(old, T(22, 38.5), T(10, 36.8), T(0, 38.4)).level, "verde"); assert.equal(A(old, T(30, 38.5), T(0, 38.4)).level, "verde");
  assert.equal(A(old, T(90, 38.5), T(80, 36.8), T(0, 38.4)).level, "ambar"); assert.equal(A(old, T(200, 38.5), T(190, 36.8), T(0, 38.4)).level, "verde");
});
test("marcas al ingrediente", () => { for (const [a, b] of [["Panadol niños", "ace"], ["TEMPRA", "ace"], ["paracetamol", "ace"], ["Advil", "ibu"], ["Ácido acetilsalicílico", "asp"], ["Neo-Melubrina", "dip"], ["타이레놀", "ace"], ["Amoxicilina", "otra"]]) assert.equal(C.ingredient(a), b); });
test("las 24 horas son corridas, no desde medianoche", () => { const m = C.meds(K(old, [M(25, "ace"), M(10, "ace"), M(4, "ace")], { ace: 6 }), N)[0]; assert.equal(m.n24, 2); assert.equal(m.next, N + 2 * H); });
test("pasar registro: ida, vuelta y datos malos", () => {
  const k = { ...K(old, [T(3, 38.5), M(2, "otra", "Jarabe <b>ñ</b>")], { ace: 6 }), id: "abc", n: "José 준" }, r = C.unpack(C.pack(k, N), N);
  assert.equal(r.n, "José 준"); assert.equal(r.log.length, 2); assert.equal(C.merge([k], r)[0].log.length, 2); assert.equal(C.unpack("@@", N), null);
  const bad = C.pack({ ...k, log: [{ i: 'a"><img', k: "t", v: 38, t: N }, { i: "ok", k: "t", v: 99, t: N }, { i: "ok2", k: "t", v: 38, w: "<x>", t: N }] }, N); const u = C.unpack(bad, N); assert.equal(u.log.length, 1); assert.equal(u.log[0].w, "axila");
});
test("los tres idiomas completos, con las mismas variables", () => { for (const [k, v] of Object.entries(KEYS)) { assert.equal(v.length, 3, k); if (typeof v[0] !== "string") { assert.ok(v.every(x => x.length === v[0].length)); continue; } const p = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join(); assert.ok(v.every(x => x && p(x) === p(v[0])), k); } });
test("corregir: no se compara consigo misma y gana la corrección más nueva", () => {
  const m = M(1, "ace"), k = { ...K(old, [m], { ace: 6 }), id: "abc" }; assert.deepEqual(C.medWarnings(k, { ...m, t: N - 2 * H }, N).map(w => w.id), []);
  const nu = { ...k, log: [{ ...m, q: "4 ml", u: N }] }; assert.equal(C.merge([k], C.unpack(C.pack(nu, N), N))[0].log[0].q, "4 ml"); assert.equal(C.merge([nu], C.unpack(C.pack(k, N), N))[0].log[0].q, "4 ml");
  assert.equal(C.lastQty([{ ...m, q: "5 ml" }, M(0, "ibu")], "ace"), "5 ml");
});

test("medicinas mal escritas", () => { for (const [n, m] of [["asetaminofen", "ace"], ["Acetaminofeno jarabe", "ace"], ["parasetamol", "ace"], ["Tylenol", "ace"], ["ibuprofreno", "ibu"], ["hibuprofeno", "ibu"], ["Asprina", "asp"], ["Amoxicilina", "otra"], ["Loratadina", "otra"], ["Virogrip", "otra"], ["Suero", "otra"], ["Ambroxol", "otra"], ["Salbutamol", "otra"], ["Azitromicina", "otra"], ["Tabcin", "otra"]]) assert.equal(C.ingredient(n), m, n); });

test("un día sin anotar no reinicia la cuenta ni borra el inicio", () => { const l = [T(30, 39.2), { i: "z", k: "since", t: N - 30 * H, from: N - 103 * H }, T(0, 39.3)]; assert.deepEqual(A(old, ...l).why, ["dur72"]); assert.equal(A(old, ...l).span.from, N - 103 * H); });
test("lo dado de más sigue en pantalla hasta que pase el día o lo vea el médico", () => {
  assert.deepEqual(A(old, T(3, 38.5), M(2, "ace"), M(1, "ace")).why, ["demas"]); assert.deepEqual(A(old, T(5, 38.5), M(4.5, "ace"), M(0.2, "ace")).why, []); assert.deepEqual(A(old, T(5, 38.5), M(4.5, "ibu"), M(0.2, "ibu")).why, ["demas"]);
  assert.deepEqual(A(old, T(3, 38.5), M(2, "ace"), M(1, "ace"), { i: "d", k: "doc", t: N - H / 2 }).why, []); assert.deepEqual(A(old, T(3, 38.5), M(2, "asp")).why, ["aspirina"]); assert.ok(A("2026-10", T(3, 38.5), M(2, "ibu")).why.includes("medbebe"));
  assert.deepEqual(A(old, T(23, 38.5), M(22, "ace"), M(17, "ace"), M(12, "ace"), M(7, "ace"), M(1, "ace")).why, ["demas"]);
});
test("la alerta de dosis no caduca al día siguiente y una cantidad enorme también alerta", () => { assert.deepEqual(A(old, T(30, 38.5), M(29, "ace"), M(28, "ace"), T(0, 38.6)).why, ["demas"]); assert.deepEqual(A(old, T(1, 38.5), { ...M(0.5, "ace"), q: "500 ml" }).why, ["mucho"]); assert.equal(C.ml("250 mg"), 0); assert.equal(C.ml("7,5 ml"), 7.5); });
test("40 después de la consulta, si ya había llegado antes, es emergencia", () => { const d = { i: "d", k: "doc", t: N - 6 * H }; assert.equal(A(old, T(8, 40.2), d).level, "verde"); assert.equal(A(old, T(8, 40.2), d, T(0, 40.4)).level, "rojo"); assert.equal(A(old, T(8, 38.2), d, T(0, 40.4)).level, "ambar"); });
test("bebé frío: otra medida normal no quita la emergencia", () => { assert.equal(A("2026-10", T(1, 35.3), T(0, 37)).level, "rojo"); assert.equal(A(old, T(1, 35.3), T(0, 37)).level, "nada"); });
test("diclofenaco y parecidos", () => { const w = C.medWarnings(K(old, [M(3, "ibu")]), { t: N, ...M(0, "otra", "Diclofenaco") }, N); assert.deepEqual(w.map(x => x.id), ["aine"]); assert.equal(w[0].con.m, "ibu"); });
