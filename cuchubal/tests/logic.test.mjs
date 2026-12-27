import test, { mock } from "node:test"; import assert from "node:assert/strict";
import * as L from "../www/logic.js"; import { readList, turnToday } from "../www/read.js"; import { pendiente, sheetText, remindText, accountText, receiptText, caption, hechoText } from "../www/msg.js"; import { LANGS } from "../www/i18n.js";
const eq = assert.deepEqual, now = new Date(2026, 11, 25, 12), es = LANGS.es;
mock.timers.enable({ apis: ["Date"], now });
const mk = (names = ["Ana", "Luis", "Marta", "Beto"], x = {}) => { const people = [...new Set(names)].map((name, i) => ({ id: "p" + i, name, phone: "" })); return { id: "g", name: "Oficina", amount: 100, freq: "q", start: "2026-11-30", selfPays: true, people, turns: names.map(n => people.find(p => p.name === n).id), round: 0, from: 0, old: {}, pays: [], out: {}, how: "", changes: [], rem: {}, ...x }; };
const iso = (g, n) => Array.from({ length: n }, (_, i) => L.isoDate(L.turnDate(g, i)));

test("fechas: quincena, mes corto y semana", () => {
  eq(iso({ freq: "q", start: "2026-11-30" }, 4), ["2026-11-30", "2026-12-15", "2026-12-31", "2027-01-15"]);
  eq(iso({ freq: "m", start: "2027-01-31" }, 3), ["2027-01-31", "2027-02-28", "2027-03-31"]);
  eq(iso({ freq: "s", start: "2026-12-28" }, 2), ["2026-12-28", "2027-01-04"]);
  for (const f of ["s", "q", "m"]) for (let k = 0; k < 9; k++) { const d = f === "q" ? "2026-12-15" : "2026-12-20"; assert.equal(L.isoDate(L.turnDate({ freq: f, start: L.startFor(f, d, k) }, k)), d); }
});
test("pago en partes, deuda con dueño y dinero por entregar", () => {
  const g = mk(); L.toggle(g, "p1"); L.pay(g, "p2", 60); eq([L.received(g), L.lack(g, "p2")], [160, 40]);
  L.close(g, 160); eq([g.round, L.received(g, 0), g.out[0].a, L.gave(g.out[0])], [1, 260, 260, 160]); eq(L.debts(g).map(d => [d.p.name, d.a]), [["Marta", 40], ["Beto", 100]]); assert.equal(L.owedTo(g, 0).name, "Ana"); eq(L.toHand(g), []); eq(L.shorts(g).map(x => x.a), [140]);
  eq(L.pay(g, "p2", 90), [{ r: 0, a: 40 }, { r: 1, a: 50 }]); eq(L.toHand(g).map(x => [x.p.name, x.a]), [["Ana", 40]]); L.handOver(g, 0); eq(L.toHand(g), []);
});
test("a quien recibe se le entrega dinero de verdad: su cuota sin poner se descuenta y se dice", () => {
  const g = mk(); ["p1", "p2", "p3"].forEach(i => L.toggle(g, i)); L.close(g, 300); eq([L.gave(g.out[0]), g.out[0].own, L.shorts(g), L.debts(g)], [300, 100, [], []]); assert.match(receiptText(g, 0, es), /Ana recibió Q300.*Se le descontó su cuota de Q100\. Con eso queda completo/);
  const h = mk(); ["p1", "p2", "p3"].forEach(i => L.toggle(h, i)); L.close(h, 400); eq([L.gave(h.out[0]), h.out[0].own, L.covered(h, 0)], [400, undefined, 0]);
});
test("si quien organiza cubre lo que falta, la deuda es con él", () => { const g = mk(); L.close(g, 300); assert.equal(L.owedTo(g, 0), null); L.pay(g, "p1", 100); eq(L.toHand(g), []); });
test("a quien recibe se le puede descontar lo que debe", () => {
  const g = mk(); ["p2", "p3"].forEach(i => L.toggle(g, i)); L.close(g, 200); ["p0", "p2", "p3"].forEach(i => L.toggle(g, i));
  L.close(g, 200, Date.now(), true); eq(L.debts(g), []); eq([g.out[1].net, g.out[1].own, L.gave(g.out[1])], [100, 100, 200]); eq(L.toHand(g).map(x => [x.p.name, x.a]), [["Ana", 100]]);
  L.reopen(g); eq(L.debts(g).map(d => d.a), [100]); eq(L.lack(g, "p1"), 100);
});
test("un pago se quita entero, solo ese, y queda a la vista", () => {
  const g = mk(undefined, { round: 1 }); g.from = 0; g.out[0] = { a: 300, at: 1 }; ["p0", "p1", "p2"].forEach(i => L.add(g, i, [{ r: 0, a: 100 }])); L.pay(g, "p3", 30); L.pay(g, "p3", 120, Date.now(), Date.now(), "boleta 9");
  eq(L.payments(g, "p3").map(p => [p.a, p.parts.length]), [[30, 1], [120, 2]]); assert.ok(!L.single(g, "p3")); L.unpay(g, "p3", L.payments(g, "p3")[1].k); eq([L.put(g, "p3", 0), L.put(g, "p3", 1)], [30, 0]); eq(L.history(g).filter(x => x.id === "p3").map(x => [x.k, x.a]).sort(), [["off", 120], ["pay", 120], ["pay", 30]]);
});
test("dos números son dos cuotas de la misma persona", () => { const g = mk(["Ana", "Luis", "Ana"]); eq([L.due(g, "p0"), L.payers(g).length, L.pot(g)], [200, 2, 300]); g.selfPays = false; eq([L.due(g, "p0"), L.pot(g)], [100, 200]); });
test("lo que se quita siempre deja huella", () => {
  const g = mk(), T = Date.now(); L.toggle(g, "p0", T); L.toggle(g, "p0", T + 1000); eq([L.put(g, "p0"), g.pays.length, L.history(g).length], [0, 1, 2]);
  L.toggle(g, "p0", T); L.toggle(g, "p0", T + 864e5); eq(L.put(g, "p0"), 0); assert.equal(L.history(g).length, 4);
});
test("de lo anterior a la app no se inventa nada", () => { const g = mk(undefined, { round: 2, from: 2, old: { 1: { p3: 100 } } }); eq(L.debts(g).map(d => [d.p.name, d.a]), [["Beto", 100]]); eq(L.account(g, "p0").length, 1); });
test("cambio de turnos y sorteo", () => { const g = mk(undefined, { round: 1 }); assert.ok(!L.swap(g, 0, 2)); assert.ok(L.swap(g, 1, 3)); eq(g.turns, ["p0", "p3", "p2", "p1"]); const l = [1, 2, 3, 4, 5]; const r = L.raffle(l, true); eq(r[0], 1); eq([...r].sort(), l); });
test("respaldo ida y vuelta, y basura rechazada", () => {
  const g = mk(["Ana", "Luis", "Ana"]); L.pay(g, "p0", 150); L.close(g, 200); const [c] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", v: 2, groups: [g] })));
  eq([c.turns, c.pays, c.out, c.round], [g.turns, g.pays, g.out, 1]); for (const x of [null, {}, { app: "cuchubal", v: 2, groups: [{}] }, { app: "cuchubal", v: 2, groups: [{ ...g, turns: ["zz", "p0"] }] }]) assert.equal(L.cleanBackup(x), null);
});
test("anuncios apagados y con límites", () => { assert.equal(L.AD.ON, false); const a = { done: 3 }; assert.ok(L.canInterstitial(a, 1e12)); L.countInterstitial(a, 1e12); assert.ok(!L.canInterstitial(a, 1e12 + 6e4)); });

