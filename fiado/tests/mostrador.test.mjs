import test from 'node:test'; import assert from 'node:assert/strict';
import { atender } from '../www/js/mostrador.js';
// Frases con las que cinco revisores hicieron que la app apuntara mal. Hoy es martes 15 de diciembre.
const N = ['Marta', 'Martita', 'Marta López', 'Juan', 'Rosa', 'Ana', 'La Mari', 'Doña Mari', 'Don Beto', 'La Yesenia', 'El Byron del taller', 'Doña Chonita', 'Don Tino', 'La Juana', 'Don Chepe', 'Seño Wendy', 'Don Otto', 'la Lupita del 3', 'Juan Pérez'];
const C = N.map((n, i) => ({ id: 'c' + i, nombre: n })), lee = (t, l = 'es') => atender(t, C, l, k => ({ agua: 500 })[k] || 0, new Date(2026, 11, 15, 10));
const casos = [
  ['Doña Mari me abonó veinte y se lleva una libra de azúcar de seis', ['Doña Mari', 'pago', 20], ['Doña Mari', 'fio', 6]],
  ['Don Beto se lleva un litro de aceite de veintiocho y me deja cincuenta', ['Don Beto', 'fio', 28], ['Don Beto', 'pago', 50]],
  ['Don Tino me vino a dejar cien y se llevó una libra de frijol de ocho', ['Don Tino', 'pago', 100], ['Don Tino', 'fio', 8]],
  ['Don Chepe abonó 10 y se llevó 2 Cocas a 12', ['Don Chepe', 'pago', 10], ['Don Chepe', 'fio', 24]],
  ['Don Chepe llevó gas de 135 y dejó 50', ['Don Chepe', 'fio', 135], ['Don Chepe', 'pago', 50]],
  ['Marta llevó 5 y pagó 10', ['Marta', 'fio', 5], ['Marta', 'pago', 10]], ['Martha paid 10 and took 5', ['Marta', 'pago', 10], ['Marta', 'fio', 5], 'en'],
  ['Mire, Yesenia me dio diez varas, queda debiendo siete', ['La Yesenia', 'pago', 10]], ['Byron me dio once', ['El Byron del taller', 'pago', 11]], ['Vino la Chonita y me dejó veinte', ['Doña Chonita', 'pago', 20]],
  ['La Mari, la hija de don Beto, una recarga de diez y un jabón de cuatro cincuenta', ['La Mari', 'fio', 14.5]], ['Rosa dos cervezas, no, tres cervezas de a quince', ['Rosa', 'fio', 45]],
  ['Byron cuatro cigarros sueltos de a dos cincuenta y un su Tortrix de tres', ['El Byron del taller', 'fio', 13]], ['A Don Otto le cobré 135', ['Don Otto', 'pago', 135]], ['3 leches a 10 para Don Otto', ['Don Otto', 'fio', 30]],
  ['Seño Wendy, ayer 3 leches a 10', ['Seño Wendy', 'fio', 30]], ['ayer Juan Pérez llevó 3 leches a 10', ['Juan Pérez', 'fio', 30]], ['Don Otto le cobré 135 menos 10 de descuento', ['Don Otto', 'pago', 125]],
  ['Ana 5 y Pedro 8', ['Ana', 'fio', 5], ['Pedro', 'fio', 8]], ['Ana pagó 5 y Pedro 8', ['Ana', 'pago', 5], ['Pedro', 'pago', 8]], ['Juan y Rosa pagaron 5', ['Juan', 'pago', 5], ['Rosa', 'pago', 5]], ['Ana y Rosa 5 cada una', ['Ana', 'fio', 5], ['Rosa', 'fio', 5]],
  ['Marta treinta cinco', ['Marta', 'fio', 35]], ['Marta recarga 55551234 25', ['Marta', 'fio', 25]], ['Marta .50', ['Marta', 'fio', .5]], ['Marta 1 250', ['Marta', 'fio', 1250]], ['Marta 3 cocas 12 c/u', ['Marta', 'fio', 36]], ['Marta 10 y 20', ['Marta', 'fio', 30]],
  ['Marta 999999999999', ['Marta', 'fio', 0]], ['Marta pagó 15 con un billete de 100', ['Marta', 'pago', 15]], ['la Lupita del 3 10', ['la Lupita del 3', 'fio', 10]], ['Rosa llevó pan 5 y no me pagó', ['Rosa', 'fio', 5]]];
