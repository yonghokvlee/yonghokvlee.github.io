// Lo que debe cumplirse al coser: las costuras que se unen miden igual, la prenda rodea el cuerpo y ninguna línea se cruza.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, TALLAS, COSTURAS, crear, medidasIniciales, avisos, tela, puntos } from '../www/js/moldes.js';
import { largo, seCruza, area, dist } from '../www/js/geom.js';
import { azar } from './util.mjs';
const lado = (p, n) => p.lados.filter(l => l.n === n).reduce((s, l) => s + largo(l.p), 0), pz = (r, id) => r.piezas.find(p => p.id === id);
const cerca = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a.toFixed(1)} y ${b.toFixed(1)} mm`);
const combos = ops => Object.entries(ops).reduce((r, [k, vs]) => r.flatMap(o => vs.map(v => ({ ...o, [k]: v }))), [{}]);
export function revisar(g, m, o, ctx, r = crear(g, m, o, ctx)) {
  const id = `${g} ${JSON.stringify(m)} ${JSON.stringify(o)}`;
  for (const p of r.piezas) {
    assert.ok([...p.corte, ...p.costura].flat().every(Number.isFinite), id + ' número inválido ' + p.id);
    assert.ok(!seCruza(p.costura), id + ' costura cruzada ' + p.id); assert.ok(!seCruza(p.corte), id + ' corte cruzado ' + p.id);
    assert.ok(Math.abs(area(p.corte)) - Math.abs(area(p.costura)) > (r.mc ? 0 : -1), id + ' corte menor ' + p.id);
    assert.ok(puntos(p).pts.length >= 4, id);
  }
  const e10 = k => m[k] * 10;
  if (g === 'pantalon') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); cerca(lado(F, 'entrepierna'), lado(B, 'entrepierna'), 1, id + ' entrepierna');
    assert.ok(r.abreCintura >= e10('cadera'), id + ` no pasa por la cadera: ${r.abreCintura}`);
    const tiro = lado(F, 'tiro') + lado(B, 'tiro'); assert.ok(tiro > 2 * e10('tiro') + e10('cadera') * 0.12, id + ' tiro corto ' + tiro);
  }
  if (g === 'vestido') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga');
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); if (M) cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 10, 1, id);
    assert.ok(r.cinturaTotal >= e10('cintura') + 25 || r.cinturaTotal >= e10('pecho') + 55, id + ' cintura ' + r.cinturaTotal); assert.ok(2 * (r.rects[0].w - 2 * r.mc) > r.cinturaTotal * 1.5, id);
  }
  if (g === 'vestidoSuelto') { const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa'), 1, id); assert.ok(r.enCadera >= e10('cadera') + 55, id + ' cadera ' + r.enCadera); }
  if (g === 'playera' || g === 'camisa' || g === 'bata') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga');
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id + ' hombro'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id + ' costado');
    cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + (g === 'playera' ? 0 : 10), 1, id + ' manga en sisa');
    const q = Math.max(...F.costura.map(a => a[0])); assert.ok(4 * q >= e10('pecho') + 14, id + ' pecho');
    assert.ok(M.ancho >= e10('pecho') * 0.28 + 20, id + ' manga angosta ' + M.ancho);
    if (g !== 'playera') { cerca(r.cuelloPieza, r.escote, 1, id + ' cuello en escote'); assert.ok(r.escote >= e10('cuello') + 10 && r.escote <= e10('cuello') + 35, id + ' escote ' + r.escote + ' ' + m.cuello); }
    else assert.ok((r.rects[0].w - 2 * r.mc) * 1.6 > Math.min(585, 485 + (e10('pecho') - 510) * 0.2), id + ' no pasa la cabeza');
  }
  if (g === 'blusa') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), [a, p, b] = F.marcas[0].p;
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); if (M) { cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 12, 1, id + ' manga'); assert.ok(M.ancho >= e10('pecho') * 0.28 + 20, id + ' manga angosta'); }
    cerca(dist(a, p), dist(p, b), 0.5, id + ' lados de la pinza'); cerca(dist(a, b), r.pinza, 0.5, id + ' pinza'); assert.ok(r.enBusto >= e10('pecho') + 50, id + ' busto'); assert.ok(r.escote >= 600, id + ' no pasa la cabeza ' + r.escote);
    for (const [P, n] of [[F, 'F'], [B, 'B']]) assert.ok(P.costura.every(q => q[1] >= -1), id + n);
  }
  if (g === 'capucha') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), C = pz(r, 'capucha');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa'), 1, id + ' manga'); cerca(lado(C, 'pie'), lado(F, 'escote') + lado(B, 'escote'), 1, id + ' capucha en escote');
    assert.ok(r.escote * 1.25 >= Math.min(585, 485 + (e10('pecho') - 510) * 0.2) - 1, id + ' no pasa la cabeza'); assert.ok(2 * lado(C, 'orilla') > 520 && 2 * lado(C, 'orilla') < 760, id + ' abertura ' + 2 * lado(C, 'orilla'));
  }
  if (g === 'pantalonVestir') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), V = pz(r, 'vistaBolsa'), A = pz(r, 'bolsaAtras'), D = pz(r, 'bolsaAdelante'), J = pz(r, 'vistaBragueta'); cerca(lado(F, 'costado') + r.largoSup, lado(B, 'costado'), 0.5, id + ' costado'); cerca(lado(F, 'entrepierna'), lado(B, 'entrepierna'), 1, id + ' entrepierna');
    cerca(lado(F, 'bocaBolsa'), lado(D, 'bocaBolsa'), 0.1, id + ' boca'); cerca(lado(A, 'costado') - lado(D, 'costado'), r.largoSup, 1, id + ' bolsa en costado'); assert.ok(V && J && lado(J, 'tiro') >= r.linea.zip, id + ' bragueta');
    cerca(2 * (F.cinturaNeta + B.cinturaNeta), e10('cintura') + 20, 1.5, id + ' cintura'); assert.ok(r.enCadera >= e10('cadera') + 50, id + ' cadera');
    const T = lado(F, 'tiro') + lado(B, 'tiro'); if (ctx.tipo !== 'nino') assert.ok(T >= (2 * e10('tiro') + 0.2 * e10('cadera')) * 0.97, `${id} tiro corto ${T.toFixed(0)}`);
  }
  if (g === 'faldaRecta') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + " costado"); cerca(2 * (F.cinturaNeta + B.cinturaNeta), e10('cintura') + 20, 1.5, id + ' cintura');
  }
  if (g === 'circular') { const C = r.piezas[0]; cerca(4 * lado(C, 'cintura'), r.base, 3, id + ' cintura'); assert.ok(r.base > e10('cadera')); }
  // la costura del tiro no puede ser más corta que el cuerpo (cintura a cintura, estimado con tiro y cadera)
  if (g === 'pantalon' && ctx.tipo !== 'nino') { const T = r.piezas.reduce((x, p) => x + lado(p, 'tiro'), 0); assert.ok(T >= (2 * e10('tiro') + 0.2 * e10('cadera')) * 0.99, `${id} tiro corto ${T.toFixed(0)}`); }
  if (g === 'paletones') { const p = r.pal; cerca(p.n * p.paso + 2 * r.mc, r.rects[0].w, 0.1, id); cerca(p.n * p.visC, e10('cintura') + 20, 0.1, id); assert.ok(p.F >= e10('cadera') + 39); }
  if (g === 'faldaElastico') assert.ok(2 * (r.rects[0].w - 2 * r.mc) >= e10('cadera') * 1.2, id);
  const L = tela(r).largo; assert.ok(L > 0 && L < 9000, id + ' tela ' + L);
}
test('todas las tallas y estilos de partida', () => {
  let n = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? Array.from({ length: 18 }, (_, i) => 80 + i * 5) : TALLAS) for (const o of combos(PRENDAS[g].opciones)) {
    const m = medidasIniciales(g, tipo, v, o); revisar(g, m, o, { tipo, v }); assert.deepEqual(avisos(g, m, crear(g, m, o, { tipo, v })), [], `${g} ${tipo} ${v}`); n++;
  }
  console.log(n + ' combinaciones');
});
test('cuerpos distintos a la talla (±15 %)', () => {
  const R = azar(7); let n = 0, av = 0;
  for (let i = 0; i < 6000; i++) {
    const g = ORDEN[i % ORDEN.length], ts = PRENDAS[g].tipos, tipo = ts[Math.floor(R() * ts.length)], v = tipo === 'nino' ? 80 + Math.floor(R() * 85) : TALLAS[Math.floor(R() * 5)];
    const o = Object.fromEntries(Object.entries(PRENDAS[g].opciones).map(([k, a]) => [k, a[Math.floor(R() * a.length)]])), m = medidasIniciales(g, tipo, v, o);
    for (const k in m) m[k] = Math.round(m[k] * (0.85 + R() * 0.3) * 2) / 2;
    const r = crear(g, m, o, { tipo, v }, COSTURAS[i % 4]); if (avisos(g, m, r).length) { av++; continue; }
    revisar(g, m, o, { tipo, v }, r); n++;
  }
  console.log(n + ' cuerpos sin aviso, ' + av + ' con aviso');
});
test('los puntos para trazar a mano reproducen la pieza', () => {
  for (const g of ORDEN) for (const p of crear(g, medidasIniciales(g, PRENDAS[g].tipos[0], PRENDAS[g].tipos[0] === 'nino' ? 110 : 'M'), {}).piezas) {
    const q = puntos(p); let peor = 0;
    for (const c of p.corte) { let d = 1e9; for (let i = 0; i < q.pts.length; i++) { const a = [q.pts[i].x + q.x0, q.pts[i].y + q.y0], b0 = q.pts[(i + 1) % q.pts.length], b = [b0.x + q.x0, b0.y + q.y0], l = dist(a, b) || 1, t = Math.max(0, Math.min(1, ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1])) / l / l)); d = Math.min(d, dist(c, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])); } peor = Math.max(peor, d); }
    assert.ok(peor < 3.1, `${g} ${p.id} ${peor.toFixed(1)} mm unido con rectas`);
  }
});