const names = r => r.rows.map(x => x.name), read = s => readList(s, now);
test("lee la lista del grupo con título, cuota, fecha, marcas, teléfonos y deudas", () => {
  const r = read("CUCHUBAL OFICINA Q300\nQuincenal, empezamos 30 septiembre\n1. Edgar ✅\n2. Walter\n3. Doña Tere ✅ 5555 1234\n4. Julio debe Q300");
  eq([r.name, r.amount, r.freq, r.start, r.marks], ["Cuchubal Oficina", 300, "q", "2026-09-30", 2]); eq(names(r), ["Edgar", "Walter", "Doña Tere", "Julio"]); eq([r.rows[2].phone, r.rows[3].late], ["55551234", 300]);
});
test("lee nombres sueltos, con comas, con fechas y copiados del chat", () => {
  eq(names(read("Ana, Luis, Marta y Sofía")), ["Ana", "Luis", "Marta", "Sofía"]); eq(names(read("Mayo\nJulio\nAbril")), ["Mayo", "Julio", "Abril"]);
  const r = read("*Cuchubal de la familia*\nQ1,000 cada quien\n15 enero - Mamá\n31 enero - Tío Chepe\n15 febrero - Óscar"); eq([r.name, r.amount, r.freq, r.start, names(r)], ["Cuchubal de la familia", 1000, "q", "2027-01-15", ["Mamá", "Tío Chepe", "Óscar"]]);
  eq(names(read("[24/12/26, 10:32 a. m.] Edgar: Lista cuchubal\n1 Ana\n2 Luis\n3 Edgar\n4 Edgar")), ["Ana", "Luis", "Edgar", "Edgar"]); eq(names(read("Hola buenas noches les mando la lista\nAna\nLuis\ngracias a todos por participar en esto")), ["Ana", "Luis"]);
  const b = read("Cuchubal colonia\nson 500 c/u cada quincena\n1. Edgar recibido ✅\n2. Chepe todavia debe 200\n3. Karla y su hermana (medio número cada una)\n4. Julio\n5. Julio (2)"); eq([b.name, b.amount, names(b), b.rows[0].got, b.rows[1].late], ["Cuchubal colonia", 500, ["Edgar", "Chepe", "Karla y su hermana", "Julio", "Julio"], true, 200]);
  const c = read("Cuchubal Zona 5, Q1000 mensual\n05/01 - Mamá - ya cobró\n05/02 - Nery 👍 pagó 600\n05/03 - Lic. Paty\n05/04 - Pendiente\nOjo: Nery me debe 400 de diciembre"); eq([names(c), c.rows[1].part, c.rows[1].late, c.freq, c.start], [["Mamá", "Nery", "Lic. Paty", "Pendiente"], 600, 400, "m", "2027-01-05"]);
  eq(names(read("Monthly tanda Q500, starts Jan 15\nAnn ✅\nBob")), ["Ann", "Bob"]); eq(names(read("매달 500케찰, 1월 15일 시작\n민수\n영희 ✅")), ["민수", "영희"]);
});
test("el mensaje que manda la app se puede volver a pegar, en los tres idiomas", () => {
  for (const t of Object.values(LANGS)) {
    const g = mk(["Ana", "Luis", "Marta", "Beto", "Ana"], { how: "BAC 123, a nombre de Ana" }); ["p0", "p1", "p2"].forEach(i => L.toggle(g, i)); L.close(g, 400); L.toggle(g, "p0"); L.pay(g, "p2", 40);
    const r = read(sheetText(g, t)); eq([names(r), r.amount, r.freq, r.turn, r.start], [["Ana", "Luis", "Marta", "Beto", "Ana"], 100, "q", 1, "2026-11-30"], sheetText(g, t));
    eq(r.rows.map(x => [x.paid, x.late, x.short]), [[true, 0, 0], [false, 0, 100], [false, 0, 60], [false, 100, 100], [true, 0, 0]], sheetText(g, t));
  }
});
test("los mensajes dicen lo que falta y de quién es", () => {
  const g = mk(undefined, { how: "en efectivo" }); L.toggle(g, "p1"); L.close(g, 100); const m = remindText(g, "p3", es); assert.match(m, /Q200/); assert.match(m, /30 nov: Q100, para Ana/); assert.match(m, /en efectivo/);
  assert.match(sheetText(g, es), /4\. Beto: pendiente Q100 del 30 nov, falta Q100 \(recibe 15 ene\)/); assert.doesNotMatch(sheetText(g, es, false), /Beto.*Q100/); assert.ok(sheetText(g, es, false).includes(`Q${pendiente(g)} pendientes`)); assert.match(accountText(g, "p3", es), /30 nov: Falta Q100/); assert.match(sheetText(g, es), /Falta entregarle Q200 a Ana/); assert.match(accountText(g, "p0", es), /Recibió Q100 .*se le descontó su cuota de Q100.*Falta entregarle Q200/);
});
test("lee cuotas contadas, números dobles, día de la semana y pendientes", () => {
  const r = read("Tanda semanal Q200 los sábados\n1. Ana x2 ✅\n2. Beto debe 2 cuotas\n3. Karla pendiente\n4. Nery entregado"); eq([r.name, r.start, r.freq, r.rows.map(x => [x.name, x.late, x.short, x.got])], ["Tanda", "2026-12-26", "s", [["Ana", 0, 0, false], ["Ana", 0, 0, false], ["Beto", -2, 0, false], ["Karla", 0, -1, false], ["Nery", 0, 0, true]]]);
});
test("lo que todavía se le debe a quien ya recibió también se le dice", () => { const g = mk(); L.close(g, 0); const m = remindText(g, "p0", es); assert.match(m, /todavía falta entregarle a usted Q300/); });
test("dice cuánto dinero debe haber en la mano y de quién es", () => {
  const g = mk(undefined, { round: 1, from: 1, old: { 0: { p3: 200 } } }); L.pay(g, "p3", 300); eq(L.inHand(g), { a: 300, mio: 0, l: [{ k: "antes", a: 200 }, { k: "turno", r: 1, a: 100 }] });
  L.close(g, 300); eq([L.inHand(g).a, L.inHand(g).mio, g.out[1].mine], [200, 200, 200]); L.pay(g, "p0", 100); L.pay(g, "p2", 100); eq([L.inHand(g).a, L.inHand(g).mio], [200, 0]); assert.match(sheetText({ ...g, changes: [] }, es), /Marta/);
});
test("lo que el grupo ya vio no se borra sin dejar huella", () => { const g = mk(); L.toggle(g, "p1"); g.pays[0].pub = 1; L.toggle(g, "p1"); assert.ok(g.pays[0].off); eq(L.put(g, "p1"), 0); });
test("lee faltas de ortografía y mitades", () => { const r = read("Cuchubal Q400 quincenal\n1- Mynor deve 2 cuotas\n2- Chepe debe 2\n3- Beto dio la mitad\n4- Güicho pend.\n5- Lety abonó 200"); eq(r.rows.map(x => [x.name, x.late, x.short, x.part]), [["Mynor", -2, 0, 0], ["Chepe", -2, 0, 0], ["Beto", 0, 0, -.5], ["Güicho", 0, -1, 0], ["Lety", 0, 0, 200]]); });
test("el turno de hoy sale de las fechas", () => assert.equal(turnToday({ start: "2026-11-30", freq: "q" }, 8, now), 2));
test("los tres idiomas tienen las mismas claves", () => { const k = o => Object.entries(o).flatMap(([a, v]) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).map(b => a + "." + b) : [a])).sort(); eq(k(LANGS.en), k(es)); eq(k(LANGS.ko), k(es)); });
test("pagar varias cuotas con centavos no deja un pago de cero", () => {
  const g = mk(undefined, { amount: 333.33 }); eq(L.split(g, "p1", 999.99).map(x => [x.r, x.a]), [[0, 333.33], [1, 333.33], [2, 333.33]]);
});
test("título con el turno al final", () => { const r = readList("Cuchubal Oficina Q200 quincenal turno 3\n1. Ana\n2. Luis\n3. Eva\n4. Leo", now); eq([r.name, r.amount, r.freq, r.turn, r.rows.length], ["Cuchubal Oficina", 200, "q", 2, 4]); });
test("el número escrito manda sobre el orden de las líneas, y la cuota se lee sin la Q", () => {
  const r = read("Cuchubal oficina\n250 semanal\n3. Ana ✅\n1. Luis ✅\n2. Edgar (yo)\n5. Brayan d la semana pasada ✅\n4. wiliam pte"); eq([r.name, r.amount, r.freq, r.orden, names(r)], ["Cuchubal oficina", 250, "s", true, ["Luis", "Edgar", "Ana", "wiliam", "Brayan"]]); eq([r.rows[1].yo, r.dudas.length], [true, 1]);
  const x = read("250 x semana\n1 Ana\n2 Beto ya puso\n4 y 7 Seño Carmen\n3 Dora\n5 Elsa"); eq([x.amount, x.freq, names(x), x.huecos, x.rows[1].paid], [250, "s", ["Ana", "Beto", "Dora", "Seño Carmen", "Elsa", "Seño Carmen"], [6], true]);
  eq([read("Cuchubal 12 personas\n500 cada quince\n1. Ana\n2. Eva")].map(r => [r.name, r.amount, r.freq]), [["Cuchubal", 500, "q"]]); eq(names(read("5 Mar\n4 Ana\n3 Lu\n2 Beto\n1 Edgar")), ["Edgar", "Beto", "Lu", "Ana", "Mar"]); assert.equal(read("1. Ana\n2. Eva\n2. Leo").repetido, 2);
});
const cuadra = g => { for (let r = g.from; r < g.turns.length; r++) assert.equal(Math.round(g.people.reduce((s, p) => s + L.due(g, p.id, r), 0) * 100), Math.round(L.pot(g, r) * 100), `turno ${r}`); };
test("la cuota se puede corregir o cambiar sin tocar lo que ya pasó", () => {
  const g = mk(); L.toggle(g, "p0"); L.toggle(g, "p1"); L.pay(g, "p2", 40); L.setFee(g, 150, "mal"); eq(["p0", "p1", "p2", "p3"].map(i => L.lack(g, i)), [0, 0, 110, 150]); cuadra(g); assert.equal(L.pot(g), 600);
  const h = mk(); ["p0", "p1", "p2", "p3"].forEach(i => L.toggle(h, i)); L.close(h, 400); L.setFee(h, 200, "sigue"); eq([0, 1, 2, 3].map(r => L.pot(h, r)), [400, 400, 800, 800]); eq([L.debts(h), L.shorts(h)], [[], []]); cuadra(h);
  L.toggle(h, "p1"); L.setFee(h, 60, "este"); eq([L.pot(h, 0), L.pot(h, 1), L.lack(h, "p1", 1), L.put(h, "p1", 2)], [400, 240, 0, 40]); assert.equal(L.inHand(h).a, 100); cuadra(h);
});
test("quien entra a medio camino se pone al día o pone desde ahora", () => {
  const lleno = () => { const g = mk(); ["p0", "p1", "p2", "p3"].forEach(i => L.toggle(g, i)); L.close(g, 400); return g; };
  const g = lleno(), n = L.join(g, "Rosa", true); eq([L.debts(g).map(d => [d.p.name, d.a]), L.shorts(g).map(s => [s.p.name, s.a]), L.pot(g)], [[["Rosa", 100]], [["Ana", 100]], 500]); L.pay(g, n.id, 200); eq(L.toHand(g).map(x => [x.p.name, x.a]), [["Ana", 100]]); cuadra(g);
  const h = lleno(); assert.equal(L.catchUp(h), 100); L.join(h, "Ana", false); eq([h.people.at(-1).name, L.debts(h), L.shorts(h), L.pot(h), L.pot(h, 0)], ["Ana (2)", [], [], 500, 400]); cuadra(h);
  const k = mk(undefined, { round: 2, from: 2 }); L.join(k, "Rosa", true); eq(L.debts(k).map(d => d.a), [200]);
});
test("un relevo no le pone a quien entra los pagos ni las deudas de quien se fue", () => {
  const g = mk(); ["p0", "p1", "p2"].forEach(i => L.toggle(g, i)); L.close(g, 300); L.toggle(g, "p2"); const s = L.replace(g, "p3", "Sandra"); eq(L.debts(g).map(d => [d.p.name, d.a]), [["Beto", 100]]); eq([L.lack(g, s.id), L.lack(g, "p3"), L.gone(g).length], [100, 0, 1]); assert.match(sheetText(g, es), /4\. Sandra: falta Q100/); assert.match(sheetText(g, es), /todavía deben: Beto Q100/); cuadra(g);
  L.replace(g, "p2", "Ingrid"); eq([L.put(g, "p5"), L.put(g, "p2", 0), L.payments(g, "p5")[0].de], [100, 100, "Marta"]); // la cuota de este turno ya está puesta y dice quién la puso
  L.replace(g, "p0", "Sofía"); eq([L.receiver(g, 0).name, L.lack(g, "p6"), L.lack(g, "p0")], ["Ana", 100, 0]); assert.match(sheetText(g, es), /1\. Ana \(sigue Sofía\)/); eq(names(read(sheetText(g, es))), ["Sofía", "Luis", "Ingrid", "Sandra"]); cuadra(g);
  L.replace(g, "p6", "Eva"); eq([L.holder(g, 0, 0), L.holder(g, 0)], ["p0", "p7"]); cuadra(g); const [c] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", v: 2, groups: [g] }))); eq([L.pot(c), L.debts(c).map(d => d.a), L.history(c).length], [L.pot(g), L.debts(g).map(d => d.a), L.history(g).length]);
});
test("un adelanto no hace que a los demás les falte antes de tiempo", () => {
  const g = mk(); ["p0", "p1", "p2", "p3"].forEach(i => L.pay(g, i, i === "p0" ? 200 : 100)); L.close(g, 400); const hoy = L.daysLeft(g); if (hoy > 0) assert.doesNotMatch(sheetText(g, es), /falta/); g.pays.at(-1).at; L.add(g, "p1", [{ r: 1, a: 100 }], { at: Date.now() + 5 }); assert.match(sheetText(g, es), /falta Q100/);
});
test("mil historias al azar: cambiar cuota, entrar, relevar y corregir nunca descuadra el dinero", () => {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)];
  for (let k = 0; k < 1000; k++) {
    const n = 3 + Math.floor(R() * 6), names = Array.from({ length: n }, (_, i) => (R() < .15 && i ? "N0" : "N" + i)), from = R() < .3 ? 1 : 0, g = mk(names, { amount: pick([100, 250, 333.33]), selfPays: R() < .8, from, round: from }), pasos = []; let entro = 0;
    for (let q = 0; q < 25; q++) {
      const p = pick(g.people), z = R(), suma = () => g.pays.reduce((x, y) => x + (y.off ? 0 : y.a), 0) + L.porDevolver(g).reduce((x, h) => x + (h.c === "sobra" ? h.a : 0), 0), antes = suma(); let puso = 0;
      if (z < .4) { const a = Math.round(R() * 60000) / 100, l = L.pay(g, p.id, a); puso = l.reduce((x, y) => x + y.a, 0); pasos.push("pago"); }
      else if (z < .55) { L.toggle(g, p.id, Date.now()); puso = null; } else if (z < .7) { L.close(g, R() < .5 ? L.received(g) : L.pot(g)); puso = null; pasos.push("entrega"); }
      else if (z < .78) { const tipo = pick(["este", "sigue"]); if (!L.finished(g)) { const ya = () => Array.from({ length: g.round }, (_, r) => (r < from ? 0 : L.fee(g, r))), v = ya(); L.setFee(g, pick([50, 150, 400.5]), tipo); eq(ya(), v); pasos.push(tipo); } }
      else if (z < .84 && g.turns.length < 14 && !L.finished(g)) { L.join(g, "J" + q, R() < .5); pasos.push("alta"); }
      else if (z < .92 && !L.finished(g)) { L.replace(g, p.id, "R" + q); pasos.push("relevo"); } else if (z < .94) { const s = L.salir(g, p.id); if (s) { const m = L.inHand(g).a; L.retirar(g, p.id); puso = -s.mano; pasos.push("salida"); assert.ok(Math.abs(L.inHand(g).a - m) < .011, `${k} ${pasos}`); assert.ok(!g.turns.includes(p.id)); } } else if (z < .95) { L.reopen(g); puso = null; pasos.push("volver"); }
      const ahora = suma(); if (puso !== null) assert.ok(Math.abs(ahora - antes - puso) < .011, `${k} ${pasos}`); cuadra(g); entro++;
      for (let r = from; r < Math.min(g.round, g.turns.length); r++) assert.ok(L.covered(g, r) <= g.people.reduce((x, p) => x + L.lack(g, p.id, r), 0) + (L.demas(g).find(x => x.r === r)?.a || 0) + .011, `${k} ${pasos}: nadie responde por lo que puso quien organiza`);
      assert.ok(g.pays.every(x => x.a > 0 && g.people.some(y => y.id === x.id))); assert.equal(new Set(g.people.map(x => x.id)).size, g.people.length); L.seats(g); L.history(g); const t = L.tally(g); assert.ok(t.p <= t.n, `${k} ${pasos}`);
      const sobra = g.people.filter(x => { for (let r = g.round; r < g.turns.length; r++) if (L.put(g, x.id, r) > L.due(g, x.id, r) + .011) return true; }); assert.equal(sobra.length, 0, `${k} ${pasos} sobra ${sobra.map(x => x.name)}`);
      if (q % 12) continue; const v = readList(sheetText(g, es), now); if (g.people.every(x => L.shares(g, x.id) < 3)) assert.equal(v.rows.length, g.turns.length, sheetText(g, es)); for (const x of g.people) { accountText(g, x.id, es); remindText(g, x.id, es); }
    }
  }
});
test("quien se sale sin relevo: cuánto puso, quién lo tiene, y los demás siguen con menos turnos", () => {
  const g = mk(["Ana", "Luis", "Marta", "Beto", "Eva"]); for (const r of [0, 1]) { g.people.forEach(p => r === 1 && p.id === "p3" ? 0 : L.toggle(g, p.id)); L.close(g, L.received(g)); } L.toggle(g, "p3"); // paga lo que debía del turno 2? No: marca el turno 3
  assert.equal(L.salir(g, "p0"), null); const s = L.salir(g, "p3"); eq([s.a, s.mano, s.de.map(x => [x.p.name, x.a])], [200, 100, [["Ana", 100]]]);
  L.retirar(g, "p3"); eq([L.pot(g), L.pot(g, 0), L.pot(g, 1), L.debts(g), L.shorts(g), g.turns.length, L.inHand(g).a, L.past(g).map(p => p.name)], [400, 500, 400, [], [], 4, 100, ["Beto"]]); cuadra(g);
  const [c] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", v: 2, groups: [g] }))); eq([L.pot(c, 0), L.inHand(c).a, L.porDevolver(c).length], [500, 100, 1]); g.hechos.at(-1).ok = 1; assert.equal(L.inHand(g).a, 0); assert.match(sheetText(g, es), /turno 3 de 4/);
});
test("listas como las que de verdad circulan", () => {
  const a = read("🔥 CUCHUBAL BODEGA 🔥\n200 semanal\n1- Kevin ✅\n2- Tavo 🛵 paga el lunes\n3- Wilson la pasada\n5- Brayan puso 100 debe 100\n4- Don Beto cambio con Yesi\n6- la Flaca ( esta semana)\n8- Yuli (debe 2 semanas)\nBanrural 3344556677 a nombre de kevin");
  eq([a.name, a.amount, a.freq, a.turn, names(a)], ["Cuchubal Bodega", 200, "s", 5, ["Kevin", "Tavo 🛵", "Wilson", "Don Beto", "Brayan", "la Flaca", "Yuli"]]); eq([a.rows[4].part, a.rows[4].late, a.rows[6].late, a.huecos, a.dudas.length], [100, 0, -2, [7], 3]); assert.match(a.how, /Banrural/);
  const b = read("Cuchubal familia 1000 mensual\n1️⃣ enero - Tía Chela\n2️⃣ febrero - Mynor\n3️⃣ marzo - Sofi\n\nTía Chela 500 ✅\nMynor 1000 ✅\nSofi 250"); eq([names(b), b.rows.map(x => [x.paid, x.part]), b.start], [["Tía Chela", "Mynor", "Sofi"], [[false, 500], [true, 0], [false, 250]], "2027-01-31"]);
  const c = read("Cuchu 100 c/semana\nle toca a Rolo\nPagaron:\nRolo\nMichelle, Paty\nFaltan:\nLucky\nEl Chino\nYa recibieron: Juanka"); eq([c.amount, c.freq, c.turn, names(c), c.marks], [100, "s", 0, ["Rolo", "Michelle", "Paty", "Lucky", "El Chino", "Juanka"], 3]);
  eq(names(read("1. María la Güera\n2. Julio Paga\n3. Mar Solís\n4. Abril Toj\n5. Marta de los Ángeles")), ["María la Güera", "Julio Paga", "Mar Solís", "Abril Toj", "Marta de los Ángeles"]);
});
test("cada cuánto, dicho de muchas formas", () => {
  for (const [x, f] of [["Q300 biweekly", "d"], ["Q300 weekly", "s"], ["300 bi-weekly", "d"], ["Q300 every two weeks", "d"], ["Q300 cada 14 días", "d"], ["Q300 twice a month", "q"], ["Q300 cada 15 días", "q"], ["Q300 보름마다", "q"], ["Q300 2주마다", "d"], ["Q300 monthly", "m"], ["300 cada quince días", "q"], ["300 por semana", "s"], ["300 al mes", "m"], ["300 mensuales", "m"], ["300 quincenales", "q"], ["Q300 격주", "d"], ["Q300 매주", "s"]]) { const r = read(`Office ${x}\n1. Ana\n2. Eva\n3. Leo`); eq([x, r.freq, r.amount, r.rows.length], [x, f, 300, 3]); }
});
test("saludos, formas de pago y números repetidos no son personas", () => {
  const a = read("CUCHUBAL LAS CHULAS 💅\nBENDICIONES\n500 c/u quincenal\n🌷 15/dic Lety ✅✅\n🌷 31/dic Yoli\n🌷 15/ene Paty dio 200\n🌷 31/ene Mirna\nPuntualidad por favor chicas\nDepositar a doña Lety BI monetaria 123-004567-8"); eq([a.amount, a.start, names(a), a.rows[2].part], [500, "2026-12-15", ["Lety", "Yoli", "Paty", "Mirna"], 200]); assert.match(a.how, /Lety/);
  const b = read("cuchubal d 300 quincenal\nLe toca el 31 a don Chepe\nYA PAGARON:\nMynor (depósito)\nKarla\nIngrid transferencia\nFALTAN:\ndon Chepe\nVilma debe 2 cuotas"); eq([b.name, b.amount, b.turn, names(b), b.marks, b.rows[4].late], ["Cuchubal", 300, 3, ["Mynor", "Karla", "Ingrid", "don Chepe", "Vilma"], 3, -2]);
  eq(names(read("Cuchubal 250 quincenal\n1. Nancy x2\n2. Rosa\n3. Nancy\n4. Heidy\n5. Heidy 2do número\n6. Marielos 1/2 y Ana 1/2")), ["Nancy", "Rosa", "Nancy", "Heidy", "Heidy", "Marielos y Ana"]);
});

