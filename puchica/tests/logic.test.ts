import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { barajar, sacar } from '../src/logic/mazo.ts';
import { delDia, numeroDe, POR_DIA, seguirRacha, cuadros } from '../src/logic/reto.ts';
import { CALCOMANIAS, ganadas, proxima } from '../src/logic/calcomanias.ts';
import { EVENTOS, ganadores, META, repartir, puntos, maxImpostores, sortearEvento } from '../src/logic/impostor.ts';
import { inclinar } from '../src/logic/frente.ts';
import { armar, titulo } from '../src/logic/trivia.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';
import { PREGUNTAS_EN } from '../src/data/triviaEn.ts';
import { GLOSAS_EN } from '../src/data/palabrasEn.ts';
import { CATEGORIAS } from '../src/data/palabras.ts';
import { EN } from '../src/data/en.ts';
import { glosa, ponerIdioma, pregunta, tr } from '../src/idioma.ts';
import { REGLAS } from '../src/reglas.ts';
import { FACILES } from '../src/data/faciles.ts';
import { acabado, acomodar, BULTOS, cabe, hayLugar, jugar, LADO, leerViaje, nuevoViaje, parada, PARADAS, tanda, tandaDelDia, TANDAS_DIA, vale } from '../src/logic/parrilla.ts';
import { KM_META, nivel, NIVELES, sumarKm } from '../src/logic/ruta.ts';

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
  // Con espera, quien más ha esperado sale más seguido, pero sigue sin ser obvio.
  const rng = semilla(77); let t = 0, espera = [0, 0, 0, 0, 0], total = 0;
  for (let i = 0; i < 20000; i++) {
    const { impostores: [j] } = repartir(5, 1, rng, espera), max = espera.indexOf(Math.max(...espera));
    if (i > 5) { total++; if (j === max) t++; }
    espera = espera.map((x, q) => (q === j ? 0 : x + 1));
  }
  assert.ok(t / total > 0.24 && t / total < 0.4, `el que más esperó sale ${(100 * t) / total}%`);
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
  assert.equal(r.vistos.length, 51); assert.equal(r.vistos[50], r.cartas[0]);
  // Agotado el mazo, nada vuelve pronto: siempre sale de la mitad más vieja.
  let v = r.vistos; const orden: string[] = [];
  for (let i = 0; i < 300; i++) { const q = sacar(ids, v, 1, semilla(i)); v = q.vistos; assert.ok(!orden.slice(-24).includes(q.cartas[0]), 'repitió muy pronto'); orden.push(q.cartas[0]); }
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

test('B3 meta, empates y rondas sorpresa', () => {
  assert.deepEqual(ganadores([META - 1, 3, 0]), []);
  assert.deepEqual(ganadores([META, 3, META + 2]), [2]);
  assert.deepEqual(ganadores([META + 1, META + 1, 2]), [0, 1]);
  const rng = semilla(4), veces: Record<string, number> = {};
  for (let i = 0; i < 5000; i++) assert.equal(sortearEvento(0, rng), null);
  let con = 0;
  for (let i = 0; i < 10000; i++) { const e = sortearEvento(1, rng); if (e) { con++; veces[e.id] = (veces[e.id] ?? 0) + 1; } }
  assert.ok(con > 3800 && con < 4200, String(con));
  assert.equal(Object.keys(veces).length, EVENTOS.length);
});

test('B5 reto del día igual para todos y sin repetir en la vuelta', () => {
  const ids = PREGUNTAS.map((p) => p.q), dias = Math.floor(ids.length / POR_DIA);
  assert.deepEqual(delDia(ids, 3), delDia(ids, 3));
  const vuelta = Array.from({ length: dias }, (_, i) => delDia(ids, i)).flat();
  assert.equal(new Set(vuelta).size, dias * POR_DIA);
  for (let n = 0; n < 800; n++) assert.equal(new Set(delDia(ids, n)).size, POR_DIA);
  assert.notDeepEqual(delDia(ids, 0), delDia(ids, dias));
  assert.equal(numeroDe(new Date(2026, 11, 23, 0, 1)), 1);
  assert.equal(numeroDe(new Date(2026, 11, 23, 23, 59)), 1);
  assert.equal(numeroDe(new Date(2027, 0, 1, 12)), 10);
  assert.equal(cuadros('101'), '🟨🟥🟨');
});

test('B5 racha: sigue, perdona un día y se corta', () => {
  assert.equal(seguirRacha(0, -1, 5), 1);
  assert.equal(seguirRacha(3, 5, 6), 4);
  assert.equal(seguirRacha(3, 5, 7), 4);
  assert.equal(seguirRacha(3, 5, 8), 1);
  assert.equal(seguirRacha(3, 5, 5), 3);
  assert.equal(seguirRacha(3, 5, 2), 3, 'atrasar el reloj no suma');
});

