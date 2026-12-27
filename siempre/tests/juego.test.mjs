import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as AV from '../juego/avance.js';
import { bolsaDe, quedan, usar, anotar as anotaHoy, dia, BOLSAS } from '../juego/diario.js';
import { FIESTAS, POR_FIESTA, MINIMO, NUEVAS, fiesta } from '../juego/fiestas.js';
const { ENTERO, ROTO } = AV;

test('cada fiesta tiene ocho bolsas y sus textos en los tres idiomas', () => {
  for (const f of FIESTAS) {
    assert.equal(f.b.length, POR_FIESTA);
    for (const k of ['es', 'en', 'ko']) {
      assert.ok(f.t[k], f.id);
      if (f.d) assert.ok(f.d[k], f.id);
    }
    for (const b of f.b) if (b.l) assert.ok(b.l.includes(b.j), `${f.id}: ${b.j} no está en su lista`);
  }
});
test('hay dibujo para cada vecino', () => {
  for (const f of FIESTAS)
    for (const q of [f.q, ...f.b.map(b => b.q)])
      for (const c of ['normal', 'feliz', 'apuro']) assert.ok(fs.existsSync(`www/arte/g-${q}-${c}.webp`), q + c);
});
test('ninguna cosa nueva se pide antes de estrenarse', () => {
  const n = Object.fromEntries(NUEVAS);
  FIESTAS.forEach((f, i) =>
    f.b.forEach((b, j) => [b.j, ...(b.l || [])].forEach(k => assert.ok(!(k in n) || n[k] <= i * POR_FIESTA + j, `${k} en ${f.id}`))),
  );
});
test('las fiestas siguen después de las escritas y siempre salen iguales', () => {
  for (let i = 0; i < 60; i++) {
    assert.equal(fiesta(i).b.length, POR_FIESTA);
    assert.deepEqual(fiesta(i), fiesta(i));
  }
});
test('repetir una bolsa nunca empeora lo que ya llegó entero', () => {
  const a = AV.anotar(AV.nuevo(), 0, ENTERO, 9, 'm');
  AV.anotar(a, 0, ROTO, 2, 'x');
  assert.deepEqual(a.r[0], [ENTERO, 9, 'm']);
  AV.anotar(a, 1, ROTO, 2);
  AV.anotar(a, 1, ENTERO, 1);
  assert.equal(a.r[1][0], ENTERO);
});
test('hace falta el mínimo de cosas enteras para seguir', () => {
  const a = AV.nuevo();
  for (let k = 0; k < POR_FIESTA; k++) AV.anotar(a, k, k < MINIMO - 1 ? ENTERO : ROTO, 3);
  a.n = POR_FIESTA - 1;
  assert.ok(!AV.hayFiesta(a, 0));
  assert.equal(AV.retomar(a).n, POR_FIESTA - 1);
  AV.anotar(a, MINIMO - 1, ENTERO, 3);
  assert.ok(AV.hayFiesta(a, 0));
  assert.equal(AV.retomar(a).n, POR_FIESTA);
  assert.equal(a.f, 0); // y al volver todavía ve la foto
});
test('romper algo quita un invitado y cada extra trae dos', () => {
  const c = [{ sana: true }, { sana: true }];
  assert.equal(AV.valor(c, false), 2);
  assert.equal(AV.valor(c, true), 1);
  assert.equal(AV.valor([...c, { sana: true, extra: true }], false), 4);
  assert.equal(AV.valor([...c, { sana: false, extra: true }], false), 1);
});
test('un avance dañado no traba el juego', () => {
  for (const s of ['', '{', 'null', '{"n":-1}', '{"n":2}']) {
    globalThis.localStorage = { getItem: () => s };
    assert.equal(AV.leer().n, 0);
  }
});
test('la bolsa de hoy es la misma todo el día y cambia al otro', () => {
  for (let d = 20800; d < 20900; d++) {
    const b = bolsaDe(d);
    assert.deepEqual(b, bolsaDe(d));
    assert.ok(b.l.length >= 40);
    for (const k of ['es', 'en', 'ko']) assert.ok(b.tema.t[k]);
    assert.notEqual(b.tema, bolsaDe(d + 1).tema);
    assert.notEqual(b.q, bolsaDe(d + 1).q);
  }
  assert.equal(dia(new Date(2026, 11, 26, 0, 5)), dia(new Date(2026, 11, 26, 23, 55)));
  assert.equal(dia(new Date(2026, 11, 27, 0, 5)), dia(new Date(2026, 11, 26, 23, 55)) + 1);
});
test('tres bolsas distintas por día y se suman', () => {
  for (let d = 20800; d < 20830; d++) assert.equal(new Set([0, 1, 2].map(i => bolsaDe(d, i).m)).size, 3);
  const a = { 4: [20, 3, []] };
  assert.equal(quedan(a, 5), BOLSAS);
  for (const [n, rec] of [
    [9, false],
    [0, false],
    [14, true],
  ]) {
    usar(a, 5);
    assert.equal(anotaHoy(a, 5, n, ['x']), rec);
  }
  assert.equal(quedan(a, 5), 0);
  assert.equal(quedan(a, 6), BOLSAS);
  assert.equal(a[5][0], 23);
});
test('ninguna fiesta repite la misma manera tres bolsas seguidas', () => {
  for (let i = 0; i < 12; i++) {
    const l = fiesta(i).b.map(b => b.m || b.rara || (b.come ? 'come' : 'empuja'));
    l.forEach((v, k) => assert.ok(!(v === l[k + 1] && v === l[k + 2]), fiesta(i).id + ' ' + l));
    assert.ok(new Set(l).size >= 3, fiesta(i).id);
  }
});

test('la bolsa a medias se guarda y solo vuelve si es la misma', async () => {
  const caja = {};
  globalThis.localStorage = { getItem: k => caja[k] ?? null, setItem: (k, v) => (caja[k] = v), removeItem: k => delete caja[k] };
  const G = await import('../juego/guarda.js');
  const c = k => ({ k, x: 1.23456, y: 2, M: [1, 0, 0, 1], chico: 0.7, extra: 1, ap: 0.2, ps: [{ x: 1.23, y: 2 }], S: [1, 0, 0, 1] }),
    g = {
      n: 6,
      fase: 'cupo',
      pagado: 1,
      l: ['pan'],
      cinta: [{ k: 'lata', lugar: 2 }],
      w: {
        cs: [c('gato')],
        pared: [
          [0, 1.5],
          [0, 2],
        ],
      },
      rasga: [],
      dados: ['gato'],
    };
  G.guardar(G.retrato(g, null, null), false);
  const s = G.leer(false, s => s.n === 6);
  assert.deepEqual(s.cs, [['gato', 1.235, 2, 0, 0.7, 1, 0.2, [12, 20], [1, 0, 0, 1]]]);
  assert.deepEqual(s.pared, [
    [0, 1.5],
    [0, 2],
  ]); // la bolsa vuelve con la misma forma
  assert.deepEqual([s.fase, s.cinta, s.dados], ['cupo', [['lata', 2, 0]], ['gato']]);
  assert.equal(
    G.leer(false, s => s.n === 7),
    null,
  );
  assert.equal(
    G.leer(true, () => true),
    null,
  );
  G.guardar(G.retrato({ ...g, fase: 'nudo' }), false); // ya amarrada: no queda nada que seguir
  assert.equal(
    G.leer(false, () => true),
    null,
  );
});
