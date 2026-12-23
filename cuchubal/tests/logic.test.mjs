import test from "node:test"; import assert from "node:assert/strict";
import * as L from "../www/logic.js"; import { LANGS } from "../www/i18n.js";
const mk = (x = {}) => ({ amount: 500, freq: "m", start: "2027-01-31", selfPays: true, members: ["Ana", "Luis", "Marta"].map((name, i) => ({ id: "m" + i, name, phone: "" })), round: 0, paid: {}, ...x });
const ds = (g, n) => Array.from({ length: n }, (_, i) => L.isoDate(L.turnDate(g, i)));
test("fechas", () => {
  assert.deepEqual(ds(mk(), 3), ["2027-01-31", "2027-02-28", "2027-03-31"]);
  assert.deepEqual(ds(mk({ freq: "q", start: "2027-01-10" }), 4), ["2027-01-15", "2027-01-31", "2027-02-15", "2027-02-28"]);
  assert.deepEqual(ds(mk({ freq: "q", start: "2026-12-23" }), 3), ["2026-12-31", "2027-01-15", "2027-01-31"]);
  assert.deepEqual(ds(mk({ freq: "s", start: "2026-12-25" }), 2), ["2026-12-25", "2027-01-01"]);
});
test("bote y pagos", () => {
  const g = mk(); assert.equal(L.pot(g), 1500); assert.equal(L.pot(mk({ selfPays: false })), 1000);
  L.togglePaid(g, "m1"); assert.deepEqual(L.pendingList(g).map(m => m.id), ["m0", "m2"]); L.togglePaid(g, "m1"); assert.equal(L.paidList(g).length, 0);
  L.closeRound(g); L.closeRound(g); L.closeRound(g); L.closeRound(g); assert.equal(g.round, 3); assert.ok(L.finished(g)); L.reopenRound(g); assert.equal(L.receiver(g).name, "Marta");
});
test("sorteo conserva a todos y a la mano", () => {
  const a = [..."abcdefgh"]; for (let i = 0; i < 200; i++) { const r = L.raffle(a, true); assert.equal(r[0], "a"); assert.deepEqual([...r].sort(), a); }
  const n = {}; for (let i = 0; i < 6000; i++) { const k = L.raffle([1, 2, 3], false).join(""); n[k] = (n[k] || 0) + 1; } assert.equal(Object.keys(n).length, 6); for (const v of Object.values(n)) assert.ok(v > 800 && v < 1200);
});
test("lista pegada", () => {
  assert.deepEqual(L.parseMembers("1. Ana 5555 1234\n2) Luis ✅\n- Marta: +502 5555-9876\n\n3 Reyes, Sofía"), [{ name: "Ana", phone: "55551234" }, { name: "Luis", phone: "" }, { name: "Marta", phone: "50255559876" }, { name: "3 Reyes", phone: "" }, { name: "Sofía", phone: "" }]);
  assert.deepEqual(L.parseMembers("Ana 2 5555 1234\nLuis 50255551234\nMark +1 202 555 0123\nGrupo 12"), [{ name: "Ana 2", phone: "55551234" }, { name: "Luis", phone: "50255551234" }, { name: "Mark", phone: "12025550123" }, { name: "Grupo 12", phone: "" }]);
  assert.equal(L.waPhone("5555 1234"), "50255551234"); assert.ok(L.waLink("", "a&b").startsWith("https://wa.me/?text=a%26b"));
});
test("avisos: solo víspera y día de cobro, en el futuro", () => { const r = L.reminders([mk()], +new Date(2027, 0, 30, 12)); assert.equal(r.length, 5); assert.equal(r[0].before, 0); assert.equal(L.isoDate(r[1].at), "2027-02-27"); assert.ok(r.every(x => x.at.getHours() === 8)); });
test("racha de turnos completos", () => { const g = mk(); L.payAll(g); assert.equal(L.streak(g), 1); L.closeRound(g); assert.equal(L.streak(g), 1); L.payAll(g); assert.equal(L.streak(g), 2); L.closeRound(g); L.closeRound(g); assert.equal(L.streak(g), 0); });
test("cuenta y cambio de turno", () => {
  const g = mk(); L.togglePaid(g, "m1", 77); L.payAll(g, 99); assert.deepEqual(g.paid[0], { m0: 99, m1: 77, m2: 99 }); L.closeRound(g);
  assert.deepEqual(L.account(g, "m1"), [{ r: 0, at: 77 }, { r: 1, at: 0 }]); assert.equal(L.swapTurn(g, 1, -1), false); assert.equal(L.swapTurn(g, 2, 1), false); assert.ok(L.swapTurn(g, 2, -1)); assert.deepEqual(g.members.map(m => m.name), ["Ana", "Marta", "Luis"]); assert.equal(L.account(g, "m1")[0].at, 77);
});
test("respaldo", () => {
  assert.equal(L.cleanBackup({ groups: [] }), null); assert.equal(L.cleanBackup({ app: "cuchubal", groups: [{ amount: 1 }] }), null);
  const g = mk({ name: "X", round: 1, paid: { 0: { m0: 1, zz: 1 } } }), [r] = L.cleanBackup(JSON.parse(JSON.stringify({ app: "cuchubal", groups: [g] }))); assert.deepEqual(r.paid, { 0: { m0: 1 } }); assert.equal(r.round, 1);
});
test("anuncios: nunca la primera vez, con pausa y tope diario", () => {
  const a = { done: 1 }, t0 = +new Date(2027, 0, 5, 9); assert.equal(L.canInterstitial(a, t0), false); a.done = 2; assert.ok(L.canInterstitial(a, t0)); L.countInterstitial(a, t0);
  assert.equal(L.canInterstitial(a, t0 + 6e4), false); for (let i = 1; i < 4; i++) { assert.ok(L.canInterstitial(a, t0 + i * 3e5)); L.countInterstitial(a, t0 + i * 3e5); }
  assert.equal(L.canInterstitial(a, t0 + 9e6), false); assert.ok(L.canInterstitial(a, t0 + L.DAY));
});
test("los tres idiomas tienen lo mismo", () => { const k = o => Object.keys(o).sort(); for (const l of ["en", "ko"]) { assert.deepEqual(k(LANGS[l]), k(LANGS.es)); assert.deepEqual(k(LANGS[l].msg), k(LANGS.es.msg)); } });
test("su turno y recuerdo final", () => {
  const g = mk({ selfPays: false, paid: { 0: { m1: 1, m2: 1 }, 1: { m0: 1 } } });
  assert.deepEqual(L.saved(g, "m1"), { put: 500, all: 1000 }); assert.deepEqual(L.saved(g, "m0"), { put: 500, all: 1000 });
  assert.deepEqual(L.recap(g), { people: 3, total: 1500, owed: 0, full: 1 });
  L.closeRound(g, 5); L.closeRound(g, 6); assert.deepEqual(L.debts(g).map(d => [d.m.id, d.rounds]), [["m2", [1]]]); assert.equal(L.received(g, 1), 500); assert.deepEqual(g.done, { 0: 5, 1: 6 });
  L.setPast(g, "m2", [1], true); assert.equal(L.debts(g).length, 0); assert.deepEqual(L.parseMembers("Marta\nmarta\nAna").map(m => m.name), ["Marta", "marta 2", "Ana"]);
  const b = L.cleanBackup({ app: "cuchubal", groups: [{ ...mk(), name: "x", me: "m2", goal: "la refri" }, { ...mk(), name: "y", me: "nadie" }] });
  assert.equal(b[0].me, "m2"); assert.equal(b[0].goal, "la refri"); assert.equal(b[1].me, undefined);
});

test("un cuchubal que ya va empezado conserva la fecha de su turno", () => {
  for (const [f, d] of [["s", "2026-12-23"], ["q", "2026-12-31"], ["q", "2027-01-15"], ["m", "2027-01-20"]]) for (let k = 0; k < 9; k++) assert.equal(L.isoDate(L.turnDate({ freq: f, start: L.startFor(f, d, k) }, k)), d);
  assert.equal(L.startFor("q", "2026-12-23"), "2026-12-31");
});

test("fin de mes se conserva al entrar a medias, y quien recibe no se debe a sí mismo", () => {
  const g = { freq: "m", day: 31, start: L.startFor("m", "2026-12-31", 3), amount: 200, selfPays: true, round: 0, paid: {}, members: [{ id: "a" }, { id: "b" }, { id: "c" }] };
  assert.equal(g.start, "2026-09-30"); assert.equal(L.isoDate(L.turnDate(g, 3)), "2026-12-31"); assert.equal(L.isoDate(L.turnDate(g, 1)), "2026-10-31");
  L.closeRound(g, 9); assert.deepEqual(L.debts(g).map(d => d.m.id), ["b", "c"]);
});
