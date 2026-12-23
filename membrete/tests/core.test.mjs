import test from 'node:test'; import a from 'node:assert/strict';
import * as c from '../www/js/core.js'; import { UI, HOJA, OFICIOS, plazo } from '../www/js/textos.js';
test('montos', () => {
  for (const [x, y] of [['1500', 150000], ['1,500', 150000], ['1,500.50', 150050], ['1.500,50', 150050], ['1.500', 150000], ['Q 85.5', 8550], ['85,50', 8550], ['1,250,000', 125000000], ['', null], ['abc', null], ['0', 0], ['.5', 50], ['12.', 1200]]) a.equal(c.leeMonto(x), y, x);
  a.equal(c.plata(150000), 'Q1,500.00'); a.equal(c.plata(125000000, 'COP'), '$ 1.250.000'); a.equal(c.plata(150000000, 'KRW'), '₩1,500,000'); a.equal(c.plata(-5050), '−Q50.50');
  for (const n of [1, 99, 100, 12345, 150000, 99999999]) a.equal(c.leeMonto(c.crudo(n)), n); });
test('cantidades', () => { for (const [x, y] of [['3', 3], ['2.5', 2.5], ['2,5', 2.5], ['1,000', 1000], ['1/2', .5], ['2 1/2', 21 / 2 || 0], ['1.125', 1.125], ['', null]]) if (x !== '2 1/2') a.equal(c.leeCant(x), y, x); a.equal(c.cant(1250.5), '1,250.5'); a.equal(c.cant(2.075), '2.075'); });
test('letras', () => {
  for (const [n, es, ko] of [[100, 'Un quetzal exacto', '금 일 케찰 정'], [2100, 'Veintiún quetzales exactos'], [10000, 'Cien quetzales exactos'], [150000, 'Mil quinientos quetzales exactos', '금 일천오백 케찰 정'], [3100000, 'Treinta y un mil quetzales exactos', '금 삼만일천 케찰 정'], [10150, 'Ciento un quetzales con 50/100'], [100000000, 'Un millón de quetzales exactos'], [210000000, 'Dos millones cien mil quetzales exactos'], [50, 'Cero quetzales con 50/100']]) { a.equal(c.letras(n, 'GTQ', 'es'), es); if (ko) a.equal(c.letras(n, 'GTQ', 'ko'), ko); }
  a.equal(c.letras(123456, 'USD', 'en'), 'One thousand two hundred thirty-four dollars and 56/100'); });
test('totales', () => { const d = { lineas: [{ c: 2.5, p: 8550 }, { c: 1, p: null }, { p: 1000 }], desc: 375, c: { ant: 50 } }; a.deepEqual(c.totales(d), { sub: 22375, desc: 375, total: 22000, anticipo: 11000 }); a.equal(c.totales({ ...d, desc: 1e9 }).total, 0); });
test('pegar una lista', () => { a.deepEqual(c.leeLista('- 3 puertas de cedro 850\n2) Barniz: Q1,200.50\n\nInstalación\n4 x bisagras a 25 c/u\nPared de 3 metros 400'), [{ d: 'Puertas de cedro', c: 3, p: 85000 }, { d: 'Barniz', c: 1, p: 120050 }, { d: 'Instalación', c: 1, p: null }, { d: 'Bisagras', c: 4, p: 2500 }, { d: 'Pared de 3 metros', c: 1, p: 40000 }]); });
test('los tres idiomas dicen lo mismo', () => { const f = (x, y, r) => { a.deepEqual(Object.keys(y).sort(), Object.keys(x).sort(), r); for (const k in x) { a.equal(typeof y[k], typeof x[k], r + k); if (x[k] && typeof x[k] === 'object') f(x[k], y[k], r + k + '.'); } }; for (const l of ['en', 'ko']) { f(UI.es, UI[l], l + ' ui '); f(HOJA.es, HOJA[l], l + ' hoja '); } for (const o of Object.values(OFICIOS)) for (const l of ['es', 'en', 'ko']) a.equal(o[l].length, 6); a.equal(plazo({ n: 1, u: 'm' }, 'es'), '1 mes'); a.equal(plazo({ n: 8, u: 'd' }, 'ko'), '8일'); });
// n2words (MIT) como segunda opinión: miles de cantidades en los tres idiomas
test('letras contra n2words', async () => {
  const { toCardinal: es } = await import('n2words/es-ES'), { toCardinal: en } = await import('n2words/en-US'), { toCardinal: ko } = await import('n2words/ko-KR');
  const ns = [...Array(2200).keys()].slice(1); for (let i = 0, s = 7; i < 3000; i++) { s = (s * 48271) % 2147483647; ns.push(s % [1e5, 1e6, 1e8][i % 3] + 1); }
  const kk = s => s.replace(/\s/g, '').replace(/일(?=[천백십만])/g, ''), apoc = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un'), nor = s => s.replace(/ and |, /g, ' ').replace(/\s+/g, ' ').toLowerCase();
  for (const n of ns) { a.equal(c.letras(n * 100, 'GTQ', 'es').toLowerCase().replace(/( de)? quetzal(es)? exactos?$/, ''), apoc(es(n)), n); a.equal(nor(c.letras(n * 100, 'USD', 'en')).replace(/ dollars? exactly$/, ''), nor(en(n)), n); a.equal(kk(c.letras(n * 100, 'GTQ', 'ko').replace(/^금 | 케찰 정$/g, '')), kk(ko(n)), n); }
});
