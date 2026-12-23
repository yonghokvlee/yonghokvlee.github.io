// Cambios a mano, varias tallas y DXF: nada se cruza, lo que se une vuelve a medir igual y el archivo conserva los milímetros.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, TALLAS, crear, medidasIniciales } from '../www/js/moldes.js';
import { aplicar, asas, cabe, descuadres, emparejar, mitades, partir } from '../www/js/ajuste.js'; import { juntar, pdfMolde, pdfPliego } from '../www/js/hojas.js'; import { dxf, abrir } from '../www/js/dxf.js';
import { seCruza, area, caja, largo } from '../www/js/geom.js'; import { azar } from './util.mjs';
const deTalla = (g, tipo, v, o = {}) => crear(g, medidasIniciales(g, tipo, v, o), o, { tipo, v });
test('mover puntos al azar', () => {
  const R = azar(3); let n = 0, fuera = 0, dis = 0, bien = 0;
  for (let i = 0; i < 4000; i++) {
    const g = ORDEN[i % ORDEN.length], tipo = PRENDAS[g].tipos[Math.floor(R() * PRENDAS[g].tipos.length)], v = tipo === 'nino' ? 80 + Math.floor(R() * 80) : TALLAS[Math.floor(R() * 5)], r = deTalla(g, tipo, v); if (!r.piezas.length) continue;
    const p = r.piezas[Math.floor(R() * r.piezas.length)], A = asas(p), a = A[Math.floor(R() * A.length)], z = [a.fijoX ? 0 : (R() - 0.5) * 60, (R() - 0.5) * 60]; let aj = { [p.id]: { [a.id]: z } };
    if (!cabe(r, aj, p.id)) { fuera++; assert.equal(aplicar(r, aj).piezas.find(x => x.id === p.id), p); continue; } n++;
    for (const u of descuadres(r, aj)) { dis++; const b = emparejar(r, aj, u, p.id); if (b !== aj) { bien++; aj = b; assert.ok(!descuadres(r, aj).some(x => x.t === u.t), `${g} ${u.t} sigue distinto`); } }
    for (const q of aplicar(r, aj).piezas) { assert.ok(!seCruza(q.corte) && !seCruza(q.costura), `${g} ${q.id} se cruza`); assert.ok(Math.abs(area(q.corte)) > Math.abs(area(q.costura)), g + q.id); }
  }
  console.log(`${n} cambios, ${fuera} rechazados, ${bien} de ${dis} emparejados`); assert.ok(bien / dis > 0.9);
});
test('sin cambios, el molde es el mismo', () => { const r = deTalla('camisa', 'nino', 110); assert.equal(aplicar(r, undefined), r); assert.equal(aplicar(r, { delantero: { e1: [0, 0] } }), r); });
const T = { t: k => k, pieza: k => k }, datos = { titulo: 'x', sub: '', info: '', bloques: [], tallas: ['a', 'b', 'c'] };
test('varias tallas: caben en el papel y crecen en orden', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) {
    const ts = (tipo === 'nino' ? [90, 110, 130] : ['S', 'L', 'XXL']).map(v => ({ talla: String(v), r: deTalla(g, tipo, v) })); if (!ts[0].r.piezas.length) continue;
    const j = juntar(ts); for (const p of j) { const A = p.capas.map(c => Math.abs(area(c.corte))); /* bolsas y bragueta tienen ancho fijo: su área casi no cambia con la talla */ const hol = /^(vistaBolsa|bolsaAtras|bolsaAdelante|vistaBragueta)$/.test(p.id) ? A[0] * 0.02 : 1; assert.ok(A[0] <= A[1] + hol && A[1] <= A[2] + hol, `${g} ${tipo} ${p.id} ${A}`); const b = caja(p.capas.flatMap(c => c.corte)); assert.ok(b.x0 >= p.caja.x0 - 0.01 && b.y1 <= p.caja.y1 + 0.01); }
    assert.ok(pdfMolde({ ...ts[0].r, piezas: j }, 'carta', [1, 1], T, datos).hojas > 0); assert.ok(pdfPliego({ piezas: j }, T, datos, null, 2000).bytes.length > 1000);
  }
});
test('DXF: medidas exactas, piezas abiertas y pares completos', () => {
  for (const g of ORDEN) {
    const tipo = PRENDAS[g].tipos[0], r = deTalla(g, tipo, tipo === 'nino' ? 110 : 'M'), s = new TextDecoder().decode(dxf([{ talla: '110', r }], x => x, g)), L = s.trimEnd().split('\r\n'); assert.equal(L.length % 2, 0); assert.equal(L.at(-1), 'EOF'); assert.ok(/^[\x20-\x7e\r\n]*$/.test(s));
    const pol = []; let cur = null; for (let i = 0; i < L.length; i += 2) { const c = +L[i], v = L[i + 1]; if (c === 0) { if (v === 'POLYLINE') pol.push(cur = { p: [] }); else if (v === 'SEQEND') cur = null; else if (v === 'VERTEX') cur.p.push([]); } else if (cur && c === 8 && !cur.p.length) cur.capa = v; else if (cur?.p.length && (c === 10 || c === 20)) cur.p.at(-1).push(+v); }
    const corte = pol.filter(x => x.capa === '1'); assert.equal(corte.length, r.piezas.length + r.rects.length);
    r.piezas.forEach((p, i) => { const b = caja(corte[i].p); assert.ok(Math.abs(b.h - p.caja.h) < 0.01 && Math.abs(b.w - (p.doblez ? 2 * p.caja.x1 : p.caja.w)) < 0.1, `${g} ${p.id} ${b.w} ${p.caja.w}`); if (p.doblez) assert.ok(Math.abs(Math.abs(area(abrir(p.corte))) - 2 * Math.abs(area(p.corte))) < 5, g + p.id); });
  }
});