test('B3 calcomanías: ninguna al empezar y todas alcanzables', () => {
  const cero = { partidas: 0, escapes: 0, atrapados: 0, viajes: 0, locas: 0, mejorFrente: 0, cabales: 0, mejor: 0, retos: 0, rachaMax: 0, filas: 0, recordViaje: 0, cargas: 0, puntos: [0, 0, 0] } as never;
  assert.equal(ganadas(cero).length, 0);
  const tope = { partidas: 1, escapes: 1, atrapados: 3, viajes: 1, locas: 3, mejorFrente: 8, cabales: 50, mejor: 10, retos: 1, rachaMax: 10, filas: 100, recordViaje: 700, cargas: 7, puntos: [0] } as never;
  assert.equal(ganadas(tope).length, CALCOMANIAS.length);
  assert.equal(new Set(CALCOMANIAS.map((c) => c.id)).size, 15);
  assert.equal(proxima(tope), undefined);
  assert.equal(proxima({ ...(cero as object), partidas: 1, atrapados: 2 } as never)?.id, 'lupa');
});

test('B3 ruta diaria: suma, reinicia cada día y sube de nivel', () => {
  let d = { km: 0, kmHoy: 0, kmDia: -1 };
  d = sumarKm(d, 'reto', 5); d = sumarKm(d, 'impostor', 5); d = sumarKm(d, 'frente', 5);
  assert.deepEqual(d, { km: 20, kmHoy: KM_META, kmDia: 5 });
  assert.deepEqual(sumarKm(d, 'trivia', 6), { km: 28, kmHoy: 8, kmDia: 6 });
  assert.equal(nivel(0), 0); assert.equal(nivel(59), 0); assert.equal(nivel(60), 1); assert.equal(nivel(99999), NIVELES.length - 1);
});

test('B2 La Parrilla: poner, vaciar, puntos y final', () => {
  const vacia = Array(LADO * LADO).fill(0), uno = 0, cinco = BULTOS.findIndex((b) => b.c.length === 5 && b.c.every(([, y]) => y === 0));
  assert.ok(cabe(vacia, cinco, 3, 0)); assert.ok(!cabe(vacia, cinco, 4, 0)); assert.ok(!cabe(vacia, uno, -1, 0));
  // Fila 0 y columna 0 a falta del mismo cuadro: se van las dos de un solo.
  const casi = vacia.map((_, i) => ((i < LADO || i % LADO === 0) && i ? 1 : 0)), r = acomodar(casi, uno, 0, 0);
  assert.equal(r.filas, 2); assert.equal(r.van.length, 15); assert.ok(r.g.every((c) => !c));
  assert.equal(vale(1, 0, 0), 1); assert.equal(vale(1, 1, 1), 11); assert.equal(vale(1, 2, 1), 41); assert.equal(vale(1, 1, 3), 31);
  assert.equal(jugar({ ...nuevoViaje([uno, -1, -1]), g: casi }, 0, 1, 0, () => null), null, 'dejó poner encima');
  const f = jugar({ ...nuevoViaje([uno, -1, -1]), g: casi }, 0, 0, 0, () => null)!;
  assert.equal(f.v.pts, 41); assert.ok(acabado(f.v), 'sin más bultos tiene que acabar');
  const llena = vacia.map((_, i) => ((i + Math.floor(i / LADO)) % 2 ? 1 : 0));
  assert.ok(acabado({ ...nuevoViaje([cinco, cinco, cinco]), g: llena })); assert.ok(!acabado({ ...nuevoViaje([cinco, uno, cinco]), g: llena }));
});

