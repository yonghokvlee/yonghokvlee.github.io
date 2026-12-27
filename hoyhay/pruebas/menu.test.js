import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PLATOS } from '../www/js/platos.js';
import { CONOCIDAS, CON_FOTO, adivinar, entender, partir, propio, puestoDe } from '../www/js/conocidas.js';
import { ING } from '../www/js/ingredientes.js';
import { T } from '../www/js/textos.js';
import { CREDITOS } from '../www/js/creditos.js';
import { rotar, tres, semana, sumar, clave, hace, paraComprar, cantidad, necesita, conAgua } from '../www/js/menu.js';

const hoy = new Date(2026, 11, 28, 12);
const casas = Array.from({ length: 30 }, (_, k) => { // treinta casas, de 4 a 18 comidas cada una
  const todas = [...CON_FOTO, ...CONOCIDAS], l = [];
  for (let n = 0; l.length < 4 + (k % 15); n++) { const x = todas[(k * 7 + n * 11 + n * n) % todas.length]; if (!l.includes(x)) l.push(x); if (n > 400) break; }
  return l;
});

test('cada plato está completo en los tres idiomas', () => {
  for (const [id, p] of Object.entries(PLATOS)) {
    assert.equal(p.n.length, 3, id);
    assert.ok(p.i.every(([x]) => ING[x]?.length === 6), id);
    if (!p.i.length || p.dias) continue; // se compra hecho
    assert.ok(p.p.length >= 3 && p.p.every((x) => x.length === 3 && x.every(Boolean)), id);
    if (!CONOCIDAS.includes(id)) assert.ok(existsSync(new URL(`../www/fotos/${id}.jpg`, import.meta.url)) && CREDITOS[id]?.autor, id);
  }
});

test('los tres idiomas tienen los mismos textos', () => {
  const k = (o) => Object.keys(o).sort().join();
  assert.equal(k(T.es), k(T.en)); assert.equal(k(T.es), k(T.ko));
});

test('ocho semanas en treinta casas: no se repite plato en tres días y salen todas sus comidas', () => {
  casas.forEach((comidas, c) => {
    const diario = {};
    for (let k = 0; k < 56; k++) { const f = sumar(hoy, k); diario[clave(f)] = rotar({ fecha: f, comidas, diario })[0]; }
    const l = Object.values(diario);
    l.forEach((x, k) => assert.ok(!l.slice(k + 1, k + 3).includes(x), `casa ${c}, día ${k}: ${x}`));
    const nunca = comidas.filter((x) => !l.includes(x) && PLATOS[x].g !== 'fuera');
    assert.deepEqual(nunca, [], `casa ${c}`);
  });
});

test('siempre hay tres opciones distintas, la primera es de la casa', () => {
  for (const comidas of casas) {
    const nuevas = CON_FOTO.filter((x) => !comidas.includes(x)), l = tres({ fecha: hoy, comidas, nuevas, diario: {} });
    assert.equal(new Set(l).size, 3); assert.ok(comidas.includes(l[0]) && comidas.includes(l[1]) && nuevas.includes(l[2]));
  }
});

test('si ayer hubo pollo, la primera opción no es pollo', () => {
  const comidas = ['pollo_frito', 'jocon', 'caldo_res', 'espagueti', 'sopa_frijol'];
  for (let k = 0; k < 7; k++) { const f = sumar(hoy, k); assert.notEqual(PLATOS[tres({ fecha: f, comidas, nuevas: [], diario: { [clave(sumar(f, -1))]: 'pollo_frito' } })[0]].g, 'pollo'); }
});

test('la semana respeta lo decidido y al decidirla no cambia', () => {
  const comidas = casas[9], d = clave(sumar(hoy, 3)), a = semana({ desde: hoy, comidas, diario: { [d]: comidas[2] } });
  assert.equal(a[d], comidas[2]);
  assert.deepEqual(semana({ desde: hoy, comidas, diario: a }), a);
});

test('en una semana no hay plato repetido, aunque la casa tenga solo cuatro, y siempre va una para probar', () => {
  for (const comidas of [casas[0], casas[4], casas[14]]) for (let k = 0; k < 7; k++) {
    const nuevas = CON_FOTO.filter((x) => !comidas.includes(x)), l = Object.values(semana({ desde: sumar(hoy, k), comidas, nuevas, diario: {} }));
    assert.equal(new Set(l).size, 7); assert.ok(l.some((x) => nuevas.includes(x)));
  }
});

test('lo que no quisieron baja, y entre semana en la tarde no salen platos de más de una hora', () => {
  const comidas = casas[14], [primera] = rotar({ fecha: hoy, comidas, diario: {} });
  assert.notEqual(rotar({ fecha: hoy, comidas, diario: {}, pasadas: { [primera]: 2 } })[0], primera);
  assert.ok(PLATOS[rotar({ fecha: hoy, comidas: ['caldo_res', 'hilachas', 'pepian', 'bistec'], diario: {}, tarde: true })[0]].t <= 60);
});

test('los días sin comer algo se cuentan hacia atrás, no con lo que viene', () => {
  const diario = { '2026-12-20': 'jocon', '2026-12-30': 'jocon' };
  assert.equal(hace('jocon', '2026-12-28', diario), 8); assert.equal(hace('pepian', '2026-12-28', diario), null);
});

test('los paches salen los jueves', () => {
  assert.equal(rotar({ fecha: new Date(2026, 11, 31, 12), comidas: [...casas[8], 'paches'], diario: {} })[0], 'paches');
});

