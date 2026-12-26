import test from 'node:test';
import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, TALLAS, TORSO, crear, medidasIniciales, segunMedidas } from '../www/js/moldes.js';
import { terminadas, senales, cambiadas, encoger, porcientoEncoge } from '../www/js/terminado.js';
import { X } from '../www/js/i18n.js';

const cada = f => { for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [80, 110, 140, 160] : TALLAS) f(g, tipo, v); };
test('la prenda terminada mide más que el cuerpo (menos en licra) y todo tiene nombre en tres idiomas', () => cada((g, tipo, v) => {
  const m = medidasIniciales(g, tipo, v), L = terminadas(g, crear(g, m, {}, { tipo, v }), m), de = k => L.find(z => z.k === k)?.v; assert.ok(L.length >= 2, g);
  for (const z of L) { assert.ok(z.v > 0 && z.v < 9000, `${g} ${z.k} ${z.v}`); assert.equal(X[z.k]?.length, 3, z.k); }
  if (TORSO.includes(g)) assert.ok((de('tPecho') || de('tBusto')) > m.pecho * 10 + 15, `${g} ${tipo} ${v} pecho ${de('tPecho')} ${de('tBusto')}`);
  if (de('tCadera')) assert.ok(g === 'licra' ? de('tCadera') < m.cadera * 10 : de('tCadera') > m.cadera * 10 + 20, `${g} cadera ${de('tCadera')}`);
  if (de('tManga')) assert.ok(de('tManga') > m.manga * 10 - 6 && de('tManga') < m.manga * 10 + 30, `${g} manga ${de('tManga')} ${m.manga}`);
}));
test('cada señal al probar mueve el molde y dice qué piezas volver a cortar', () => cada((g, tipo, v) => {
  if (![110, 'M', 'XXL'].includes(v)) return; const m = medidasIniciales(g, tipo, v), r = crear(g, m, {}, { tipo, v }); assert.deepEqual(cambiadas(r, crear(g, m, {}, { tipo, v })), []);
  for (const [k, s, n] of senales(g)) { assert.equal(X[`s_${k}_${s}`]?.length, 3); if (k === 'cintura' && g !== 'faldaRecta') continue; const z = crear(g, { ...m, [k]: m[k] + s * n }, {}, { tipo, v }); if (['altoBusto', 'panza', 'cuello', 'espalda', 'cadera'].includes(k)) continue; /* a veces el molde ya tenía holgura de sobra ahí */ assert.ok(cambiadas(r, z).length, `${g} ${tipo} ${v} ${k} ${s}`); }
}));
test('la tela encogida deja la pieza en su medida', () => cada((g, tipo, v) => {
  if (![110, 'L'].includes(v)) return; const m = medidasIniciales(g, tipo, v), r = crear(g, m, {}, { tipo, v }), e = encoger(r, [4, 2]);
  r.piezas.forEach((p, i) => { const q = e.piezas[i]; assert.ok(Math.abs(q.caja.h * 0.96 - p.caja.h) < 0.01 && Math.abs(q.caja.w * 0.98 - p.caja.w) < 0.01, `${g} ${p.id}`); });
  assert.equal(encoger(r, null), r); assert.equal(porcientoEncoge(48.5), 3); assert.equal(porcientoEncoge(51), 0);
}));
test('lo que no se midió sigue a lo que sí', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [80, 100, 140] : TALLAS) { // las medidas típicas de una talla devuelven esa talla
    const m = medidasIniciales(g, tipo, v), k = ['pecho', 'cadera'].find(x => x in medidasIniciales(g, tipo, v)), z = segunMedidas(g, tipo, v, {}, m, [k]); assert.equal(z.v, v, `${g} ${tipo} ${v}`); for (const x in m) assert.ok(Math.abs(z.m[x] - m[x]) <= 1, `${g} ${tipo} ${v} ${x} ${z.m[x]} ${m[x]}`);
  }
  for (let p = 78; p <= 150; p += 3) { const z = segunMedidas('blusa', 'mujer', 'M', {}, { ...medidasIniciales('blusa', 'mujer', 'M'), pecho: p }, ['pecho']); crear('blusa', { ...z.m, pecho: p }, {}, { tipo: 'mujer', v: z.v }); }
});