test('B2 La Parrilla: reparto justo, misma carga para todos y guardado sano', () => {
  // Viajes enteros con jugadas al azar: siempre se puede poner algo de lo que se acaba de repartir, y nada se rompe.
  const rng = semilla(5);
  for (let n = 0; n < 60; n++) {
    let v = nuevoViaje(tanda([], rng)), pasos = 0;
    while (!acabado(v) && pasos++ < 400) {
      const ops: [number, number, number][] = []; v.mano.forEach((p, i) => { if (p >= 0) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(v.g, p, x, y)) ops.push([i, x, y]); });
      const [i, x, y] = ops[Math.floor(rng() * ops.length)], antes = v.tandas, r = jugar(v, i, x, y, (g, t) => tanda(g, rng, t))!;
      assert.ok(r.v.pts > v.pts); if (r.v.tandas > antes && r.v.g.filter(Boolean).length < 40) assert.ok(r.v.mano.some((p) => hayLugar(r.v.g, p)), 'repartió algo imposible');
      assert.deepEqual(leerViaje(JSON.stringify(r.v)), r.v); v = r.v;
    }
    assert.ok(pasos >= 8, `viaje de ${pasos} jugadas`);
  }
  assert.deepEqual(tandaDelDia(semilla(9)), tandaDelDia(semilla(9))); assert.notDeepEqual(tandaDelDia(semilla(9)), tandaDelDia(semilla(10)));
  assert.equal(tandaDelDia(semilla(1)).length, TANDAS_DIA);
  for (const malo of ['', 'null', '{}', '[]', '{"g":[1],"mano":[0,0,0],"pts":0,"filas":0,"combo":0,"tandas":1}', JSON.stringify({ ...nuevoViaje([0, 0, 99]) }), JSON.stringify({ ...nuevoViaje([0, 0, 0]), pts: -5 })]) assert.equal(leerViaje(malo), null, malo);
  assert.equal(parada(0), 0); assert.equal(parada(59), 0); assert.equal(parada(60), 1); assert.equal(parada(1e9), PARADAS.length - 1);
  PARADAS.forEach((p, i) => i && assert.ok(p.pts > PARADAS[i - 1].pts));
});

test('B5 inglés completo: nada se queda en español', () => {
  const archivos = ['App.tsx', 'src/ui.tsx', 'src/Avance.tsx', 'src/avisos.ts', ...readdirSync('src/screens').map((f) => `src/screens/${f}`)];
  const usados = archivos.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/tr\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\n/g, '\n')));
  assert.ok(usados.length > 80, String(usados.length));
  const datos = [...CATEGORIAS.map((c) => c.nombre), ...EVENTOS.flatMap((x) => [x.t, x.d]), ...CALCOMANIAS.flatMap((c) => [c.nombre, c.como]), ...NIVELES.map((n) => n.t), ...Object.values(REGLAS).flat(), ...Array.from({ length: 11 }, (_, i) => titulo(i)).flatMap((x) => [x.t, x.d])];
  assert.deepEqual([...new Set([...usados, ...datos])].filter((s) => !(s in EN)), []);
  for (const [es, en] of Object.entries(EN)) assert.deepEqual((en.match(/\{\w+\}/g) ?? []).sort(), (es.match(/\{\w+\}/g) ?? []).sort(), es);
  for (const c of CATEGORIAS) assert.equal(GLOSAS_EN[c.id].length, c.palabras.length, c.id);
  assert.equal(PREGUNTAS_EN.length, PREGUNTAS.length);
  ponerIdioma('en');
  PREGUNTAS.forEach((p, i) => {
    const e = pregunta(p.q), num = (s: string) => (s.match(/\d+/g) ?? []).join();
    assert.equal(e.q, PREGUNTAS_EN[i][0]); assert.equal(new Set([e.ok, ...e.no]).size, 4, e.q);
    if (/^[+\d]/.test(p.ok)) assert.equal(num(e.ok), num(p.ok), e.q);
  });
  assert.equal(tr('{a} de {b}', { a: 3, b: 5 }), '3 of 5'); assert.equal(glosa('Shute'), 'Nosy');
  ponerIdioma('es');
  assert.equal(tr('{a} de {b}', { a: 3, b: 5 }), '3 de 5'); assert.equal(glosa('Shute'), 'Metido, entrometido'); assert.equal(glosa('Burro'), undefined);
});

test('F2 reglas cortas y fáciles de leer', () => {
  const silabas = (p: string) => Math.max(1, (p.toLowerCase().replace(/qu|gu(?=[eiéí])/g, 'k').match(/[aeoáéó]?[iuü]?[aeoáéó][iuüy]?(?![a-záéíóúñ]*$)|[aeiouáéíóúü]+/g) ?? []).length);
  for (const [j, pasos] of Object.entries(REGLAS)) {
    assert.ok(pasos.length <= 3, j);
    const frases = pasos.join(' ').split(/(?<=[.?])\s+/).filter((x) => /\p{L}/u.test(x)), palabras = pasos.join(' ').match(/\p{L}+/gu)!;
    for (const f of frases) assert.ok(f.match(/[\p{L}\d]+/gu)!.length <= 14, f);
    // Fernández Huerta: 206.84 - 60 sílabas por palabra - 1.02 palabras por frase. 80 o más es fácil.
    const l = 206.84 - (60 * palabras.reduce((a, x) => a + silabas(x), 0)) / palabras.length - (1.02 * palabras.length) / frases.length;
    assert.ok(l >= 80, `${j}: ${l.toFixed(0)}`);
  }
  for (const q of FACILES) assert.ok(PREGUNTAS.some((p) => p.q === q), q);
});
