import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../www/js/cuentas.js';
const dia = (S, f, ent = 400) => C.apuntar(S, { f, ent, ech: 40, dura: 1, min: 480, km: 100, otro: 0, fin: 17 }, { ahora: C.aFecha(f).getTime() });
const rato = (S, f, fr, x = {}) => C.apuntar(S, { f, fr, ech: 0, km: 100, otro: 0, ...x }, { ahora: C.aFecha(f).getTime() });
test('ratos: suma el día y dice cuál deja más por hora', () => {
  const S = C.nuevo('es', 'GTQ'); S.fijo = 900; const { dia: d } = rato(S, '2026-12-01', { d: { e: 200, min: 180 }, n: { e: 240, min: 120 } }, { ech: 50 }); assert.deepEqual([d.ent, d.min, d.fin], [440, 300, 21]);
  const v = (50 + d.moto) / 5, R = C.ratos(S, '2026-12-01'); assert.ok(Math.abs(R[3].hora - (120 - v)) < 1e-9 && Math.abs(R[1].hora - (200 / 3 - v)) < 1e-9, 'la cuota no entra'); assert.equal(R[0].hora, undefined);
  const q = C.consejo(S, '2026-12-02'); assert.deepEqual([q.k, q.otra, q.seguro], ['n', 'd', false], 'con un día no se asegura nada'); assert.equal(C.mapa(S)[2][3].n, 1); // martes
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
test('armar la semana: mismas horas, mismos descansos, y nunca peor', () => {
  const S = C.nuevo('es', 'GTQ'); S.fh = {}; for (let i = 0; i < 28; i++) { const f = C.mas('2026-11-02', i), w = C.aFecha(f).getDay(); if (!w) continue; rato(S, f, { d: { e: 150, min: 180 }, ...(w % 2 ? { t: { e: 90, min: 180 } } : {}), ...(w > 3 ? { n: { e: 260, min: 180 } } : {}) }); }
  const u = C.planUsual(S), m = C.planMejor(S, u), E = C.espera(S), dias = L => new Set(L.map(x => x[0])).size; assert.equal(m.length, u.length); assert.ok(dias(m) <= dias(u)); assert.ok(C.sumaPlan(S, E, m).neto > C.sumaPlan(S, E, u).neto); assert.ok(m.every(x => /^[0-6]\|[1-3]$/.test(x)), 'solo ratos que ya probó');
});
test('consejo: entre semana y fin de semana aparte, y seguro solo con varias veces', () => {
  const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < 21; i++) { const f = C.mas('2026-11-02', i), w = C.aFecha(f).getDay(); rato(S, f, { d: { e: 170 + i % 3 * 5, min: 180 }, ...(w === 5 || w === 6 ? { n: { e: 300 + i % 4 * 5, min: 180 } } : {}) }); }
  assert.equal(C.espera(S)[1][3], null, 'nunca trabajó un lunes de noche'); assert.ok(C.espera(S)[5][3] > 60); const q = C.consejo(S, '2026-11-27'); assert.equal(q.k, 'n'); assert.equal(q.seguro, true); assert.equal(C.consejo(S, '2026-11-23').seguro, false);
  assert.ok(C.contraSiempre(S, '2026-11-22').n >= 2);
});
test('pedido mínimo: en el mínimo gana lo mismo que su hora promedio', () => {
  const S = C.nuevo('es', 'GTQ'); assert.equal(C.minimo(S), null); rato(S, '2026-12-01', { n: { e: 300, min: 240 } }, { ech: 50 }); const f = C.minimo(S), x = f(5); assert.equal(x.min, 27); assert.ok(Math.abs((x.q - 5 * f.base.km) / (27 / 60) - f.base.hora) < 2.5); assert.ok(f(10).q > x.q);
});
test('mes nuevo: el mes pasado y el rendimiento', () => {
  const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < 50; i++) dia(S, C.mas('2026-11-01', i), i < 30 ? 300 : 360); assert.equal(C.otroMes('2026-01', -1), '2025-12');
  assert.ok(C.contraMes(S, '2026-12', '2026-12-20').dif > 0); assert.equal(C.contraMes(S, '2026-11', '2026-12-20'), null); S.litro = 8; const r = C.rinde(S); assert.ok(Math.abs(r.xkm - .4) < 1e-9 && Math.abs(r.rinde - 20) < 1e-9);
});