test("quien dice que ya pagó no cuenta como pagado, y se nota en todo lo que sale", () => {
  const r = readList("Cuchubal X Q300 quincenal\n1 Doris ✅\n2 Lety 👉 le toca este 31\n3 mi hermana Chayo dice q ya deposito, falta ver en el banco 👀\n4. Lety (otra vez)\nVAMOS POR EL TURNO 2 🙌", new Date(2026, 11, 26, 12));
  assert.equal(r.turn, 1); assert.deepEqual(r.skipped, []); assert.deepEqual(r.rows.map(x => [x.name, x.paid, x.part, x.dice || 0]), [["Doris", true, 0, 0], ["Lety", false, 0, 0], ["mi hermana Chayo", false, 0, 1], ["Lety", false, 0, 0]]);
  assert.equal(readList("Cuchubal Q200 todos los viernes\nAna\nBeto").name, "Cuchubal");
  for (const l of ["es", "en", "ko"]) {
    const t = LANGS[l], g = { id: "g", name: "Oficina", amount: 100, freq: "q", start: L.isoDate(new Date(Date.now() - 20 * 864e5)), selfPays: true, people: ["Ana", "Beto", "Caro"].map((name, i) => ({ id: "p" + i, name, phone: "" })), turns: ["p0", "p1", "p2"], round: 0, from: 0, old: {}, pays: [], out: {}, how: "", changes: [], rem: {} };
    L.toggle(g, "p0"); L.toggle(g, "p2"); L.close(g, 200); L.toggle(g, "p0"); g.dice = { p1: 1 };
    const s = sheetText(g, t), q = readList(s).rows; assert.ok(s.includes(t.porConf), s); assert.deepEqual(q.map(x => x.name), ["Ana", "Beto", "Caro"], s); assert.equal(q[1].dice, 1, s); assert.equal(q[1].late, 100, s); assert.equal(q[1].paid, false);
    assert.ok(accountText(g, "p1", t).includes(t.acctConf));
    L.pay(g, "p1", 100); assert.ok(!L.avisado(g, "p1"));
  }
});
test("una corrección no acusa a quien después sí pagó", () => {
  const t = LANGS.es, g = { id: "g", name: "O", amount: 100, freq: "q", start: L.isoDate(new Date()), selfPays: true, people: ["Ana", "Beto"].map((name, i) => ({ id: "p" + i, name, phone: "" })), turns: ["p0", "p1"], round: 0, from: 0, old: {}, pays: [], out: {}, how: "", changes: [{ p: 1, id: "p1", q: 0, s: t.quitado("Beto", "Q100", "31 dic") }], rem: {} };
  assert.match(sheetText(g, t), /por error/); L.toggle(g, "p1"); assert.doesNotMatch(sheetText(g, t), /por error/);
});
test("lo devuelto a quien se fue y lo que llegó de antes se cierran con un toque", () => {
  const g = { id: "g", name: "O", amount: 100, freq: "q", start: L.isoDate(new Date()), selfPays: true, people: ["Ana", "Beto"].map((name, i) => ({ id: "p" + i, name, phone: "" })), turns: ["p0", "p1"], round: 1, from: 1, old: { 0: { p1: 100 } }, pays: [], out: {}, how: "", changes: [], rem: {} };
  L.pay(g, "p1", 100); assert.equal(L.inHand(g).a, 100); g.dioAntes = 100; assert.equal(L.inHand(g).a, 0);
  L.replace(g, "p1", "Nelson", 100, true); assert.equal(L.prestado(g).length, 1); assert.match(accountText(g, "p1", LANGS.es), /Se le devolvieron Q100/);
  const h = L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0]; assert.equal(L.prestado(h).length, 1); assert.equal(h.dioAntes, 100); g.hechos.at(-1).ok = 1; assert.equal(L.prestado(g).length, 0);
});

