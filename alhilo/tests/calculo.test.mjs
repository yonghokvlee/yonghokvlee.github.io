import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../www/js/calculo.js';
import { repartir, comprado } from '../www/js/etapas.js';
import * as L from '../www/js/libro.js';
const cerca = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} no está cerca de ${b}`);
const pared = o => C.calcular({ ...C.NUEVO.pared(), ...o });

test('12.5 blocks por m² en pared a la medida', () => {
  for (const [l, a] of [[4, 2.4], [5, 2.4], [6, 2], [10, 3]]) assert.equal(pared({ largo: l, alto: a }).d.neto, l * a * 12.5);
});
test('las piezas cubren justo la pared menos los vanos', () => {
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) {
    const largo = 1 + r() * 14, alto = 0.4 + r() * 4, ancho = 0.5 + r(), al = 0.4 * Math.ceil(r() * 3), v = { x: r() * Math.max(0, largo - ancho), y: 0.2 * Math.floor(r() * 4), ancho: Math.min(ancho, largo), alto: al };
    const p = C.colocar(largo, alto, [v]), area = p.reduce((q, x) => q + x.w * x.h, 0);
    const quita = v.ancho * Math.max(0, Math.min(alto, v.y + v.alto) - v.y);
    cerca(area, largo * alto - quita, 0.15 * v.ancho + 0.03 * alto / 0.2 + 1e-6);
    for (const x of p) assert.ok(x.x >= -1e-9 && x.x + x.w <= largo + 1e-6 && x.w <= 0.4 + 1e-6);
    const c = C.contar(p); assert.ok(c.enteros + c.deCortes + c.medios / 2 >= p.reduce((q, x) => q + x.w, 0) / 0.4 - p.length * 0.02 - 1);
  }
});
test('una puerta quita blocks', () => {
  const v = [{ x: 1, y: 0, ancho: 0.9, alto: 2.1 }];
  assert.ok(pared({ vanos: v }).m.b14 < pared({}).m.b14 - 18);
});
test('comprar medios no cambia el total equivalente', () => {
  const a = pared({}).m, b = pared({ medios: true }).m;
  cerca(a.b14, b.b14 + b.b14m / 2, 1e-9);
});
test('sabieta: 14 cm da unos 12 litros por m²', () => cerca(pared({}).d.sabieta * 1.05 / 9.6, 0.0124, 0.0002));
test('1 m³ de concreto 1:2:2 = 9.8 sacos, 0.55 y 0.55', () => {
  const { m } = C.calcular({ tipo: 'piso', largo: 5, ancho: 2, grueso: 10, mezcla: 'c122', merma: 0 });
  cerca(m.cemento, 9.8, 1e-9); cerca(m.arena, 0.55, 1e-9); cerca(m.piedrin, 0.55, 1e-9);
});
test('1:2:3 cae en el rango publicado de 8 a 9.5 sacos', () => assert.ok(C.MEZCLAS.c123.sacos > 8 && C.MEZCLAS.c123.sacos < 9.5));
test('más arena, menos cemento', () => {
  assert.ok(C.MEZCLAS.c122.sacos > C.MEZCLAS.c123.sacos && C.MEZCLAS.c123.sacos > C.MEZCLAS.c133.sacos);
  assert.ok(C.MEZCLAS.m13.sacos > C.MEZCLAS.m14.sacos && C.MEZCLAS.m14.sacos > C.MEZCLAS.m15.sacos);
});
test('sin hierro puesto por la persona, no se inventa hierro', () => {
  for (const k of ['piso', 'columna']) assert.ok(!Object.keys(C.calcular(C.NUEVO[k]()).m).some(x => /^v\d|alambre/.test(x)));
});
test('columna: 4 varillas de 3 m en 4 columnas y estribos enteros por varilla', () => {
  const { m, d } = C.calcular({ ...C.NUEVO.columna(), varilla: 'v4', varillas: 4, estribo: 'v2', cada: 15 });
  cerca(m.v4, 8, 1e-9); assert.equal(d.estribos, 84); cerca(d.estriboM, 0.65, 1e-9); cerca(m.v2, 84 / 9, 1e-9);
});
test('un quintal de 3/8 son 13 a 14 varillas de 6 m', () => cerca(C.QUINTAL_KG / (0.56 * 6), 13.5, 0.05));
test('la lista junta antes de redondear', () => {
  const t = C.NUEVO.pared(); const uno = C.juntar([t]).cemento;
  cerca(C.juntar([t, t, { ...t, veces: 2 }]).cemento, uno * 4, 1e-9);
  assert.equal(C.comprar('arena', 0.13), 0.5); assert.equal(C.comprar('arena', 0.5), 0.5); assert.equal(C.comprar('b14', 150.00000001), 150); assert.equal(C.comprar('b14', 150.2), 151);
});
test('nada sale negativo ni infinito', () => {
  for (const k of Object.keys(C.NUEVO)) for (const n of [0.1, 1, 60]) {
    const t = { ...C.NUEVO[k](), largo: n }; for (const v of Object.values(C.calcular(t).m)) assert.ok(v >= 0 && Number.isFinite(v));
  }
});
test('las láminas cubren la caída con traslape sin desperdiciar un largo entero', () => {
  for (let c = 0.5; c <= 20; c += 0.13) {
    const l = C.laminas(c), cubre = l.reduce((a, p) => a + p * C.PIE, 0) - (l.length - 1) * C.TRASLAPE;
    assert.ok(cubre >= c - 0.0062 && l.every(p => C.PIES.includes(p)), `${c}: ${l}`); if (c > 1.9) assert.ok(cubre - c < 0.62, `${c}: ${l} sobra ${cubre - c}`);
  }
  const { m, d } = C.calcular(C.NUEVO.techo()); assert.equal(m.l12, 8); assert.equal(d.apoyos, 5);
});
test('todos los textos están en tres idiomas y con los mismos huecos', async () => {
  globalThis.document = { documentElement: {} }; const { textos } = await import('../www/js/i18n.js');
  for (const [k, v] of Object.entries(textos)) { assert.equal(v.length, 3, k); const h = v.map(x => [...new Set(x.match(/\{\d\}/g))].sort().join()); assert.ok(h.every(x => x === h[0]), k); }
});

test('el saco de otro peso cambia los sacos, no el cemento', () => {
  const pared = { ...C.NUEVO.pared(), largo: 20 }, kg = [42.5, 50, 25].map(s => { C.ponerSaco(s); return [C.calcular(pared).m.cemento * s, C.tanda('c122', 1).arena / s]; });
  C.ponerSaco(42.5);
  for (const [k, a] of kg) { assert.ok(Math.abs(k - kg[0][0]) < 1e-9); assert.ok(Math.abs(a - kg[0][1]) < 1e-9); }
});

test('el cuarto: blocks, piso y techo cuadran con la cuenta a mano', () => {
  for (const [largo, ancho, alto] of [[4, 3, 2.4], [6, 4, 2.6], [10, 8, 3], [2.4, 2.4, 2.2]]) {
    const j = { ...C.NUEVO.cuarto(), largo, ancho, alto, techo: false, bajo: 0 }, { m } = C.calcular(j), area = 2 * (largo + ancho - 0.28) * alto - 0.9 * 2.1 - 1.2;
    assert.ok(Math.abs(m.b14 - area * 12.5 * 1.05) < area * 12.5 * 0.05 + 12, `${largo}: ${m.b14} y a mano ${area * 13.125}`);
    cerca(m.piedrin, C.calcular({ ...C.NUEVO.piso(), largo: largo - 0.28, ancho: ancho - 0.28, grueso: 8, mezcla: 'c123' }).m.piedrin, 1e-9);
  }
  const con = C.calcular(C.NUEVO.cuarto()).m, sin = C.calcular({ ...C.NUEVO.cuarto(), techo: false }).m; assert.ok(con.b14 > sin.b14, 'el techo inclinado pide pared más alta atrás'); assert.ok(!sin.tornillo && con.tornillo > 0);
});
test('las puertas y ventanas del cuarto no se enciman y caben en su pared', async () => {
  const K = await import('../www/js/cuarto.js');
  for (const largo of [2, 4, 12]) for (let p = 0; p < 5; p++) for (let v = 0; v < 6; v++) { const j = { ...C.NUEVO.cuarto(), largo, puertas: p, ventanas: v }, en = K.vanos(j); for (const [l, ls] of Object.entries(en)) ls.forEach((q, i) => { const tope = 'ac'.includes(l) ? j.largo : j.ancho - 0.28; assert.ok(q.x >= 0 && q.x + q.ancho <= tope + 0.01 && (!i || q.x >= ls[i - 1].x + ls[i - 1].ancho)); }); }
});
test('hierro de columna: de una varilla salen tramos enteros; la solera va corrida', () => {
  const c = { ...C.NUEVO.columna(), largo: 2.4, piezas: 4, varilla: 'v4', varillas: 4 };
  cerca(C.calcular(c).m.v4, 8, 1e-9); cerca(C.calcular({ ...c, que: 'solera', piezas: 1, largo: 12 }).m.v4, 4 * 12 * 1.07 / 6, 1e-9); cerca(C.calcular({ ...c, largo: 7 }).m.v4, 16 * 7 * 1.07 / 6, 1e-9);
});
test('piso 4 × 4 a cada 20 cm: 42 varillas enteras, porque de cada una sale un solo tramo de 4 m', () => {
  cerca(C.calcular({ ...C.NUEVO.piso(), largo: 4, ancho: 4, varilla: 'v3', cada: 20 }).m.v3, 42, 1e-9);
  cerca(C.calcular({ ...C.NUEVO.piso(), largo: 3, ancho: 3, varilla: 'v3', cada: 20 }).m.v3, 16, 1e-9);
});
test('costaneras: una fila por apoyo, en piezas de 6 m', () => {
  cerca(C.calcular({ ...C.NUEVO.techo(), largo: 4.6, ancho: 3.6 }).m.costanera, 5, 1e-9); cerca(C.calcular({ ...C.NUEVO.techo(), largo: 3, ancho: 3.6 }).m.costanera, 3, 1e-9); cerca(C.calcular({ ...C.NUEVO.techo(), largo: 12, ancho: 3.6 }).m.costanera, 5 * 2 * 1.07, 1e-9);
});
test('un campo vacío no inventa medidas; 1,250 es mil doscientos cincuenta en precios', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8'), leer = new Function(src.match(/export (function leer[\s\S]*?\n})/)[1] + '; return leer;')();
  for (const x of ['', 'abc', '-3']) assert.equal(leer(x, 'largo'), null); assert.equal(leer('1,250', '').v, 1250); assert.equal(leer('1.250,50', '').v, 1250.5); assert.equal(leer('3,5', 'largo').v, 3.5); assert.deepEqual(leer('250', 'largo'), { v: 2.5, cm: true });
  for (const [x, v] of [['3 1/2', 3.5], ['3½', 3.5], ['3 y medio', 3.5], ['3 and a half', 3.5], ['3 반', 3.5], ['3.5 m', 3.5], ['3 metros', 3], ['350 cm', 3.5], ['3.', 3], ['.5', 0.5], ['0', 0]]) assert.equal(leer(x, 'largo')?.v, v, x);
  for (const [x, v] of [['1,234.50', 1234.5], ['1.234,50', 1234.5], ['1.234.567', 1234567], ['1 250', 1250], ['Q45,50', 45.5], ['45.50', 45.5], ['0.125', 0.125]]) assert.equal(leer(x, '').v, v, x);
  for (const x of ['3x4', '1/0', '3 4', 'dos']) assert.equal(leer(x, 'largo'), null, x);
});

test('cimiento: el eslabón recto mide el ancho menos el recubrimiento y el cerrado da la vuelta', () => {
  const c = { ...C.NUEVO.columna(), que: 'cimiento', a: 40, b: 20, largo: 18, piezas: 1, estribo: 'v3', cada: 20 };
  const recto = C.calcular(c), cerrado = C.calcular({ ...c, forma: 'cerrado' });
  assert.equal(recto.d.estribos, 91); cerca(recto.d.estriboM, 0.35, 1e-9); cerca(recto.m.v3, 91 / 17, 1e-9);
  cerca(cerrado.d.estriboM, 1.15, 1e-9); assert.ok(cerrado.m.v3 > recto.m.v3);
});

test('hiladas bajo el piso: suman el contorno completo, sin puertas', () => {
  const j = { ...C.NUEVO.cuarto(), bajo: 0 }, a = C.calcular(j), b = C.calcular({ ...j, bajo: 3 });
  cerca(b.m.b14 - a.m.b14, 2 * (4 + 3 - 0.28) / 0.4 * 3 * 1.05, 0.02 * a.m.b14); assert.ok(b.d.cemento.paredes > a.d.cemento.paredes); assert.equal(C.calcular({ ...j, bajo: 0 }).m.cemento, a.m.cemento);
  const p = C.NUEVO.pared(); cerca(C.calcular({ ...p, bajo: 2 }).m.b14 - C.calcular(p).m.b14, 2 * 10 * 1.05, 1e-6);
});
test('traslape: solo cuenta en los empalmes de 6 m y al pie de la columna', () => {
  const s = { ...C.NUEVO.columna(), que: 'solera', largo: 22, piezas: 1, varilla: 'v3', varillas: 4 };
  cerca(C.calcular({ ...s, traslape: 40 }).m.v3, 88 * 1.07 / 5.6, 1e-9); cerca(C.calcular(s).m.v3, 88 * 1.07 / 6, 1e-9); assert.equal(C.calcular({ ...s, largo: 5, traslape: 40 }).m.v3, C.calcular({ ...s, largo: 5 }).m.v3);
  const c = { ...C.NUEVO.columna(), largo: 2.85, piezas: 4, varilla: 'v4', varillas: 4 }; cerca(C.calcular(c).m.v4, 8, 1e-9); cerca(C.calcular({ ...c, traslape: 40 }).m.v4, 16, 1e-9);
});
test('columnas: una en cada esquina y nunca a más de 2 m entre ejes', async () => {
  const K = await import('../www/js/cuarto.js'), n = (largo, ancho) => K.columnas({ largo, ancho });
  assert.equal(n(2, 2), 4); assert.equal(n(4, 3), 8); assert.equal(n(6, 4), 10); assert.equal(n(4.1, 3), 10);
});
test('los eslabones del cimiento se cortan de lo que sobra de las columnas, sin quedar cortos', () => {
  const col = { ...C.NUEVO.columna(), a: 15, b: 15, largo: 3.45, piezas: 8, varilla: 'v3', varillas: 4, traslape: 40 }, cim = { ...C.NUEVO.columna(), que: 'cimiento', a: 40, b: 20, largo: 14, piezas: 1, estribo: 'v3', cada: 20 };
  cerca(C.juntar([col, cim]).v3, 32, 1e-9); assert.ok(C.juntar([{ ...col, piezas: 1 }, cim]).v3 > 4 + 71 / 17 - 25 / 17); cerca(C.juntar([cim]).v3, 71 / 17, 1e-9);
});

test('las etapas suman lo mismo que la lista completa', () => {
  let z = 7; const azar = (a, b) => { z = (z * 16807) % 2147483647; return a + (b - a) * z / 2147483647; };
  for (let i = 0; i < 300; i++) {
    const xs = [{ ...C.NUEVO.cuarto(), largo: azar(2, 9), ancho: azar(2, 7), alto: azar(2, 3.2), bajo: Math.floor(azar(0, 5)), techo: azar(0, 1) > 0.3, piso: azar(0, 1) > 0.3, repello: azar(0, 1) > 0.5, ceramica: azar(0, 1) > 0.5, veces: 1 + Math.floor(azar(0, 3)) }];
    for (const que of ['cimiento', 'columna', 'solera']) if (azar(0, 1) > 0.3) xs.push({ ...C.NUEVO.columna(), que, largo: azar(2, 20), piezas: 1 + Math.floor(azar(0, 9)), varilla: 'v3', varillas: 4, estribo: que === 'cimiento' ? 'v3' : 'v2', cada: 20, traslape: 40, forma: 'recto' });
    const m = C.juntar(xs); for (const [id, q] of [['b14', azar(0, 60)], ['cemento', azar(0, 2)], ['arena', azar(0, 0.4)]]) m[id] = Math.max(0.01, m[id] - q);
    const pide = repartir(xs, m);
    for (const id of C.ORDEN) { const de = Object.values(pide).map(e => e[id] || 0); assert.ok(de.every(n => n >= 0)); const s = de.reduce((a, n) => a + n, 0), n = m[id] ? C.comprar(id, m[id]) : 0; assert.ok(s >= n - 0.02 && s <= n + (['cemento', 'arena', 'piedrin'].includes(id) ? de.length : 0.02), `${i} ${id}`); }
  }
});
test('el hierro de las columnas se compra con el cimiento', () => {
  const col = { ...C.NUEVO.columna(), varilla: 'v3', varillas: 4, estribo: 'v2', cada: 15 }, cim = { ...C.NUEVO.columna(), que: 'cimiento', varilla: '', estribo: '' };
  const con = [C.NUEVO.cuarto(), col, cim], sin = [{ ...C.NUEVO.cuarto(), bajo: 0 }, col];
  assert.ok(repartir(con, C.juntar(con)).base.v3 > 0); assert.ok(!repartir(sin, C.juntar(sin)).base?.v3);
});

test('lo comprado por partes llena cada etapa y lo que sobra sirve para la siguiente', () => {
  const pide = { base: { cemento: 14, b14: 107 }, paredes: { cemento: 18, b14: 309 }, piso: { cemento: 8 } };
  assert.deepEqual(comprado([{ et: 'base', id: 'cemento', n: 10 }], pide).base, { cemento: 10 });
  assert.deepEqual(comprado([{ id: 'cemento', n: 20 }], pide), { base: { cemento: 14 }, paredes: { cemento: 6 }, piso: {} });
  assert.deepEqual(comprado([{ et: 'base', id: 'cemento', n: 18 }], pide), { base: { cemento: 14 }, paredes: { cemento: 4 }, piso: {} });
  assert.deepEqual(comprado([{ et: 'piso', id: 'cemento', n: 8 }, { id: 'cemento', n: 5 }, { et: 'base', id: '', n: 1, p: 90 }], pide), { base: { cemento: 5 }, paredes: {}, piso: { cemento: 8 } });
});

test('el libro: marcar y desmarcar no toca los recibos', () => {
  const cs = [{ k: 'parte', et: 'base', xs: [{ id: 'v3', n: 40, p: 41 }] }, { k: 'etapa', et: 'base', pago: 5000, xs: [{ id: 'cemento', n: 14, kg: 42.5 }, { id: 'arena', n: 1 }] }];
  const con = [...cs, { k: 'marca', et: '', xs: [{ id: 'v3', n: 16, et: 'base' }, { id: 'v3', n: 35, et: 'paredes' }] }];
  assert.deepEqual(L.desmarcar(con, 'v3'), cs); assert.equal(L.desmarcar(cs, 'v3'), cs); assert.equal(L.desmarcar(cs, 'cemento'), cs);
  L.ponerPrecio(cs, 'cemento', 90); L.ponerPrecio(cs, 'v3', 50); assert.equal(L.gasto(cs), 6640); assert.equal(cs.filter(L.sinValor).length, 0);
  assert.equal(L.reunir(L.cosas(cs, 25)).cemento, 23.8); assert.equal(L.reunir(L.cosas(cs, 42.5)).cemento, 14);
});
test('el libro abre lo que se guardó con la forma de antes', () => {
  assert.deepEqual(L.alDia({ comprado: { cemento: 5 } }), [{ f: undefined, k: 'parte', et: '', xs: [{ id: 'cemento', n: 5, et: '' }] }]);
  assert.equal(L.gasto(L.alDia({ compras: [{ et: 'base', id: 'b14', n: 10, p: 5 }, { id: '', n: 1, p: 90 }] })), 50);
});

test('un cuarto pegado a una pared ya hecha no cuenta esa pared', async () => {
  const { NUEVO_CUARTO, calcularCuarto, contorno, columnas } = await import('../www/js/cuarto.js');
  for (const lado of ['largo', 'ancho']) {
    const j = { ...NUEVO_CUARTO(), puertas: 0, ventanas: 0, techo: false, piso: false }, solo = calcularCuarto(j), p = calcularCuarto({ ...j, pegado: lado }), falta = (solo.d.area - p.d.area) / solo.d.area, esperado = j[lado] / (2 * (j.largo + j.ancho));
    assert.ok(Math.abs(falta - esperado) < 0.04, `${lado}: ${falta} y ${esperado}`);
    assert.ok(p.m.b14 < solo.m.b14 && p.m.cemento < solo.m.cemento);
    assert.equal(contorno({ ...j, pegado: lado }), 14 - j[lado]);
    assert.ok(columnas({ ...j, pegado: lado }) >= 4 && columnas({ ...j, pegado: lado }) <= columnas(j));
  }
});
