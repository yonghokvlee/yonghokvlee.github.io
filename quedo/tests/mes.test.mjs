import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../www/js/cuentas.js';
const dia = (S, f, ent = 400) => C.apuntar(S, { f, ent, ech: 40, dura: 1, min: 480, km: 100, otro: 0, fin: 17 }, { ahora: C.aFecha(f).getTime() });
const rato = (S, f, fr, x = {}) => C.apuntar(S, { f, fr, ech: 0, km: 100, otro: 0, ...x }, { ahora: C.aFecha(f).getTime() });
test('ratos: suma el día y dice cuál deja más por hora', () => {
  const S = C.nuevo('es', 'GTQ'); S.fijo = 900; const { dia: d } = rato(S, '2026-12-01', { d: { e: 200, min: 180 }, n: { e: 240, min: 120 } }, { ech: 50 }); assert.deepEqual([d.ent, d.min, d.fin], [440, 300, 21]);
  const v = (50 + d.moto) / 5, R = C.ratos(S, '2026-12-01'); assert.ok(Math.abs(R[3].hora - (120 - v)) < 1e-9 && Math.abs(R[1].hora - (200 / 3 - v)) < 1e-9, 'la cuota no entra'); assert.equal(R[0].hora, undefined);
  const q = C.consejo(S, '2026-12-02'); assert.deepEqual([q.k, q.peor], ['n', 'd']); assert.equal(C.mapa(S)[2][3].n, 1); // martes
  dia(S, '2026-12-02'); assert.equal(C.mapa(S)[3].every(x => !x.n), true, 'los días sin ratos no entran al mapa');
});
test('ratos: otro rato el mismo día se suma, y uno solo pide probar otro', () => {
  const S = C.nuevo('es', 'GTQ'); rato(S, '2026-12-01', { d: { e: 200, min: 180 } }); assert.deepEqual([C.consejo(S, '2026-12-02').k, C.consejo(S, '2026-12-02').probar], ['n', true]);
  C.apuntar(S, { f: '2026-12-01', fr: { d: { e: 50, min: 30 }, t: { e: 90, min: 60 } }, ech: 0, km: 20, otro: 0 }, { sumar: true }); assert.deepEqual(S.dias[0].fr, { d: { e: 250, min: 210 }, t: { e: 90, min: 60 } }); assert.equal(S.dias[0].km, 120); assert.equal(S.dias[0].ent, 340);
  assert.deepEqual(C.leerCopia(JSON.stringify(S)).dias, S.dias); S.dias[0].fr = { z: { e: 1, min: 1 } }; assert.throws(() => C.leerCopia(JSON.stringify(S)));
});
test('ratos: el día de la semana pesa cuando ya lo probó varias veces', () => {
  const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < 42; i++) { const f = C.mas('2026-11-01', i), w = C.aFecha(f).getDay(); rato(S, f, { d: { e: w === 0 ? 300 : 120, min: 180 }, n: { e: w === 0 ? 100 : 200, min: 180 } }); }
  assert.equal(C.consejo(S, '2026-12-13').k, 'd', 'domingo'); assert.equal(C.consejo(S, '2026-12-14').k, 'n', 'lunes');
});
test('mes nuevo: el mes pasado y el rendimiento', () => {
  const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < 50; i++) dia(S, C.mas('2026-11-01', i), i < 30 ? 300 : 360); assert.equal(C.otroMes('2026-01', -1), '2025-12');
  assert.ok(C.contraMes(S, '2026-12', '2026-12-20').dif > 0); assert.equal(C.contraMes(S, '2026-11', '2026-12-20'), null); S.litro = 8; const r = C.rinde(S); assert.ok(Math.abs(r.xkm - .4) < 1e-9 && Math.abs(r.rinde - 20) < 1e-9);
});
