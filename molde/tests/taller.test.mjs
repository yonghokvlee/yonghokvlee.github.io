// Cambios a mano, varias tallas y DXF: nada se cruza, lo que se une vuelve a medir igual y el archivo conserva los milímetros.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, TALLAS, crear, medidasIniciales, segunMedidas, tela, deForro, RANGO, chocan, dibujoTela } from '../www/js/moldes.js';
import { terminadas } from '../www/js/terminado.js';
import { aplicar, asas, cabe, descuadres, emparejar, medida, mitades, neta, partir } from '../www/js/ajuste.js'; import { juntar, pdfMolde, pdfPliego } from '../www/js/hojas.js'; import { dxf, abrir } from '../www/js/dxf.js';
import { seCruza, area, caja, largo } from '../www/js/geom.js'; import { azar } from './util.mjs';
const deTalla = (g, tipo, v, o = {}) => crear(g, medidasIniciales(g, tipo, v, o), o, { tipo, v });
test('mover puntos al azar', () => {
  const R = azar(3); let n = 0, fuera = 0, dis = 0, bien = 0;
  for (let i = 0; i < 4000; i++) {
    const g = ORDEN[i % ORDEN.length], tipo = PRENDAS[g].tipos[Math.floor(R() * PRENDAS[g].tipos.length)], v = tipo === 'nino' ? 80 + Math.floor(R() * 80) : TALLAS[Math.floor(R() * 5)], r = deTalla(g, tipo, v); if (!r.piezas.length) continue;
    const p = r.piezas[Math.floor(R() * r.piezas.length)], A = asas(p), a = A[Math.floor(R() * A.length)], z = [a.fijoX ? 0 : (R() - 0.5) * 60, (R() - 0.5) * 60]; let aj = { [p.id]: { [a.id]: z } };
    if (!cabe(r, aj, p.id)) { fuera++; const q = aplicar(r, aj); assert.ok(q.parte[p.id] < 1); /* cabe solo una parte, y queda avisado */ assert.ok(!seCruza(q.piezas.find(x => x.id === p.id).corte)); continue; } n++;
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
    const corte = pol.filter(x => x.capa === '1'); const van = r.piezas.flatMap(p => p.yForro ? [p, p] : [p]); assert.equal((s.match(/Material: LINING/g) || []).length, van.length - r.piezas.length + r.piezas.filter(p => p.id === 'forroDelantero').length); assert.equal(corte.length, van.length + r.rects.reduce((n, q) => n + (q.panos?.length || 1), 0)); if (g === 'paletones') assert.ok(corte.every(x => caja(x.p).w <= 1500), 'los paños caben en la tela');
    van.forEach((p, i) => { const b = caja(corte[i].p); assert.ok(Math.abs(b.h - p.caja.h) < 0.01 && Math.abs(b.w - (p.doblez ? 2 * p.caja.x1 : p.caja.w)) < 0.1, `${g} ${p.id} ${b.w} ${p.caja.w}`); if (p.doblez) assert.ok(Math.abs(Math.abs(area(abrir(p.corte))) - 2 * Math.abs(area(p.corte))) < 5, g + p.id); });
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

test('la tela: están todas las piezas, sin encimarse ni salirse', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [80, 110, 160] : ['S', 'M', 'XXL']) {
    const r = deTalla(g, tipo, v), z = tela(r); if (!z.cabe) continue;
    const ids = new Set(z.franjas.flatMap(f => f.L.map(i => i.id))), van = [...r.piezas, ...r.rects].filter(p => !deForro(p) && !p.aparte).map(p => p.id); assert.deepEqual([...ids].sort(), [...new Set(van)].sort(), `${g} ${tipo} ${v}`);
    for (const f of z.franjas) for (const [i, a] of f.L.entries()) {
      assert.ok(a.x >= -0.1 && a.x + a.w <= z.medio + 0.1 && a.y >= -0.1 && a.y + a.h <= f.h + 0.1, `${g} ${v} ${a.id} se sale`);
      if (a.dob) assert.ok(a.lado === 'd' ? f.dos && Math.abs(a.x + a.w - z.medio) < 0.1 : a.x < 0.1, `${g} ${v} ${a.id} no toca el doblez`);
      for (const b of f.L.slice(i + 1)) if (!(a.par && b.par)) assert.ok(a.x + a.w <= b.x + 0.1 || b.x + b.w <= a.x + 0.1 || a.y + a.h <= b.y + 0.1 || b.y + b.h <= a.y + 0.1, `${g} ${v} ${a.id} sobre ${b.id}`);
    }
  }
});
test('las dos piernas encajadas no se tocan, y nunca piden más tela que antes', () => {
  const dentro = (q, P) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q[1]) !== (P[j][1] > q[1]) && q[0] < (P[j][0] - P[i][0]) * (q[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; }; let n = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [90, 120, 150] : TALLAS) for (const a of [1500, 1100]) {
    const z = tela(deTalla(g, tipo, v), a); for (const f of z.franjas) { const L = f.L.filter(i => i.par); if (!L.length) continue; n++; assert.equal(L.length, 2);
      const [A, B] = L.map(i => i.p.corte.map(([x, y]) => [i.x + (i.fx ? i.w - x + i.p.caja.x0 : x - i.p.caja.x0), i.y + (i.fy ? i.h - y + i.p.caja.y0 : y - i.p.caja.y0)])), fino = P => P.flatMap((q, k) => { const r = P[(k + 1) % P.length]; return Array.from({ length: 12 }, (_, j) => [q[0] + (r[0] - q[0]) * j / 12, q[1] + (r[1] - q[1]) * j / 12]); });
      for (const [X, Y] of [[A, B], [B, A]]) { const fx = fino(X), fy = fino(Y); assert.ok(!fx.some(q => dentro(q, Y)), `${g} ${tipo} ${v} encima`); assert.ok(Math.min(...fx.map(q => Math.min(...fy.map(w => Math.hypot(q[0] - w[0], q[1] - w[1]))))) > 2.5, `${g} ${tipo} ${v} pegadas`); } }
  }
  assert.ok(n > 5); assert.ok(tela(deTalla('pantalon', 'mujer', 'M')).largo <= 1300);
});
test('paletones: la unión de los paños cae escondida', () => {
  for (const v of [80, 110, 150]) { const r = deTalla('paletones', 'nino', v), q = r.rects[0], { paso, vis } = r.pal; let x = 0; for (const w of q.panos.slice(0, -1)) { x += w - 20; const d = x % paso; assert.ok(d > vis + 5 && d < paso - 5, `${v} ${d} ${vis} ${paso}`); assert.ok(w <= 1480); } assert.ok(Math.abs(q.panos.reduce((s, w) => s + w - 20, 20) - q.w) < 0.1); }
});
test('el DXF no trae cortes de ida y vuelta en el doblez', () => {
  for (const g of ORDEN) for (const p of deTalla(g, PRENDAS[g].tipos[0], PRENDAS[g].tipos[0] === 'nino' ? 110 : 'M').piezas.filter(p => p.doblez)) { const a = abrir(p.corte); assert.ok(!a.some((q, i) => { const m = a.at(i - 1), n = a[(i + 1) % a.length], u = [q[0] - m[0], q[1] - m[1]], w = [n[0] - q[0], n[1] - q[1]], l = Math.hypot(...u) * Math.hypot(...w); return l > 0.01 && (u[0] * w[0] + u[1] * w[1]) / l < -0.999; }), g + ' ' + p.id); }
});
test('todo lo que la app acepta como medida se puede dibujar', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) { const v = tipo === 'nino' ? 110 : 'M', m = medidasIniciales(g, tipo, v); for (const k in m) for (const z of RANGO[k]) crear(g, { ...m, [k]: z }, {}, { tipo, v }); }
});

