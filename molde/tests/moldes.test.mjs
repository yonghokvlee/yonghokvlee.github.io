// Lo que debe cumplirse al coser: las costuras que se unen miden igual, la prenda rodea el cuerpo y ninguna línea se cruza.
import test from 'node:test'; import assert from 'node:assert/strict';
import { neta } from '../www/js/ajuste.js';
import { vestida, ORDEN, PRENDAS, TALLAS, COSTURAS, crear, medidasIniciales, avisos, tela, puntos, TORSO } from '../www/js/moldes.js';
import { largo, seCruza, area, dist } from '../www/js/geom.js';
import { azar } from './util.mjs';
import { revisar, lado, pz, cerca, combos } from './revisar.mjs';
// Al unir dos piezas, la orilla debe seguir sin pico: los dos ángulos de la esquina suman 180°
const angulo = (p, a, b) => { const A = p.lados.find(l => l.n === a).p, B = p.lados.find(l => l.n === b).p, fin = A.at(-1), u = [A.at(-2)[0] - fin[0], A.at(-2)[1] - fin[1]], v = [B[1][0] - B[0][0], B[1][1] - B[0][1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; };
const UNE = { escote: ['escote', 'hombro'], hombro: ['hombro', 'sisa'], axila: ['sisa', 'costado'], ruedo: ['costado', 'ruedo'], tiro: ['tiro', 'entrepierna'], cintura: ['cintura', 'costado'] };
test('las esquinas que se unen siguen sin pico y los piquetes casan', () => {
  const uniones = { polo: ['escote', 'hombro', 'axila', 'ruedo'], playera: ['escote', 'hombro', 'axila', 'ruedo'], camisa: ['escote', 'hombro', 'axila', 'ruedo'], bata: ['escote', 'hombro', 'axila', 'ruedo'], capucha: ['escote', 'hombro', 'axila', 'ruedo'], blusa: ['escote', 'hombro', 'axila'], basico: ['escote', 'hombro', 'axila'], vestidoRecto: ['escote', 'hombro', 'axila'], filipina: ['hombro', 'axila', 'ruedo'], jumper: ['hombro'], chumpa: ['escote', 'hombro', 'axila', 'ruedo'], chaleco: ['hombro', 'axila'], licra: ['tiro'], vestido: ['escote', 'hombro'], pantalon: ['tiro'], pantalonVestir: ['tiro'], faldaRecta: ['cintura'] };
  for (const g in uniones) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [85, 110, 140] : ['S', 'M', 'XXL']) for (const mas of [0, 14]) {
    const m = medidasIniciales(g, tipo, v); if (m.panza) m.panza += mas; const r = crear(g, m, {}, { tipo, v }), F = pz(r, 'delantero'), B = pz(r, 'trasero');
    for (const u of uniones[g]) { const x = angulo(F, ...UNE[u]) + angulo(B, ...UNE[u]); assert.ok(Math.abs(x - 180) <= 15, `${g} ${tipo} ${v} ${u}: ${x.toFixed(0)}°`); }
    const M = pz(r, 'manga'); if (!M) continue; cerca(lado(F, 'sisa'), lado(B, 'sisa'), 1, `${g} ${v} sisas`); assert.ok(Math.abs(2 * angulo(M, 'sisa', 'lado') - 180) < 12, `${g} ${v} axila de la manga`);
    const hasta = (p, n) => { const c = p.lados.find(l => l.n === n).p, s = c.map((q, i) => [q, largo(c.slice(i))]); return p.piquetes.map(k => { let b = [9, 0]; for (let i = 1; i < c.length; i++) { const L = dist(c[i - 1], c[i]), d = dist(c[i - 1], k) + dist(k, c[i]) - L; if (d < b[0]) b = [d, dist(k, c[i]) + s[i][1]]; } return b; }).filter(b => b[0] < 0.01 && b[1] > 1 && b[1] < largo(c) - 1).map(b => b[1]); };
    const [a, b, c] = [F, B, M].map(p => hasta(p, 'sisa')); assert.ok(a.length === 1 && b.length === 1 && c.length === 1, `${g} ${v} piquetes de sisa ${[a, b, c]}`); cerca(a[0], b[0], 0.6, `${g} ${v} piquete`); cerca(a[0], c[0], 0.6, `${g} ${v} piquete en manga`);
  }
});
test('cadera ancha, cintura chica y panza caben sin torcer la prenda', () => {
  for (const [c, h] of [[74, 98], [70, 104], [70, 112], [66, 118], [100, 100], [122, 110]]) for (const g of ['pantalonVestir', 'faldaRecta']) { const m = { ...medidasIniciales(g, 'mujer', 'L'), cintura: c, cadera: h }, r = crear(g, m, {}, { tipo: 'mujer', v: 'L' }); revisar(g, m, {}, { tipo: 'mujer', v: 'L' }, r); if (g === 'pantalonVestir') { const T = r.piezas[0].lados.find(l => l.n === 'tiro').p, a = Math.atan2(T[1][0] - T[0][0], T[1][1] - T[0][1]) * 180 / Math.PI; assert.ok(a <= 7, `centro de adelante a ${a.toFixed(0)}° con ${c}/${h}`); } }
  for (const g of ['camisa', 'camisaVestir', 'bata', 'playera', 'capucha', 'chumpa', 'chaleco']) for (const [p, b] of [[90, 120], [104, 125], [100, 90]]) { const m = { ...medidasIniciales(g, 'mujer', 'L'), pecho: p, panza: b }, r = crear(g, m, {}, { tipo: 'mujer', v: 'L' }); revisar(g, m, {}, { tipo: 'mujer', v: 'L' }, r); assert.ok(4 * pz(r, 'delantero').lados.find(l => l.n === 'ruedo').p[0][0] >= b * 10 + 39, g + ' no cierra abajo'); }
});
test('todas las tallas y estilos de partida', () => {
  let n = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? Array.from({ length: 18 }, (_, i) => 80 + i * 5) : TALLAS) for (const o of combos(PRENDAS[g].opciones)) {
    const m = medidasIniciales(g, tipo, v, o); revisar(g, m, o, { tipo, v }); assert.deepEqual(avisos(g, m, crear(g, m, o, { tipo, v })), [], `${g} ${tipo} ${v}`); n++;
  }
  console.log(n + ' combinaciones');
});
test('los puntos para trazar a mano reproducen la pieza', () => {
  for (const g of ORDEN) for (const p of crear(g, medidasIniciales(g, PRENDAS[g].tipos[0], PRENDAS[g].tipos[0] === 'nino' ? 110 : 'M'), {}).piezas) {
    const q = puntos(p); let peor = 0;
    for (const c of p.corte) { let d = 1e9; for (let i = 0; i < q.pts.length; i++) { const a = [q.pts[i].x + q.x0, q.pts[i].y + q.y0], b0 = q.pts[(i + 1) % q.pts.length], b = [b0.x + q.x0, b0.y + q.y0], l = dist(a, b) || 1, t = Math.max(0, Math.min(1, ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / l / l)); d = Math.min(d, dist(c, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } peor = Math.max(peor, d); }
    assert.ok(peor < 3.1, `${g} ${p.id} ${peor.toFixed(1)} mm unido con rectas`);
  }
});
// ---- proporciones que revisa quien hace moldes ----
const enY = (s, y) => { let m = null; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); m = m === null ? x : Math.min(m, x); } } return m; };
const nace = (g, tipo, v, o = {}, mas = {}) => { const m = { ...medidasIniciales(g, tipo, v, o), ...mas }; return { m, r: crear(g, m, o, { tipo, v }) }; };
const pie = (r, id, n) => r.piezas.find(p => p.id === id).lados.find(l => l.n === n).p, sisas = r => ['delantero', 'trasero'].reduce((s, id) => s + largo(pie(r, id, 'sisa')), 0);
const anchoPecho = r => 2 * (pie(r, 'delantero', 'sisa').at(-1)[0] + pie(r, 'trasero', 'sisa').at(-1)[0]);
const DE = { nino: [80, 95, 110, 125, 140, 160], mujer: TALLAS, hombre: TALLAS };
test('la espalda es más ancha que el pecho, para mover los brazos', () => {
  for (const g of TORSO) for (const tipo of PRENDAS[g].tipos) for (const v of DE[tipo]) { const { r } = nace(g, tipo, v), F = pie(r, 'delantero', 'sisa'), B = pie(r, 'trasero', 'sisa'), S = Math.max(F[0][1], B[0][1]), U = F.at(-1)[1], y = S + (U - S) * 0.45, d = 2 * (enY(B, y) - enY(F, y)); assert.ok(['blusa', 'basico', 'vestidoRecto'].includes(g) || (g === 'jumper' && tipo === 'mujer') ? d > -8 : d >= 7, `${g} ${tipo} ${v} ${d.toFixed(1)}`); }
});
test('lo que va encima es más ancho que lo que va debajo', () => {
  for (const tipo of ['nino', 'mujer', 'hombre']) for (const v of DE[tipo]) { const c = nace('camisa', tipo, v, { mangas: 'larga' }).r, h = nace('chaleco', tipo, v).r, z = nace('chumpa', tipo, v).r; assert.ok(sisas(h) >= sisas(c) + 8, `chaleco ${tipo} ${v} ${sisas(h)} ${sisas(c)}`); assert.ok(anchoPecho(z) >= anchoPecho(c) + 40, `chumpa ${tipo} ${v}`); assert.ok(z.piezas.find(p => p.id === 'manga').ancho > c.piezas.find(p => p.id === 'manga').ancho + 15, `chumpa manga ${tipo} ${v}`); if (tipo !== 'hombre') assert.ok(sisas(nace('jumper', tipo, v).r) >= sisas(c) + 8, `jumper ${tipo} ${v}`); }
});
test('de una talla a la que sigue nada salta', () => {
  for (const g of TORSO.filter(g => PRENDAS[g].tipos.includes('nino'))) { let a = null; for (let v = 80; v <= 160; v += 5) { const w = anchoPecho(nace(g, 'nino', v).r); if (a) assert.ok(w - a < 45 && w >= a, `${g} ${v} ${w - a}`); a = w; } }
  for (const tipo of ['mujer', 'hombre']) { let a = 0; for (const v of TALLAS) { const f = pie(nace('filipina', tipo, v).r, 'delantero', 'escote')[0][1]; assert.ok(f >= a - 0.5, `escote ${tipo} ${v}`); a = f; } }
});
test('a la altura del busto sobran al menos 5 cm, también con mucho busto', () => {
  for (const g of ['basico', 'blusa', 'vestidoRecto']) for (const v of TALLAS) for (const d of [0, 4, 9]) { const { m, r } = nace(g, 'mujer', v, {}); const n = crear(g, { ...m, sobrePecho: m.sobrePecho - d }, {}, { tipo: 'mujer', v }), yb = Math.max(m.altoBusto * 10, 0), F = n.piezas[0].lados.filter(l => l.n === 'costado')[0].p, B = pie(n, 'trasero', 'costado'), w = 2 * (enY(F, Math.min(yb, F.at(-1)[1] - 1)) + enY(B, yb)); assert.ok(w >= m.pecho * 10 + 48, `${g} ${v} ${d} ${w - m.pecho * 10}`); }
});
test('la cintura de la licra no queda como embudo y el peto de la gabacha cierra en la cintura', () => {
  for (const tipo of ['nino', 'mujer']) for (const v of DE[tipo]) { const { m, r } = nace('licra', tipo, v); assert.ok(r.abreCintura <= m.cintura * 10 * 1.04, `licra ${v}`); assert.ok(r.abreCintura * 1.45 >= m.cadera * 10); }
  for (const tipo of ['nino', 'mujer', 'hombre']) for (const v of DE[tipo]) { const { m, r } = nace('gabacha', tipo, v), t = r.rects.find(q => q.id === 'tiraCuello').w - 20, arriba = 2 * pie(r, 'delantal', 'arriba')[1][0]; assert.ok(t + arriba > Math.min(585, 485 + (m.pecho * 10 - 510) * 0.2) * 1.05, `cabeza ${v}`); assert.ok(tipo === 'nino' || (r.cintura > 240 && r.cintura < 330 && t < 700), `${tipo} ${v} ${r.cintura} ${t}`); }
});

