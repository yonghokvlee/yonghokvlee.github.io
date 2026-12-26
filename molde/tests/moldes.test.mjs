// Lo que debe cumplirse al coser: las costuras que se unen miden igual, la prenda rodea el cuerpo y ninguna línea se cruza.
import test from 'node:test'; import assert from 'node:assert/strict';
import { neta } from '../www/js/ajuste.js';
import { vestida, ORDEN, PRENDAS, TALLAS, COSTURAS, crear, medidasIniciales, avisos, tela, puntos, TORSO } from '../www/js/moldes.js';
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
    assert.ok(r.cinturaTotal >= e10('cintura') + 25 || r.cinturaTotal >= e10('pecho') + 55, id + ' cintura ' + r.cinturaTotal); assert.ok(r.rects[0].w - 2 * r.mc > r.cinturaTotal * 0.75, id); cerca(2 * (r.rects[1].w - 20 - r.mc), r.rects[0].w - 2 * r.mc, 0.1, id + ' paños');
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
  if (g === 'camisaVestir') {
    const [F, B, Y, M, C, S] = ['delantero', 'trasero', 'canesu', 'manga', 'cuello', 'pieCuello'].map(n => pz(r, n));
    cerca(lado(F, 'hombro'), lado(Y, 'hombro'), 0.1, id + ' canesú adelante'); cerca(lado(B, 'canesu') - r.tabla, lado(Y, 'canesu'), 0.1, id + ' canesú atrás'); cerca(lado(F, 'costado'), lado(B, 'costado'), 0.5, id + ' costado');
    cerca(2 * lado(M, 'sisa'), lado(F, 'sisa') + lado(B, 'sisa') + lado(Y, 'sisa') + 10, 1.5, id + ' manga en sisa'); cerca(lado(S, 'pie'), lado(F, 'escote') + lado(Y, 'escote'), 1, id + ' pie en escote'); cerca(lado(C, 'pie'), lado(S, 'union'), 1, id + ' cuello en pie');
    const abrochado = 2 * lado(S, 'pie') - 30; assert.ok(abrochado >= e10('cuello') + 5 && abrochado <= e10('cuello') + 40, id + ' cuello ' + abrochado); assert.ok(Y.costura.every(q => q[1] >= -40) && lado(Y, 'doblez') > 50 && lado(Y, 'sisa') > 40, id + ' canesú');
    const b = F.marcas.filter(k => k.t === 'boton').map(k => k.p[0][1]); for (let i = 1; i < b.length; i++) assert.ok(b[i] - b[i - 1] > 60 && b[i] - b[i - 1] < 115, id + ' botones'); const V = vestida(r); assert.ok(Math.max(...V.piezas[0].costura.map(q => q[0])) * 2 + Math.max(...V.piezas[1].costura.map(q => q[0])) * 2 >= e10('pecho') + 14, id + ' pecho');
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
    assert.ok(r.escote * 1.25 >= Math.min(585, 485 + (e10('pecho') - 510) * 0.2) - 1, id + ' no pasa la cabeza'); assert.ok(2 * lado(C, 'orilla') > 520 && 2 * lado(C, 'orilla') < 760, id + ' abertura ' + 2 * lado(C, 'orilla'));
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
  if (g === 'paletones') { const p = r.pal; cerca(p.n * p.paso + 2 * p.orilla, r.rects[0].w, 0.1, id); cerca(p.n * p.visC, e10('cintura') + 20, 0.1, id); assert.ok(p.F >= e10('cadera') + 39); }
  if (g === 'faldaPisos') { const W = r.rects.map(q => (q.w - 2 * r.mc) * q.copias); assert.ok(W[0] >= e10('cadera') * 1.2 && r.rects.every(q => q.w <= 740 && q.copias % 2 === 0), id); for (let i = 1; i < W.length; i++) cerca(W[i] / W[i - 1], 1.5, 0.01, id); cerca(r.rects.reduce((s, q) => s + q.h, 0) - 65 - 2 * r.mc * (W.length - 1), e10('largo'), 0.1, id + ' largo'); }
  if (g === 'faldaElastico') assert.ok(2 * (r.rects[0].w - 2 * r.mc) >= e10('cadera') * 1.2, id);
  const L = tela(r).largo; assert.ok(L > 0 && L < 9000, id + ' tela ' + L);
}
// Al unir dos piezas, la orilla debe seguir sin pico: los dos ángulos de la esquina suman 180°
const angulo = (p, a, b) => { const A = p.lados.find(l => l.n === a).p, B = p.lados.find(l => l.n === b).p, fin = A.at(-1), u = [A.at(-2)[0] - fin[0], A.at(-2)[1] - fin[1]], v = [B[1][0] - B[0][0], B[1][1] - B[0][1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI; };
const UNE = { escote: ['escote', 'hombro'], hombro: ['hombro', 'sisa'], axila: ['sisa', 'costado'], ruedo: ['costado', 'ruedo'], tiro: ['tiro', 'entrepierna'], cintura: ['cintura', 'costado'] };
test('las esquinas que se unen siguen sin pico y los piquetes casan', () => {
  const uniones = { playera: ['escote', 'hombro', 'axila', 'ruedo'], camisa: ['escote', 'hombro', 'axila', 'ruedo'], bata: ['escote', 'hombro', 'axila', 'ruedo'], capucha: ['escote', 'hombro', 'axila', 'ruedo'], blusa: ['escote', 'hombro', 'axila'], basico: ['escote', 'hombro', 'axila'], vestidoRecto: ['escote', 'hombro', 'axila'], filipina: ['hombro', 'axila', 'ruedo'], jumper: ['hombro'], chumpa: ['escote', 'hombro', 'axila', 'ruedo'], chaleco: ['hombro', 'axila'], licra: ['tiro'], vestido: ['escote', 'hombro'], pantalon: ['tiro'], pantalonVestir: ['tiro'], faldaRecta: ['cintura'] };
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
  for (const tipo of ['nino', 'mujer', 'hombre']) for (const v of DE[tipo]) { const c = nace('camisa', tipo, v).r, h = nace('chaleco', tipo, v).r, z = nace('chumpa', tipo, v).r; assert.ok(sisas(h) >= sisas(c) + 8, `chaleco ${tipo} ${v} ${sisas(h)} ${sisas(c)}`); assert.ok(anchoPecho(z) >= anchoPecho(c) + 40, `chumpa ${tipo} ${v}`); assert.ok(z.piezas.find(p => p.id === 'manga').ancho > c.piezas.find(p => p.id === 'manga').ancho + 15, `chumpa manga ${tipo} ${v}`); if (tipo !== 'hombre') assert.ok(sisas(nace('jumper', tipo, v).r) >= sisas(c) + 8, `jumper ${tipo} ${v}`); }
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