test('la campana ancha se corta doblada a lo ancho y cabe', () => {
  const m = { ...medidasIniciales('circular', 'mujer', 'XL', { vuelo: 'entera' }), cintura: 96, cadera: 134, largo: 75 }, r = crear('circular', m, { vuelo: 'entera' }, { tipo: 'mujer', v: 'XL' }), z = tela(r), d = dibujoTela(z);
  assert.ok(z.cabe && z.traves.length === 1 && r.piezas[0].caja.h <= z.ancho); assert.ok(z.largo >= 4 * r.piezas[0].caja.w); assert.equal(d.ley.length, 2); assert.ok(d.lin.flatMap(l => l.p).every(q => q.every(Number.isFinite) && q[0] <= d.W + 1));
});
test('con panza, el tiro de adelante crece', () => {
  for (const g of ['pantalon', 'pantalonVestir']) { const L = c => { const r = crear(g, { ...medidasIniciales(g, 'hombre', 'XL'), cintura: c, cadera: 112, tiro: 28 }, {}, { tipo: 'hombre', v: 'XL' }), p = r.piezas[0].lados.find(l => l.n === 'tiro').p; return p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0); }; assert.ok(L(122) - L(90) > 12, g); assert.ok(L(135) > L(122), g); }
});
test('dos medidas que no son de la misma persona se avisan; las típicas nunca', () => {
  for (const g of ORDEN) for (const t of PRENDAS[g].tipos) for (const v of t === 'nino' ? [80, 110, 160] : TALLAS) { const m = medidasIniciales(g, t, v); assert.equal(chocan(m, Object.keys(m)).length, 0, g + t + v); }
  assert.equal(chocan({ pecho: 92, espalda: 58 }, ['pecho', 'espalda']).length, 1); assert.equal(chocan({ pecho: 92, espalda: 58 }, ['pecho']).length, 0);
});
test('al cambiar la cintura de la campana o la bolsa, lo que va con ellas también cambia', () => {
  const r = deTalla('circular', 'mujer', 'M'), n = aplicar(r, { panelCircular: { e0: [15, 0], e1: [0, 0] } }); assert.ok(n === r || n.rects[0].w !== r.rects[0].w);
  const c = deTalla('camisa', 'hombre', 'M'), b = c.piezas.find(p => p.id === 'bolsa'), aj = { bolsa: Object.fromEntries(asas(b).filter(a => a.id[0] === 'e').map(a => [a.id, [a.q[0] > (b.caja.x0 + b.caja.x1) / 2 ? 10 : -10, 0]])) }, q = aplicar(c, aj), w = z => { const m = z.piezas.find(p => p.id === 'delantero').marcas.find(k => k.t === 'bolsa').p.map(p => p[0]); return Math.max(...m) - Math.min(...m); }; assert.ok(Math.abs(w(q) - w(c) - 20) < 3, `${w(c)} ${w(q)}`);
});

