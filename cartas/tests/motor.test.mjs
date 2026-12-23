import test from 'node:test'; import assert from 'node:assert/strict'; import * as M from '../www/js/motor.js';
test('siete respuestas nunca empatan y cada carta sale con su opción', () => { for (let o = 0; o < 4; o++) assert.equal(M.tipo(M.puntos(Array(7).fill(o))), o); let v = 0; for (let k = 0; k < 4 ** 7; k++) { const r = [...Array(7)].map((_, i) => Math.floor(k / 4 ** i) % 4), p = M.puntos(r); assert.ok(p[0] % 2 && p[1] % 2); const w = M.vecina(p); if (w != null) { v++; assert.notEqual(w, M.tipo(p)); } } assert.ok(v); });
test('pareja compara cada eje', () => { assert.equal(M.pareja(1, 1), 0); assert.equal(M.pareja(0, 1), 1); assert.equal(M.pareja(0, 2), 2); assert.equal(M.pareja(0, 3), 3); for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) assert.equal(M.pareja(a, b), M.pareja(b, a)); });
test('48 días seguidos dan 48 cartas distintas', () => { const n = M.num('2027-02-20'); assert.equal(new Set([...Array(48)].map((_, i) => M.cartaDe(M.defecha(n + i)))).size, 48); });
test('racha, comodín y cambio de año', () => {
  const S = M.nuevo('2026-12-30'); for (const f of ['2026-12-30', '2026-12-31', '2027-01-01']) M.contestar(S, f, 0); assert.equal(M.racha(S, '2027-01-01'), 3); assert.equal(M.racha(S, '2027-01-02'), 3); assert.equal(M.racha(S, '2027-01-03'), 0);
  assert.ok(M.cubrir(S, '2027-01-03')); assert.equal(S.comodin, 0); assert.ok(!M.cubrir(S, '2027-01-03')); assert.equal(M.racha(S, '2027-01-03'), 3); const g = ['03', '04', '05', '06'].map(d => M.contestar(S, '2027-01-' + d, 0)); assert.equal(g[3].racha, 7); assert.ok(g[3].gano); assert.equal(S.comodin, 1);
  const Z = M.nuevo('2027-01-01'); M.contestar(Z, '2027-01-01', 0); assert.ok(!M.cubrir(Z, '2027-01-04'), 'dos días perdidos no se tapan');
});
test('a los 48 días la pregunta vuelve y recuerda lo anterior', () => { const S = M.nuevo('2027-01-01'); M.contestar(S, '2027-01-01', 1); assert.equal(M.contestar(S, M.defecha(M.num('2027-01-01') + 48), 0).antes, 1); });
test('el reto no repite frase en 67 días ni test en un día', () => { const n = M.num('2027-01-01'), v = new Set(); for (let i = 0; i < 67; i++) { const j = M.juego(M.defecha(n + i)); assert.equal(new Set(j.map(x => x.id)).size, 5); for (const x of j) v.add(x.id + x.q + x.o); } assert.equal(v.size, 335); });
test('enlaces: ida y vuelta, y basura no rompe', () => {
  assert.deepEqual(M.decodificar(M.codificar(['c', 3, 2, 'Ñoño 지원'])), { k: 'c', id: M.TESTS[3], r: 2, n: 'Ñoño 지원' }); assert.deepEqual(M.decodificar(M.codificar(['q', 'Ana', '1-0.2-1.3-0.4-1.47-0'])).l[4], [47, 0]);
  for (const s of ['', 'x', '%%%', M.codificar(['c', 99, 0, 'a']), M.codificar(['c', 1, 7, 'a']), M.codificar(['q', 'a', '1-0']), M.codificar(['q', 'a', '1-0.2-1.3-0.4-1.99-0']), M.codificar(['t', 999]), M.codificar(['t', 'constructor'])]) assert.equal(M.decodificar(s), null, s);
  assert.ok(!/[<>]/.test(M.decodificar(M.codificar(['c', 1, 1, '<img src=x>'])).n));
});
test('el mismo nombre da lo mismo, sin importar mayúsculas', () => { const t = { id: 'x', l: [{ n: 'a', o: [...'abcdefghij'] }, { n: 'b', o: [...'abcdefghij'] }] }; assert.deepEqual(M.sorteo(t, ['Ana']), M.sorteo(t, [' ana '])); const v = new Set([...Array(200)].map((_, i) => M.sorteo(t, ['n' + i]).map(x => x.x).join())); assert.ok(v.size > 80); });
test('la primera versión no muestra anuncios', () => { const S = M.nuevo('2027-01-01'); S.usos = Array(30).fill('x'); assert.equal(M.pausaVale(S, 'resultado', Date.now()), false); const R = { ...M.PAUSAS, activas: true }; assert.equal(M.pausaVale(S, 'resultado', Date.now(), R), true); assert.equal(M.pausaVale(S, 'pregunta', Date.now(), R), false); });

test('terminar antes nunca cambia la carta', () => { let antes = 0; for (let k = 0; k < 4 ** 7; k++) { const r = [...Array(7)].map((_, i) => Math.floor(k / 4 ** i) % 4), n = r.findIndex((_, i) => M.seguro(r.slice(0, i + 1))) + 1; assert.ok(n >= 4 && n <= 7); if (n < 7) antes++; assert.equal(M.tipo(M.puntos(r.slice(0, n))), M.tipo(M.puntos(r))); } assert.ok(antes > 0); });
