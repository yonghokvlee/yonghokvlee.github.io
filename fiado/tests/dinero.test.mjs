// Lo que encontró el quinto grupo de revisores: cantidades leídas como precios y precios que se pegan a todos
import test from 'node:test'; import assert from 'node:assert/strict';
import { oirTodo } from '../www/js/mostrador.js'; import { oirVoz, precioRaro, afina } from '../www/js/oreja.js'; import { raiz, separa } from '../www/js/vale.js'; import { surtido, uno, llaveDe, varios } from '../www/js/estante.js'; import * as K from '../www/js/core.js';
const C = ['Lupe', 'Don Chepe', 'Doña Marta', 'Rosa', 'Juan Carlos'].map((n, i) => ({ id: 'c' + i, nombre: n })), M = Object.fromEntries(Object.entries({ jabon: 800, coca: 700, aceite: 1800, pan: 100 }).map(([k, v]) => [raiz(k), v])), mem = k => M[k] || 0;
const una = x => oirTodo([x], C, 'es', mem).R[0];
test('los números son cantidades', () => { const r = una('lupe 2 jabones 3 cocas 1 aceite'); assert.equal(r.centavos, 5500); assert.deepEqual(r.items.map(i => i.q), [2, 3, 1]); });
test('falta un precio y no se inventa', () => { const r = una('Don Chepe 1 aceite 2 libras de frijol'); assert.equal(r.falta, true); assert.deepEqual(r.items.map(i => [i.q, i.c]), [[1, 1800], [2, 0]]); });
test('un precio al final es por todo', () => assert.equal(una('Rosa dos aguas tres jugos 30').centavos, 3000));
test('no se separa lo que no calza', () => { for (const s of ['Rosa pan 5 leche 9', 'Rosa 20 pan y 15 leche', 'la Lupita del 3 dos panes 4', 'Rosa 2 aguas a 5']) assert.equal(separa(s), s); });
test('dos por 1.50 o cada uno', () => { assert.equal(una('Rosa 2 tortrix 1.50').items[0].j, 150); const r = una('Rosa 2 panes 1'); assert.equal(r.centavos, 200); assert.ok(r.items[0].a); });
test('un precio raro se enseña', () => { const x = precioRaro(oirTodo(['Lupe 3 cocas 3'], C, 'es', mem), mem); assert.equal(x.R[0].otro.centavos, 2100); });
test('dos personas y un 275', () => { const x = oirVoz(['Doña Marta gas 275 y Don Chepe pan 5'], C, 'es', () => 0); assert.equal(x.R.length, 2); assert.equal(x.R[0].otro.centavos, 27500); });
test('Juan Carlos Pérez es otra persona', () => { const r = una('Juan Carlos Pérez pan 5'); assert.equal(r.cliente, null); assert.equal(r.opciones.length, 1); });
test('Don Martín no es Doña Marta', () => assert.equal(afina('Don Martín pan 5', C).cliente, undefined));
test('singular y plural son la misma cosa', () => { for (const [a, b] of [['chiles', 'chile'], ['panes', 'pan'], ['lapices', 'lapiz'], ['jabones', 'jabón'], ['sobres', 'sobre'], ['tomates', 'tomate']]) { assert.equal(uno(a), b); assert.equal(llaveDe(a), llaveDe(b), a); } assert.notEqual(llaveDe('tres leches'), llaveDe('leche')); assert.equal(varios('7 up', 'es'), '7 up'); assert.equal(llaveDe('bread'), llaveDe('pan')); });
test('un precio dañado no pasa', () => { const d = K.leerRespaldo(JSON.stringify({ ...K.nuevo(), clientes: C, movs: [{ id: '1', cid: 'c0', tipo: 'fio', c: 500, t: 1, items: [{ n: 'agua', q: 1, u: '500', c: 500, p: 'agua' }] }, { id: '2', cid: 'c0', tipo: 'fio', c: 500, t: 2, items: 7 }] })); assert.equal(d.movs[0].items[0].u, undefined); assert.equal(d.movs[1].items, undefined); assert.equal(surtido(d, 'c0')[0].u, 500); });