test("compartir un número no es haber puesto la mitad", () => {
  const f = s => readList(`Cuchubal Q250 quincenal\n1- Ana\n2- ${s}\n3- Caro`).rows[1], n = s => { const x = f(s); return [x.name, x.part, x.paid]; };
  for (const s of ["Brenda y su hermana mitad y mitad", "Brenda y su hermana (a medias)", "Brenda y su hermana, mitad cada una"]) eq(n(s), ["Brenda y su hermana", 0, false]);
  eq(n("Don Beto solo dio 150"), ["Don Beto", 150, false]); eq(n("Don Beto dio la mitad"), ["Don Beto", -.5, false]); eq(n("Doña Chony 💵"), ["Doña Chony", 0, false]);
});
test("quien entra tarde se pone al día con todos los que ya recibieron, y se dice lo que puso completo", () => {
  const g = mk(), ya = 1e12; g.sent = 1; for (let r = 0; r < 2; r++) { g.people.forEach(p => { if (r || p.id !== "p2") L.add(g, p.id, [{ r, a: 100 }], { at: ya }); }); L.close(g, L.received(g), ya); } g.pays.forEach(p => { p.pub = 1; });
  const n = L.join(g, "Nora", true), c = () => sheetText(g, es, true); assert.match(c(), /Nora se pone al día con Q200, Q100 para cada quien: /);
  L.pay(g, n.id, 200, ya, ya); for (const x of L.toHand(g)) L.handOver(g, x.r, ya); assert.match(c(), /Nora ya puso Q200 de lo que tenía pendiente/); // aunque todo se anote en el mismo instante
});
test("lo de quien se salió se devuelve por partes y cada cuenta lo dice", () => {
  const g = mk(); for (let r = 0; r < 2; r++) { g.people.forEach(p => L.add(g, p.id, [{ r, a: 100 }])); L.close(g, L.received(g)); }
  const id = g.turns.at(-1), a = g.turns[0], s = L.salir(g, id); eq(s.a, 200); L.retirar(g, id); const h = g.hechos.at(-1); assert.match(accountText(g, a, es), /Le toca devolverle Q100 a/); assert.match(sheetText(g, es), /Hay que devolverle Q200/);
  eq(L.devolver(g, h, [a], false), 100); eq([L.resta(h).a, !!h.ok], [100, false]); assert.doesNotMatch(accountText(g, a, es), /devolverle/); assert.match(sheetText(g, es), /Hay que devolverle Q100/); eq(L.resta(L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0].hechos.find(x => x.c === "salida")).a, 100);
  L.devolver(g, h, h.de.map(x => x.id), true); eq([L.resta(h).a, !!h.ok], [0, true]); assert.doesNotMatch(sheetText(g, es), /Hay que devolver/);
});