for (const c of casos) test(c[0], () => { const l = typeof c.at(-1) === 'string' ? c.at(-1) : 'es', x = lee(c[0], l); assert.equal(x.que, 'apunte'); assert.deepEqual(x.R.map(r => [r.cliente?.nombre || r.nombre, r.tipo, r.centavos / 100]), c.slice(1).filter(Array.isArray)); });
test('corregir o borrar no apunta nada nuevo', () => { for (const [t, n, q, l] of [['No, me equivoqué, a la Mari eran catorce cincuenta', 'La Mari', 14.5], ['Bórreme eso de don Beto, era de ciento veinte', 'Don Beto', 120], ['Ay no, me equivoqué, bórreme eso de la Juana', 'La Juana', 0], ['Marta réstele 10', 'Marta', 10], ['Quítele 10 a Marta', 'Marta', 10], ['Ana minus 10', 'Ana', 10, 'en']]) { const x = lee(t, l); assert.deepEqual([x.que, x.cliente?.nombre, x.centavos / 100], ['corrige', n, q], t); } });
test('lo que no pasó no se apunta', () => { for (const [t, l] of [['Marta no pagó 10'], ['Marta va a pagar 10 mañana'], ['Marta ya no debe 50'], ["Ana didn't pay 10", 'en'], ['마르타 내일 10 갚는대', 'ko']]) assert.equal(lee(t, l).que, 'nada', t); });
test('"me debe 80" es lo que debe en total', () => { for (const t of ['Don Chepe me debe mil doscientos, no se le olvide', 'La Juana no debe trescientos treinta, debe ochenta nada más', 'Marta debe 50']) assert.equal(lee(t).R[0].debe, true, t); assert.ok(!lee('Marta debe 50 de pan').R[0].debe); });
test('marcas para revisar', () => {
  const r = t => lee(t).R[0]; assert.equal(r('Yesenia dos aguas de a cinco, una libra de frijol y me queda debiendo').falta, true); assert.equal(r('Yesenia me dio 10, queda debiendo 7').dijoQueda, 700); assert.equal(r('Seño Wendy, ayer 3 leches a 10').hace, 1); assert.equal(r('Juan Pérez el lunes llevó pan 5').hace, 1);
  assert.equal(r('Rosa cervezas 24 y paga el sábado').promete, 4); assert.equal(r('Rosa cervezas 24 a la quincena').paga, 'quincena'); assert.equal(r('Marta pagó todo menos 10').menos, 1000); assert.equal(r('Rosa pagó la mitad').mitad, true); assert.equal(r('Hanna 5').parecido, true); assert.equal(r('Marta y Martita 10').duda, true);
  assert.deepEqual(r('Marta vecina 5').opciones.map(c => c.nombre), ['Marta']); assert.equal(r('Marta -5').duda, true); assert.equal(r('Don Chepe devolvió un cartón de huevos 38').devol, true);
});
test('coreano: paga y lleva', () => assert.deepEqual(lee('마르타 10 갚고 5 가져감', 'ko').R.map(r => [r.tipo, r.centavos]), [['pago', 1000], ['fio', 500]]));
// Segundo grupo de revisores
for (const [t, ...L] of [['Fíale a Karla 20 de pan', ['Karla', 20]], ['fiale a la yoli un jabon ocho', ['La Yoli', 8]], ['apuntame ahi a don beto dos litros de coca a dieciocho', ['Don Beto', 36]], ['apúntale 15 de pan a la Rosa', ['Rosa', 15]],
  ['el muchacho de la moto 5 de pan', ['El Muchacho de la Moto', 5]], ['fijese que la nia tomasa quiere una bolsa de detergente quince y un aceite veintidos', ['Nia Tomasa', 37]], ['doña lupe la mama del kevin diez pesos de pan', ['Doña Lupe la Mama del Kevin', 10]],
  ['Rosa cinco panes a uno', ['Rosa', 5]], ['Karla 20 pan y 15 leche', ['Karla', 35]], ['Karla 20 pan 15 leche 8 huevos', ['Karla', 43]], ['Karla 3 cocas y 2 aguas', ['Karla', 10]], ['don Pedro se llevó cuatro cervezas y me quedó debiendo 48', ['Don Pedro', 48]], ['tres cocas', ['', 0]]])
  test(t, () => assert.deepEqual(lee(t).R.map(r => [r.cliente?.nombre || r.nombre, r.centavos / 100]), L));
