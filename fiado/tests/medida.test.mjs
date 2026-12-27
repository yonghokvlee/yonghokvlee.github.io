// Tercera vuelta de revisión: frases con números que no son dinero (fechas, medias libras, docenas, devoluciones)
import test from 'node:test'; import assert from 'node:assert/strict';
import { oirTodo } from '../www/js/mostrador.js'; import { precioRaro, porDiminutivo } from '../www/js/oreja.js'; import { llaveDe, surtido } from '../www/js/estante.js'; import * as K from '../www/js/core.js';
const N = ['Marta', 'Don Chepe', 'Martha', 'Peter', 'Mary', '마르타'].map((nombre, i) => ({ id: 'c' + i, nombre })), P = {}; for (const [k, v] of Object.entries({ agua: 5, tortrix: 2, pan: 5, jabon: 8, azucar: 10, eggs: 38 })) P[llaveDe(k)] = v * 100;
const mem = k => P[llaveDe(k)] || 0, lee = (x, l = 'es') => precioRaro(oirTodo([x], N, l, mem, new Date(2026, 11, 26, 10)), mem).R, q = R => R.map(r => (r.tipo === 'pago' ? -1 : 1) * r.centavos / 100).join(' ');
const casos = (l, s) => { for (const y of s.trim().split('\n')) { const [x, e] = y.split('|').map(z => z.trim()); test(x, () => assert.equal(q(lee(x, l)), e)); } };
casos('es', `
marta 5 abono|-5
marta 5 pago|-5
marta veinte abonó|-20
marta 1,250 abono|-1250
marta Q5 abono|-5
marta 2 aguas a 5 pagó 3|10 -3
marta 2 aguas 5 abono|10 -5
marta pago 5 el 24|-5
marta pago 5 del 24|-5
marta abono 5 24 de diciembre|-5
marta abono 5 el 20 de diciembre|-5
marta 2 aguas a 5 del 24|10
marta debe 45 del 15/11|45
marta debe 45 desde hace 2 meses|45
marta papa 2 libras a 4|8
marta papa 2 libras 8|8
marta pollo 2 libras 28|28
marta azucar 3 libras 15|15
marta jabon 2 bolsas 10|10
marta 2 1/2 libras de papa a 4|10
marta 1½ libra de papa a 4|6
marta media libra de queso a 30 la libra|15
marta cuarto de libra de queso a 40 la libra|10
marta 1 docena de aguas a 5|60
marta 6 tomates a 3 x 5|10
marta 2 aguas a 5 y 3 mas|25
marta 2 aguas una a 5 y otra a 6|11
marta recarga de 10 a 11|11
marta pago 5 y le di un pan de 5|-5 5
marta pago 10 y le di 2 aguas a 5|-10 10
marta dio 5 y un pan 3|-5 3
marta pago 5 y sacó 2 aguas a 5|-5 10
marta pago 2 aguas|-10
marta devolvio 1 agua|-5
marta regreso un pan de 5|-5
marta 2 aguas a 5 devolvio 1|10 -5
marta 2 aguas a 5 pagado|10 -10
marta 2 aguas a 5 y don chepe lo mismo|10 10
marta coca 18 pago 13 debe 5|18 -13
marta 10 en efectivo|10
3 panes marta|15
marta 2 agaus|10
don chepe 2x jabon|16
marta mando a su hijo por 2 panes|10
marta paga el viernes 2 aguas|10
marta 2 aguas, perdon 3|15
marta pago 25 y 25|-50
marta pago 50 y don chepe 30|-50 -30
marta debe 50 y don chepe 30|50 30
marta llevo 60, dejo la mitad|60 -30
marta no, don chepe 2 panes|10
marta 2 aguas 10 y hielo 7 total 17|17
marta 2 aguas hoy|10
marta 2 aguas fiadas|10`);
casos('en', `
martha 2 sodas at 5 yesterday|10
martha 2 sodas at 5 on monday|10
martha took 2 sodas at 5 and paid 5|10 -5
martha 2 sodas at 5 peter bread 5|10 5
mary ann 2 sodas at 5|10
martha soda 5 bread 1 eggs 38|44
martha 2 1/2 pounds of beans at 8|20
martha 6 eggs for 9|9
martha paid 5 on the 24th|-5
martha returned 1 soda|-5
martha put 5 down|-5
put 2 eggs on mary's tab|76
martha 3 sodas at 5 each and eggs 38|53`);
casos('ko', `
마르타 콜라 2개 5씩 가져가고 5 냄|10 -5
마르타 콜라 2개 5씩 반품|-10`);
test('lo ambiguo enseña las dos cantidades', () => { for (const [x, a, b] of [['marta media libra de queso a 30', 30, 15], ['marta tres cuartos de libra de carne a 40', 40, 30], ['marta media docena de aguas a 5', 30, 5]]) { const [r] = lee(x); assert.deepEqual([r.centavos / 100, r.otro.centavos / 100], [a, b], x); } });
test('la fecha dicha queda en el apunte', () => { assert.equal(lee('marta debe 45 del 15 de noviembre')[0].hace, 41); assert.equal(lee('marta 2 aguas a 5 del 24')[0].hace, 2); assert.equal(lee('martha 2 sodas at 5 on monday', 'en')[0].hace, 5); });
test('lo que no se entiende se pregunta', () => { for (const x of ['marta trajo 2 envases', 'marta le debo 5', 'marta descuento 2', 'marta 2 aguas a 5 y vuelto 10', 'marta pago 5 de los 8']) assert.equal(lee(x)[0].duda, true, x); });
test('cinco quetzales de pan no cambian el precio del pan', () => { const [r] = lee('marta 5 pesos de pan'); assert.equal(r.items[0].p, undefined); const db = { ...K.nuevo(), clientes: N, movs: [{ id: 'a', cid: 'c0', tipo: 'fio', c: 200, t: 1, items: [{ n: '2 panes', p: 'pan', q: 2, u: 100, c: 200 }] }, { id: 'b', cid: 'c0', tipo: 'fio', c: 500, t: 2, items: r.items }] }; assert.equal(K.precio(db, 'pan', llaveDe), 100); assert.equal(surtido(db, 'c0')[0].u, 100); });
test('una cosa de la que solo se sabe el valor sale sin precio', () => { const db = { ...K.nuevo(), clientes: N, movs: [{ id: 'b', cid: 'c0', tipo: 'fio', c: 1500, t: 2, items: lee('marta 15 de frijol')[0].items }] }; assert.equal(surtido(db, 'c0').find(x => x.k === 'frijol').u, 0); });
test('Lupita puede ser Doña Lupe', () => { const C = [{ id: '1', nombre: 'Doña Lupe' }, { id: '2', nombre: 'Ana López' }]; assert.equal(porDiminutivo('Lupita', C).id, '1'); assert.equal(porDiminutivo('Doña Lupe', C), null); assert.equal(porDiminutivo('Anita', C), null); });
test('una copia con líneas repetidas no cuenta doble', () => { const m = { id: 'a', cid: 'c0', tipo: 'fio', c: 500, t: 1 }, d = K.leerRespaldo(JSON.stringify({ ...K.nuevo(), clientes: [...N, N[0]], movs: [m, { ...m }] })); assert.equal(d.movs.length, 1); assert.equal(d.clientes.length, N.length); });
test('devolver no es pagar rápido', () => { const h = Date.now(), F = (i, tipo, x) => ({ id: i, cid: 'c0', tipo, c: 500, t: h + +i, ...x }); assert.equal(K.sueleTardar({ movs: [F('1', 'fio'), F('2', 'fio'), F('3', 'pago', { devol: true }), F('4', 'pago', { devol: true })] }, 'c0'), null); });
test('el pariente es otra persona', () => { for (const [x, n, l] of [["peter's mom bread 5", "Peter's mom", 'en'], ['vecina de enfrente 2 panes', 'Vecina de Enfrente', 'es'], ['mrs. smith bread 5', 'Mrs Smith', 'en']]) { const [r] = lee(x, l); assert.equal(r.cliente, null, x); assert.equal(r.nombre, n); } });
test('el día de la semana en coreano', () => { const [r] = lee('마르타 금요일에 30 냈어', 'ko'); assert.deepEqual([r.tipo, r.centavos, r.hace, r.concepto], ['pago', 3000, 1, '']); });
test('días con apuntes', () => { const D = 864e5, h = K.hoy0(), M = [h - 5 * D, h - 2 * D, h].map((t, i) => ({ id: '' + i, cid: 'a', tipo: 'fio', c: 100, t: t + 36e5 })), db = { movs: M }; assert.equal(K.otroDia(db, h, -1), K.hoy0(new Date(M[1].t))); assert.equal(K.otroDia(db, K.hoy0(new Date(M[1].t)), 1), h); assert.equal(K.otroDia(db, K.hoy0(new Date(M[0].t)), -1), 0); assert.equal(K.delDia(db, h).length, 1); });
