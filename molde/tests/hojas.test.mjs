// Imprime de mentira: convierte el PDF en imagen, lo encoge como una impresora y mide sobre el papel.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { crear, medidasIniciales } from '../www/js/moldes.js'; import { largo } from '../www/js/geom.js';
import { pdfMolde, pdfPrueba, pdfPliego, escalaDe, MARGEN, TRASLAPE, PAPEL, PRUEBA } from '../www/js/hojas.js';
import { T } from '../www/js/i18n.js';
export const DPI = 150, MM = 25.4 / DPI;
export function paginas(bytes) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'molde-')); fs.writeFileSync(d + '/a.pdf', bytes);
  execFileSync('pdftoppm', ['-r', String(DPI), '-gray', d + '/a.pdf', d + '/p'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const r = fs.readdirSync(d).filter(f => f.endsWith('.pgm')).sort().map(f => { const b = fs.readFileSync(d + '/' + f), h = b.subarray(0, 40).toString('latin1').match(/^P5\s+(\d+)\s+(\d+)\s+255\s/); return { w: +h[1], h: +h[2], px: b.subarray(h[0].length) }; });
  fs.rmSync(d, { recursive: true }); return r;
}
const datos = { titulo: 'Prueba', sub: 'x', info: 'x', bloques: [] };
// Para puntos de la línea de corte: ¿hay tinta en el lugar físico correcto? Devuelve el peor error en mm.
export function medirMolde(r, papel, comp, real) {
  const o = pdfMolde(r, papel, comp, T, datos), pg = paginas(o.bytes).slice(1), R = o.plan; let vistos = 0, faltan = 0;
  assert.equal(pg.length, o.hojas);
  for (const l of R.lugares) {
    const c = l.p.corte, pos = q => l.g ? [l.p.caja.y1 - q[1] + l.x, q[0] - l.p.caja.x0 + l.y] : [q[0] - l.p.caja.x0 + l.x, q[1] - l.p.caja.y0 + l.y];
    for (let i = 0; i < c.length; i += Math.max(1, Math.floor(c.length / 60))) for (const t of [0.3, 0.7]) {
      const a = c[i], b = c[(i + 1) % c.length], [x, y] = pos([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      const f = Math.min(R.F - 1, Math.floor(y / R.th)), k = Math.min(R.C - 1, Math.floor(x / R.tw)), n = R.hojas.findIndex(h => h[0] === f && h[1] === k); vistos++;
      if (n < 0) { const fx = x - k * R.tw, fy = y - f * R.th; if (Math.min(fx, fy, R.tw - fx, R.th - fy) > 1) faltan++; continue; } // al ras de la hoja: sale en la franja de la vecina
      // punto físico en el papel -> posición en la página del PDF antes de que la impresora encoja
      const X = MARGEN + (x - k * R.tw) / real[0], Y = MARGEN + (y - f * R.th) / real[1], im = pg[n], cx = Math.round(X / MM), cy = Math.round(Y / MM); let ok = false;
      for (let v = -4; v <= 4 && !ok; v++) for (let u = -4; u <= 4; u++) if (im.px[(cy + v) * im.w + cx + u] < 140) { ok = true; break; }
      if (!ok) faltan++;
    }
  }
  return { vistos, faltan, hojas: o.hojas };
}
test('la hoja de prueba mide lo que dice', () => {
  for (const papel of ['carta', 'a4']) for (const un of ['cm', 'in']) {
    const [im] = paginas(pdfPrueba(papel, T, null, un)), [w] = PRUEBA[un]; assert.equal(im.w, Math.ceil(PAPEL[papel][0] / MM - 0.01));
    const y = Math.round((MARGEN + 38 + 7) / MM); const xs = []; for (let x = 0; x < im.w; x++) if (im.px[y * im.w + x] < 140) xs.push(x);
    assert.ok(Math.abs((xs.at(-1) - xs[0]) * MM - w) < 0.6, `${papel} ${un} ${(xs.at(-1) - xs[0]) * MM}`);
  }
});
test('el molde sale del tamaño correcto aunque la impresora encoja', () => {
  for (const [g, tipo, v] of [['camisa', 'nino', 110], ['pantalon', 'mujer', 'L'], ['faldaRecta', 'mujer', 'M'], ['gabacha', 'nino', 120], ['playera', 'hombre', 'XL'], ['circular', 'nino', 100]]) for (const papel of ['carta', 'a4']) for (const real of [[1, 1], [0.94, 0.94], [0.97, 0.955]]) {
    const r = crear(g, medidasIniciales(g, tipo, v), {}, { tipo, v }), comp = escalaDe(PRUEBA.cm[0] * real[0] / 10, PRUEBA.cm[1] * real[1] / 10), m = medirMolde(r, papel, comp, real);
    assert.equal(m.faltan, 0, `${g} ${papel} ${real}: ${m.faltan}/${m.vistos}`);
  }
});
test('sin corregir, una impresora al 94 % sí arruina el molde', () => {
  const r = crear('camisa', medidasIniciales('camisa', 'nino', 110), {}, { tipo: 'nino', v: 110 }), m = medirMolde(r, 'carta', [1, 1], [0.94, 0.94]); assert.ok(m.faltan > m.vistos * 0.3, `${m.faltan}/${m.vistos}`);
});
test('el pliego trae una regla de 10 cm y cabe todo', () => { for (const g of ['camisa', 'pantalon', 'circular']) { const o = pdfPliego(crear(g, medidasIniciales(g, 'mujer', 'M'), {}, { tipo: 'mujer', v: 'M' }), T, datos, null); assert.ok(o && o.H < 2500, g); assert.equal(paginas(o.bytes).length, 1); } });
