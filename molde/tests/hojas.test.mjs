// Imprime de mentira: convierte el PDF en imagen, lo encoge como una impresora y mide sobre el papel.
import test from 'node:test'; import assert from 'node:assert/strict'; 
import { crear, medidasIniciales, enPapel, ORDEN, PRENDAS } from '../www/js/moldes.js'; 
import { pdfMolde, pdfPrueba, pdfPliego, juntar, escalaDe, MARGEN, PAPEL, PRUEBA } from '../www/js/hojas.js';
import { T } from '../www/js/i18n.js';
import { paginas, medirMolde, MM } from './medir.mjs';
const datos = { titulo: 'Prueba', sub: 'x', info: 'x', bloques: [] };
const medir = (r, papel, comp, real) => { const o = pdfMolde(r, papel, comp, T, datos); return medirMolde(o.bytes, o.plan, real); };
test('la hoja de prueba mide lo que dice', () => {
  for (const papel of ['carta', 'a4']) for (const un of ['cm', 'in']) {
    const [im] = paginas(pdfPrueba(papel, T, null, un)), [w] = PRUEBA[un]; assert.equal(im.w, Math.ceil(PAPEL[papel][0] / MM - 0.01));
    const y = Math.round((MARGEN + 38 + 7) / MM); const xs = []; for (let x = 0; x < im.w; x++) if (im.px[y * im.w + x] < 140) xs.push(x);
    assert.ok(Math.abs((xs.at(-1) - xs[0]) * MM - w) < 0.6, `${papel} ${un} ${(xs.at(-1) - xs[0]) * MM}`);
  }
});
test('el molde sale del tamaño correcto aunque la impresora encoja', () => {
  for (const [g, tipo, v] of [['camisa', 'nino', 110], ['pantalon', 'mujer', 'L'], ['faldaRecta', 'mujer', 'M'], ['gabacha', 'nino', 120], ['playera', 'hombre', 'XL'], ['circular', 'nino', 100]]) for (const papel of ['carta', 'a4']) for (const real of [[1, 1], [0.94, 0.94], [0.97, 0.955]]) {
    const r = crear(g, medidasIniciales(g, tipo, v), {}, { tipo, v }), comp = escalaDe(PRUEBA.cm[0] * real[0] / 10, PRUEBA.cm[1] * real[1] / 10), m = medir(r, papel, comp, real);
    assert.equal(m.faltan, 0, `${g} ${papel} ${real}: ${m.faltan}/${m.vistos}`);
  }
});
test('sin corregir, una impresora al 94 % sí arruina el molde', () => {
  const r = crear('camisa', medidasIniciales('camisa', 'nino', 110), {}, { tipo: 'nino', v: 110 }), m = medir(r, 'carta', [1, 1], [0.94, 0.94]); assert.ok(m.faltan > m.vistos * 0.3, `${m.faltan}/${m.vistos}`);
});
test('el pliego trae una regla de 10 cm y cabe todo', () => { for (const g of ['camisa', 'pantalon', 'circular']) { const o = pdfPliego(crear(g, medidasIniciales(g, 'mujer', 'M'), {}, { tipo: 'mujer', v: 'M' }), T, datos, null); assert.ok(o && o.H < 2500, g); assert.equal(paginas(o.bytes).length, 1); } });

test('los dos archivos salen para todas las prendas, con sus piezas chicas', () => { for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) { const v = tipo === 'nino' ? 110 : 'M', o = Object.fromEntries(Object.entries(PRENDAS[g].opciones).map(([k, a]) => [k, a.at(-1)])), r = crear(g, medidasIniciales(g, tipo, v, o), o, { tipo, v }); for (const todas of [false, true]) { const piezas = enPapel(r, todas); if (!piezas.length) continue; assert.ok(pdfMolde({ ...r, piezas }, 'carta', [1, 1], T, datos).bytes.length > 1000, g); let a = 900, p; while (!(p = pdfPliego({ ...r, piezas }, T, datos, null, a)) && a < 2000) a += 100; assert.ok(p, g); } } });

test('en papel van todas las piezas, en una talla y en varias', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) { const ts = (tipo === 'nino' ? [100, 120, 140] : ['S', 'M', 'L']).map(v => ({ talla: String(v), r: crear(g, medidasIniciales(g, tipo, v), {}, { tipo, v }) })), r = ts[0].r;
    for (const todas of [false, true]) { const ids = enPapel(r, todas).map(p => p.id); for (const p of r.piezas) assert.ok(ids.includes(p.id), `${g} sin ${p.id}`); if (r.pal) assert.ok(ids.includes('guiaPaletones'), g); }
    if (!r.piezas.length) continue; const plan = pdfMolde({ ...r, piezas: enPapel(r) }, 'carta', [1, 1], T, datos).plan; for (const p of r.piezas) assert.ok(plan.lugares.some(l => l.p.id === p.id), `${g} ${p.id} no salió`);
    const J = juntar(ts.map(x => ({ ...x, r: { ...x.r, piezas: enPapel(x.r, true) } }))); for (const p of r.piezas) assert.equal(J.find(q => q.id === p.id).capas.length, 3, g + p.id); for (const id of ['pretina', 'guiaPaletones']) if (enPapel(r, true).some(p => p.id === id)) assert.equal(J.filter(q => q.id === id).length, 3, g + id);
  }
});
