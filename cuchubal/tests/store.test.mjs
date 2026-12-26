// El guardado, dañado a propósito de muchas maneras: nunca debe quedar vacío sin decirlo.
import test from "node:test"; import assert from "node:assert/strict";
import * as L from "../www/logic.js"; import * as D from "../www/store.js";
const grupo = (id, n = 5) => { const people = Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: `Persona "${i}" {ñ]`, phone: "" })), g = { id, at: 1, name: "Grupo " + id, amount: 100, freq: "q", start: "2026-11-30", people, turns: people.map(p => p.id), round: 0, from: 0, old: {}, pays: [], out: {}, how: "", changes: [], rem: {} }; for (const p of people) L.toggle(g, p.id); L.close(g, 500); L.toggle(g, "p1"); return g; };
const S = k => ({ ads: {}, names: true, lang: "es", groups: Array.from({ length: k }, (_, i) => grupo("g" + i)) });
const golpes = x => { const l = [""]; for (let i = 1; i < 20; i++) l.push(x.slice(0, Math.floor(x.length * i / 20))); for (let i = 1; i < 10; i++) { const p = Math.floor(x.length * i / 10); l.push(x.slice(0, p) + "\u0000#" + x.slice(p + 2), x.slice(0, p) + x.slice(p + 40), x.slice(p)); } l.push("null", "{}", "[]", "undefined", x + x, x.replace(/\d/g, "7"), "\u0000".repeat(500), '{"groups":{}}', '{"groups":[null,3,{"id":1}]}'); return l; };

test("un guardado sano regresa igual, y también el de la versión anterior", () => {
  for (const k of [0, 1, 3]) { const s = S(k); let r = D.elige([D.empaca(s, 7)]); assert.deepEqual([r.s, r.rev, r.estado], [JSON.parse(JSON.stringify(s)), 7, "bien"]); r = D.elige([null, null, JSON.stringify(s)]); assert.deepEqual([r.s, r.estado], [JSON.parse(JSON.stringify(s)), "bien"]); }
});
test("con dos lugares, dañar el último deja el anterior y lo dice; dañar el viejo no se nota", () => {
  const a = S(2), b = S(2); L.toggle(b.groups[0], "p2"); const x = D.empaca(a, 7), y = D.empaca(b, 8);
  for (const m of golpes(y)) { const r = D.elige([x, m]); if (!m) { assert.equal(r.estado, "bien"); continue; } assert.equal(r.estado, "anterior", m.slice(0, 50)); assert.deepEqual(r.s, JSON.parse(JSON.stringify(a))); assert.ok(r.rotos.includes(m)); }
  for (const m of golpes(x)) { const r = D.elige([m, y]); assert.deepEqual(r.s, JSON.parse(JSON.stringify(b))); }
});
test("con un solo guardado dañado nunca abre callado, y lo que rescata va marcado", () => {
  let veces = 0, salvados = 0;
  for (const k of [1, 3]) for (const x of [D.empaca(S(k), 4), JSON.stringify(S(k))]) for (const m of golpes(x)) {
    if (!m) continue; if (x[0] === "{" && m.startsWith('{"ads"')) try { JSON.parse(m); continue; } catch {} // el formato de antes no traía suma de control: un corte que por casualidad queda bien formado no se puede notar
    const r = D.elige([m]); veces++; if (m === '{"groups":{}}' || m === "x") assert.equal(r.estado, "perdida");
    assert.ok(["partes", "perdida"].includes(r.estado), r.estado + " " + m.slice(0, 60)); assert.deepEqual(r.rotos, [m]); assert.equal(r.estado === "partes", r.s.groups.length > 0);
    for (const g of r.s.groups) { salvados++; assert.equal(g.dudoso, 1); assert.ok(L.debts(g) && L.inHand(g) && L.history(g)); }
  }
  assert.ok(veces > 100 && salvados > 60, `${veces} ${salvados}`);
});
test("cortado en el tercer grupo, los dos primeros salen enteros", () => {
  const s = S(3), j = JSON.stringify(s), r = D.elige([j.slice(0, j.lastIndexOf('"pays"'))]); assert.equal(r.estado, "partes"); assert.ok(r.s.groups.length >= 2); const { dudoso, ...g } = r.s.groups[1]; assert.deepEqual(g, JSON.parse(JSON.stringify(s.groups[1])));
});