test('corregir la cintura mueve también las marcas de la pretina', () => {
  for (const [g, tipo, v, m0] of [['faldaRecta', 'mujer', 'XXL', { cintura: 104, cadera: 138 }], ['pantalonVestir', 'nino', 120, {}], ['pantalonVestir', 'hombre', 'L', {}]]) {
    const r = crear(g, { ...medidasIniciales(g, tipo, v), ...m0 }, {}, { tipo, v }), F = r.piezas.find(p => p.id === 'delantero'), i = F.lados.findIndex(l => l.n === (g === 'faldaRecta' ? 'costado' : 'tiro')), n = aplicar(r, { delantero: { ['e' + i]: [20, 0] } }), a = r.rects.find(q => q.id === 'pretina'), b = n.rects.find(q => q.id === 'pretina');
    const d = (b.w - a.w) / a.tramos.de.filter(x => x === 'delantero').length, veces = a.tramos.de.filter(x => x === 'delantero').length; assert.ok(d > 10 && d < 22, g + d); if (g === 'faldaRecta') assert.ok(Math.abs(neta(n.piezas[0], 'cintura') - neta(F, 'cintura') - d) < 0.1); assert.ok(Math.abs(b.w - a.w - veces * d) < 0.1, `${g} ${b.w - a.w} ${d}`); assert.ok(Math.abs(b.cruces.at(-1) - a.cruces.at(-1) - veces * d) < 0.1); assert.ok(b.cruces.every((x, k) => !k || x > b.cruces[k - 1]));
  }
});
test('bajar el ruedo de un pantalón y emparejar no toca el tiro', () => {
  const r = crear('pantalon', { ...medidasIniciales('pantalon', 'hombre', 'XL'), cintura: 122, cadera: 112 }, {}, { tipo: 'hombre', v: 'XL' }), k = r.piezas[0].lados.findIndex(l => l.n === 'ruedo'); let aj = { delantero: { ['e' + k]: [0, 30], ['e' + (k + 1)]: [0, 30] } };
  for (const n of ['costado', 'entrepierna']) aj = emparejar(r, aj, descuadres(r, aj).find(u => u.t === n), 'delantero'); assert.equal(descuadres(r, aj).length, 0); const z = aplicar(r, aj); assert.ok(Math.abs(medida(z.piezas[1], 'tiro') - medida(r.piezas[1], 'tiro')) < 0.1);
});
test('un corte que ya no cabe se dice y no rompe nada', () => {
  const r = deTalla('camisa', 'mujer', 'M'), x = partir(r, [{ id: 'manga', a: [9, 0.5], b: [0, 0.5] }]); assert.deepEqual(x.sinCorte, ['manga']); assert.equal(x.piezas.length, r.piezas.length);
});
test('las bolsas de abajo de la bata caben en el delantero', () => {
  for (const [tipo, v, m0] of [['mujer', 'M', {}], ['hombre', 'XXL', {}], ['nino', 110, { pecho: 84, panza: 90, espalda: 34, cuello: 34, largo: 46, manga: 28 }], ['nino', 80, {}]]) { const r = crear('bata', { ...medidasIniciales('bata', tipo, v), ...m0 }, {}, { tipo, v }), F = r.piezas[0], b = F.marcas.find(k => k.baja), arriba = F.marcas.find(k => k.t === 'bolsa' && !k.baja); assert.equal(!!b, r.rects.some(q => q.id === 'bolsaBaja')); if (!b) continue; const c = caja(b.p), l = caja(F.costura); assert.ok(c.y1 < l.y1 - 25 && c.x1 < l.x1 && c.y0 > caja(arriba.p).y1, `${tipo} ${v}`); }
});