test("coma de centavos, entregas en los movimientos y lo que se dice antes de la fecha", () => {
  eq(["150,50", "1,500", "1,500.50", "2,5", "Q 300", "1.500"].map(L.toNumber), [150.5, 1500, 1500.5, 2.5, 300, 1500]);
  const g = mk(); L.toggle(g, "p1"); L.close(g, 100); eq(L.history(g).filter(x => x.k === "out").map(x => [x.r, x.id, L.gave(x)]), [[0, "p0", 100]]);
  const f = mk(undefined, { start: "2026-12-31" }); L.toggle(f, "p1"); L.close(f, 100); assert.equal(L.debts(f).length, 2); for (const x of [sheetText(f, es), caption(f, es)]) assert.doesNotMatch(x, /Marta[^(]*Q100|Pendiente/); // se entregó antes de la fecha: nadie está atrasado todavía
  const h = mk(); (h.dice ??= {}).p2 = 1; L.close(h, 0); assert.ok(L.avisado(h, "p2") && !L.deHoy(h, "p2")); eq(L.dicho(h, "p2"), 100);
});
test("quien entra a medio camino dice el monto con la cuota que viene; el relevo no borra lo que puso el otro", () => {
  const g = mk(); L.setFee(g, 200, "sigue"); L.join(g, "Nora", false); eq(g.hechos.at(-1).a, 0); /* este turno es de otra cuota */ L.close(g, 500); eq(L.parejo(g), 1000);
  const f = mk(); L.toggle(f, "p1"); const n = L.replace(f, "p1", "Rosa", 0); assert.match(accountText(f, n.id, es), /lo puso Luis/); assert.match(accountText(f, "p1", es), /puso Q100. Esa cuota quedó para Rosa/);
});
test("la lista: debiendo, número repetido y desde", () => {
  const r = readList("Cuchubal Iglesia desde 4 de enero Q200 mensual\n1. Lucas quedó debiendo Q200 de la quincena pasada\n" + Array.from({ length: 9 }, (_, i) => `${i + 2}. ${"Ana Bea Cira Dora Elsa Flor Gema Hilda Ana_Gómez".split(" ")[i].replace("_", " ")}${i > 7 ? " 10" : ""}`).join("\n")); eq([r.name, r.rows[0].late, r.rows[9].name, r.rows[9].part], ["Cuchubal Iglesia", 200, "Ana Gómez", 0]);
});

const chico = (dias, n = 3) => { const N = ["Ana", "Beto", "Carla"].slice(0, n); return { id: "g", name: "O", amount: 100, freq: "s", start: L.isoDate(new Date(Date.now() + dias * L.DAY)), selfPays: true, people: N.map((name, i) => ({ id: "p" + i, name, phone: "" })), turns: N.map((_, i) => "p" + i), round: 0, from: 0, old: {}, pays: [], out: {}, how: "", changes: [], rem: {} }; };
test("una deuda se nombra desde el mero día del turno y nunca se dice que nadie debe si falta dinero", () => {
  const hoy = chico(0); for (const id of ["p0", "p1"]) L.pay(hoy, id, 100); L.close(hoy, 200); assert.match(sheetText(hoy, LANGS.es), /Carla[^\n]*falta Q100/);
  const antes = chico(3); for (const id of ["p0", "p1"]) L.pay(antes, id, 100); L.close(antes, 200); assert.doesNotMatch(sheetText(antes, LANGS.es), /falta Q/);
  const fin = chico(3, 2); L.pay(fin, "p0", 100); L.close(fin, 100); L.pay(fin, "p0", 100); L.close(fin, 100); assert.ok(L.finished(fin)); assert.match(sheetText(fin, LANGS.es), /Beto[^\n]*falta Q100 del/); assert.doesNotMatch(sheetText(fin, LANGS.es), /Nadie debe/);
});
test("lo cobrado por partes y la entrega deshecha quedan anotados", () => {
  const g = chico(-7); g.pays.push({ id: "p1", r: 0, a: 100, at: 1 }); g.round = 1; g.out = { 0: { a: 300, at: 1 } }; L.replace(g, "p1", "Nelson", 100, true); const h = L.prestado(g)[0], mano = () => L.inHand(g).l.find(x => x.k === "prestado");
  assert.equal(mano().a, -100); L.cobrar(g, h, 40); assert.equal(L.debeme(h), 60); assert.equal(mano().a, -60); const c = L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0]; assert.equal(L.debeme(L.prestado(c)[0]), 60);
  L.cobrar(g, h, 60); assert.equal(L.prestado(g).length, 0); assert.equal(g.hechos.filter(x => x.c === "cobro").length, 2); assert.match(hechoText(g, g.hechos.at(-1), LANGS.es), /Nelson le pagó a usted Q60/);
  L.reopen(g); assert.match(hechoText(g, g.hechos.at(-1), LANGS.es), /Se deshizo la entrega de Q300 a Ana/); assert.equal(L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0].hechos.at(-1).c, "vuelta");
});
test("la fecha en que de verdad recibió se dice y no confunde al lector", () => {
  for (const k of ["es", "en", "ko"]) { const g = chico(-10); for (const id of ["p0", "p1", "p2"]) L.pay(g, id, 100); L.close(g, 300, Date.now() - 8 * L.DAY); const s = sheetText(g, LANGS[k]), r = read(s); assert.match(s, k === "es" ? /ya recibió el/ : k === "en" ? /received on/ : /에 받음/); assert.equal(r.rows.length, 3, s); eq(r.start, read(s.replace(/, ya recibió el [^)]*|, received on [^)]*|, [^,)]*에 받음/, m => (k === "es" ? ", ya recibió" : k === "en" ? ", received" : ", 받음"))).start); }
});

