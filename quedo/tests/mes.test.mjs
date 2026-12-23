import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../www/js/cuentas.js';
const dia = (S, f, ent = 400) => C.apuntar(S, { f, ent, ech: 40, dura: 1, min: 480, km: 100, otro: 0, fin: 17 }, { ahora: C.aFecha(f).getTime() });
test('días del año para la moto: gasolina, desgaste y cuota', () => {
  const m = C.diasMoto({ ent: 400, gas: 40, moto: 14, fijo: 35 }); assert.equal(m.total, 312); assert.deepEqual([m.gas, m.moto, m.fijo], [31, 11, 27]); assert.equal(m.n, 69);
  assert.equal(C.diasMoto({ ent: 100, gas: 300, moto: 14, fijo: 0 }).n, 312, 'nunca más que el año'); assert.equal(C.diasMoto({ ent: 0, gas: 5, moto: 1, fijo: 0 }).n, 0);
});
test('el mes: primero se paga la moto y después es suyo', () => {
  const S = C.nuevo('es', 'GTQ'); S.fijo = 900; assert.equal(C.mesMoto(S, '2026-12-01'), null);
  let f = '2026-12-01', antes = 1e9, costo = 0, libre = null; for (let i = 0; i < 12; i++) { dia(S, f); const x = C.mesMoto(S, f); assert.ok(x.falta < antes || x.libre, f); antes = x.falta; costo ||= x.costo; assert.equal(x.costo, costo, 'el costo del mes no se mueve'); assert.equal(x.celdas.length, i + 1); if (x.libre && !libre) { libre = x.libre; assert.equal(x.libre, f); assert.equal(x.faltan, 0); } if (x.libre) assert.ok(x.suyo >= 0); f = C.mas(f, C.aFecha(f).getDay() === 6 ? 2 : 1); }
  const x = C.mesMoto(S, f); assert.ok(libre >= '2026-12-04' && libre <= '2026-12-10', libre); assert.ok(Math.abs(x.hecho - x.costo - x.suyo) < 1e-9);
});
test('mes nuevo: el mes pasado y el rendimiento', () => {
  const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < 50; i++) dia(S, C.mas('2026-11-01', i), i < 30 ? 300 : 360); assert.equal(C.otroMes('2026-01', -1), '2025-12');
  assert.ok(C.contraMes(S, '2026-12', '2026-12-20').dif > 0); assert.equal(C.contraMes(S, '2026-11', '2026-12-20'), null); S.litro = 8; const r = C.rinde(S); assert.ok(Math.abs(r.xkm - .4) < 1e-9 && Math.abs(r.rinde - 20) < 1e-9);
});
