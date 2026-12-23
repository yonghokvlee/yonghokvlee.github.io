import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sanear } from '../src/guardado.ts';
import { conSemilla } from '../src/logic/azar.ts';
import { proximos } from '../src/logic/avisos.ts';
import { anotarCorte, MAX_DIA, tocaCorte } from '../src/logic/cortes.ts';
import { marcarDia, MAX_CARPAS, numDia, SIN_RACHA, verRacha } from '../src/logic/dias.ts';
import { metasDe, SIN_METAS } from '../src/logic/metas.ts';
import { ITEMS } from '../src/data/banco.ts';
import { ALTOS, HALLAZGOS } from '../src/data/hallazgos.ts';
import { proximo, recoger, SIN_MORRAL } from '../src/logic/hallazgos.ts';
import { CLAVES } from '../src/data/claves.ts';
import { MATERIAS } from '../src/data/materias.ts';
import type { Materia } from '../src/data/tipos.ts';
import { armar, deTema, type Memoria, responder, retoDe, simulacro } from '../src/logic/repaso.ts';
import { cuantasCaben, MAX_PREG, MIN_PREG, nuevoRitmo, RITMO_INICIAL } from '../src/logic/ritmo.ts';

const subir = (dias: number[]) => dias.reduce((r, d) => marcarDia(r, d), SIN_RACHA as ReturnType<typeof marcarDia> | typeof SIN_RACHA);
test('B4 racha: carpas, cortes y cambio de día', () => {
  assert.equal(subir([10, 11, 12]).racha, 3);
  assert.equal(subir([10, 10, 10]).racha, 1, 'dos veces el mismo día cuenta una');
  const una = subir([10, 12]); assert.equal(una.racha, 2, 'un día perdido lo cubre la carpa'); assert.equal(una.carpas, 0);
  assert.equal(subir([10, 13]).racha, 1, 'dos días perdidos con una carpa cortan');
  assert.equal(subir([10, 12, 14]).racha, 1, 'sin carpas, un día corta');
  const cinco = subir([1, 2, 3, 4, 5]); assert.equal(cinco.carpas, 2); assert.equal(subir(Array.from({ length: 20 }, (_, i) => i + 1)).carpas, MAX_CARPAS);
  assert.equal(subir([1, 2, 3, 4, 5, 8]).racha, 6, 'dos carpas cubren dos días');
  assert.equal(verRacha(subir([10, 11]), 12).viva, 2); assert.equal(verRacha(subir([10, 11]), 14).viva, 0); assert.equal(subir([1, 2, 3, 9]).mejor, 3);
  // Medianoche, fin de mes, fin de año y cambio de hora: siempre un día de diferencia.
  for (const [a, b] of [[new Date(2026, 11, 31, 23, 59), new Date(2027, 0, 1, 0, 1)], [new Date(2027, 1, 28, 12), new Date(2027, 2, 1, 1)], [new Date(2027, 2, 13, 23), new Date(2027, 2, 14, 23)]]) assert.equal(numDia(b) - numDia(a), 1);
  assert.equal(numDia(new Date(2027, 0, 1, 0, 1)), numDia(new Date(2027, 0, 1, 23, 59)));
  assert.equal(verRacha(subir([10]), 9).hoyHecho, true, 'si el reloj retrocede no se pierde nada');
});
test('B5 avisos: siete, a las 7 p. m., y ninguno hoy si ya subió', () => {
  const l = proximos(new Date(2027, 0, 5, 10), 4, true); assert.equal(l.length, 7); assert.ok(l.every((x) => x.cuando.getHours() === 19)); assert.equal(l[0].cuando.getDate(), 6);
  assert.equal(proximos(new Date(2027, 0, 5, 10), 4, false)[0].cuando.getDate(), 5); assert.equal(proximos(new Date(2027, 0, 5, 20), 4, false)[0].cuando.getDate(), 6);
});
test('Metas: las tres de hoy, y ayer no cuenta', () => {
  const d = { metas: { dia: 5, rafaga: true, carpa: false }, reto: { dia: 5, res: [true, true, false, true, true] }, racha: { ultimo: 5 } };
  assert.equal(metasDe(d, 5).n, 3); assert.equal(metasDe(d, 6).n, 0); assert.equal(metasDe({ ...d, metas: SIN_METAS }, 5).n, 2);
});
test('Anuncios (apagados): ninguno la primera vez, máximo diario y pausa', () => {
  let c = { dia: 0, n: 0, hora: 0 }; assert.equal(tocaCorte(c, 5, 0, 1), false); let n = 0;
  for (let t = 0; t < 600; t++) if (tocaCorte(c, 5, t * 60000 + 1e9, 9)) { c = anotarCorte(c, 5, t * 60000 + 1e9); n++; }
  assert.equal(n, MAX_DIA); assert.equal(tocaCorte(c, 6, 2e9, 9), true); assert.equal(tocaCorte({ dia: 5, n: 1, hora: 1e9 }, 5, 1e9 + 60000, 9), false);
});
test('Ritmo: la subida se ajusta a quien lee despacio y vuelve sola', () => {
  assert.equal(cuantasCaben(RITMO_INICIAL), 12); assert.equal(cuantasCaben(60), MIN_PREG); assert.equal(cuantasCaben(5), MAX_PREG); assert.equal(cuantasCaben(NaN), 12);
  let r = RITMO_INICIAL; for (let i = 0; i < 12; i++) r = nuevoRitmo(r, 40 * 8, 8); assert.ok(Math.abs(r - 40) < 1); assert.equal(nuevoRitmo(20, 0, 8), 20);
});
test('Subida, reto y simulacro nunca repiten una pregunta', () => {
  let m = {}; for (let d = 0; d < 40; d++) { const l = armar(m, ['len', 'qui'], d, conSemilla(d)); assert.equal(new Set(l).size, 12); l.forEach((id, i) => { m = responder(m, id, i % 3 > 0, d); }); assert.equal(new Set(retoDe(d, ['len', 'qui'], conSemilla)).size, 5); }
  for (const x of ['len', 'mat', 'fis', 'qui', 'bio'] as const) assert.equal(new Set(simulacro(x, conSemilla(3))).size, 20);
});
test('Lo guardado con forma rara no traba la app', () => {
  for (const x of [null, 5, 'x', [], { mats: 'len' }, { mem: { a: 5 }, racha: 7, curso: { ids: 3 }, ritmo: 'x', metas: 3 }]) { const d = sanear(x); assert.ok(Array.isArray(d.mats)); assert.equal(typeof d.ritmo, 'number'); assert.equal(typeof d.metas, 'object'); assert.equal(d.curso, null); }
});