test("si la cuota baja, lo que alguien adelantó de más se le devuelve a esa persona", () => {
  const g = mk(["Ana", "Luz", "Beto"], { amount: 200 }); L.pay(g, "p1", 600); L.setFee(g, 100, "mal"); assert.equal(L.put(g, "p1", 2), 100); const [h] = L.porDevolver(g); eq([h.id, h.a], ["p1", 300]); assert.equal(L.inHand(g).a, 600);
  for (let r = 0; r < 3; r++) { for (const p of g.people) if (L.lack(g, p.id)) L.toggle(g, p.id); assert.ok(L.received(g) <= L.pot(g)); L.close(g, L.received(g)); } assert.equal(L.toHand(g).length, 0); assert.equal(L.inHand(g).a, 300);
  const c = L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0]; assert.equal(L.inHand(c).a, 300); L.devolver(g, h, [], true); assert.equal(L.inHand(g).a, 0); assert.match(hechoText(g, g.hechos.at(-1), es), /A Luz se le devolvieron Q300/);
  const q = mk(["Ana", "Luz", "Beto"], { amount: 200 }); L.pay(q, "p1", 600); L.setFee(q, 100, "mal"); L.unpay(q, "p1", q.pays[0].k); assert.equal(L.inHand(q).a, 0);
});
test("mover la fecha no toca los turnos ya entregados", () => {
  const g = mk(["Ana", "Luz", "Beto", "Eva"], { freq: "s", start: "2026-12-18" }); g.people.forEach(p => L.add(g, p.id, [{ r: 0, a: 100 }])); L.close(g, 400);
  L.moverFecha(g, "2026-12-28"); eq(iso(g, 4), ["2026-12-18", "2026-12-28", "2027-01-04", "2027-01-11"]); L.moverFecha(g, "2026-12-27"); eq(iso(g, 3), ["2026-12-18", "2026-12-27", "2027-01-03"]);
  L.close(g, 0); L.moverFecha(g, "2027-01-05"); eq(iso(g, 4), ["2026-12-18", "2026-12-27", "2027-01-05", "2027-01-12"]); eq(iso(L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })[0], 4), iso(g, 4)); L.reopen(g); L.moverFecha(g, "2026-12-30"); eq(iso(g, 3), ["2026-12-18", "2026-12-30", "2027-01-06"]);
});
test("quien dijo que pagó sigue marcado si solo llegó una parte", () => { const g = mk(); L.close(g, 0); (g.dice ??= {}).p1 = 2; L.pay(g, "p1", 50); assert.ok(L.avisado(g, "p1")); L.pay(g, "p1", 150); assert.ok(!g.dice.p1); });
test("cantidades sin Q, con punto de miles o coma de centavos, y apodos después de una coma", () => {
  for (const [x, a] of [["cuchubal familia 1,000 mensual", 1000], ["Cuchubal Q1.234,50 semanal", 1234.5], ["cuchubal 45,50 semanal", 45.5], ["Cuchubal Q1,234.50 mensual", 1234.5], ["Cuchubal Q250.", 250]]) assert.equal(read(x + "\nAna\nBeto\nCarla").amount, a, x);
  assert.equal(read("cuchubal familia 1,000 mensual\nAna\nBeto").name, "Cuchubal familia"); assert.equal(read("pelota nueva 5 cada semana\nluis, chepe, tono").name, "Pelota nueva");
  const r = read("Cuchubal Q150 quincenal\nAna\nBeto\nCarla\nSandra Xiquin, la Negra\nDon Chepe, Chepito"); eq(names(r), ["Ana", "Beto", "Carla", "Sandra Xiquin (la Negra)", "Don Chepe", "Chepito"]); eq(r.partidas, ["Don Chepe, Chepito"]);
  const m = read("cuchubal mercado Q100 semanal\n1 Ana\n2 doña Chony 2 numeros\n3 Marta\n4 Lucky"); assert.equal(m.rows.length, 5); assert.equal(m.repetido, undefined);
});
test("cambiar la cuota dos veces en el mismo turno no toca los que ya se entregaron", () => {
  const g = mk(); g.people.forEach(p => L.toggle(g, p.id)); L.close(g, 400); L.setFee(g, 300, "este"); L.setFee(g, 250, "este"); eq([L.fee(g, 0), L.fee(g, 1), L.debts(g), L.shorts(g)], [100, 250, [], []]);
  L.setFee(g, 500, "sigue"); L.setFee(g, 600, "sigue"); eq([0, 1, 2].map(r => L.fee(g, r)), [100, 250, 600]);
});
test("si la cuota sube, lo adelantado completa primero este turno", () => {
  const g = mk(); L.pay(g, "p1", 300); L.setFee(g, 150, "este"); eq([0, 1, 2].map(r => L.put(g, "p1", r)), [150, 150, 0]);
});
test("lo que quien organiza puso por alguien que se salió lo devuelve quien lo recibió", () => {
  const g = mk(["Ana", "Luis", "Marta", "Beto"]); ["p0", "p1", "p2"].forEach(i => L.toggle(g, i)); L.close(g, 400); L.retirar(g, "p3"); eq(L.debts(g), []); eq(L.demas(g).map(x => [x.a, x.p.name, x.por.map(p => p.name)]), [[100, "Ana", ["Beto"]]]); assert.ok(!L.limpia(g));
  assert.match(sheetText(g, es), /puso Q100 por Beto, que se salió. Se los devuelve Ana/); assert.match(accountText(g, "p3", es), /No puso lo del/); assert.doesNotMatch(receiptText(g, 0, es), /entraron las/);
  const [c] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", v: 2, groups: [g] }))); L.regresa(c, 0); const [d] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", v: 2, groups: [c] }))); eq([L.demas(d), L.inHand(d).mio, L.limpia(d)], [[], 0, true]);
});
test("quitar un pago cuyo sobrante ya se devolvió quita también la devolución", () => {
  const g = mk(["Ana", "Luis"], { amount: 500 }); L.pay(g, "p1", 1000); L.setFee(g, 100, "este"); const h = L.porDevolver(g); eq(h.reduce((s, x) => s + L.resta(x).a, 0), 800); h.forEach(x => L.devolver(g, x, [], true)); eq(L.inHand(g).a, 200); L.unpay(g, "p1", 1); eq([L.inHand(g).a, L.received(g), g.hechos.map(x => x.c)], [0, 0, ["cuota"]]);
  assert.equal(L.history(g).filter(x => x.k === "hecho").length, 1);
});
test("listas en un solo renglón, fechas pegadas con guion, el mes en que empieza y mensajes con la hora primero", () => {
  const a = read("1 Seño Maira ✅ 2 tia Lupe 3 abuela Chita ✅ 4 doña Olga (debe la quincena pasada) 5 seño Vicky"); eq(names(a), ["Seño Maira", "tia Lupe", "abuela Chita", "doña Olga", "seño Vicky"]); eq([a.rows[3].late, a.dudas], [-1, []]);
  const b = read("Cuchubal clientas 200 quincenal doña Marta, Lety, Irma y Sheny"); eq([b.name, b.amount, names(b)], ["Cuchubal clientas", 200, ["doña Marta", "Lety", "Irma", "Sheny"]]);
  const c = read("Cuchubal Q400\n1. Ana (15-ene)\n2. Beto (30-ene)\n3. Lupita (15-feb)"); eq([names(c), c.freq, c.start], [["Ana", "Beto", "Lupita"], "q", "2027-01-15"]);
  assert.equal(read("Cuchubal Q250 cada mes, empieza en enero\nAna\nBeto").start, "2027-01-31"); eq(names(read("Q75 semanal\nAna\nBeto\nWendy tal vez se sale")), ["Ana", "Beto", "Wendy"]);
  const d = read("[14:32, 20/12/2026] Rosa Pérez: Cuchubal vecinas Q400 mensual\n1. Ana\n2. Beto"); eq([d.name, d.start], ["Cuchubal vecinas", undefined]); eq(names(read("Beto 👨‍👩‍👧\nAna")), ["Beto 👨‍👩‍👧", "Ana"]);
});
test("a quien recibe sin haber puesto y se le da de más, le queda la deuda y no se pierde lo que puso quien organiza", () => {
  const g = mk(); ["p1", "p2"].forEach(i => L.toggle(g, i)); L.close(g, 350); eq([L.gave(g.out[0]), g.out[0].own, L.covered(g, 0)], [350, 50, 150]); eq(L.debts(g).map(d => [d.p.name, d.a]), [["Ana", 50], ["Beto", 100]]);
});
test("quien entró después y se sale: solo se le devuelve lo que puso, y lo devuelve quien lo tiene", () => {
  const nueva = () => { const g = mk(["Ana", "Luis", "Marta", "Beto"], { from: 2, round: 2 }); L.toggle(g, "p1"); return [g, L.join(g, "Nora", true).id]; };
  const [g, n] = nueva(); eq(L.salir(g, n).a, 0); L.retirar(g, n); eq([L.debts(g), L.porDevolver(g)], [[], []]);
  const [h, m] = nueva(); L.pay(h, m, 300); const s = L.salir(h, m); eq([s.a, s.mano, s.de], [300, 300, []]); const antes = L.inHand(h).a; L.retirar(h, m); eq([L.inHand(h).a, L.inHand(h).l.some(x => x.k === "antes")], [antes, false]); L.devolver(h, h.hechos.at(-1), [], true); eq([L.inHand(h).a, L.limpia(h)], [100, true]);
  const [f, q] = nueva(); L.pay(f, q, 200); f.dioAntes = 200; const z = L.salir(f, q); eq([z.mano, z.de.map(x => [x.p.name, x.a])], [0, [["Ana", 100], ["Luis", 100]]]); L.retirar(f, q); L.unpay(f, q, 2); eq([L.debts(f), L.porDevolver(f)], [[], []]);
});
test("quitar un pago de antes quita también su entrega", () => {
  const g = mk(["Ana", "Luis", "Marta", "Beto"], { from: 1, round: 1 }); L.setOld(g, "p1", 100); L.toggle(g, "p2"); L.pay(g, "p1", 100); g.dioAntes = 100; g.hechos = [{ c: "antes", a: 100, at: 1 }]; L.unpay(g, "p1", 2); eq([L.inHand(g).a, g.dioAntes, g.hechos], [100, 0, []]);
});
test("cada 14 días, y fechas de la lista", () => {
  eq(iso({ freq: "d", start: "2027-01-08" }, 3), ["2027-01-08", "2027-01-22", "2027-02-05"]); assert.equal(L.startFor("d", "2027-02-05", 2), "2027-01-08");
  const r = read("Cuchubal Q300 quincenal\n1 Edgar 8 ene\n2 Walter 22 ene\n3 Tere 5 feb"); eq([r.freq, r.start, r.rows[2].fecha], ["d", "2027-01-08", "2027-02-05"]); eq([read("Cuchubal Q200 mensual empezó en marzo\nAna\nBeto").start, read("CUCHUBAL FAMILIA LÓPEZ Q100, desde el sábado 6 de marzo\nAna\nBeto").name], ["2026-03-31", "Cuchubal Familia López"]);
});

test("quien no pagó no sale como pagado", () => {
  const f = s => readList(s, now).rows.map(x => [x.name, x.paid]);
  eq(f("Cuchubal Q100 semanal\n1. Uno no pagó\n2. Dos ✅\n3. Tres (no pagó)\n4. Leo (pago pendiente)\n5. Ana ya pagó"), [["Uno", false], ["Dos", true], ["Tres", false], ["Leo", false], ["Ana", true]]);
  eq(f("Q100 weekly\n1. Ana not paid\n2. Bob hasn't paid\n3. Cy paid"), [["Ana", false], ["Bob", false], ["Cy", true]]); eq(f("Q100 매주\n1. 아나 안 냈음\n2. 베토 냈음"), [["아나", false], ["베토", true]]);
});
test("números de emoji, tachados y cada dos viernes", () => {
  eq(readList(["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟", "1️⃣1️⃣"].map((n, i) => `${n} ${"Ana Beto Caro Dany Eva Fito Gina Hugo Inés Jorge Karla".split(" ")[i]}`).join("\n"), now).rows.map(x => x.name).join(), "Ana,Beto,Caro,Dany,Eva,Fito,Gina,Hugo,Inés,Jorge,Karla");
  const t = readList("Lista Q100 semanal\n1. Ana\n2. ~Luis~ Carmen\n3. Beto", now); eq([t.rows.map(x => x.name), t.skipped], [["Ana", "Carmen", "Beto"], ["Luis"]]);
  for (const s of ["cada 2 viernes", "cada dos viernes", "every other Friday", "격주 금요일"]) { const r = readList(`Cuchubal guías Q500 ${s}\n1. Ana\n2. Beto`, now); eq([r.name, r.freq, L.parseDate(r.start).getDay(), r.amount], ["Cuchubal guías", "d", 5, 500], s); }
  eq([readList("Cuchubal Mes Q200 semanal\n1. Ana\n2. Beto", now)].map(r => [r.name, r.freq]), [["Cuchubal Mes", "s"]]); eq(L.toNumber("0.333"), .33);
});
test("lo de antes de usar la app conserva su cuota", () => { const g = mk(undefined, { round: 2, from: 2 }); L.setFee(g, 500, "mal"); L.setFee(g, 600, "este"); eq(L.catchUp(g), 1000); const p = L.join(g, "Rosa", true); eq(L.oldDebt(g, p.id), 1000); });
test("corregir la cuota con dos pagos la reparte entre los dos", () => { const g = mk(["Ana", "Ana", "Beto"]); L.add(g, "p0", [{ r: 0, a: 100 }]); L.add(g, "p0", [{ r: 0, a: 100 }]); L.setFee(g, 500, "mal"); eq(g.pays.map(x => x.a), [500, 500]); });
test("los avisos se redactan al mandarlos", () => {
  const g = mk(["Ana", "Luis", "Marta", "Beto", "Caro"], { sent: 1 }); g.ord = [...g.turns]; L.swap(g, 2, 4); g.changes.push({ k: "orden" }); L.retirar(g, "p1") || L.leave(g, "p1"); g.people.find(p => p.id === "p2").name = "Martina";
  const s = sheetText(g, es), linea = s.split("\n").find(x => /Cambio de turnos/.test(x)); assert.match(linea, /Caro recibe el 15 dic y Martina el 15 ene/, s); assert.match(s, /2\. Caro.*15 dic/); assert.match(sheetText(g, LANGS.ko), /순서 변경: Caro/);
});
test("quien se va y lo reemplazan: se sabe cuánto había puesto", () => { const g = mk(undefined, { round: 2, from: 2 }); eq(L.puesto(g, "p3").a, 200); eq(L.puesto(g, "p0").a, 0); const p = L.replace(g, "p3", "Wendy"); assert.match(accountText(g, "p3", es), /puso Q200/); eq(L.puesto(g, p.id).a, 0); assert.ok(L.cleanBackup({ app: "cuchubal", v: 2, groups: [g] })); });
test("no queda una sola persona y mover la fecha queda anotado", () => { const g = mk(["Ana", "Beto", "Ana"]); eq(L.salir(g, "p1"), null); eq(L.canLeave(g, "p1"), false); L.moverFecha(g, "2026-12-15"); eq(g.hechos.at(-1).c, "fecha"); assert.match(hechoText(g, g.hechos.at(-1), es), /30 nov pasó al 15 dic/); });

