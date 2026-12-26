// Trazar a mano: cada orilla se dibuja una vez, en orden, y ninguna medida del paso a paso se aparta de la pieza.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, crear, medidasIniciales, puntos } from '../www/js/moldes.js';
import { orillas, separar, dibujo } from '../www/js/traza.js'; import { X } from '../www/js/i18n.js';
test('los pasos recorren todos los puntos y cierran la pieza', () => {
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) { const v = tipo === 'nino' ? 110 : 'M';
    for (const p of crear(g, medidasIniciales(g, tipo, v), {}, { tipo, v }).piezas) {
      const S = orillas(p), n = puntos(p).pts.length, id = `${g} ${p.id}`, vistos = S.flatMap(s => s.ids);
      assert.equal(vistos.length, n, id); assert.equal(new Set(vistos).size, n, id); assert.equal(vistos.at(-1), S[0].de, id + ' no cierra');
      S.forEach((s, i) => { if (i) assert.equal(s.de, S[i - 1].ids.at(-1), id); assert.ok(X['l_' + s.n], `${id} sin nombre: ${s.n}`); assert.ok(!/NaN|undefined/.test(dibujo(p, S, i, { txt: v => (v / 10).toFixed(1) })), id); });
    } }
});
test('los rótulos no se enciman', () => { const r = separar([10, 10, 11, 80], 12, 0, 200).sort((a, b) => a - b); for (let i = 1; i < r.length; i++) assert.ok(r[i] - r[i - 1] >= 11.9); });