test('DXF: mismos puntos en todas las tallas, nombres cortos sin repetir y lo que el taller pregunta', () => {
  let casan = 0, total = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) {
    const ts = (tipo === 'nino' ? [100, 120, 140] : ['S', 'M', 'L']).map(v => ({ talla: String(v), r: deTalla(g, tipo, v) })), s = new TextDecoder().decode(dxf(ts, x => x, g, ts[1].talla, '', true, '2026-12-26')).replace(/\r/g, '').replace(/^ +/gm, '');
    const B = s.split('\nBLOCK\n').slice(1).map(b => ({ n: b.match(/\n2\n(.*)\n/)[1], pieza: b.match(/Piece Name: (.*)/)[1], talla: b.match(/Size: (.*)/)[1], v: (b.split('\nSEQEND')[0].match(/\nVERTEX\n/g) || []).length, tipos: b.split('\nPOINT\n8\n').slice(1).map(x => x[0]).filter(x => x === '2' || x === '3').join('') }));
    assert.equal(new Set(B.map(b => b.n)).size, B.length, g); const D = new Set(B.map(b => b.pieza)); assert.equal(new Set(B.map(b => b.pieza + '/' + b.talla)).size, B.length, `${g} repite nombre`); assert.ok(B.every(b => b.n.length <= 31 && b.pieza.length <= 16));
    for (const p of D) { const z = B.filter(b => b.pieza === p); if (z.length < 3) continue; total++; if (z.every(b => b.v === z[0].v && b.tipos === z[0].tipos)) casan++; else console.log('sin casar', g, tipo, p, z.map(b => b.v)); }
    assert.ok(s.includes('SEAM 10 MM INCLUDED') && s.includes('Creation Date: 2026-12-26') && !s.includes('LINING_'));
  }
  assert.ok(casan / total > 0.93, `${casan} de ${total}`);
});

