// Si lo guardado se daña, no se pierde ni se empieza de cero en silencio
import test from 'node:test'; import assert from 'node:assert/strict'; import * as C from '../www/js/cuentas.js';
const S0 = n => { const S = C.nuevo('es', 'GTQ'); for (let i = 0; i < n; i++) C.apuntar(S, { f: C.mas('2026-12-01', i), fr: { d: { e: 200, min: 180 }, n: { e: 290, min: 180 } }, ech: 0, km: 70 }); return S; }, J = (S, g) => JSON.stringify({ ...S, g });
test('sin nada guardado es un teléfono nuevo, no un daño', () => assert.deepEqual(C.rescatar([null, '', undefined]), { S: null }));
test('lo sano vuelve igual y sin aviso', () => { const S = S0(5); S.junto = true; const r = C.rescatar([J(S, 9), J(S, 9), J(S0(3), 1)]); assert.deepEqual(r.S, S); assert.equal(r.mal, ''); });
test('gana la copia más nueva', () => assert.equal(C.rescatar([J(S0(4), 5), J(S0(5), 6)]).S.dias.length, 5));
test('si se corta el archivo, vuelve la copia de antes y se avisa', () => { const x = J(S0(9), 9); for (let c = 1; c < x.length - 1; c += 97) { const r = C.rescatar([x.slice(0, c), J(S0(7), 1)]); assert.equal(r.S.dias.length, 7); assert.equal(r.mal, 'copia'); } });
test('sin copia, se salvan los días que se entienden', () => { const S = S0(6); S.dias[2] = { f: 'x' }; S.dias[4].ent = null; const r = C.rescatar([J(S, 2)]); assert.equal(r.S.dias.length, 4); assert.equal(r.mal, 'parte'); assert.equal(r.falta, 2); assert.doesNotThrow(() => { C.leerCopia(JSON.stringify(r.S)); C.consejo(r.S, '2026-12-09'); C.semana(r.S, '2026-12-07'); }); });
test('una pieza dañada no se lleva los días', () => { const S = S0(6); S.piezas[1] = null; const r = C.rescatar([J(S, 2)]); assert.equal(r.S.dias.length, 6); assert.equal(r.S.piezas.length, 6); });
test('lo que no se entiende se dice', () => { for (const x of ['{"v":1,"di', 'null', '[]', '{"v":1}', '{"v":1,"dias":[{}]}']) { const r = C.rescatar([x]); assert.equal(r.S, null, x); assert.equal(r.mal, 'nada', x); } });
