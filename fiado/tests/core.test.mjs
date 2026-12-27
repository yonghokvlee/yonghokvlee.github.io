import test from 'node:test'; import assert from 'node:assert/strict';
import { entender, mejor } from '../www/js/parse.js';
import * as K from '../www/js/core.js';
const C = ['Doña Marta', 'Don Chepe', 'Marta López', 'Seño Lucky', 'Juan el del taller', 'Doña Carmen', 'Don Carmen', 'Kevin'].map((nombre, i) => ({ id: 'c' + i, nombre }));
const casos = [
  ['Doña Marta, dos aguas, quince quetzales', 'Doña Marta', 'dos aguas', 1500, 'fio'],
  ['doña marta dos aguas 15 quetzales', 'Doña Marta', 'dos aguas', 1500, 'fio'],
  ['Don Chepe pagó veinte', 'Don Chepe', '', 2000, 'pago'],
  ['pagó don Chepe cincuenta quetzales', 'Don Chepe', '', 5000, 'pago'],
  ['apúntele a doña Carmen un cartón de huevos treinta y ocho cincuenta', 'Doña Carmen', 'un cartón de huevos', 3850, 'fio'],
  ['Kevin Q12.50 de recarga', 'Kevin', 'recarga', 1250, 'fio'],
  ['Kevin recarga 10', 'Kevin', 'recarga', 1000, 'fio'],
  ['juan el del taller tres cervezas treinta y seis', 'Juan el del taller', 'tres cervezas', 3600, 'fio'],
  ['seño luki pan cinco quetzales', 'Seño Lucky', 'pan', 500, 'fio'],
  ['Marta López mil doscientos', 'Marta López', '', 120000, 'fio'],
  ['don Carmen quince con cincuenta', 'Don Carmen', '', 1550, 'fio'],
  ['Kevin dos quetzales y medio de pan', 'Kevin', 'pan', 250, 'fio'],
  ['Kevin cincuenta centavos', 'Kevin', '', 50, 'fio'],
  ['Kevin 1,250', 'Kevin', '', 125000, 'fio'],
  ['Kevin media libra de queso 14', 'Kevin', 'media libra de queso', 1400, 'fio'],
  ['Kevin ciento veinticinco', 'Kevin', '', 12500, 'fio'],
  ['Kevin abonó 100', 'Kevin', '', 10000, 'pago'],
  // clientes nuevos
  ['Doña Tomasa frijol nueve quetzales', 'Doña Tomasa', 'frijol', 900, 'fio'],
  ['Brandon Pérez dos cocas catorce', 'Brandon Pérez', 'dos cocas', 1400, 'fio'],
  ['la de la esquina pan 6', 'La de la Esquina', 'pan', 600, 'fio'],
];
for (const [t, n, c, m, tipo] of casos) test(t, () => { const r = entender(t, C); assert.deepEqual([r.nombre, r.concepto, r.centavos, r.tipo], [n, c, m, tipo]); });
test('pagó todo', () => { const r = entender('Kevin pagó todo', C); assert.ok(r.todo && r.tipo === 'pago' && r.cliente.nombre === 'Kevin'); });
test('canceló', () => assert.ok(entender('Doña Marta canceló', C).todo));
test('Marta a secas pregunta cuál', () => { const r = entender('Marta pan 5', C); assert.equal(r.cliente, null); assert.equal(r.opciones.length, 2); });
test('elige la mejor versión', () => assert.equal(mejor(['don chepa de quince', 'don chepe quince quetzales'], C).cliente.nombre, 'Don Chepe'));
test('no confunde personas: pregunta', () => { for (const f of ['Kevin López pan 5', 'juan el de la iglesia pan 5']) { const r = entender(f, C); assert.equal(r.cliente, null, f); } });
test('solo cambia el Doña o Don: es esa persona, pero se enseña antes', () => { const r = entender('don Kevin pan 5', C); assert.equal(r.parecido, true); assert.ok(r.cliente); });
test('un solo Juan, dicho sin su apodo: se propone y se enseña', () => { const r = entender('Juan pan 5', [{ id: 'z', nombre: 'Juan el del taller' }]); assert.equal(r.parecido, true); assert.equal(r.cliente.id, 'z'); });
test('apodo aprendido', () => assert.equal(entender('juanito pan 5', [{ id: 'z', nombre: 'Juan el del taller', alias: ['juanito'] }]).cliente.id, 'z'));
for (const [f, c] of [['kevin 7 de un cuarto de crema', 700], ['kevin 36 de tres cervezas', 3600], ['kevin un ciento de tortillas 25', 2500], ['kevin cien cincuenta', 10050], ['kevin 5 de un pan', 500]]) test(f, () => assert.equal(entender(f, C).centavos, c));
test('vino a pagar', () => { const r = entender('Kevin vino a pagar 20', C); assert.equal(r.tipo, 'pago'); assert.equal(r.concepto, ''); });
const t = (a, m, d, h = 9) => new Date(a, m, d, h).getTime();
const db = () => ({ ...K.nuevo(), tienda: 'Tienda Rosita', clientes: [{ id: 'a', nombre: 'Doña Marta', tel: '5555 1234', paga: 'quincena' }], movs: [{ id: '1', cid: 'a', tipo: 'fio', c: 4500, t: t(2026, 11, 3) }] });
test('dinero', () => assert.deepEqual([K.dinero(1500), K.dinero(123456), K.dinero(50), K.dinero(-500)], ['Q15', 'Q1,234.56', 'Q0.50', '-Q5']));
test('quincena toca el 15 y, si no pagó, sigue como atrasado', () => { assert.equal(K.tocaHoy(db(), t(2026, 11, 10)).length, 0); assert.equal(K.tocaHoy(db(), t(2026, 11, 15)).length, 1); assert.equal(K.tocaHoy(db(), t(2026, 11, 18)).length, 1); const x = K.tocaHoy(db(), t(2026, 11, 20)); assert.equal(x[0].por, 'tarde'); assert.equal(x[0].f, K.hoy0(new Date(2026, 11, 15))); });
test('ya avisado no se repite esa semana', () => { const d = db(); d.clientes[0].aviso = t(2026, 11, 15, 10); assert.equal(K.tocaHoy(d, t(2026, 11, 16)).length, 0); assert.equal(K.tocaHoy(d, t(2026, 11, 23)).length, 1); });
test('fin de febrero', () => assert.equal(new Date(K.pagos('quincena', t(2027, 1, 20)).sigue).getDate(), 28));
test('pago cubre lo más viejo', () => { const d = db(); d.movs.push({ id: '2', cid: 'a', tipo: 'fio', c: 1000, t: t(2026, 11, 9) }, { id: '3', cid: 'a', tipo: 'pago', c: 4500, t: t(2026, 11, 10) }); assert.equal(K.debeDesde(d, 'a'), t(2026, 11, 9)); assert.equal(K.saldo(d, 'a'), 1000); });
test('promesa manda sobre la quincena', () => { const d = db(); d.clientes[0].promesa = K.hoy0(new Date(2026, 11, 17)); assert.equal(K.tocaHoy(d, t(2026, 11, 15)).length, 0); assert.equal(K.tocaHoy(d, t(2026, 11, 17))[0].por, 'promesa'); });
test('sin número, WhatsApp deja escoger el contacto', () => assert.equal(K.enlace('', 'Hola Q5'), 'https://wa.me/?text=Hola%20Q5'));
test('teléfono', () => assert.deepEqual([K.telefono('5555-1234'), K.telefono('+502 5555 1234'), K.telefono('123')], ['50255551234', '50255551234', '']));
test('mensajes', () => { const d = db(); for (const n of [0, 1, 2, 'recibo', 'cuenta']) assert.match(K.mensaje(d, d.clientes[0], n), /Tienda Rosita/); assert.match(K.mensaje(d, d.clientes[0], 0), /Q45/); });
test('respaldo ida y vuelta, y basura rechazada', () => { const d = db(); assert.deepEqual(K.leerRespaldo(JSON.stringify(d)).movs, d.movs); assert.throws(() => K.leerRespaldo('{"v":1}')); assert.throws(() => K.leerRespaldo('hola')); });
import { toca } from '../www/js/anuncios.js'; import { claves } from '../www/js/i18n.js';
test('anuncios: limpios los primeros 3 días y uno por día', () => { const h = Date.now(); assert.equal(toca({ desde: h }, h), false); assert.equal(toca({ desde: h - 4 * K.DIA }, h), true); assert.equal(toca({ desde: h - 9 * K.DIA, anuncio: h - 36e5 }, h), false); });
test('los tres idiomas tienen las mismas frases', () => { const c = claves(); for (const k of ['en', 'ko']) assert.deepEqual([...c[k]].sort(), [...c.es].sort()); });
test('el apodo no sale en el mensaje', () => { assert.equal(K.trato('Juan el del taller'), 'Juan'); assert.equal(K.trato('La de la esquina'), ''); assert.equal(K.trato('Doña Marta'), 'Doña Marta'); });
test('racha: perdona un día, no dos', () => { const d = db(); assert.equal(K.cerrar(d, t(2026, 11, 1, 18)), 1); assert.equal(K.cerrar(d, t(2026, 11, 1, 19)), 1); assert.equal(K.cerrar(d, t(2026, 11, 2, 18)), 2); assert.equal(K.cerrar(d, t(2026, 11, 4, 18)), 3); assert.equal(K.cerrar(d, t(2026, 11, 7, 18)), 1); assert.equal(K.racha(d, t(2026, 11, 10)), 0); });
test('avisos: día de pago en la mañana y cierre en la tarde', () => { const A = K.avisos(db(), t(2026, 11, 13, 9)); assert.deepEqual(A.filter(a => a.que === 'cobro').map(a => new Date(a.t).getDate()), [15]); assert.equal(A.filter(a => a.que === 'cierre').length, 4); });