test('mucho busto: el costado no hace pico y la espalda no se tuerce; hombros angostos: la manga no crece', () => {
  for (const g of ['blusa', 'basico', 'vestidoRecto', 'camisaVestir']) for (const [v, p, s] of [['M', 96, 88], ['M', 104, 90], ['M', 110, 94], ['XL', 125, 105]]) {
    const r = crear(g, { ...medidasIniciales(g, 'mujer', v), pecho: p, sobrePecho: s }, {}, { tipo: 'mujer', v }), id = `${g} ${p}/${s}`, [F, B] = ['delantero', 'trasero'].map(n => pz(r, n)), cae = P => { const q = P.lados.find(l => l.n === 'costado').p; return Math.abs(Math.atan2(q.at(-1)[0] - q[0][0], q.at(-1)[1] - q[0][1]) * 180 / Math.PI); };
    const x = angulo(F, ...UNE.axila) + angulo(B, ...UNE.axila); assert.ok(Math.abs(x - 180) < 8, `${id} axila ${x.toFixed(0)}`); assert.ok(cae(F) < 26 && cae(B) < 11, `${id} costados ${cae(F).toFixed(0)} ${cae(B).toFixed(0)}`); assert.ok(r.enBusto >= p * 10 + 45, id + ' busto');
  }
  for (const [g, tipo, v] of [['vestidoRecto', 'mujer', 'M'], ['camisaVestir', 'hombre', 'M'], ['chumpa', 'hombre', 'L'], ['blusa', 'mujer', 'S']]) { const o = { mangas: 'corta' }, m = medidasIniciales(g, tipo, v, o), brazo = e => pz(crear(g, { ...m, espalda: e }, o, { tipo, v }), 'manga').ancho; assert.ok(Math.abs(brazo(m.espalda - 6) - brazo(m.espalda)) < 18, g); }
});