test('dos apodos con distinta seña no son la misma persona', () => { const r = atender('el chino de la refa dos cervezas a doce', [{ id: 'x', nombre: 'El Chino de la Esquina' }]).R[0]; assert.equal(r.cliente, null); assert.equal(r.nombre, 'El Chino de la Refa'); assert.equal(r.centavos, 2400); });
// Tercer grupo
for (const [t, ...L] of [['Mynor el del taxi dos litros de Coca, treinta y seis los dos', ['Mynor el del Taxi', 36]], ['doña Chonita se llevó 2 Tortrix, 6 los dos', ['Doña Chonita', 6]], ['Rosa tres aguas, quince las tres', ['Rosa', 15]],
  ['mi primo Wicho se llevó un cuarto de pollo veintiocho pero ya dejó diez', ['Wicho', 28], ['Wicho', 10]], ['mi vecina Rosa una Coca de diez', ['Rosa', 10]], ['Rosa un six de Gallo setenta y dos y ya me dio cien', ['Rosa', 72], ['Rosa', 100]],
  ['la nena de doña Lupe vino por cinco pesos de tortillas', ['La Nena de Doña Lupe', 5]]])
  test(t, () => assert.deepEqual(lee(t).R.map(r => [r.cliente?.nombre || r.nombre, r.centavos / 100]), L));
// Cuarto revisor
for (const [t, ...L] of [['buenas tardes Toño vino a dejar veinte', ['Toño', 'pago', 20]], ['Buenos días, a Rosa una coca de 8', ['Rosa', 'fio', 8]], ['Rosa tres tamales a 8 no perdón cuatro tamales', ['Rosa', 'fio', 32]], ['Rosa ya me pagó 5', ['Rosa', 'pago', 5]]])
  test(t, () => assert.deepEqual(lee(t).R.map(r => [r.cliente?.nombre || r.nombre, r.tipo, r.centavos / 100]), L));
