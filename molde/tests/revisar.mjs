// Lo que se revisa en cada molde; lo usan moldes.test.mjs y cuerpos-*.test.mjs
import assert from 'node:assert/strict';
import { neta } from '../www/js/ajuste.js';
import { vestida, ORDEN, PRENDAS, TALLAS, COSTURAS, crear, medidasIniciales, avisos, tela, puntos, TORSO } from '../www/js/moldes.js';
import { largo, seCruza, area, dist } from '../www/js/geom.js';
import { azar } from './util.mjs';
export const lado = (p, n) => p.lados.filter(l => l.n === n).reduce((s, l) => s + largo(l.p), 0), pz = (r, id) => r.piezas.find(p => p.id === id);
export const cerca = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a.toFixed(1)} y ${b.toFixed(1)} mm`);
export const combos = ops => Object.entries(ops).reduce((r, [k, vs]) => r.flatMap(o => vs.map(v => ({ ...o, [k]: v }))), [{}]);
export function revisar(g, m, o, ctx, r = crear(g, m, o, ctx)) {
  const id = `${g} ${JSON.stringify(m)} ${JSON.stringify(o)}`;
  for (const p of r.piezas) {
    assert.ok([...p.corte, ...p.costura].flat().every(Number.isFinite), id + ' número inválido ' + p.id);
    assert.ok(!seCruza(p.costura), id + ' costura cruzada ' + p.id); assert.ok(!seCruza(p.corte), id + ' corte cruzado ' + p.id);
    assert.ok(Math.abs(area(p.corte)) - Math.abs(area(p.costura)) > (r.mc ? 0 : -1), id + ' corte menor ' + p.id);
    assert.ok(puntos(p).pts.length >= 4, id);
    p.lados.forEach((l, i) => assert.ok(dist(l.p.at(-1), p.lados[(i + 1) % p.lados.length].p[0]) < 0.05, `${id} ${p.id}: el lado ${l.n} no llega al siguiente`)); // si no, falta un tramo de la línea de coser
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
    assert.ok(r.cinturaTotal >= e10('cintura') + 25 || r.cinturaTotal >= e10('pecho') + 55, id + ' cintura ' + r.cinturaTotal); assert.ok(r.rects[0].w - 2 * r.mc > r.cinturaTotal * 0.75, id); cerca(2 * (r.rects[1].w - 20 - r.mc), r.rects[0].w - 2 * r.mc, 0.1, id + ' paños');
  }
  if (g === 'vestidoSuelto') { const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa'), 1, id); assert.ok(r.enCadera >= e10('cadera') + 55, id + ' cadera ' + r.enCadera); }
  if (g === 'polo') { const F = pz(r, 'delantero'), q = r.rects.find(x => x.id === 'tapeta'), a = F.marcas.find(k => k.t === 'tapeta').p, yR = Math.min(...F.lados.find(l => l.n === 'ruedo').p.map(z => z[1])); cerca(q.w - r.mc - 15, r.abreFrente, 0.5, id + ' tapeta'); assert.ok(a[1][1] < yR - 80, id + ' la abertura llega muy abajo'); assert.ok(r.escote + 2 * r.abreFrente > Math.min(585, 485 + (e10('pecho') - 510) * 0.2) + 10, id + ' no pasa la cabeza'); assert.ok(q.cruces.every(x => x > 5 && x < r.abreFrente - 10), id + ' botones'); }
  if (g === 'playera' || g === 'camisa' || g === 'bata' || g === 'polo') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga');
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id + ' hombro'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id + ' costado');
    cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + (g === 'playera' || g === 'polo' ? 0 : 10), 1, id + ' manga en sisa');
    const q = Math.max(...F.costura.map(a => a[0])); assert.ok(4 * q >= e10('pecho') + 14, id + ' pecho');
    assert.ok(M.ancho >= e10('pecho') * 0.28 + 20, id + ' manga angosta ' + M.ancho);
    if (g !== 'playera') { cerca(r.cuelloPieza, r.escote, 1, id + ' cuello en escote'); assert.ok(r.escote >= e10('cuello') + 10 && r.escote <= e10('cuello') + 35, id + ' escote ' + r.escote + ' ' + m.cuello); }
    else assert.ok((r.rects[0].w - 2 * r.mc) * 1.6 > Math.min(585, 485 + (e10('pecho') - 510) * 0.2), id + ' no pasa la cabeza');
  }
  if (g === 'camisaVestir') {
    const [F, B, Y, M, C, S] = ['delantero', 'trasero', 'canesu', 'manga', 'cuello', 'pieCuello'].map(n => pz(r, n));
    cerca(lado(F, 'hombro'), lado(Y, 'hombro'), 0.1, id + ' canesú adelante'); cerca(lado(B, 'canesu') - r.tabla, lado(Y, 'canesu'), 0.1, id + ' canesú atrás'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado');
    cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + lado(Y, 'sisa') + 10, 1.5, id + ' manga en sisa'); cerca(lado(S, 'pie'), lado(F, 'escote') + lado(Y, 'escote'), 1, id + ' pie en escote'); cerca(lado(C, 'pie'), lado(S, 'union'), 1, id + ' cuello en pie');
    const abrochado = 2 * lado(S, 'pie') - 30; assert.ok(abrochado >= e10('cuello') + 5 && abrochado <= e10('cuello') + 40, id + ' cuello ' + abrochado); assert.ok(Y.costura.every(q => q[1] >= -40) && lado(Y, 'doblez') > 50 && lado(Y, 'sisa') > 40, id + ' canesú');
    const b = F.marcas.filter(k => k.t === 'boton').map(k => k.p[0][1]); for (let i = 1; i < b.length; i++) assert.ok(b[i] - b[i - 1] > 57 && b[i] - b[i - 1] < 115, id + ' botones'); const V = vestida(r); assert.ok(Math.max(...V.piezas[0].costura.map(q => q[0])) * 2 + Math.max(...V.piezas[1].costura.map(q => q[0])) * 2 >= e10('pecho') + 14, id + ' pecho');
  }
  if (g === 'blusa') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), [a, p, b] = F.marcas[0].p;
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); if (M) { cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 14, 1, id + ' manga'); assert.ok(M.ancho >= e10('pecho') * 0.28 + 20, id + ' manga angosta'); }
    cerca(dist(a, p), dist(p, b), 0.5, id + ' lados de la pinza'); cerca(dist(a, b), r.pinza, 0.5, id + ' pinza'); assert.ok(r.enBusto >= e10('pecho') + 50, id + ' busto'); assert.ok(r.escote >= 600, id + ' no pasa la cabeza ' + r.escote);
    for (const [P, n] of [[F, 'F'], [B, 'B']]) assert.ok(P.costura.every(q => q[1] >= -1), id + n);
  }
  if (g === 'vestidoRecto') {
    const [F, B, Fa, Ba, M, Vf, Vb] = ['delantero', 'trasero', 'faldaDelantera', 'faldaTrasera', 'manga', 'vistaEscote', 'vistaEscoteAtras'].map(n => pz(r, n)), k = p => p.marcas.filter(z => z.t === 'pinza' && p.lados.find(l => l.n === 'cintura').p.some(q => dist(q, z.p[0]) < 1))[0];
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); cerca(lado(Fa, 'costado'), lado(Ba, 'costado'), 0.5, id + ' costado de la falda'); cerca(neta(F, 'cintura'), neta(Fa, 'cintura'), 3, id + ' talle y falda adelante'); cerca(neta(B, 'cintura'), neta(Ba, 'cintura'), 3, id + ' talle y falda atrás');
    for (const [a, b] of [[F, Fa], [B, Ba]]) if (k(a) && k(b)) cerca(k(a).p[0][0], k(b).p[0][0], 1, id + ' pinzas en línea'); cerca(lado(Vf, 'escote'), lado(F, 'escote'), 0.1, id); cerca(lado(Vb, 'escote'), lado(B, 'escote'), 0.1, id); if (M) { cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 16, 1, id + ' manga'); assert.ok(M.ancho >= (e10('pecho') + e10('sobrePecho')) * 0.14 + 20, id + ' manga angosta'); }
    assert.ok(r.enBusto >= e10('pecho') + 45 && r.enCadera >= e10('cadera') + 50, id + ' holgura'); cerca(r.enCintura, e10('cintura') + 40, 3, id + ' cintura'); assert.ok(r.extra[0].v <= 700 && r.abre > 140, id + ' zíper ' + r.extra[0].v);
  }
  if (g === 'basico') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga');
    cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 18, 1, id + ' manga');
    cerca(r.enCintura, e10('cintura') + 40, 3, id + ' cintura'); assert.ok(r.enBusto >= Math.max(e10('pecho'), e10('sobrePecho')) + 45, id + ' busto');
    for (const p of [F, B]) for (const k of p.marcas) cerca(dist(k.p[0], k.p[1]), dist(k.p[1], k.p[2]), 6, id + ' lados de la pinza');
  }
  if (g === 'filipina') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), Vf = pz(r, 'vistaEscote'), Vb = pz(r, 'vistaEscoteAtras');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + 6, 1, id + ' manga'); cerca(lado(Vf, 'escote'), lado(F, 'escote'), 0.1, id + ' vista'); cerca(lado(Vb, 'escote'), lado(B, 'escote'), 0.1, id + ' vista'); cerca(lado(Vf, 'hombro'), lado(Vb, 'hombro'), 0.1, id + ' vistas');
    assert.ok(r.escote >= 615, id + ' no pasa la cabeza ' + r.escote); assert.ok(4 * F.lados.find(l => l.n === 'ruedo').p[0][0] >= e10('panza') + 60, id + ' panza');
    const by = F.marcas.map(k => k.p.map(q => q[1])); assert.ok(Math.max(...by[0]) < Math.min(...by[1]), id + ' bolsas encimadas'); for (const k of F.marcas) assert.ok(k.p[1][0] < F.lados.find(l => l.n === 'costado').p[0][0] - 5, id + ' bolsa fuera');
  }
  if (g === 'jumper') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); assert.ok(lado(F, 'hombro') > 25, id + ' hombro');
    assert.ok(r.cinturaTotal >= e10('cintura') + 35, id + ' cintura ' + r.cinturaTotal); const p = r.pal; cerca(p.n * p.visC, r.cinturaTotal, 0.1, id + ' falda en talle'); assert.ok(p.F >= e10('cadera') + 39, id + ' cadera'); assert.ok(F.lados[0].p[0][1] < F.lados.find(l => l.n === 'cintura').p.at(-1)[1] - 30, id + ' V muy honda');
  }
  if (g === 'capucha') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), C = pz(r, 'capucha');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa'), 1, id + ' manga'); cerca(lado(C, 'pie'), lado(F, 'escote') + lado(B, 'escote'), 1, id + ' capucha en escote');
    assert.ok(r.escote * 1.1 >= Math.min(585, 485 + (e10('pecho') - 510) * 0.2) - 1, id + ' no pasa la cabeza'); assert.ok(2 * lado(C, 'orilla') > 520 && 2 * lado(C, 'orilla') < 760, id + ' abertura ' + 2 * lado(C, 'orilla'));
  }
  if (g === 'chumpa') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), M = pz(r, 'manga'), K = pz(r, 'canguro'), C = pz(r, 'capucha'), q = n => r.rects.find(x => x.id === n), esc = lado(F, 'escote') + lado(B, 'escote');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa'), 1, id + ' manga'); if (C) cerca(lado(C, 'pie'), esc, 1, id + ' capucha en escote'); else assert.ok((q('cuelloAlto').w - 2 * r.mc) / (2 * esc) > 0.9 && (q('cuelloAlto').w - 2 * r.mc) / (2 * esc) < 0.98, id + ' cuello');
    assert.ok(!F.doblez && F.copias === 2 && !K.doblez && K.copias === 2, id + ' abierta adelante'); const f = lado(F, 'frente') + q('bandaRuedo').h / 2 - r.mc + (C ? 0 : q('cuelloAlto').h / 2 - r.mc), z = r.extra.find(e => e.t === 'cierreSep').v; assert.ok(z >= f - 9 && z < f + 50, `${id} zíper ${z} en ${f}`);
    assert.ok(4 * F.lados.find(l => l.n === 'costado').p.at(-1)[0] >= e10('panza') + 60, id + ' no cierra'); assert.ok(F.marcas[0].p.every(p => p[0] >= 24), id + ' bolsa sobre el zíper');
  }
  if (g === 'chaleco') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), b = F.marcas.map(k => k.p[0][1]), ce = F.lados.find(l => l.n === 'centro').p.map(q => q[1]); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.1, id); cerca(lado(F, 'hombro'), lado(B, 'hombro'), 0.1, id); assert.ok(lado(F, 'hombro') > 25, id + ' hombro');
    assert.ok(r.piezas.every(p => p.yForro), id + ' forro'); assert.ok(Math.min(...b) > Math.min(...ce) + 5 && Math.max(...b) < Math.max(...ce) - 10, id + ' botones'); assert.ok(b.length >= 3 && b[1] - b[0] < 130, id + ' botones separados ' + (b[1] - b[0])); assert.ok(4 * F.lados.find(l => l.n === 'costado').p[0][0] >= e10('pecho') + 80, id + ' pecho');
  }
  if (g === 'licra') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado'); cerca(lado(F, 'entrepierna'), lado(B, 'entrepierna'), 1, id + ' entrepierna');
    assert.ok(r.abreCintura * 1.45 >= e10('cadera'), `${id} no pasa por la cadera ${r.abreCintura}`); const T = lado(F, 'tiro') + lado(B, 'tiro'); assert.ok(T * 1.1 >= 2 * e10('tiro') + 0.2 * e10('cadera'), `${id} tiro corto ${T.toFixed(0)}`); assert.ok(r.muslo > r.tobillo && r.muslo < e10('cadera') * 0.62, id + ' muslo ' + r.muslo);
  }
  if (g === 'pantalonVestir') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero'), V = pz(r, 'vistaBolsa'), A = pz(r, 'bolsaAtras'), D = pz(r, 'bolsaAdelante'), J = pz(r, 'vistaBragueta'); cerca(lado(F, 'costado') + r.largoSup, lado(B, 'costado'), 0.5, id + ' costado'); cerca(lado(F, 'entrepierna'), lado(B, 'entrepierna'), 1, id + ' entrepierna');
    cerca(lado(F, 'bocaBolsa'), lado(D, 'bocaBolsa'), 0.1, id + ' boca'); cerca(lado(A, 'costado') - lado(D, 'costado'), r.largoSup, 1, id + ' bolsa en costado'); assert.ok(V && J && lado(J, 'tiro') >= r.linea.zip, id + ' bragueta');
    cerca(2 * (F.cinturaNeta + B.cinturaNeta), e10('cintura') + 20, 1.5, id + ' cintura'); assert.ok(r.enCadera >= e10('cadera') + 50, id + ' cadera');
    const T = lado(F, 'tiro') + lado(B, 'tiro') + 2 * (r.rects[0].h / 2 - r.mc); if (ctx.tipo !== 'nino') assert.ok(T >= (2 * e10('tiro') + 0.2 * e10('cadera')) * 0.97, `${id} tiro corto ${T.toFixed(0)}`);
  }
  if (g === 'faldaRecta') {
    const F = pz(r, 'delantero'), B = pz(r, 'trasero');
    cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + " costado"); cerca(2 * (F.cinturaNeta + B.cinturaNeta), e10('cintura') + 20, 1.5, id + ' cintura');
  }
  if (g === 'circular') { const C = r.piezas[0]; cerca(4 * lado(C, 'cintura'), r.base, 3, id + ' cintura'); assert.ok(r.base > e10('cadera')); }
  // la costura del tiro no puede ser más corta que el cuerpo (cintura a cintura, estimado con tiro y cadera)
  if (g === 'pantalon' && ctx.tipo !== 'nino') { const T = r.piezas.reduce((x, p) => x + lado(p, 'tiro'), 0); assert.ok(T >= (2 * e10('tiro') + 0.2 * e10('cadera')) * 0.99, `${id} tiro corto ${T.toFixed(0)}`); }
  if (g === 'paletones') { const p = r.pal; cerca(p.n * p.vis + (p.n - 1) * 2 * p.fondo + 2 * p.orilla, r.rects[0].w, 0.1, id); cerca(p.n * p.visC, e10('cintura') + 20, 0.1, id); assert.ok(p.F >= e10('cadera') + 39); }
  if (g === 'faldaPisos') { const W = r.rects.map(q => (q.w - 2 * r.mc) * q.copias); assert.ok(W[0] >= e10('cadera') * 1.2 && r.rects.every(q => q.w <= 740 && q.copias % 2 === 0), id); for (let i = 1; i < W.length; i++) cerca(W[i] / W[i - 1], 1.5, 0.01, id); cerca(r.rects.reduce((s, q) => s + q.h, 0) - 65 - 2 * r.mc * (W.length - 1), e10('largo'), 0.1, id + ' largo'); }
  if (g === 'faldaElastico') assert.ok(2 * (r.rects[0].w - 2 * r.mc) >= e10('cadera') * 1.2, id);
  const L = tela(r).largo; assert.ok(L > 0 && L < 9000, id + ' tela ' + L);
}
export function cuerpos(semilla) {
  const R = azar(semilla); let n = 0, av = 0;
  for (let i = 0; i < 2000; i++) {
    const g = ORDEN[i % ORDEN.length], ts = PRENDAS[g].tipos, tipo = ts[Math.floor(R() * ts.length)], v = tipo === 'nino' ? 80 + Math.floor(R() * 85) : TALLAS[Math.floor(R() * 5)];
    const o = Object.fromEntries(Object.entries(PRENDAS[g].opciones).map(([k, a]) => [k, a[Math.floor(R() * a.length)]])), m = medidasIniciales(g, tipo, v, o);
    for (const k in m) m[k] = Math.round(m[k] * (0.85 + R() * 0.3) * 2) / 2;
    const r = crear(g, m, o, { tipo, v }, COSTURAS[i % 4]); if (avisos(g, m, r).length) { av++; continue; }
    revisar(g, m, o, { tipo, v }, r); n++;
  }
  console.log(n + ' cuerpos sin aviso, ' + av + ' con aviso');
}
