import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apartar, clase, sanear, sigueEspera } from '../src/guardado.ts';
import { partirCuenta } from '../src/logic/cuenta.ts';
import { conSemilla } from '../src/logic/azar.ts';
import { proximos } from '../src/logic/avisos.ts';
import { anotarCorte, MAX_DIA, tocaCorte } from '../src/logic/cortes.ts';
import { diasPara, vigente, marcarDia, numDia, SIN_RACHA, verRacha } from '../src/logic/dias.ts';
import { readFileSync } from 'node:fs';
import { abrir, FIJAS, ITEMS, POR_ID } from '../src/data/banco.ts';
import { NOTAS } from '../src/data/notas.ts';
import { diceFigura } from '../src/logic/figuras.ts';
import { cuentaDe, porque } from '../src/logic/porque.ts';
import { CLAVES } from '../src/data/claves.ts';
import { contar, DE_SUBTEMA, estado, SUBTEMA, tira } from '../src/logic/alcance.ts';
import { FORMULAS, partir } from '../src/data/formulas.ts';
import { baseDe, costo,CUANTAS, FOCO, peorDe, primeroDe, REPASOS, aLaPrimera, clave, descansar, otraDeUbicar, practica, repasos, siguientes, trasTema, type Hechos, type Paso, type Sugerido} from '../src/logic/camino.ts';
import { DETALLES } from '../src/data/detalles.ts';
import { LECCIONES } from '../src/data/lecciones.ts';
import { SUBTEMAS } from '../src/data/alcance.ts';
import { PASOS_FIJOS } from '../src/data/pasosFijos.ts';
import { junta } from '../src/texto.ts';
import { RESUELTOS } from '../src/data/resueltos.ts';
import { CARRERAS, MATERIAS } from '../src/data/materias.ts';
import { deTema, type Memoria, parecidas, responder, simulacro } from '../src/logic/repaso.ts';
import { minutos, nuevoRitmo, RITMO_INICIAL } from '../src/logic/ritmo.ts';
import type { Materia } from '../src/data/tipos.ts';

