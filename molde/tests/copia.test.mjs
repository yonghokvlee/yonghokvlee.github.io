import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, crear, medidasIniciales } from '../www/js/moldes.js'; import { escribirCopia, juntarCopia, sano } from '../www/js/copia.js';
const uno = (g, i, x = {}) => { const tipo = PRENDAS[g].tipos[0], v = tipo === 'nino' ? 110 : 'M', o = Object.fromEntries(Object.entries(PRENDAS[g].opciones).map(([k, a]) => [k, a[0]])); return { id: 'a' + i, prenda: g, tipo, v, o, m: medidasIniciales(g, tipo, v, o), medidas: [], nombre: 'Ñusta 하준', fecha: 1000 + i, ...x }; };
const leer = b => new TextDecoder().decode(b);
test('la copia vuelve igual y gana el molde más nuevo', () => {
  const L = ORDEN.map((g, i) => uno(g, i)), t = leer(escribirCopia(L)), r = juntarCopia(t, []); assert.equal(r.n, L.length);
  for (const x of L) assert.deepEqual({ ...r.moldes.find(z => z.id === x.id) }, x);
  assert.equal(juntarCopia(t, L).n, 0); const q = juntarCopia(t, [uno(ORDEN[0], 0, { fecha: 9e9, nombre: 'nuevo' })]); assert.equal(q.moldes.find(x => x.id === 'a0').nombre, 'nuevo'); assert.equal(q.moldes.length, L.length);
});
test('un archivo ajeno o dañado no entra', () => {
  for (const t of ['', '{}', '[]', 'null', '{"app":"otra","moldes":[]}']) assert.equal(juntarCopia(t, []), null);
  for (const x of [{ prenda: '__proto__' }, { prenda: 'constructor' }, { id: '"><img src=x>' }, { m: null }, { tipo: 'x' }]) assert.equal(sano(uno('playera', 1, x)), null);
  const s = sano(uno('playera', 1, { foto: 'https://x.y/z.png', tela: { d: '<b>', c: 1 }, m: { pecho: 9999, panza: 'x' }, medidas: ['pecho', 'zz'], aj: { delantero: { e1: [1] } }, extra: 1 }));
  assert.equal(s.foto, undefined); assert.equal(s.tela, undefined); assert.equal(s.aj, undefined); assert.equal(s.extra, undefined); assert.deepEqual(s.medidas, []); assert.ok(crear(s.prenda, s.m, s.o, s).piezas.length);
});
test('lo corregido al probar, el encogimiento y los cambios de líneas también viajan', () => {
  const x = uno('blusa', 1, { fit: { pecho: 2.5 }, enc: [5, 4], mod: 5000 }), t = leer(escribirCopia([x], { costura: 15, ancho: 1400 })), r = juntarCopia(t, []);
  assert.deepEqual({ ...r.moldes[0] }, x); assert.deepEqual(r.aj, { costura: 15, ancho: 1400 }); assert.equal(juntarCopia(t, [x]).n, 0); assert.equal(juntarCopia(t, [{ ...x, mod: 4000 }]).n, 1);
  const m = sano({ ...x, fit: { pecho: 99, zz: 1 }, enc: [50, 1] }); assert.equal(m.fit, undefined); assert.equal(m.enc, undefined);
});