test('volver después de dos semanas: primero lo que mejor se sabía', () => {
  const l = ITEMS.filter((i) => i.m === 'len').slice(0, 40), m: Memoria = {};
  l.forEach((i, k) => { m[i.id] = { c: k < 20 ? 0 : 2, v: k < 20 ? 3 : 5, n: 3 }; });
  const flojas = (hoy: number) => armar(m, ['len'], hoy, conSemilla(4)).filter((id) => m[id]?.c === 0).length;
  assert.ok(flojas(20) === 0, 'tras la pausa salen primero las firmes');
  assert.ok(flojas(5) > 0, 'sin pausa salen primero las flojas');
});
test('El reto solo trae pruebas que la persona lleva y es igual para quien lleva las mismas', () => {
  for (const mats of [['len'], ['mat', 'len'], ['bio', 'len', 'mat', 'qui', 'fis']] as Materia[][]) {
    const vistas = new Set<string>();
    for (let d = 0; d < 14; d++) { const l = retoDe(d, mats, conSemilla); assert.equal(new Set(l).size, 5); assert.deepEqual(l, retoDe(d, [...mats].reverse(), conSemilla)); for (const id of l) { assert.ok(mats.includes(ITEMS.find((i) => i.id === id)!.m)); vistas.add(id); } }
    assert.equal(vistas.size, 70, 'dos semanas sin repetir');
  }
});
test('Practicar un tema: cinco distintas de ese tema, primero lo que toca repasar; y cada tema tiene lo básico', () => {
  for (const mat of Object.keys(MATERIAS) as Materia[]) {
    assert.equal(CLAVES[mat].length, MATERIAS[mat].temas.length);
    MATERIAS[mat].temas.forEach((_, t) => {
      let m: Memoria = {}; const l = deTema(m, mat, t, 0, conSemilla(1)); assert.equal(new Set(l).size, 5); assert.ok(l.every((id) => { const i = ITEMS.find((x) => x.id === id)!; return i.m === mat && i.t === t; }));
      for (const id of l) m = responder(m, id, false, 0); assert.deepEqual(new Set(deTema(m, mat, t, 1, conSemilla(2))), new Set(l), 'lo fallado vuelve primero');
      for (const id of l) m = responder(m, id, true, 1); assert.ok(deTema(m, mat, t, 1, conSemilla(2)).filter((id) => l.includes(id)).length < 5, 'lo ya resuelto deja lugar a lo nuevo');
    });
  }
});
test('Hallazgos: uno por día, sin repetir, en orden, y todos completos en los tres idiomas', () => {
  for (const m of Object.keys(HALLAZGOS) as Materia[]) { assert.equal(HALLAZGOS[m].length, ALTOS.length); for (const h of HALLAZGOS[m]) assert.ok([...h.t, ...h.x].length === 6 && [...h.t, ...h.x].every((s) => s.trim().length > 1), h.id); }
  const todo: Memoria = Object.fromEntries(ITEMS.filter((i) => i.m === 'fis').map((i) => [i.id, { c: 5, v: 99, n: 9 }])); let o = SIN_MORRAL; const vistos: string[] = [];
  for (let d = 1; d <= 20; d++) { const x = recoger(o, todo, ['fis'], d); if (x.hallazgo) vistos.push(x.hallazgo.id); assert.equal(recoger(x.morral, todo, ['fis'], d).hallazgo, null, 'solo uno por día'); o = x.morral; }
  assert.deepEqual(vistos, HALLAZGOS.fis.map((h) => h.id)); assert.equal(new Set(o.temas).size, MATERIAS.fis.temas.length); assert.equal(proximo(o, 'fis'), null);
  assert.equal(recoger(SIN_MORRAL, {}, ['fis'], 1).hallazgo, null, 'sin subir no hay nada');
});