const subir = (dias: number[]) => dias.reduce((r, d) => marcarDia(r, d), SIN_RACHA as ReturnType<typeof marcarDia> | typeof SIN_RACHA);
test('B4 racha: cortes y cambio de día', () => {
  assert.equal(subir([10, 11, 12]).racha, 3);
  assert.equal(subir([10, 10, 10]).racha, 1, 'dos veces el mismo día cuenta una');
  assert.equal(subir([10, 12, 14, 16]).racha, 4, 'faltar un día no corta'); assert.equal(subir([10, 13]).racha, 1, 'faltar dos seguidos sí');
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
test('Anuncios (apagados): ninguno la primera vez, máximo diario y pausa', () => {
  let c = { dia: 0, n: 0, hora: 0 }; assert.equal(tocaCorte(c, 5, 0, 1), false); let n = 0;
  for (let t = 0; t < 600; t++) if (tocaCorte(c, 5, t * 60000 + 1e9, 9)) { c = anotarCorte(c, 5, t * 60000 + 1e9); n++; }
  assert.equal(n, MAX_DIA); assert.equal(tocaCorte(c, 6, 2e9, 9), true); assert.equal(tocaCorte({ dia: 5, n: 1, hora: 1e9 }, 5, 1e9 + 60000, 9), false);
});
test('Lo guardado con forma rara no traba la app', () => {
  for (const x of [null, 5, 'x', [], { mats: 'len' }, { mem: { a: 5 }, racha: 7, curso: { ids: 3 }, ritmo: 'x', metas: 3 }]) { const d = sanear(x); assert.ok(Array.isArray(d.mats)); assert.equal(typeof d.ritmo, 'number'); assert.equal(d.curso, null); }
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
const TODAS = Object.keys(MATERIAS) as Materia[];
/** Todos los temas ya leídos, para probar los repasos. */
const LEIDOS: Hechos = Object.fromEntries([...SUBTEMA.values()].map((k) => [k, 0]));
test('Ritmo: dice los minutos según lo que tarda cada quien', () => {
  assert.equal(minutos(16), 6); assert.equal(minutos(3), 1); assert.equal(minutos(8, NaN), 3); let r = RITMO_INICIAL; for (let i = 0; i < 12; i++) r = nuevoRitmo(r, 40 * 8, 8); assert.ok(Math.abs(r - 40) < 1); assert.equal(nuevoRitmo(20, 0, 8), 20);
});
test('Cada subtema trae su lección y sus preguntas', () => {
  for (const m of TODAS) SUBTEMAS[m].forEach((l, t) => { assert.equal(LECCIONES[m][t].length, l.length, `${m}-${t}`); l.forEach((n, s) => { assert.ok(LECCIONES[m][t][s].every((x) => x.length > 10 && x.length < 240), n); assert.ok(DE_SUBTEMA[m][t][s].length >= 3, `${n} trae ${DE_SUBTEMA[m][t][s].length}`); }); });
});
test('Lo que se agrega a una lección es de un subtema que existe', () => {
  for (const m of TODAS) for (const k in DETALLES[m]) { const [t, s] = k.split('.').map(Number); assert.ok(SUBTEMAS[m][t]?.[s], `${m} ${k}`); assert.ok(DETALLES[m][k].every((x) => x.length > 10 && x.length < 260), `${m} ${k}`); }
});
test('Acertar el mismo día lo que se acaba de fallar no deja el tema bien; otro día sí', () => {
  const ids = DE_SUBTEMA.qui[0][0]; let m: Memoria = {}; for (const b of [false, true]) for (const id of ids) m = responder(m, id, b, 7);
  assert.equal(estado(m, ids), 1); assert.ok(ids.every((id) => m[id].v === 8), 'no vuelven mañana'); for (const id of ids) m = responder(m, id, true, 8); assert.equal(estado(m, ids), 2);
});
/** Una persona de mentira contesta la ubicación de una prueba. */
const ubicar = (m: Materia, r: () => number, sabe: (id: string) => boolean, antes: Memoria = {}): [string[], Memoria] => { let mem = antes; const l: string[] = []; for (let id; (id = otraDeUbicar(mem, m, l, r)); ) { l.push(id); mem = responder(mem, id, sabe(id), 0); } return [l, mem]; };
test('La ubicación trae todas de una sola prueba, sin repetir tema ni unidad seguida', () => {
  for (const m of TODAS) for (let k = 0; k < 40; k++) { const r = conSemilla(k), [l] = ubicar(m, r, () => r() < 0.6); assert.equal(l.length, CUANTAS); assert.ok(l.every((id) => id.startsWith(m))); assert.equal(new Set(l.map((id) => SUBTEMA.get(id))).size, CUANTAS); assert.ok(l.every((id, i) => !i || POR_ID.get(id)!.t !== POR_ID.get(l[i - 1])!.t)); }
});
test('La ubicación encuentra la unidad floja mucho más seguido que al azar', () => {
  // La unidad floja se sortea por lo que pesa: no encontrar «Matemática maya» cuesta menos que no encontrar las ecuaciones. Quien acierta 3 de cada 10 en una unidad y 3 de cada 4 en las demás. Antes: 39 de 100 en Lenguaje sola y 5 de 100 con cuatro pruebas.
  for (const m of TODAS) { const r = conSemilla(9), n = MATERIAS[m].pesos.length, N = 300; let primero = 0, entre3 = 0; for (let k = 0; k < N; k++) { let u = 0; for (let z = r() * MATERIAS[m].pesos.reduce((a, b) => a + b, 0); (z -= MATERIAS[m].pesos[u]) > 0; ) u++; const [, mem] = ubicar(m, r, (id) => r() < (POR_ID.get(id)!.t === u ? 0.3 : 0.75)), l = siguientes(mem, [m], 0); const de = (x: (typeof l)[number]) => (x.antes ?? x).t; /* La base de un tema fallado cuenta para la unidad de ese tema: la pantalla dice «va antes de…». */ primero += +(de(l[0]) === u); entre3 += +l.some((x) => de(x) === u); } console.log(`# ${m}: la floja sale primera ${Math.round(primero / N * 100)} de 100 y entre las tres ${Math.round(entre3 / N * 100)}; al azar, ${Math.round(100 / n)}`); assert.ok(primero / N >= 0.33 && primero / N > 3 / n, `${m} ${primero / N}`); assert.ok(entre3 / N >= 0.5, `${m} ${entre3 / N}`); }
});
test('La práctica empieza con lo del tema escogido y guarda preguntas para otro día; los repasos van al final y son pocos', () => {
  let m: Memoria = {}; for (const x of TODAS) [, m] = ubicar(x, conSemilla(1), () => false, m);
  for (const x of siguientes(m, TODAS, 3)) { const { [clave(x)]: _, ...sinEste } = LEIDOS, { ids, propias } = practica(m, x, TODAS, 3, conSemilla(2), sinEste), suyas = DE_SUBTEMA[x.m][x.t][x.s]; assert.equal(practica(m, x, TODAS, 3, conSemilla(2), LEIDOS).propias, Math.min(5, suyas.length), 'al volver al tema salen también las guardadas'); assert.ok(propias >= 3 && propias <= 5); if (!suyas.some((id) => POR_ID.get(id)!.calc)) assert.equal(propias, Math.max(3, Math.min(5, suyas.length - 2)), 'quedan dos sin ver para los repasos'); assert.ok(ids.slice(0, propias).every((id) => suyas.includes(id))); assert.ok(ids.slice(propias).every((id) => !suyas.includes(id))); assert.ok(ids.length - propias <= REPASOS); assert.equal(new Set(ids).size, ids.length); }
});
test('Después de una tanda va la prueba que ubicó y no ha empezado; luego de todo un poco, y otra tanda de la que más cuesta', () => {
  let m: Memoria = {}; [, m] = ubicar('mat', conSemilla(1), () => false, m); const mats: Materia[] = ['mat', 'fis', 'qui'], hechos: Hechos = { 'mat-2-4': 1, 'mat-2-0': 1, 'mat-2-7': 2 };
  assert.deepEqual(trasTema({ m: 'mat', n: 3 }, m, mats, ['mat'], hechos), { m: 'mat', n: 2 });
  assert.deepEqual(trasTema({ m: 'mat', n: 3 }, m, mats, ['mat'], hechos, 'fis'), { m: 'mat', n: 3 }, 'lo de otra prueba no gasta la tanda');
  let f = trasTema({ m: 'mat', n: 1 }, m, mats, ['mat'], hechos); assert.equal(f.n, 0, 'con una sola prueba ubicada, descansa'); let k = 0; while (!f.n && k++ < 20) f = trasTema(f, m, mats, ['mat'], hechos); assert.deepEqual([f.m, f.n, k], ['mat', FOCO, FOCO]);
  const [, dos] = ubicar('qui', conSemilla(2), () => false, m); assert.deepEqual(trasTema({ m: 'mat', n: 1 }, dos, mats, ['mat', 'qui'], hechos), { m: 'qui', n: FOCO });
});
test('En una práctica no salen dos preguntas casi iguales si hay otras', () => {
  for (const m of TODAS) DE_SUBTEMA[m].forEach((l, t) => l.forEach((ids, s) => {
    const sale = deTema({}, m, t, 0, conSemilla(3), ids).map((id) => POR_ID.get(id)!), quedan = ids.filter((id) => !sale.some((x) => x.id === id)).map((id) => POR_ID.get(id)!);
    const doble = sale.some((a, i) => sale.slice(i + 1).some((b) => parecidas(a, b)));
    assert.ok(!doble || quedan.every((q) => sale.some((x) => parecidas(x, q))), `${m}-${t}-${s}`);
  }));
});
test('Empezar otra cosa no borra lo que quedó a medias', () => {
  const c = (x: object) => ({ dia: 1, ids: ['len-1', 'len-2'], propias: 0, i: 0, fallas: [], bien: 0, semilla: 1, seg: 0, ...x }), d = (curso: unknown, espera: unknown[] = []) => sanear({ curso, espera });
  const diag = c({ diag: 'fis', i: 1 }), tema = c({ i: 1 }), nueva = c({}) as never;
  assert.deepEqual(apartar(d(diag), nueva).map(clase), ['fis']); assert.deepEqual(apartar(d(c({})), nueva), [], 'lo que ni se empezó no espera'); assert.deepEqual(apartar(d(c({ puso: 2 })), diag as never).map(clase), ['repaso'], 'con una contestada ya cuenta');
  const otro = c({ i: 1, tema: { m: 'len', t: 1, s: 0 } }); assert.deepEqual(apartar(d(otro, [diag]), nueva).map(clase), ['fis', 'len-1-0'], 'cada tema a medias se guarda'); assert.deepEqual(apartar(d(tema, [diag, otro]), otro as never).map(clase), ['fis', 'repaso'], 'el que se retoma ya no espera');
  const quita = { ...d(null, [diag, otro]), mats: ['len' as const] }; assert.equal(clase(sigueEspera(quita).curso!), 'len-1-0'); assert.equal(sigueEspera({ ...quita, mats: ['bio'] }).curso, null); assert.equal(sigueEspera({ ...quita, mats: ['bio'] }).espera.length, 2, 'lo de una prueba que quitó se guarda');
  assert.equal(sanear({ simu: { m: 'len', ids: ['a'], semilla: 1, r: [null], i: 0, tope: 0, seg: 9 } }).simus.len?.seg, 9, 'el simulacro guardado antes se conserva');
  assert.deepEqual(d({ ids: 3 }, [{ ids: 3 }, null]).espera, [], 'lo guardado con forma rara se descarta');
});
test('Una fecha que ya pasó no queda marcada', () => {
  assert.equal(vigente('2026-12-26', new Date(2026, 11, 27)), ''); assert.equal(vigente('2026-12-27', new Date(2026, 11, 27)), '2026-12-27'); assert.equal(vigente('2026-12', new Date(2027, 0, 1)), ''); assert.equal(vigente('', new Date()), '');
});
test('El mes de la prueba no se olvida cuando llega', () => {
  assert.equal(diasPara('2028-01', new Date(2028, 0, 5)), 0); assert.equal(diasPara('2028-01', new Date(2028, 1, 1)), null); assert.equal(diasPara('2028-01', new Date(2027, 11, 31)), 1); assert.equal(diasPara('2028-01-20', new Date(2028, 0, 5)), 15); assert.equal(diasPara('2028-01-20', new Date(2028, 0, 21)), null); assert.equal(sanear({ prueba: '2028-01-20' }).prueba, '2028-01-20');
});
test('Un tema va bien al acertar tres distintas y no dejar ninguna fallada', () => {
  const ids = DE_SUBTEMA.len[0][0]; let m: Memoria = {}; assert.equal(estado(m, ids), 0); m = responder(m, ids[0], true, 0); assert.equal(estado(m, ids), 1); for (const id of ids) m = responder(m, id, true, 0); assert.equal(estado(m, ids), 2);
  const a = tira(m, ['len']); m = responder(m, ids[0], false, 1); assert.equal(estado(m, ids), 1, 'con una fallada pendiente no está practicado'); assert.equal(estado(responder({}, ids[0], false, 0), ids), 1, 'lo contestado ya no es «Sin ver»'); m = responder(m, ids[0], true, 3); assert.equal(estado(m, ids), 2, 'al acertarla otro día, vuelve'); assert.equal(contar(a).bien, 1); assert.equal(aLaPrimera(m, ['len']).len.bien, ids.length, 'fallar después no cambia la primera vez');
});
test('Practicando a diario se avanza: nunca sale dos veces el mismo tema el mismo día y se va abriendo la lista', () => {
  for (const [acierta, minimo] of [[0.9, 0.7], [0.6, 0.6]]) {
    const r = conSemilla(5); let m: Memoria = {}; const mats: Materia[] = ['len', 'mat'], total = tira(m, mats).length, hechos: Hechos = {}; let vistas = 0; const distintas = new Set<string>();
    for (const x of mats) [, m] = ubicar(x, r, () => r() < acierta, m);
    for (let d = 1; d <= 60; d++) { const hoy = new Set<string>(); for (let k = 0; k < 3; k++) { const [x] = siguientes(m, mats, d, 3, hechos); if (!x) { for (const id of repasos(m, mats, d, r, hechos).ids) m = responder(m, id, r() < acierta, d); continue; } const l = `${x.m}-${x.t}-${x.s}`; assert.ok(!hoy.has(l), `${l} dos veces el día ${d}`); hoy.add(l); hechos[l] = d; for (const id of practica(m, x, mats, d, r, hechos).ids) { m = responder(m, id, r() < acierta, d); vistas++; distintas.add(id); } } }
    const c = contar(tira(m, mats)); console.log(`# acierta ${acierta}: a los 60 días ${c.bien} bien y ${c.medias} a medias de ${total}; ${distintas.size} preguntas distintas en ${vistas}`); assert.ok((acierta > 0.8 ? c.bien : c.bien + c.medias) / total >= minimo, `${c.bien} y ${c.medias} de ${total}`);
  }
});
/** Cuatro días de alguien que lleva cuatro pruebas y ubicó una: qué temas le propone el botón y cuántas veces ve la misma pregunta. */
const semana = (m: Materia, u: number, r: () => number, dias = 4) => {
  const sabe = (id: string) => r() < (POR_ID.get(id)!.m === m && POR_ID.get(id)!.t === u ? 0.3 : 0.7), mats: Materia[] = ['len', 'mat', 'fis', 'qui']; let [ids, mem] = ubicar(m, r, sabe); const temas: Paso[] = [], hechos: Hechos = {}, veces = new Map(ids.map((id) => [id, 1])), falladas = new Set(ids.filter((id) => !mem[id].p).map((id) => SUBTEMA.get(id)));
  for (let d = 1; d <= dias; d++) { const [x] = siguientes(mem, mats, d, 3, hechos, { m, n: FOCO + 1 - d }), p = practica(mem, x, mats, d, r, hechos); temas.push(x); hechos[clave(x)] = d; for (const id of p.ids) { veces.set(id, (veces.get(id) ?? 0) + 1); mem = descansar(responder(mem, id, sabe(id), d), p.por[id], d); } }
  return { temas, falladas, veces };
};
test('Lo que se encontró flojo se sigue enseñando, sin saltar a otra prueba, y las preguntas no se repiten a cada rato', () => {
  const r = conSemilla(4), N = 800; let corridos = 0, delaUnidad = 0, deLaPrueba = 0, deLoFallado = 0, muchas = 0, vistas = 0;
  for (let k = 0; k < N; k++) { const m = (['len', 'mat', 'fis', 'qui'] as Materia[])[k % 4], u = Math.floor(r() * MATERIAS[m].pesos.length), { temas, falladas, veces } = semana(m, u, r); corridos += temas.filter((x, i) => i && x.t === temas[i - 1].t).length; delaUnidad += +temas.some((x) => x.m === m && ((x as Sugerido).antes ?? x).t === u); deLaPrueba += temas.filter((x) => x.m === m).length / 4; deLoFallado += temas.filter((x) => falladas.has(clave(x))).length / 4; muchas += [...veces.values()].filter((n) => n > 3).length; vistas += veces.size; }
  console.log(`# en 4 días: ${(corridos / N).toFixed(1)} de 3 pasos siguen en la misma unidad; la unidad floja sale en ${Math.round(100 * delaUnidad / N)} de 100; ${Math.round(100 * deLaPrueba / N)} % de los temas son de la prueba ubicada y ${Math.round(100 * deLoFallado / N)} % son de lo fallado; ${(100 * muchas / vistas).toFixed(1)} % de las preguntas salen más de tres veces`);
  assert.ok(delaUnidad / N >= 0.35); assert.ok(corridos / N >= 1.8, 'los temas van seguidos en la misma unidad'); assert.ok(muchas / vistas < 0.02);
});
test('Un repaso pregunta otra cosa del mismo tema cuando la hay', () => {
  let m: Memoria = {}; const x: Paso = { m: 'len', t: 2, s: 10 }, ids = DE_SUBTEMA.len[2][10]; m = responder(m, ids[0], false, 0); m = responder(m, ids[1], false, 0);
  const p = practica(m, { m: 'mat', t: 0, s: 0 }, ['len', 'mat'], 1, conSemilla(1), { 'len-2-10': 0 }), rep = p.ids.slice(p.propias); assert.equal(rep.length, 1, 'uno por tema'); assert.ok(ids.includes(rep[0]) && !m[rep[0]], 'debe ser una que no ha visto'); const n = descansar(m, p.por[rep[0]], 1); assert.equal(n[p.por[rep[0]]].v, 2, 'la fallada vuelve pronto'); assert.ok(n[p.por[rep[0]]].e, 'no cuenta como acertada'); assert.equal(clave(x), 'len-2-10');
});
test('Los repasos solo preguntan de temas que ya leyó, y lo fallado va con su base primero', () => {
  let m: Memoria = {}; for (const x of TODAS) [, m] = ubicar(x, conSemilla(3), () => false, m);
  assert.equal(practica(m, { m: 'len', t: 0, s: 0 }, TODAS, 5, conSemilla(1), {}).ids.length, practica(m, { m: 'len', t: 0, s: 0 }, TODAS, 5, conSemilla(1), {}).propias);
  const caja = DE_SUBTEMA.fis[5][3][0], [x] = siguientes(responder({}, caja, false, 0), ['fis'], 1); assert.equal(clave(x), 'fis-1-0'); assert.deepEqual(baseDe(responder({}, caja, false, 0), { m: 'fis', t: 5, s: 3 }, {}), { m: 'fis', t: 1, s: 0 }, 'antes de las leyes de Newton van los vectores y el movimiento');
  const l = siguientes(responder({}, caja, false, 0), ['fis', 'len'], 1); assert.deepEqual([...new Set(l.map((y) => y.m))].sort(), ['fis', 'len'], 'siempre hay una de otra prueba');
});
test('Las cuentas de los problemas resueltos salen', () => {
  const vale = (x: string): number | null => { const s = x.replace(/,(?=\d{3})/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/Q(?=\d)/g, '').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/([\d.)])²/g, '$1**2').trim(); return /^[-\d.+*/() Mathsqr]+$/.test(s) ? Number(new Function(`return ${s}`)()) : null; };
  let cuentas = 0;
  for (const [k, { q, pasos }] of Object.entries(RESUELTOS)) {
    const [m, t, s] = k.split('-'); assert.ok(DE_SUBTEMA[m as Materia][+t]?.[+s] && q && pasos.length && pasos.every((p) => p.e && p.t), k);
    for (const { e, t: por } of pasos) for (const parte of `${e} y ${por}`.split(/ y |, | :|; |\. /)) { const c = /(?:^|: |[a-zé] )([(\d√][\d.,+−×÷()² √]*[\d.)²]) = (−?Q?√?[\d.,]*\d)(?![\d²√]| [×+−÷])/.exec(parte); if (!c) continue; const a = vale(c[1]), b = vale(c[2]); if (a === null || b === null) continue; cuentas++; assert.ok(Math.abs(a - b) < 1e-6, `${k}: ${parte}`); }
  }
  assert.ok(cuentas > 120, `${cuentas} cuentas`);
});
test('El simulacro no trae las de entrada ni repite, y prefiere las que no ha visto', () => {
  { let m: Memoria = {}; const a = simulacro('len', conSemilla(1)); for (const id of a) m = responder(m, id, true, 0); assert.ok(simulacro('len', conSemilla(2), m).filter((id) => a.includes(id)).length <= 2); }
  for (const m of TODAS) for (let k = 0; k < 30; k++) { const l = simulacro(m, conSemilla(k)); assert.equal(new Set(l).size, 20); assert.ok(l.every((id) => !ITEMS.find((i) => i.id === id)!.facil)); }
});
test('Lo que se falla vuelve: la misma pregunta sale otra vez en los días siguientes', () => {
  const r = conSemilla(6), mats: Materia[] = ['fis', 'len']; let vuelve = 0, total = 0;
  for (let k = 0; k < 40; k++) { let [, mem] = ubicar('fis', r, () => r() < 0.4); const hechos: Hechos = {}, cuando = new Map<string, number>(), otra = new Set<string>(); for (let d = 1; d <= 9; d++) { const [x] = siguientes(mem, mats, d, 3, hechos, { m: 'fis', n: FOCO + 1 - d }), p = practica(mem, x, mats, d, r, hechos); hechos[clave(x)] = d; for (const id of p.ids) { if (cuando.has(id) && cuando.get(id)! < d) otra.add(id); const bien = r() < 0.6; if (!bien && d <= 4 && !cuando.has(id)) cuando.set(id, d); mem = descansar(responder(mem, id, bien, d), p.por[id], d); } } total += cuando.size; vuelve += otra.size; }
  console.log(`# de lo fallado en los días 1 a 4 vuelve antes del 9: ${Math.round(100 * vuelve / total)} de 100`); assert.ok(vuelve / total >= 0.8, `${vuelve} de ${total}`);
});
test('La última cuenta la escoge la persona: tres opciones distintas y una sola buena', () => {
  let n = 0; for (const [k, x] of Object.entries(RESUELTOS)) { const c = partirCuenta(x.pasos.at(-1)!.e); if (!c) continue; n++; assert.equal(new Set(c.op).size, 3, k); assert.ok(c.op.includes(c.ok), k); assert.equal(`${c.antes} = ${c.ok}`, x.pasos.at(-1)!.e, k); }
  assert.ok(n >= 40); assert.equal(partirCuenta('CH₄'), undefined); assert.equal(partirCuenta('225π cm²'), undefined);
});
test('Quien escoge una unidad empieza por lo que falló en ella, y después de ubicarse se queda en esa prueba', () => {
  const id = DE_SUBTEMA.mat[2][3][0], mem = responder({}, id, false, 1);
  assert.deepEqual(primeroDe(mem, 'mat', 2, {}), { m: 'mat', t: 2, s: 3 }); assert.equal(primeroDe({}, 'mat', 2, {}).s, 4, 'sin fallas, el orden para aprender');
  for (const f of ['len', 'mat', 'fis'] as Materia[]) assert.equal(siguientes(mem, ['len', 'mat', 'fis'], 1, 3, {}, { m: f, n: 2 })[0].m, f);
});
test('No se vuelve a preguntar lo que se acertó hoy mismo, si quedan otras tres', () => {
  const ids = DE_SUBTEMA.mat[2][7]; let mem: Memoria = {}; mem = responder(mem, ids[0], true, 5);
  assert.ok(!practica(mem, { m: 'mat', t: 2, s: 7 }, ['mat'], 5, conSemilla(1), {}).ids.includes(ids[0]));
});
test('Tras un simulacro se empieza por algo que se falló ahí, o por su base', () => {
  const res = simulacro('fis', conSemilla(3)).map((id, i) => ({ id, bien: i % 3 !== 0 })); let mem: Memoria = {}; for (const x of res) mem = responder(mem, x.id, x.bien, 1);
  const x = peorDe('fis', res)!, [va] = siguientes(mem, ['len', 'fis'], 1, 3, {}, { m: 'fis', n: 6, x }); assert.ok(res.some((y) => !y.bien && SUBTEMA.get(y.id) === clave(x))); assert.equal(clave(va.antes ?? va), clave(x));
  assert.equal(peorDe('fis', res.map((y) => ({ ...y, bien: true }))), undefined);
});
test('Las fórmulas dibujadas son de un tema que existe y cierran sus llaves', () => { for (const [k, l] of Object.entries(FORMULAS)) { const [m, t, s] = k.split('-'); assert.ok(SUBTEMAS[m as Materia][+t][+s], k); for (const f of l) assert.ok(partir(f).length, f); } });

test('las notas de por qué no era corresponden a su pregunta y cada figura se puede dibujar y leer', () => {
  const ids = new Map(FIJAS.map((p) => [p.id, p]));
  for (const [id, n] of NOTAS) { assert.ok(ids.has(id), `nota de una pregunta que ya no está: ${id}`); assert.equal(n.length, ids.get(id)!.no.length, id); }
  const figura = readFileSync(new URL('../src/Figura.tsx', import.meta.url), 'utf8');
  for (const p of [...FIJAS, ...ITEMS.filter((i) => i.calc).map((i) => abrir(i.id, 5))]) if (p.f) { const [tipo] = p.f.split(' '); assert.ok(new RegExp(`\\b${tipo}\\b`).test(figura), `figura sin dibujo: ${p.f}`); assert.ok(diceFigura(p.f).length > 8, `figura sin texto: ${p.f}`); }
});
test('la cuenta que explica un resultado equivocado es cierta y nunca da la correcta', () => {
  assert.equal(cuentaDe('Los catetos miden 8 y 15. ¿Cuánto mide la hipotenusa?', '17', '23'), 'Ese resultado sale de sumar 8 + 15.');
  assert.equal(cuentaDe('¿Cuánto es 2 y 2?', '3', '4'), '');
  for (const i of ITEMS) { const p = abrir(i.id, 9); assert.equal(porque(p, p.ok), ''); for (const o of p.no) assert.ok(porque(p, o).length < 110, `${i.id}: ${porque(p, o)}`); }
});

test('concentrarse en una prueba no deja a otra sin tocar', () => {
  for (const mats of [['mat', 'fis', 'qui'], ['len', 'mat', 'bio', 'qui', 'fis']] as Materia[][]) for (const m of mats) {
    const hechos: Hechos = {}, ultimo: Record<string, number> = {};
    for (let d = 1; d <= 40; d++) { const [x] = siguientes({}, mats, d, 3, hechos, { m, n: 6 }); hechos[clave(x)] = d; ultimo[x.m] = d; if (d > 8) for (const y of mats) assert.ok(d - (ultimo[y] ?? 0) <= 12, `${mats} con ${m}: ${y} lleva ${d - (ultimo[y] ?? 0)} días sin salir`); }
  }
});

test('Cada paso a paso fijo es de una pregunta que existe, sus cuentas salen y termina en la respuesta', () => {
  const vale = (x: string): number | null => { const s = x.replace(/,(?=\d{3})/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/([\d.)])²/g, '$1**2').trim(); return /^[-\d.+*/() Mathsqr]+$/.test(s) ? Number(new Function(`return ${s}`)()) : null; };
  let cuentas = 0; const limpia = (x: string) => x.replace(/[^\p{L}\d√²³⁰-⁹₀-₉+−/().,<>≥]/gu, '');
  for (const [id, l] of PASOS_FIJOS) {
    assert.ok(POR_ID.has(id), `ya no está: ${id}`); assert.ok(l.length > 1 && l.every((p) => p.e && p.t), id); const p = abrir(id, 1), fin = l.at(-1)!;
    for (const { e } of l) { const c = /^([−(]?[\d√(][^=]*) = (−?[\d.,]+(?:\/\d+)?)(?: \D*)?$/.exec(e); if (!c || /[a-z¹³⁰-⁹]/.test(c[1])) continue; const a = vale(c[1]), b = vale(c[2]); if (a === null || b === null) continue; cuentas++; assert.ok(Math.abs(a - b) < 1e-3, `${id}: ${e}`); }
    assert.ok(limpia(`${fin.e} ${fin.t}`).includes(limpia(p.ok)) || limpia(p.ok).split('y').every((x) => limpia(fin.e).includes(x)), `${id}: «${fin.e}» no termina en «${p.ok}»`);
  }
  assert.ok(cuentas > 90, `${cuentas}`);
});
test('Lo que costó se vuelve a ofrecer a los dos días, no antes', () => {
  const ids = DE_SUBTEMA.mat[6][3]; let mem: Memoria = {}; for (const id of ids.slice(0, 3)) mem = responder(mem, id, false, 5);
  assert.equal(costo(mem, ['mat'], { 'mat-6-3': 5 }, 5), undefined); assert.equal(costo(mem, ['mat'], { 'mat-6-3': 5 }, 6)?.s, 3); assert.equal(costo(mem, ['mat'], {}, 9), undefined);
});
test('Una cuenta corta no se parte entre dos renglones', () => {
  for (const x of ['−1 ≤ x < 5', 'a² + b² = c²', 'sen 30° = 0.5', '5 + 5 + 3 = 13']) assert.ok(!junta(x).includes(' '), x);
  assert.ok(junta('CH₄ + 2O₂ → CO₂ + 2H₂O').split(' ').length === 2); assert.equal(junta('El 5 está en los dos.'), 'El 5 está en los dos.');
});

test('Lo anunciado se cumple: al terminar un tema sigue el que se dijo, no el que va antes de otro', () => {
  const y = { m: 'mat', t: 5, s: 0, ya: true } as const, x = { m: 'mat', t: 3, s: 1, ya: true, antes: { m: 'mat', t: 4, s: 0 } } as const, l = siguientes({}, ['mat', 'len'], 14000, 3, {}, { m: 'mat', n: 3, x, y });
  assert.deepEqual(l.slice(0, 2).map(clave), [clave(x), clave(y)]); assert.deepEqual(l[0].antes, x.antes);
});
