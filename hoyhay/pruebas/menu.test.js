import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PLATOS } from '../www/js/platos.js';
import { ING, CASA } from '../www/js/ingredientes.js';
import { T } from '../www/js/textos.js';
import { CREDITOS } from '../www/js/creditos.js';
import { ordenar, semana, sumar, clave, faltan, usados, paraComprar, cantidad, necesita } from '../www/js/menu.js';

const hoy = new Date(2026, 11, 28, 12);

test('cada plato está completo en los tres idiomas y tiene foto con crédito', () => {
  for (const [id, p] of Object.entries(PLATOS)) {
    assert.equal(p.n.length, 3, id);
    assert.ok(p.p.length >= 3 && p.p.every((x) => x.length === 3 && x.every(Boolean)), id);
    assert.ok(p.i.every(([x]) => ING[x]?.length === 6), id);
    assert.ok(existsSync(new URL(`../www/fotos/${id}.jpg`, import.meta.url)), id);
    assert.ok(CREDITOS[id]?.autor && CREDITOS[id].url, id);
  }
});

test('los tres idiomas tienen los mismos textos', () => {
  const k = (o) => Object.keys(o).sort().join();
  assert.equal(k(T.es), k(T.en)); assert.equal(k(T.es), k(T.ko));
});

test('con un solo ingrediente siempre sale algo que lo usa', () => {
  for (const x of CASA) {
    assert.ok('dan'.split('').some((c) => ordenar({ fecha: hoy, comida: c, casa: [x] }).some((id, k) => k === 0 && usados(id, [x]).length)), x);
  }
});

test('con huevos y papas no manda a comprar pollo', () => {
  const [id] = ordenar({ fecha: hoy, comida: 'a', casa: ['huevo', 'papa'] });
  assert.ok(!faltan(id, ['huevo', 'papa']).includes('pollo'), id);
});

test('en ocho semanas ninguna semana repite plato ni dos días seguidos lo mismo', () => {
  let recientes = [], todos = new Set();
  for (let s = 0; s < 8; s++) {
    const l = Object.values(semana({ desde: sumar(hoy, s * 7), recientes }));
    assert.equal(new Set(l).size, 7, l.join());
    l.slice(1).forEach((id, k) => assert.notEqual(PLATOS[id].g, PLATOS[l[k]].g, l.join()));
    recientes = l; l.forEach((x) => todos.add(x));
  }
  assert.ok(todos.size >= 16, `solo ${todos.size} platos distintos`);
});

test('el plan ya elegido no cambia al abrir otra vez', () => {
  const a = semana({ desde: hoy });
  assert.deepEqual(semana({ desde: hoy, plan: a }), a);
  assert.equal(Object.keys(a)[0], clave(hoy));
});

test('con lo mismo en casa, tres días seguidos dan tres ideas distintas', () => {
  for (const c of 'dan') {
    const vistos = [];
    for (let k = 0; k < 3; k++) vistos.push(ordenar({ fecha: sumar(hoy, k), comida: c, casa: ['huevo', 'frijol', 'tortilla'], vistos: [...vistos] })[0]);
    assert.equal(new Set(vistos).size, 3, c + vistos);
  }
});

test('las cantidades se pueden comprar', () => {
  assert.equal(cantidad('huevo', 6, undefined, 1), 2);
  assert.equal(cantidad('pollo', 2, 'lb', 6), 3);
});

test('la lista habla como en la tienda', () => {
  assert.deepEqual(paraComprar({ id: 'arroz', q: 4, u: 't' }), { q: 2, u: 'lb', rinde: 4.5 });
  assert.deepEqual(paraComprar({ id: 'ajo', q: 11, u: 'd' }), { q: 2, u: 'z', rinde: 20 });
});

test('cada ingrediente se mide siempre igual, para poder sumarlo', () => {
  const u = {};
  for (const p of Object.values(PLATOS)) for (const [x, , m] of p.i) { u[x] ??= String(m); assert.equal(u[x], String(m), x); }
});

test('la suma se redondea al final, no plato por plato', () => {
  const n = necesita([{ id: 'enchiladas' }, { id: 'chao_mein' }], 4);
  assert.equal(n.repollo.q, .5);
  assert.equal(necesita([{ id: 'enchiladas', fuera: ['repollo'] }], 4).repollo.q, 0);
});