test('puntos nuevos y piezas partidas: nada se pierde ni se cruza', () => {
  const R = azar(77); let partidas = 0, total = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) {
    const v = tipo === 'nino' ? 120 : 'M', o = Object.fromEntries(Object.entries(PRENDAS[g].opciones).map(([k, a]) => [k, a[0]])), m = medidasIniciales(g, tipo, v, o), r = crear(g, m, o, { tipo, v }, 10);
    for (const p of r.piezas) {
      const i = p.lados.findIndex(l => !l.quieto && l.n !== 'doblez' && largo(l.p) > 60);
      if (i >= 0) { const k = `p${i}@0.5`, q = asas(p, { [k]: [0, 0] }).find(a => a.id === k).q, z = aplicar(r, { [p.id]: { [k]: [6, 4] } }).piezas.find(x => x.id === p.id), w = asas(z, { [k]: [6, 4] }).find(a => a.id === k)?.q; if (z !== p) assert.ok(Math.hypot(w[0] - q[0] - 6, w[1] - q[1] - 4) < 1.5, `${g} ${p.id} punto ${w} ${q}`); }
      for (let n = 0; n < 4; n++) {
        const c = { id: p.id, a: [Math.floor(R() * p.lados.length), R()], b: [Math.floor(R() * p.lados.length), R()] }, d = mitades(p, c, 10); total++; if (!d) continue; partidas++;
        const A = d.map(q => Math.abs(area(q.costura))); assert.ok(Math.abs(A[0] + A[1] - Math.abs(area(p.costura))) < 3, `${g} ${p.id} área ${A} ${area(p.costura)}`);
        for (const q of d) assert.ok(!seCruza(q.corte) && Math.abs(area(q.corte)) > Math.abs(area(q.costura)) && q.id.startsWith(p.id), g + q.id);
        const x = partir(r, [c]); assert.equal(x.piezas.length, r.piezas.length + 1); assert.equal(x.entero, r);
      }
    }
  }
  assert.ok(partidas > total * 0.4, `${partidas} de ${total}`);
});