test('"perdón, el queso era de 15" corrige, no crea a Perdón', () => { const x = lee('ay no perdón el queso era de 15'); assert.equal(x.que, 'corrige'); assert.equal(x.centavos, 1500); });
test('el hijo de Marta es El Hijo de Doña Marta', () => assert.equal(atender('el hijo de Marta pagó 8', [{ id: 'x', nombre: 'El Hijo de Doña Marta' }, { id: 'y', nombre: 'Doña Marta' }]).R[0].cliente?.id, 'x'));
// Los personajes virtuales escribieron nombres largos y la app los cortaba en "María de los"
test('nombres con "de los Ángeles", "de la Cruz", "de Dios" o el lugar', () => {
  for (const [t, n, q] of [['María de los Ángeles Hernández 30', 'María de los Ángeles Hernández', 30], ['Carmen de la Cruz López 30', 'Carmen de la Cruz López', 30], ['Juan de Dios Pérez 12', 'Juan de Dios Pérez', 12], ['Petrona de la esquina pan 5', 'Petrona de la Esquina', 5], ['Petrona de la tienda 1,234.50', 'Petrona de la Tienda', 1234.5], ['Petrona 1.234,50', 'Petrona', 1234.5], ['Petrona 45,50', 'Petrona', 45.5]]) { const r = lee(t).R[0]; assert.equal(r.cliente?.nombre || r.nombre, n); assert.equal(r.centavos / 100, q, t); }
});
// Sexta vuelta: empresas y apellidos compuestos se cortaban, y un hotel con nombre más largo no se ofrecía
test('empresas, apellidos con "y" y nombres que empiezan igual', () => {
  for (const [t, n, q] of [['Constructora Hermanos Castillo 1,850', 'Constructora Hermanos Castillo', 1850], ['Transportes Hermanos López 640', 'Transportes Hermanos López', 640], ['Pedro Castañeda y Quiñónez 20', 'Pedro Castañeda y Quiñónez', 20], ['Hotel San José de la Montaña pan 5', 'Hotel San José de la Montaña', 5], ['Ana María Pérez pagó 20', 'Ana María Pérez', 20]]) { const r = atender(t, []).R; assert.equal(r.length, 1); assert.equal(r[0].nombre, n); assert.equal(r[0].centavos, q * 100); }
  assert.equal(atender('Marta y Beto 20', []).R.length, 2);
  assert.equal(atender('Hotel San José 4 cenas', [{ id: 'h', nombre: 'Hotel San José de la Montaña' }]).R[0].opciones[0].id, 'h');
});
// Los nombres que se rompieron en cada vuelta, con y sin que ya estén en la lista
test('nombres de las siete vueltas, enteros y sin inventar a nadie', () => {
  const C2 = [{ id: 'a', nombre: 'Don Chepe' }, { id: 'b', nombre: 'El Chino' }]; assert.deepEqual(atender('Chepe 20 y chino pago 50', C2).R.map(r => [r.cliente?.id, r.tipo, r.centavos]), [['a', 'fio', 2000], ['b', 'pago', 5000]]);
  { const r = atender('chepe 12 varas 240', C2).R[0]; assert.equal(r.centavos, 24000); assert.match(r.concepto, /varas/); assert.equal(atender('chepe 12 varas', C2).R[0].centavos, 1200); }
  assert.equal(atender('Prueba Uno', []).R[0].nombre, 'Prueba Uno');
  const L = ['C. L.', 'Carmen de la Cruz viuda de Monterroso', 'Olga viuda de Paz', 'Carmen de la Cruz', 'María de los Ángeles Hernández', 'Juan de Dios Pérez', 'Pedro Castañeda y Quiñónez', 'Constructora Hermanos Castillo', 'Transportes Hermanos López', 'Hotel San José de la Montaña', 'Cooperativa Santa Ana', 'Señora María del Carmen Pineda viuda de Barrientos', 'Doña Lupe', 'Ana López', 'Seño Maribel López'];
  for (const n of L) for (const [t, q] of [['pan 5', 500], ['1,234.50', 123450], ['1.234,50', 123450], ['45,50 pan', 4550], ['45.50', 4550], ['mechas 1,250 y corte 50', 130000], ['3 panes a 2', 600]]) for (const C of [[], [{ id: 'z', nombre: n }]]) {
    const r = atender(`${n} ${t}`, C).R; assert.equal(r.length, 1, `${n} ${t}`); assert.equal((r[0].cliente?.nombre || r[0].nombre).toLowerCase(), n.toLowerCase(), `${n} ${t} (${C.length})`); assert.equal(r[0].centavos, q, `${n} ${t}`); if (C.length) assert.equal(r[0].cliente?.id, 'z', `${n} ${t}`);
  }
});
