import test from 'node:test'; import assert from 'node:assert/strict';
import { afina, oirVoz, lejos } from '../www/js/oreja.js'; import { surtido, linea, varios } from '../www/js/estante.js'; import { NOMBRES } from '../www/js/mostrador.js'; import * as K from '../www/js/core.js';
const C = ['Doña Marta', 'Don Chepe', 'Don Beto', 'Seño Aura', 'Seño Wendy', 'Rosa López'].map((n, i) => ({ id: 'c' + i, nombre: n }));
const una = (x, mem = () => 0) => oirVoz([x], C, 'es', mem).R[0];
// Lo que devolvió un reconocedor de verdad con ruido de tienda
for (const [x, n] of [['Don Chepes, pan cinco', 'Don Chepe'], ['Teño ahora leche 9', 'Seño Aura'], ['Púntele a tombeto, dos aguas 15', 'Don Beto']]) test('oído mal: ' + x, () => { const r = una(x); assert.equal(r.cliente?.nombre, n); assert.equal(r.texto, x); });
test('otra persona no se convierte en una conocida', () => { for (const x of ['Seño Brenda pan 5', 'Rosa Pérez pan 5', 'Don Pepe pan 5', 'Mario pan 5']) assert.equal(afina(x, C, NOMBRES).cliente, undefined, x); });
test('seis cincuenta que llega como 650', () => { const r = una('Doña Marta jabón 650'); assert.equal(r.centavos, 650); assert.equal(r.otro.centavos, 65000); });
test('un precio raro ofrece el de siempre', () => { const r = una('Doña Marta un jabón 3', k => k === 'jabon' ? 1300 : 0); assert.equal(r.centavos, 300); assert.equal(r.otro?.centavos, 1300); });
test('sonidos', () => { assert.ok(lejos('kepe', 'kepes') < lejos('kepe', 'mario')); assert.equal(lejos('ana', 'ana'), 0); });
const db = () => ({ ...K.nuevo(), clientes: C, movs: [{ id: '1', cid: 'c0', tipo: 'fio', c: 1000, t: 1, items: [{ n: '2 aguas', q: 2, u: 500, c: 1000, p: 'agua' }] }, { id: '2', cid: 'c1', tipo: 'fio', c: 1200, t: 2, items: [{ n: 'jugo', q: 1, u: 1200, c: 1200, p: 'jugo' }] }] });
test('estante: primero lo del cliente, con su último precio', () => { const L = surtido(db(), 'c0'); assert.deepEqual([L[0].n, L[0].u], ['agua', 500]); assert.ok(L.length >= 6); assert.equal(surtido(db(), 'c1')[0].n, 'jugo'); });
test('estante: una línea', () => { assert.deepEqual(linea({ n: 'agua', u: 500, p: 'agua' }, 3, 'es'), { n: '3 aguas', q: 3, u: 500, c: 1500, p: 'agua' }); assert.equal(varios('cartón de huevos', 'es'), 'cartones de huevos'); assert.equal(varios('bread', 'en') && linea({ n: '빵', u: 500 }, 2, 'ko').n, '빵 2개'); });
test('un respaldo con precios raros no rompe el estante', () => { for (const precios of [null, 5, { x: 1 }, { x: { n: 3, u: 'a' } }, { pan: { n: 'pan', u: 100, t: 5 } }]) { const d = K.leerRespaldo(JSON.stringify({ ...db(), precios })); assert.doesNotThrow(() => surtido(d, 'c0')); K.precio(d, 'x'); } });