test('frase del cierre: siempre un hecho cierto', () => {
  const t = new Date(2026, 11, 15, 18).getTime(), db = { ...K.nuevo(), clientes: [{ id: 'a', nombre: 'Marta' }, { id: 'b', nombre: 'Beto' }], movs: [] }, m = (cid, tipo, c, d) => db.movs.push({ id: 'm' + db.movs.length, cid, tipo, c, t: t - d * K.DIA });
  m('a', 'fio', 1000, 0); assert.equal(K.frase(db, t)[0], 'frTodo');
  m('b', 'fio', 9000, 10); m('b', 'pago', 5000, 3); assert.deepEqual(K.frase(db, t), ['frBaja', { q: 'Q40' }]);
  m('b', 'pago', 2000, 0); assert.equal(K.frase(db, t)[0], 'frMas');
  m('a', 'pago', 1000, 0); assert.deepEqual(K.frase(db, t), ['frCero', { n: 'Marta' }]);
});

test('apellido mal oído con dos clientes del mismo nombre: pregunta', () => {
  const C = [{ id: 'a', nombre: 'Ana' }, { id: 'b', nombre: 'Ana Choc' }];
  const r = entender('ana chic cubeta de huevos 95', C); assert.equal(r.cliente, null); assert.equal(r.opciones.length, 2);
  assert.equal(entender('ana huevos 95', C).cliente.id, 'a'); assert.equal(entender('ana choc huevos 95', C).cliente.id, 'b');
});
test('corregir el saldo hoy no saca a nadie de los cobros de hoy, pagar algo sí', () => { const h = new Date(2026, 11, 27, 10).getTime(), D = 864e5, mk = x => ({ clientes: [{ id: 'a', nombre: 'Yoli', paga: 'quincena' }], movs: [{ id: '1', cid: 'a', tipo: 'fio', c: 10500, t: h - 40 * D }, { id: '2', cid: 'a', tipo: 'pago', c: 500, t: h, ...x }] }); assert.equal(K.tocaHoy(mk({ ajuste: true, inicial: true }), h).length, 1); assert.equal(K.tocaHoy(mk({}), h).length, 0); });
