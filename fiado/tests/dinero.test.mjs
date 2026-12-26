// Lo que encontró el quinto grupo de revisores: cantidades leídas como precios y precios que se pegan a todos
import test from 'node:test'; import assert from 'node:assert/strict';
import { oirTodo } from '../www/js/mostrador.js'; import { oirVoz, precioRaro, afina } from '../www/js/oreja.js'; import { raiz, separa } from '../www/js/vale.js'; import { surtido, uno, llaveDe, varios } from '../www/js/estante.js'; import * as K from '../www/js/core.js';
const C = ['Lupe', 'Don Chepe', 'Doña Marta', 'Rosa', 'Juan Carlos'].map((n, i) => ({ id: 'c' + i, nombre: n })), M = Object.fromEntries(Object.entries({ jabon: 800, coca: 700, aceite: 1800, pan: 100 }).map(([k, v]) => [raiz(k), v])), mem = k => M[k] || 0;
const una = x => oirTodo([x], C, 'es', mem).R[0];
test('los números son cantidades', () => { const r = una('lupe 2 jabones 3 cocas 1 aceite'); assert.equal(r.centavos, 5500); assert.deepEqual(r.items.map(i => i.q), [2, 3, 1]); });
test('falta un precio y no se inventa', () => { const r = una('Don Chepe 1 aceite 2 libras de frijol'); assert.equal(r.falta, true); assert.deepEqual(r.items.map(i => [i.q, i.c]), [[1, 1800], [2, 0]]); });
test('un precio al final es por todo', () => assert.equal(una('Rosa dos aguas tres jugos 30').centavos, 3000));
test('no se separa lo que no calza', () => { for (const s of ['Rosa pan 5 leche 9', 'la Lupita del 3 dos panes 4', 'Rosa 2 aguas a 5']) assert.equal(separa(s), s); });
test('dos por 1.50 o cada uno', () => { assert.equal(una('Rosa 2 tortrix 1.50').items[0].j, 150); const r = una('Rosa 2 panes 1'); assert.equal(r.centavos, 200); assert.ok(r.items[0].a); });
test('un precio raro se enseña', () => { const x = precioRaro(oirTodo(['Lupe 3 cocas 3'], C, 'es', mem), mem); assert.equal(x.R[0].otro.centavos, 2100); });
test('dos personas y un 275', () => { const x = oirVoz(['Doña Marta gas 275 y Don Chepe pan 5'], C, 'es', () => 0); assert.equal(x.R.length, 2); assert.equal(x.R[0].otro.centavos, 27500); });
test('Juan Carlos Pérez es otra persona', () => { const r = una('Juan Carlos Pérez pan 5'); assert.equal(r.cliente, null); assert.equal(r.opciones.length, 1); });
test('Don Martín no es Doña Marta', () => assert.equal(afina('Don Martín pan 5', C).cliente, undefined));
test('singular y plural son la misma cosa', () => { for (const [a, b] of [['chiles', 'chile'], ['panes', 'pan'], ['lapices', 'lapiz'], ['jabones', 'jabón'], ['sobres', 'sobre'], ['tomates', 'tomate']]) { assert.equal(uno(a), b); assert.equal(llaveDe(a), llaveDe(b), a); } assert.notEqual(llaveDe('tres leches'), llaveDe('leche')); assert.equal(varios('7 up', 'es'), '7 up'); assert.equal(llaveDe('bread'), llaveDe('pan')); });
test('un precio dañado no pasa', () => { const d = K.leerRespaldo(JSON.stringify({ ...K.nuevo(), clientes: C, movs: [{ id: '1', cid: 'c0', tipo: 'fio', c: 500, t: 1, items: [{ n: 'agua', q: 1, u: '500', c: 500, p: 'agua' }] }, { id: '2', cid: 'c0', tipo: 'fio', c: 500, t: 2, items: 7 }] })); assert.equal(d.movs[0].items[0].u, undefined); assert.equal(d.movs[1].items, undefined); assert.equal(surtido(d, 'c0')[0].u, 500); });
// Segunda vuelta: Don Rigo escribe rápido, sin comas, sin plurales y con el total al final
const lee = (x, l = 'es') => oirTodo([x], C, l, mem).R;
for (const [x, q, l] of [['Lupe 3 coca', 2100], ['Lupe tres coca', 2100], ['Don Chepe 2 pan 1 coca', 900], ['Lupe 2 jabones 3 cocas 1 aceite 60', 6000], ['Lupe 3 cocas 2 panes 40', 4000], ['Lupe 3 galletas 2 dulces 40 quetzales', 4000], ['Lupe 2 panes 1 jabon de 5', 700], ['Lupe 1/2 lb queso 15', 1500], ['Lupe debe 20 desde hace 3 dias', 2000], ['Karla 20 pan 15 leche 8 huevos', 4300]]) test(x, () => assert.equal(lee(x, l)[0].centavos, q));
test('sin precio se pregunta', () => { for (const [x, l] of [['Lupe 2 leche 1 pan'], ['Juana a dozen eggs 1 milk', 'en'], ['Lupe half pound of cheese 2 sodas', 'en'], ['루페 콜라 3개 5케찰씩 빵 2개', 'ko'], ['루페 콜라 3개 빵 2개', 'ko']]) { const [r] = lee(x, l); assert.equal(r.falta, true, x); assert.equal(r.items.length, 2, x); } });
test('se llevó y pagó', () => assert.deepEqual(lee('Lupe 1 pan 2 cocas y pagó 10').map(r => [r.tipo, r.centavos]), [['fio', 1500], ['pago', 1000]]));
test('dos personas, ninguna con precio dicho', () => assert.deepEqual(lee('Lupe 3 cocas, Don Chepe 2 panes').map(r => [r.cliente.nombre, r.centavos]), [['Lupe', 2100], ['Don Chepe', 200]]));
test('juan carlos no es Juan', () => { const r = oirTodo(['juan carlos 3 cocas 21'], [{ id: 'j', nombre: 'Juan' }], 'es', mem).R[0]; assert.equal(r.cliente, null); assert.equal(r.centavos, 2100); });