test('un pantalón más chico no pide más tela que uno más grande', () => {
  for (const tipo of ['mujer', 'hombre']) {
    let antes = 0;
    for (let c = 88; c <= 124; c += 4) {
      const m = { ...medidasIniciales('pantalonVestir', tipo, 'M', {}), cadera: c, cintura: c * 0.79 };
      const z = tela(crear('pantalonVestir', m, {}, { tipo, v: 'M' }));
      assert.ok(z.largo >= antes - 50, `${tipo} ${c}: ${z.largo} después de ${antes}`); antes = Math.max(antes, z.largo);
    }
  }
});

test('la prenda cosida crece con la talla', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) {
    const antes = {};
    for (const v of tipo === 'nino' ? [80, 90, 100, 110, 120, 130, 140, 150, 160] : TALLAS) {
      const m = medidasIniciales(g, tipo, v, {});
      for (const { k, v: x } of terminadas(g, deTalla(g, tipo, v), m)) { if (k !== 'tEntre') assert.ok(!(x < antes[k] - 9), `${g} ${tipo} ${v} ${k}: ${x} después de ${antes[k]}`); antes[k] = x; }
    }
  }
});
test('al partir una pieza, su pinza se queda en la mitad donde cae', () => {
  let n = 0; for (const g of ['blusa', 'faldaRecta']) for (const v of TALLAS) {
    const r = deTalla(g, 'mujer', v), p = r.piezas.find(x => x.id === 'delantero'), k = p.marcas.filter(z => z.t === 'pinza'); if (!k.length) continue;
    // un corte de lado a lado, 6 cm arriba del ruedo, no toca ninguna pinza
    const L = p.lados.map((l, i) => [l, i]).filter(([l]) => l.p.length > 1).map(([l, i]) => { const y = p.caja.y1 - 90, a = l.p[0][1], b = l.p.at(-1)[1]; return (a - y) * (b - y) < 0 ? [i, (y - a) / (b - a)] : null; }).filter(Boolean); if (L.length !== 2) continue;
    const x = partir(r, [{ id: 'delantero', a: L[0], b: L[1] }]), d = x.piezas.filter(q => q.de === 'delantero'); if (!d.length) continue;
    n++; assert.equal(d.flatMap(q => q.marcas).filter(z => z.t === 'pinza').length, k.length, `${g} ${v}`);
  } assert.ok(n >= 5, `solo ${n}`);
});
test('la cadera que nadie midió no queda más angosta que la cintura ni depende solo de ella', () => {
  for (const g of ['faldaElastico', 'pantalon']) for (let v = 80; v <= 160; v += 10) for (let c = 45; c <= 120; c += 5) { const z = segunMedidas(g, 'nino', v, {}, { ...medidasIniciales(g, 'nino', v), cintura: c }, ['cintura']); assert.ok(z.m.cadera >= Math.min(c, RANGO.cadera[1]), `${g} ${v} ${c} ${z.m.cadera}`); }
  const de = (v, c) => segunMedidas('pantalon', 'nino', v, {}, { ...medidasIniciales('pantalon', 'nino', v), cintura: c }, ['cintura']).m.cadera; assert.ok(de(130, 52) > de(105, 52));
});
