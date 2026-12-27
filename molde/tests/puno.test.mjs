import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, medidasIniciales, COSTURAS, TALLAS } from '../www/js/moldes.js';
import { largo } from '../www/js/geom.js';
const op = { mangas: 'larga' }, casos = [...[80, 95, 110, 130, 150, 160].map(v => ['nino', v]), ...['mujer', 'hombre'].flatMap(t => TALLAS.map(v => [t, v]))];
test('puño de camisa: la manga con los pliegues doblados mide lo mismo que el puño', () => {
  for (const [tipo, v] of casos) for (const mc of COSTURAS) {
    const m = medidasIniciales('camisa', tipo, v, op), r = crear('camisa', m, op, { tipo, v }, mc), M = r.piezas.find(p => p.id === 'manga'), q = r.rects.find(x => x.id === 'punoCamisa'), id = `${tipo} ${v} ${mc}`;
    const pl = M.marcas.filter(k => k.t === 'pliegue').map(k => k.p[1][0]), dobla = pl.reduce((a, x, i) => a + (i % 2 ? pl[i - 1] - x : 0), 0), ruedo = 2 * largo(M.lados.find(l => l.n === 'ruedo').p);
    assert.ok(Math.abs(ruedo - dobla - (q.w - 2 * mc)) < 4.1, `${id}: manga ${ruedo - dobla}, puño ${q.w - 2 * mc}`);
    assert.ok(Math.min(...pl, 99) > 0, id + ' un pliegue pasa del doblez'); const [a, b] = M.marcas.find(k => k.t === 'abertura').p; assert.ok(b[1] - a[1] >= 35, id + ' abertura ' + (b[1] - a[1]));
    const lar = Math.max(...M.costura.map(z => z[1])) + q.h / 2 - mc; assert.ok(Math.abs(lar - m.manga * 10) < 0.6, `${id} largo ${lar} ${m.manga}`);
    assert.ok(q.w - 2 * mc - 20 > m.pecho * 10 * 0.17, id + ' puño angosto');
  }
});
test('la playera de adulto de poco pecho deja pasar la cabeza', () => {
  for (const pecho of [74, 80, 86]) { const m = { ...medidasIniciales('playera', 'mujer', 'S', { ajuste: 'normal', mangas: 'corta' }), pecho }, r = crear('playera', m, { ajuste: 'normal', mangas: 'corta' }, { tipo: 'mujer', v: 'S' }); assert.ok((r.rects[0].w - 2 * r.mc) * 1.42 >= 560, String(pecho)); }
});
import { aplicar, cambioContorno, asas } from '../www/js/ajuste.js';
import { rectPieza } from '../www/js/moldes.js';
import { dxf } from '../www/js/dxf.js';
test('tiras: el bies tapa su costura y la tira cubre toda la abertura, con cualquier costura', () => {
  for (const mc of COSTURAS) { const b = crear('blusa', medidasIniciales('blusa', 'mujer', 'M', { mangas: 'sin' }), { mangas: 'sin' }, { tipo: 'mujer', v: 'M' }, mc); for (const q of b.rects.filter(x => x.nota === 'bies')) { assert.ok(q.h / 2 - mc >= 8, `${q.id} ${mc}`); if (mc) assert.equal(Math.min(...rectPieza(q, mc).costura.map(z => z[1])), mc); }
    const c = crear('camisa', medidasIniciales('camisa', 'hombre', 'M', op), op, { tipo: 'hombre', v: 'M' }, mc), [a, z] = c.piezas.find(p => p.id === 'manga').marcas.find(k => k.t === 'abertura').p; assert.ok(c.rects.find(x => x.id === 'tiraAbertura').w >= 2 * (z[1] - a[1] + mc)); }
});
test('avisa cuando una corrección angosta la prenda, y la manga del DXF sale en par', () => {
  const o = { forro: 'sinForro' }, r = crear('pantalonVestir', medidasIniciales('pantalonVestir', 'hombre', 'XL', o), o, { tipo: 'hombre', v: 'XL' }), F = r.piezas.find(p => p.id === 'delantero'), cx = (F.caja.x0 + F.caja.x1) / 2;
  assert.equal(cambioContorno(r, r), 0); const cs = F.lados.find(l => l.n === 'costado').p.map(q => q[1]), a = asas(F).filter(z => z.id[0] === 'e' && Math.abs(z.q[0] - F.lados.find(l => l.n === 'costado').p.reduce((m, q) => q[1] < m[1] ? q : m)[0]) < 1 && z.q[1] <= Math.min(...cs) + 1)[0], s = Math.sign(cx - a.q[0]);
  const menos = cambioContorno(r, aplicar(r, { delantero: { [a.id]: [s * 50, 0] } })), mas = cambioContorno(r, aplicar(r, { delantero: { [a.id]: [-s * 50, 0] } })); assert.ok(menos < -40, String(menos)); assert.ok(mas > -5, String(mas));
  const c = crear('camisa', medidasIniciales('camisa', 'hombre', 'M', op), op, { tipo: 'hombre', v: 'M' }), t = dxf([{ talla: 'M', r: c }], id => id, 'camisa'), z = new TextDecoder().decode(t).replace(/\r/g, ''); const k = z.indexOf('Description: manga'); assert.ok(k > 0); assert.match(z.slice(k, k + 900), /Quantity: 1,1/);
});