test("ordinales, teléfonos de Corea, pagos en coreano, fin de mes y partes", () => {
  const f = s => readList(s, now).rows.map(x => [x.name, x.paid]);
  eq(f("Cuchubal Q100 semanal\n1ro Pati pagó\n2do Kevin\n3ra Lety\n4ta Rosa\n5to. Leo"), [["Pati", true], ["Kevin", false], ["Lety", false], ["Rosa", false], ["Leo", false]]);
  eq(f("Q100 weekly\n1st Ana\n2nd Bob\n3rd Cy"), [["Ana", false], ["Bob", false], ["Cy", false]]);
  const k = readList("회사 계 Q100 매주\n1번 김민수 완료\n2번 이영희 010-1234-5678\n3번 정다은 입금완료\n4번 박번영", now); eq(k.rows.map(x => [x.name, x.paid, x.phone]), [["김민수", true, ""], ["이영희", false, "01012345678"], ["정다은", true, ""], ["박번영", false, ""]]);
  eq(f("Q100 semanal\n1. Tomás\n2. Noemí\n3. Dora\n4. Vanessa"), [["Tomás", false], ["Noemí", false], ["Dora", false], ["Vanessa", false]]);
  for (const s of ["Q1,000 mensual fin de mes", "Q1,000 cada fin de mes", "Q1,000 monthly end of the month", "Q1,000 매달 말일"]) { const r = readList(s + "\nBayron, Wilmer, Elmer, Nery", now); eq([r.name, r.freq, r.dia, r.amount, r.rows.length], ["", "m", 31, 1000, 4], s); }
  eq(readList("Q200 el 15 y fin de mes\nAna, Beto, Caro", now).freq, "q"); eq(readList("Electricistas Q100 quincenal\nElías, Marcos, Pedro 2 partes, Lucas", now).rows.map(x => x.name).join(), "Elías,Marcos,Pedro,Pedro,Lucas");
});
test("corregir la cuota no borra el cambio ya acordado", () => { const g = mk(); L.setFee(g, 400, "sigue"); L.setFee(g, 150, "mal"); eq([L.fee(g, 0), L.fee(g, 1)], [150, 400]); L.setFee(g, 300, "sigue"); eq([L.fee(g, 0), L.fee(g, 1), g.hechos.filter(h => h.c === "cuota" && h.r === 1).length], [150, 300, 1]); });
test("al deshacer una entrega, lo de quien se salió vuelve a la mano", () => { const g = mk(["Ana", "Beto", "Caro", "Dany"]); for (const p of g.people) L.toggle(g, p.id); L.close(g, 400); L.retirar(g, "p3"); eq(L.porDevolver(g)[0].de, [{ id: "p0", a: 100 }]); L.reopen(g); const h = L.porDevolver(g)[0]; eq([h.de, h.mano, h.a, L.pot(g), L.inHand(g).a], [[], 100, 100, 300, 400]); });
test("antes del relevo, la lista nombra a quien le tocaba poner", () => { const g = mk(); L.close(g, 300); L.replace(g, "p3", "Luz"); L.reopen(g); assert.match(sheetText(g, es), /4\. Beto \(sigue Luz\)/); });
test("sexta ronda: personas sin número, entregas y adelantos", () => {
  const r = readList("Cuchubal Q200 mensual\n1. Edgar\n2. Walter\n- Don Chepe (pendiente)\n- Rosa\n3. Julio\nFeliz Navidad a todos\nPuntuales por favor", now); eq([r.rows.map(x => x.name).join(), r.sinNum], ["Edgar,Walter,Don Chepe,Rosa,Julio", ["Don Chepe", "Rosa"]]);
  const f = readList("1. Ana, 1 ene\n2. Beto, 1 feb\n3. Caro, 1 mar\n4. Nando Bravo", now); eq([f.start, f.freq, f.rows.length], ["2027-01-01", "m", 4]);
  eq(readList("Q1,000 mensual\nYesenia, Lucky, Leo\nWilmer ya dio 250", now).rows.at(-1), { name: "Wilmer", phone: "", paid: false, late: 0, short: 0, part: 250, got: false });
  const b = readList("Cuchubal Q200 mensual\nAna\nBeto\nLeo\nFavor depositar a GyT 334-4556-677", now); eq([b.rows.length, b.how], [3, "Depositar a GyT 334-4556-677"]);
  const m = readList("Cuchubal Q100\nRosa: enero\nLeo: febrero\nRosa: marzo", now); eq([m.rows.map(x => x.name).join(), m.freq, m.start], ["Rosa,Leo,Rosa", "m", "2027-01-31"]);
  const k = readList("Q200 quincenal\n1. Ana 200\n2. Leo\n3. Kimberly 2000", now); eq([k.rows.map(x => x.paid), k.dudas], [[true, false, false], ["3. Kimberly 2000"]]);
  eq(readList("eve 💙, dani, sofi 10 cada semana", now).rows[0].name, "eve 💙");
  const g = mk(["Ana", "Beto", "Caro", "Dany", "Eve"]); for (const p of g.people) L.toggle(g, p.id); L.close(g, 500); L.retirar(g, "p4"); assert.match(receiptText(g, 0, es), /las 5 cuotas/);
  const h = mk(["Ana", "Beto", "Caro", "Caro", "Dany"]); L.pay(h, "p2", 600); L.retirar(h, "p2"); eq(h.pays.filter(p => p.off).map(p => [p.r, p.a]), [[0, 200], [1, 200], [2, 200]]);
  const u = mk(); L.pay(u, "p1", 50); L.pay(u, "p1", 250); L.unpay(u, "p1", 1); eq([L.put(u, "p1", 0), L.lack(u, "p1")], [100, 0]);
  const y = mk(); y.people[1].yo = 1; assert.doesNotMatch(accountText(y, "p1", es), /Hola|me avisa/);
});
test("séptima ronda: nombre del grupo, cantidades y días", () => {
  const n = readList("Cuchubal oficina Q300 15 y fin de mes\n1. Ana ✅\n2. Beto", now); eq([n.name, n.freq], ["Cuchubal oficina", "q"]);
  eq(readList("Cuchubal Q400 mensual\n1. Rosa Q400\n2. Tito Q800\n3. Nery Q200", now).dudas, ["2. Tito Q800", "3. Nery Q200"]);
  const d = readList("Family pool $50 weekly\n1. Kim owes $20\n2. Pat", now); eq([d.name, d.amount, d.rows[0].name, d.rows[0].late], ["Family pool", 50, "Kim", 20]);
  const v = readList("Cuchubal grande Q100 semanal viernes\nAna (502) 5555 1212\nBeto\nLeo", now); eq([v.name, L.parseDate(v.start).getDay(), v.rows[0].name, v.rows[0].phone], ["Cuchubal grande", 5, "Ana", "50255551212"]);
  const f = readList("familia, Q1,000 cada mes, el 15\nAbigail\nHoracio\nyo Lupe", now); eq([f.name, f.dia, f.rows.length, f.rows[2].yo, f.rows[2].name], ["Familia", 15, 3, true, "Lupe"]);
  eq(readList("Cuchubal Q100 semanal, 20 personas\nAna\nBeto", now).son, 20);
});
test("la cuota que viene se dice en cada mensaje; quien entró después le debe a quien recibió", () => {
  const g = mk(); L.setFee(g, 200, "sigue"); assert.match(sheetText(g, es), /la cuota es de Q200/);
  const h = mk(); for (const i of [0, 1, 2]) L.toggle(h, "p" + i); L.close(h, 400); const n = L.join(h, "Nora", true); eq([L.owedTo(h, 0, "p3"), L.owedTo(h, 0, n.id)?.name], [null, "Ana"]);
});
test("octava ronda: reglas, encargados, cuota corregida y quién devolvió", () => {
  const r = readList("Cuchubal Q200 mensual\n1. Ana\n2. Beto\n3. Caro\nEncargada: Doña Tere\nMulta por atraso Q25\nEl que no paga pierde su turno\nPara pagar: BI 1234567", now); eq([r.rows.map(x => x.name).join(), r.skipped.length, r.how], ["Ana,Beto,Caro", 3, "BI 1234567"]);
  eq(readList("Q200 mensual\nAna\nBeto\nCaro\nMulta por tardanza Q20", now).rows.length, 3);
  const g = mk(); L.toggle(g, "p1"); L.setFee(g, 120, "este"); L.setFee(g, 90, "mal"); L.setFee(g, 100, "mal"); eq([L.inHand(g).a, L.put(g, "p1", 0)], [100, 100]);
  const h = mk(["Ana", "Beto", "Caro", "Dany"]); for (const p of h.people) L.toggle(h, p.id); L.close(h, 400); L.retirar(h, "p3"); L.devolver(h, L.porDevolver(h)[0], ["p0"], false); assert.match(hechoText(h, h.hechos.at(-1), es), /^Ana: ya le devolvió Q100 a Dany/);
  const m = mk(); L.toggle(m, "p0"); L.close(m, 200); eq([L.owedTo(m, 0, "p1")?.name, L.covered(m, 0)], ["Ana", 100]); // puso solo una parte: lo demás se le debe a quien recibió
});
test("novena ronda: nombres que son meses, cuotas contadas y listas a medio camino", () => {
  const r = readList("Oficina Q300\nquincenal\n1 Edgar ✅\n2 Walter\n3 Tere\n4 Julio debe Q300", now); eq(names(r), ["Edgar", "Walter", "Tere", "Julio"]);
  eq(readList("Q100 semanal\n- Rosa pagado\n- Rosa pendiente\n- Pedro", now).rows.map(x => [x.name, x.paid]), [["Rosa", true], ["Rosa", false], ["Pedro", false]]);
  const m = readList("Familia Q1,000 mensual\n1. Lety noviembre\n2. Carlos diciembre\n3. Karla enero", now); eq([names(m), m.start.slice(5)], [["Lety", "Carlos", "Karla"], "11-30"]);
  const c = readList("Q300 quincenal\n1. Ana pagó 2\n2. Beto pagó 2 cuotas\n3. Caro pagó 100", now); eq(c.rows.map(x => [x.name, x.part]), [["Ana", 600], ["Beto", 600], ["Caro", 100]]);
  const v = readList("Cuchubal del comedor, Q200 cada sábado, vamos por el turno 3\n1. Ana\n2. Beto\n3. Caro\n4. Dany", now); eq([v.name, v.turn, L.daysBetween(now, L.turnDate({ start: v.start, freq: "s" }, 2)) < 7], ["Cuchubal del comedor", 2, true]);
  eq([L.toNumber("1234.567"), L.toNumber("1.234"), L.toNumber("1,500")], [1234.56, 1234, 1500]);
  const g = mk(); L.setFee(g, 200, "sigue"); L.setFee(g, 100, "sigue"); eq(g.antes, []);
});
test("décima ronda: quien recibe no pone, Turno 1 - Rosa y dinero devuelto", () => {
  const g = mk(undefined, { selfPays: false }); L.toggle(g, "p2"); L.swap(g, 0, 2); for (const p of g.people) if (L.lack(g, p.id)) L.toggle(g, p.id); eq([L.received(g), L.pot(g), L.put(g, "p2", 1)], [300, 300, 100]);
  eq(names(readList("Cuchubal Q200 mensual\nTurno 1 - Rosa\nTurno 2 - Paco\nTurno 3 - Eva", now)), ["Rosa", "Paco", "Eva"]); eq(names(readList("Q200\nNúmero 1: Rosa\nNúmero 2: Paco", now)), ["Rosa", "Paco"]);
  eq(names(readList("Q200 mensual\n1. Luisa y Carlos mitad cada uno\n2. Heidy y Mynor (media mano cada uno)\n3. Eva", now)), ["Luisa y Carlos", "Heidy y Mynor", "Eva"]); eq(names(readList("Q200 mensual\n1. 회원1\n2. 회원12\n3. 지민", now)), ["회원1", "회원12", "지민"]);
  const h = mk(["Ana", "Beto", "Caro"]); L.toggle(h, "p0"); L.toggle(h, "p1"); L.close(h, 150); L.unpay(h, "p1", h.pays.find(p => p.id === "p1").k); eq([h.out[0].mine, L.covered(h, 0)], [50, 50]);
  const d = mk(["Ana", "Beto", "Caro", "Dany"]); for (const p of d.people) L.toggle(d, p.id); L.close(d, 400); L.retirar(d, "p3"); L.devolver(d, L.porDevolver(d)[0], ["p0"], false); eq([L.devolvio(d, "p0"), L.devolvio(d)], [100, 100]);
});
test("ronda once: fechas de pago, María, relevos y fechas que ya pasaron", () => {
  const r = readList("Café Q250 quincenal\n1. Marielos Tzul 5512-3409 pagó 15 dic\n2. Kevin 4471 2290\n3. Aury Cano pagó 14/12\n4. Eva pagó 100", now); eq(r.rows.map(x => [x.name, x.paid, x.part]), [["Marielos Tzul", true, 0], ["Kevin", false, 0], ["Aury Cano", true, 0], ["Eva", false, 100]]);
  eq(names(readList("Q200 mensual\n1 María José\n2 María\n3 Ana", now)), ["María José", "María", "Ana"]); eq(names(readList("Q500 mensual\n1. Ana\n2. Beto\nJosé debe Q500\nLuis pagó Q500", now)), ["Ana", "Beto", "José", "Luis"]);
  const k = readList("Q500 보름마다\n1. Ana (받음)\n2. Beto\n3. Julio 밀린 돈 Q500", now).rows[2]; eq([k.late, k.mismo], [500, undefined]);
  const g = mk(undefined, { freq: "s", start: "2026-12-12", round: 2, from: 2 }); L.moverFecha(g, "2027-01-02"); eq([0, 1, 2].map(i => L.isoDate(L.turnDate(g, i))), ["2026-12-12", "2026-12-19", "2027-01-02"]);
  const h = mk(["Ana", "Leo", "Eva"]); for (const p of h.people) L.toggle(h, p.id); L.close(h, 300); const n = L.replace(h, "p0", "Rosa"); L.reopen(h); eq([L.swap(h, 0, 1), L.past(h).includes(n)], [false, false]);
  const d = mk(["Uno", "Dos", "Tres"]); for (const p of d.people) L.toggle(d, p.id); L.close(d, 300); L.retirar(d, "p2"); L.devolver(d, L.porDevolver(d)[0], ["p0"], false); eq(L.conDevuelto(d), ["p2"]);
});
test("ronda doce: fechas junto al nombre, encabezados de Excel y dinero devuelto por error", () => {
  const r = readList("Q200 mensual\n1. Edgar 15 de enero\n2. Julio 15 de febrero\n3. Ana 15 de marzo", now); eq(r.rows.map(x => [x.name, x.fecha]), [["Edgar", "2027-01-15"], ["Julio", "2027-02-15"], ["Ana", "2027-03-15"]]);
  const m = readList("Q200\n1. Edgar enero\n2. Julio febrero\n3. Ana marzo", now); eq([names(m), m.start], [["Edgar", "Julio", "Ana"], "2027-01-31"]);
  eq(readList("No.\tNombre\tPago\n1\tAna\tsí\n2\tBeto\tno\n3\tEva\tsí", now).rows.map(x => [x.name, x.paid]), [["Ana", true], ["Beto", false], ["Eva", true]]); eq(names(readList("Nombre\nAna\nBeto\nCaro", now)), ["Ana", "Beto", "Caro"]);
  eq(names(readList("Q500\nAna\nBeto, 500 abonó\nCaro", now)), ["Ana", "Beto", "Caro"]); eq(readList("Q300\nAna debe 2 cuotas\nBeto\nCaro", now).rows[0].late, -2);
  const g = mk(["Uno", "Dos", "Tres", "Cuatro"]); for (const p of g.people) L.toggle(g, p.id); L.close(g, 400); L.toggle(g, "p3"); L.retirar(g, "p3"); const h = L.porDevolver(g)[0]; L.devolver(g, h, [], true); const x = g.hechos.at(-1);
  L.reopen(g); eq([L.received(g, 0), L.pot(g, 0), L.resta(L.porDevolver(g)[0]).mano, L.resta(L.porDevolver(g)[0]).de.length], [300, 300, 100, 0]); eq(L.noDevuelto(g, x.at, "p3"), true); eq(L.resta(L.porDevolver(g)[0]).mano, 200);
});
test("ronda trece: 502 con fecha, recados y deuda de quien va después de los que ya recibieron", () => {
  const r = readList("Cuchubal Q300 mensual\n1. Ana +502 4444-3333 15 de febrero\n2. Beto (502) 44443333 15 de marzo\n3. Carla 44443333 15 de abril", now); eq(r.rows.map(x => [x.name, x.fecha]), [["Ana", "2027-02-15"], ["Beto", "2027-03-15"], ["Carla", "2027-04-15"]]);
  const s = readList("Cuchubal amigos\nQ250 cada uno, mensual\nEntrega: el 15 de febrero\nAna\nBeto\nCarla\nAviso: pagar puntual por favor", now); eq([names(s), s.start, s.amount], [["Ana", "Beto", "Carla"], "2027-02-15", 250]);
  eq(readList("Q100 mensual\n1. Ana\n2. Beto\n3. 55123344", now).huecos, [3]); eq(readList("Q300\nAna\nElsa 300 ok\nFito transferencia 300", now).rows.map(x => [x.name, x.paid]), [["Ana", false], ["Elsa", true], ["Fito", true]]);
  const g = mk(["Ana", "Leo", "Eva"], { freq: "q", start: "2026-12-31" }); L.setFreq(g, "m"); eq([0, 1, 2].map(i => L.isoDate(L.turnDate(g, i))), ["2026-12-31", "2027-01-31", "2027-02-28"]);
});
test("vuelta 14: nombre con la cuota al lado en el último renglón", () => {
  const leer = x => readList("Ana\nBeto\nlucia\n" + x), n = r => r.rows.length;
  const r = leer("magda 200 al mes"); eq([names(r), r.amount, r.freq, r.dudas.length], [["Ana", "Beto", "lucia", "magda"], 200, "m", 1]);
  for (const x of ["Pagan Q200 al mes", "Son Q200 al mes", "Monto Q200 quincenal", "Q200 mensual cada quien", "Pago Q200 semanal"]) eq(n(leer(x)), 3);
});
