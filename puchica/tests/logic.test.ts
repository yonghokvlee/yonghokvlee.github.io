import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barajar, sacar } from '../src/logic/mazo.ts';
import { repartir, puntos, maxImpostores } from '../src/logic/impostor.ts';
import { inclinar } from '../src/logic/frente.ts';
import { armar, titulo } from '../src/logic/trivia.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';

// Generador con semilla: los resultados son reproducibles.
const semilla = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const chi2 = (obs: number[], esp: number) => obs.reduce((a, o) => a + (o - esp) ** 2 / esp, 0);

test('B1 reparto justo y cantidad exacta de impostores', () => {
  for (const [n, k, critico] of [[5, 1, 18.47], [8, 2, 24.32]] as const) {
    const rng = semilla(n * 7 + k);
    const N = 20000, veces = Array(n).fill(0), empieza = Array(n).fill(0);
    for (let i = 0; i < N; i++) {
      const r = repartir(n, k, rng);
      assert.equal(new Set(r.impostores).size, k);
      r.impostores.forEach((j) => veces[j]++);
      empieza[r.empieza]++;
    }
    assert.ok(chi2(veces, (N * k) / n) < critico, `impostor sesgado n=${n}: ${veces}`);
    assert.ok(chi2(empieza, N / n) < critico, `inicio sesgado n=${n}: ${empieza}`);
  }
  assert.equal(maxImpostores(5), 1);
  assert.equal(repartir(4, 2).impostores.length, 1);
});

test('B2 no repite hasta acabar el mazo', () => {
  const ids = Array.from({ length: 50 }, (_, i) => `a${i}`);
  let vistos: string[] = ['otro-mazo'];
  const salidas: string[] = [];
  for (let i = 0; i < 50; i++) {
    const r = sacar(ids, vistos, 1, semilla(i));
    vistos = r.vistos; salidas.push(...r.cartas);
  }
  assert.equal(new Set(salidas).size, 50);
  const r = sacar(ids, vistos, 1);
  assert.equal(r.cartas.length, 1);
  assert.deepEqual(r.vistos, ['otro-mazo', r.cartas[0]]);
  const cruce = sacar(ids, ids.slice(0, 45), 10, semilla(3));
  assert.equal(new Set(cruce.cartas).size, 10);
  assert.equal(new Set(barajar(ids)).size, 50);
});

test('B3 puntos', () => {
  assert.deepEqual(puntos(4, [2], 'escapo'), [0, 0, 3, 0]);
  assert.deepEqual(puntos(4, [2], 'atrapado'), [1, 1, 0, 1]);
  assert.deepEqual(puntos(4, [2], 'adivino'), [0, 0, 2, 0]);
  assert.deepEqual(puntos(6, [0, 5], 'escapo'), [3, 0, 0, 0, 0, 3]);
  assert.deepEqual(puntos(6, [0, 5], 'atrapado'), [0, 1, 1, 1, 1, 0]);
});

test('B4 un gesto por inclinación', () => {
  const correr = (zs: number[]) => {
    let e = { listo: true }; const g: string[] = [];
    for (const z of zs) { const r = inclinar(e, z); e = r.e; if (r.gesto) g.push(r.gesto); }
    return g;
  };
  assert.deepEqual(correr([0, 0.4, 0.8, 0.95, 0.76, 0.74, 0.8, 0.9]), ['cabal']);
  assert.deepEqual(correr([0, 0.9, 0.1, -0.9, -0.8, 0, 0.9]), ['cabal', 'paso', 'cabal']);
  assert.deepEqual(correr([0.2, -0.3, 0.5, -0.6, 0.7, 0]), []);
  let e = { listo: false };
  assert.equal(inclinar(e, 0.9).gesto, null, 'no dispara si arranca inclinado');
});

test('B5 trivia sin repetir y opciones bien mezcladas', () => {
  const ids = PREGUNTAS.map((_, i) => String(i));
  for (let i = 0; i < 200; i++) assert.equal(new Set(sacar(ids, [], 10, semilla(i)).cartas).size, 10);
  const rng = semilla(9), pos = [0, 0, 0, 0];
  for (let i = 0; i < 8000; i++) {
    const p = PREGUNTAS[i % PREGUNTAS.length], t = armar(p, rng);
    assert.equal(t.opciones[t.correcta], p.ok);
    assert.equal(new Set(t.opciones).size, 4);
    pos[t.correcta]++;
  }
  assert.ok(chi2(pos, 2000) < 16.27, String(pos));
  assert.notEqual(titulo(0).t, titulo(10).t);
});