test('el nombre dice de qué es', () => {
  assert.equal(adivinar('Pollo de mi suegra'), 'pollo'); assert.equal(adivinar('Lomo relleno'), 'cerdo'); assert.equal(adivinar('Lo del sábado'), 'otro');
});

test('las cantidades se pueden comprar', () => {
  assert.equal(cantidad('huevo', 1, undefined, 2), 1);
  assert.deepEqual(paraComprar({ id: 'ajo', q: 13, u: 'd' }), { q: 2, u: 'z', rinde: 20 });
  assert.equal(necesita([{ id: 'jocon' }, { id: 'pollo_frito', fuera: ['pollo'] }], 4).pollo.q, 2.5);
});

test('lo que escriben con cantidad se suma con lo demás; lo que no se entiende se deja igual', () => {
  assert.deepEqual(entender('2 libras de pollo'), ['pollo', 2, 'lb']); assert.deepEqual(entender('3 tomates'), ['tomate', 3, undefined]);
  assert.deepEqual(entender('2 libras de tomate'), ['tomate', 9, undefined]); assert.deepEqual(entender('쌀 1.5컵'), ['arroz', 1.5, 't']); assert.equal(entender('loroco'), null); assert.equal(entender('2 bolsas de loroco'), null);
});

test('con huevos en casa sale su huevo con chorizo, y "sin carne" no trae carne', () => {
  assert.deepEqual(rotar({ fecha: hoy, comidas: ['huevo_chorizo', 'pollo_frito'], diario: {}, g: 'huevo' }), ['huevo_chorizo']);
  assert.ok(rotar({ fecha: hoy, comidas: CON_FOTO, diario: {}, g: 'sin' }).every((id) => !['pollo', 'pechuga', 'res', 'hueso', 'falda', 'bistec', 'molida', 'chorizo', 'mojarra'].some((x) => PLATOS[id].i.some((y) => y[0] === x))));
});
test('lo que escriben a mano: comas, quebrados y cantidad al final', () => {
  assert.deepEqual(partir('1,5 libras de pollo, 1 1/2 tazas de crema; tomates 4'), ['1.5 libras de pollo', '1 1/2 tazas de crema', 'tomates 4']);
  assert.deepEqual(partir('1,234.50 libras de arroz'), ['1234.50 libras de arroz']);
  assert.deepEqual(entender('1 1/2 tazas de crema'), ['crema', 1.5, 't']); assert.deepEqual(entender('½ libra de queso'), ['queso', .5, 'lb']); assert.deepEqual(entender('tomates 4'), ['tomate', 4, undefined]);
});
test('el agua de los pasos cambia con las personas', () => {
  const n = (x) => String(x);
  assert.equal(conAgua('con 3 litros de agua', 1, n), 'con 1 litro de agua'); assert.equal(conAgua('con media taza de agua', 8, n), 'con 1 taza de agua');
  assert.equal(conAgua('2 litros y medio de agua', 8, n), '5 litros de agua'); assert.equal(conAgua('물 반 컵을', 8, n), '물 1컵을'); assert.equal(conAgua('half a cup of water', 8, n), '1 cup of water');
});

test('lo que escriben con medidas de cada idioma se suma, y "y" separa dos cosas', () => {
  assert.deepEqual(entender('간장 3큰술'), ['soya', 3, 'c']); assert.deepEqual(entender('쌀 1컵반'), ['arroz', 1.5, 't']); assert.deepEqual(entender('양파 반개'), ['cebolla', .5, undefined]); assert.deepEqual(entender('달걀 1판'), ['huevo', 30, undefined]);
  assert.deepEqual(entender('1 docena de huevos'), ['huevo', 12, undefined]); assert.deepEqual(entender('3 cucharadas salsa de soya'), ['soya', 3, 'c']);
  assert.deepEqual(partir('miltomate y 3 güisquiles, 1 libra y 1/2 de queso, sal y pimienta'), ['miltomate', '3 güisquiles', '1 libra y 1/2 de queso', 'sal y pimienta']);
});

test('tres cosas con "y", medidas que no se suman y gramos exactos', () => {
  assert.deepEqual(partir('papas y cebolla y culantro, leche y crema, 감자와 양파, 사과 2개, 양파 0개'), ['papas', 'cebolla', 'culantro', 'leche', 'crema', '감자', '양파', '사과 2개']);
  assert.equal(entender('huevos 1 carton'), null); assert.equal(entender('육수 2리터'), null);
  assert.equal(Math.round(cantidad(...entender('소고기 500g').slice(0, 3), 4, true) * 450), 500); assert.equal(Math.round(cantidad(...entender('닭고기 1kg').slice(0, 3), 8, true) * 450), 2000);
});

test('"nada" no es algo que comprar, y cada cosa va en su puesto', () => {
  assert.deepEqual(partir('repollo y mayonesa, sal y pimienta'), ['repollo', 'mayonesa', 'sal y pimienta']);
  assert.deepEqual(partir('2 libras de frijol negro, y hueso, 1 jabon y aseite'), ['2 libras de frijol negro', 'hueso', '1 jabon', 'aseite']);
  assert.equal(puestoDe('platano verde'), 'm'); assert.equal(puestoDe('2 latas de frutas'), 't');
  propio({ id: 'sx', n: 'Pizza', g: 'fuera', compra: ['nada'] }); assert.equal(PLATOS.sx.compra.length, 0); assert.ok(PLATOS.sx.nada); delete PLATOS.sx;
});
