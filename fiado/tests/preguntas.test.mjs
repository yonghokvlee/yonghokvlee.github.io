import test from 'node:test'; import assert from 'node:assert/strict'; import { pregunta } from '../www/js/parse.js'; import * as K from '../www/js/core.js'; import * as LL from '../www/js/llave.js';
const C = ['Doña Marta', 'Don Chepe', 'Juan el del taller', 'Martha', '마르타', '김 사장님'].map((nombre, i) => ({ id: '' + i, nombre }));
for (const [i, s, n] of [['es', '¿Cuánto debe Doña Marta?', 'Doña Marta'], ['es', 'cuánto me debe don chepe', 'Don Chepe'], ['es', 'Don Chepe cuánto debe', 'Don Chepe'], ['es', 'la cuenta de Doña Marta', 'Doña Marta'], ['es', 'cuánto lleva Juan el del taller', 'Juan el del taller'], ['es', 'cuanto tiene pendiente doña marta', 'Doña Marta'],
  ['en', 'How much does Martha owe me?', 'Martha'], ['en', "Martha's balance", 'Martha'], ['ko', '마르타 외상 얼마야?', '마르타'], ['ko', '마르타 얼마예요', '마르타'], ['ko', '김 사장님 외상이 얼마 남았어', '김 사장님'], ['ko', '마르타 잔액', '마르타']]) test(`${i}: ${s}`, () => { const r = pregunta(s, C, i); assert.ok(r); assert.ok([r.cliente, ...r.opciones].some(c => c?.nombre === n), JSON.stringify(r)); });
for (const s of ['¿Cuánto me deben?', 'cuanto me deben en total', 'How much am I owed?', '외상 전부 얼마야']) test(`total: ${s}`, () => assert.ok(pregunta(s, C, 'es')?.total));
for (const s of ['Doña Marta dos aguas quince', 'Doña Marta debe 15', 'Don Chepe lleva pan cinco', 'Martha owes me 20', '마르타 물 15케찰', 'Doña Marta pagó todo', 'la cuenta de Marta 20', 'Doña Marta']) test(`no es pregunta: ${s}`, () => assert.equal(pregunta(s, C, 'es'), null));
const D = K.DIA, t = new Date(2026, 11, 1, 10).getTime(), m = (tipo, c, d) => ({ id: tipo + d, cid: 'a', tipo, c, t: t + d * D });
test('suele pagar', () => { const db = { ...K.nuevo(), clientes: [{ id: 'a', nombre: 'A' }], movs: [m('fio', 1000, 0), m('fio', 1000, 10), m('pago', 1000, 10)] }; assert.equal(K.sueleTardar(db, 'a'), null); db.movs.push(m('pago', 1000, 20)); assert.equal(K.sueleTardar(db, 'a'), 10); });
test('semanas', () => { const db = { movs: [m('fio', 1000, 0), m('fio', 500, 8), m('pago', 700, 15)] }; assert.deepEqual(K.semanas(db, t + 15 * D + 36e5).map(w => w.q), [1000, 1500, 800]); });
test('clave', async () => {
  const k = await LL.nueva('1234'); assert.ok(!JSON.stringify(k).includes('1234')); assert.ok((await LL.probar(k, '1234', t)).bien);
  for (let i = 0; i < 4; i++) assert.deepEqual(await LL.probar(k, '0000', t), {}); assert.equal((await LL.probar(k, '0000', t)).espera, 30); assert.ok((await LL.probar(k, '1234', t + 5e3)).espera); assert.ok((await LL.probar(k, '1234', t + 31e3)).bien);
  LL.olvidar(k, t); assert.ok(!LL.vencida(k, t + D - 1)); assert.ok(LL.vencida(k, t + D)); const r = await LL.probar(k, '1234', t + 5); assert.ok(r.bien && r.cancelada && !LL.vencida(k, t + 9 * D));
});
