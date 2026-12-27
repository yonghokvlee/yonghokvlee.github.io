import test from 'node:test'; import assert from 'node:assert/strict'; import * as M from '../www/js/motor.js';
const T6 = { r: Array(6).fill(0).map((_, i) => ({ amor: (i + 1) % 6, amorx: 'a' + i, caos: (i + 2) % 6, caosx: 'c' + i })), q: Array(7).fill({ v: [0, 1, 2, 3] }) };
test('gana la letra con más respuestas y el empate lo decide la última', () => { assert.equal(M.resultado(T6, [2, 2, 2, 0, 1, 3, 0]), 2); assert.equal(M.resultado(T6, [0, 0, 1, 1, 2, 2, 3]), 2); assert.equal(M.resultado(T6, [2, 2, 1, 1, 0, 0, 3]), 0); });
test('pareja da lo mismo en los dos sentidos', () => { for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) assert.deepEqual(M.pareja(T6, a, b), M.pareja(T6, b, a)); assert.equal(M.pareja(T6, 1, 1).k, 'igual'); assert.equal(M.pareja(T6, 0, 1).x, 'a0'); assert.equal(M.pareja(T6, 0, 2).k, 'caos'); });
test('60 días seguidos dan 60 preguntas distintas', () => { const n = M.num('2027-02-20'); assert.equal(new Set([...Array(60)].map((_, i) => M.preguntaDe(M.defecha(n + i)))).size, 60); });
test('racha, comodín y cambio de año', () => {
  const S = M.nuevo('2026-12-30'); for (const f of ['2026-12-30', '2026-12-31', '2027-01-01']) M.contestar(S, f, 0); assert.equal(M.racha(S, '2027-01-01'), 3); assert.equal(M.racha(S, '2027-01-02'), 3); assert.equal(M.racha(S, '2027-01-03'), 0);
  assert.ok(M.cubrir(S, '2027-01-03')); assert.equal(S.comodin, 0); assert.ok(!M.cubrir(S, '2027-01-03')); assert.equal(M.racha(S, '2027-01-03'), 3); const g = ['03', '04', '05', '06'].map(d => M.contestar(S, '2027-01-' + d, 0)); assert.equal(g[3].racha, 7); assert.ok(g[3].gano); assert.equal(S.comodin, 1);
  const Z = M.nuevo('2027-01-01'); M.contestar(Z, '2027-01-01', 0); assert.ok(!M.cubrir(Z, '2027-01-04'), 'dos días perdidos no se tapan');
});
test('a los 60 días la pregunta vuelve y recuerda lo anterior', () => { const S = M.nuevo('2027-01-01'); M.contestar(S, '2027-01-01', 1); assert.equal(M.contestar(S, M.defecha(M.num('2027-01-01') + 60), 0).antes, 1); });
test('el juego no repite frase en 43 días ni test en un día', () => { const n = M.num('2027-01-01'), v = new Set(); for (let i = 0; i < 43; i++) { const j = M.juego(M.defecha(n + i)); assert.equal(new Set(j.map(x => x.id)).size, 5); for (const x of j) { v.add(x.id + x.r + x.h); assert.ok(x.orden.includes(x.r) && new Set(x.orden).size === 4); } } assert.equal(v.size, 215); });
test('los dilemas no se repiten en diez días', () => { const n = M.num('2027-01-01'), v = new Set(); for (let i = 0; i < 10; i++) for (const x of M.tanda(M.defecha(n + i))) v.add(x); assert.equal(v.size, 60); assert.deepEqual(M.tanda('2027-01-01', 1), M.tanda('2027-01-02')); });
test('enlaces: ida y vuelta, y basura no rompe', () => {
  assert.deepEqual(M.decodificar(M.codificar(['c', 3, 2, 'Ñoño 지원'])), { k: 'c', id: M.TESTS[3], r: 2, n: 'Ñoño 지원' }); assert.deepEqual(M.decodificar(M.codificar(['q', 'Ana', '1-0.2-1.3-0.4-1.57-0'])).l[4], [57, 0]);
  for (const s of ['', 'x', '%%%', M.codificar(['c', 99, 0, 'a']), M.codificar(['c', 1, 7, 'a']), M.codificar(['c', M.TODOS.indexOf('zombi'), 4, 'a']), M.codificar(['q', 'a', '1-0']), M.codificar(['q', 'a', '1-0.2-1.3-0.4-1.60-0']), M.codificar(['t', 999]), M.codificar(['t', 'constructor'])]) assert.equal(M.decodificar(s), null, s);
  assert.ok(!/[<>]/.test(M.decodificar(M.codificar(['c', 1, 1, '<img src=x>'])).n));
});
test('el mismo nombre da lo mismo, sin importar mayúsculas', () => { const t = { id: 'x', l: [{ n: 'a', o: [...'abcdefghij'] }, { n: 'b', o: [...'abcdefghij'] }] }; assert.deepEqual(M.sorteo(t, ['Ana']), M.sorteo(t, [' ana '])); const v = new Set([...Array(200)].map((_, i) => M.sorteo(t, ['n' + i]).map(x => x.x).join())); assert.ok(v.size > 80); });
test('la primera versión no muestra anuncios', () => { const S = M.nuevo('2027-01-01'); S.usos = Array(30).fill('x'); assert.equal(M.pausaVale(S, 'resultado', Date.now()), false); const R = { ...M.PAUSAS, activas: true }; assert.equal(M.pausaVale(S, 'resultado', Date.now(), R), true); assert.equal(M.pausaVale(S, 'pregunta', Date.now(), R), false); });

