import test from 'node:test'; import assert from 'node:assert';
import { carretesDe, preparar, estudiar, reposo, ocupados, puedeJalar, pista, curva, PASO } from '../www/js/nucleo.js';
import { CAMPANA, DIARIOS } from '../www/js/niveles.js'; import { TONOS } from '../www/js/pintura.js'; import { T } from '../www/js/i18n.js';
const TODOS = [...CAMPANA.map((n, i) => ['campaña ' + (i + 1), n]), ...DIARIOS.map((n, i) => ['día ' + i, n])];

test('hay contenido para empezar', () => { assert.ok(CAMPANA.length >= 200); assert.equal(DIARIOS.length, 122); });
test('todos los nudos se terminan siguiendo las reglas, sin ninguna ayuda', () => {
  for (const [q, nv] of TODOS) {
    const n = preparar(nv), e = estudiar(n), jal = []; assert.ok(e.gana, q);
    while (reposo(n, jal).some((p, i) => p < n.hilos[i].largo)) { const i = pista(n, e, jal); assert.notEqual(i, null, q); assert.ok(puedeJalar(n, jal, i), q); jal.push(i); assert.ok(ocupados(n, jal).length <= carretesDe(n, reposo(n, jal)), q); }
  }
});
test('el orden de los toques no cambia el resultado', () => { for (const [q, nv] of TODOS.slice(0, 200)) { const n = preparar(nv), ids = n.hilos.map((h) => h.id).slice(0, 4); assert.deepEqual(reposo(n, ids), reposo(n, [...ids].reverse()), q); } });
test('cruces guardados están donde se ven', () => { for (const [q, nv] of TODOS) { const P = nv.t.map((t) => curva(t[1])); for (const [a, sa, b, sb] of nv.x) { const p = P[a][Math.round(sa / PASO)], r = P[b][Math.round(sb / PASO)]; assert.ok(Math.hypot(p[0] - r[0], p[1] - r[1]) < 7, q); } } });
test('colores y textos completos', () => { for (const [q, nv] of TODOS) assert.ok(nv.t.every(([c]) => c < TONOS.length), q); const k = Object.keys(T.es).sort(); for (const l of ['en', 'ko']) assert.deepEqual(Object.keys(T[l]).sort(), k); });

test('la meta que se muestra siempre se puede lograr: tope da un golpe posible y golpes lo cuenta', async () => {
  const { golpes, tope, preparar: pr, estudiar: es } = await import('../www/js/nucleo.js'); const { CAMPANA: C } = await import('../www/js/niveles.js');
  assert.equal(tope(pr(C[0]), es(pr(C[0]))), 5); assert.deepEqual(golpes(pr(C[0]), [0, 1, 2, 3, 4]), [0, 0, 0, 0, 5]);
  for (let i = 0; i < 200; i++) { const n = pr(C[i]); assert.ok(tope(n, es(n)) >= 2, `nivel ${i + 1}`); }
});

test('el camino de la pista llega al golpe prometido y el número de la punta dice la verdad', async () => {
  const { golpes, tope, valores, camino, preparar: pr, estudiar: es } = await import('../www/js/nucleo.js'); const { CAMPANA: C } = await import('../www/js/niveles.js');
  for (let i = 3; i < 200; i += 9) {
    const n = pr(C[i]), e = es(n), m = Math.min(5, tope(n, e)), via = camino(n, e, [], m); assert.ok(via, `nivel ${i + 1}`);
    assert.ok(golpes(n, via).at(-1) >= m); assert.equal(valores(n, e, via.slice(0, -1))[via.at(-1)], golpes(n, via).at(-1));
    assert.ok(e.ver(e.mascara(via)).gana, 'después del golpe grande todavía se termina');
  }
});

// El WebView de Android 11 es Chrome 83: estas formas de escribir lo dejan en blanco al abrir.
test('sin sintaxis más nueva que Chrome 83', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), d = new URL('../www/js/', import.meta.url);
  for (const f of readdirSync(d)) assert.ok(!/\?\?=|\|\|=|&&=|\.replaceAll\(|\.findLast\(|structuredClone|Object\.hasOwn/.test(readFileSync(new URL(f, d), 'utf8')), f);
});
// Un dato que sale dos veces en la misma frase tiene que cambiarse las dos.
test('los avisos no dejan llaves a la vista', async () => {
  const { readFileSync } = await import('node:fs'), linea = readFileSync(new URL('../www/js/app.js', import.meta.url), 'utf8').match(/const t = \(k, o = \{\}\) => (.*);/)[1];
  const t = new Function('T', 'lang', 'k', 'o', `return ${linea}`);
  for (const lang of Object.keys(T)) for (const k in T[lang]) if (typeof T[lang][k] === 'string') { const o = Object.fromEntries([...T[lang][k].matchAll(/\{(\w+)\}/g)].map((m) => [m[1], 'x'])); assert.ok(!/[{}]/.test(t(T, lang, k, o)), lang + ' ' + k); }
});
