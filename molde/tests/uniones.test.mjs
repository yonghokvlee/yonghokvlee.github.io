// Al coser dos piezas, la orilla que queda debe seguir de corrido: sin pico ni hueco en la unión.
import test from 'node:test'; import assert from 'node:assert/strict';
import { ORDEN, PRENDAS, TALLAS, crear, medidasIniciales } from '../www/js/moldes.js';
import { area, dist } from '../www/js/geom.js'; import { combos } from './revisar.mjs';

// Ángulo interior de la pieza donde se tocan los lados `a` y `b`
function angulo(p, a, b) {
  const n = p.lados.length, r = [];
  for (let i = 0; i < n; i++) {
    const A = p.lados[i], B = p.lados[(i + 1) % n]; if (!(A.n === a && B.n === b || A.n === b && B.n === a)) continue;
    const c = A.p.at(-1), u = [...A.p].reverse().find(q => dist(q, c) > 0.8), v = B.p.find(q => dist(q, c) > 0.8), g = (Math.atan2(u[1] - c[1], u[0] - c[0]) - Math.atan2(v[1] - c[1], v[0] - c[0])) * 180 / Math.PI;
    r.push(((area(p.costura) > 0 ? g : -g) + 720) % 360);
  }
  return r.length === 1 ? r[0] : null;
}
const PARES = [['delantero', 'trasero'], ['delantero', 'canesu'], ['faldaDelantera', 'faldaTrasera'], ['vistaEscote', 'vistaEscoteAtras']];
const ESQUINAS = [['hombro', 'escote'], ['hombro', 'sisa'], ['costado', 'sisa'], ['costado', 'ruedo'], ['costado', 'cintura'], ['entrepierna', 'tiro'], ['entrepierna', 'ruedo']];
// La cola de camisa sube a propósito en el costado; la licra sube atrás y la tela estira
const tope = (g, x, y) => g === 'camisaVestir' && y === 'ruedo' ? 16 : g === 'licra' && y === 'cintura' ? 15 : g === 'pantalonVestir' && y === 'tiro' ? 12 : 10;

test('las orillas siguen de corrido al unir las piezas, en todas las tallas', () => {
  let vistas = 0;
  for (const g of ORDEN) for (const tipo of PRENDAS[g].tipos) for (const v of tipo === 'nino' ? [85, 90, 100, 120, 140, 160] : TALLAS) for (const o of combos(PRENDAS[g].opciones)) {
    const r = crear(g, medidasIniciales(g, tipo, v, o), o, { tipo, v }, 10), z = n => r.piezas.find(p => p.id === n), id = `${g} ${tipo} ${v} ${JSON.stringify(o)}`;
    for (const [a, b] of PARES) { const A = z(a), B = z(b); if (A && B) for (const [x, y] of ESQUINAS) { const i = angulo(A, x, y), j = angulo(B, x, y); if (i === null || j === null) continue; vistas++; assert.ok(Math.abs(i + j - 180) <= tope(g, x, y), `${id} ${a} y ${b}, ${x} con ${y}: ${(i + j).toFixed(0)}°`); } }
    for (const p of r.piezas) if (p.doblez) for (const n of ['ruedo', 'cintura', 'canesu', 'pie']) { const x = angulo(p, n, 'doblez'); if (x !== null) { vistas++; assert.ok(Math.abs(x - 90) <= 8, `${id} ${p.id}: ${n} hace pico en el doblez, ${x.toFixed(0)}°`); } }
  }
  assert.ok(vistas > 3000, 'uniones vistas: ' + vistas);
});
