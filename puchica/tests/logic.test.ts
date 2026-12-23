import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { agregarPropia, barajar, intercalar, marcar, MAX_PROPIAS, sacar, tocaPropia } from '../src/logic/mazo.ts';
import { conRisa, delDia, numeroDe, POR_DIA, rescatable, seguirRacha, semanaDe, cuadros } from '../src/logic/reto.ts';
import { CALCOMANIAS, ganadas, proxima } from '../src/logic/calcomanias.ts';
import { EVENTOS, ganadores, META, repartir, puntos, maxImpostores, sortearEvento } from '../src/logic/impostor.ts';
import { inclinar } from '../src/logic/frente.ts';
import { armar, titulo } from '../src/logic/trivia.ts';
import { PRIMERAS } from '../src/data/triviaFacil.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';
import { PREGUNTAS_EN } from '../src/data/triviaEn.ts';
import { GLOSAS_EN } from '../src/data/palabrasEn.ts';
import { CATEGORIAS } from '../src/data/palabras.ts';
import { PREGUNTAS_KO } from '../src/data/triviaKo.ts';
import { GLOSAS_KO } from '../src/data/palabrasKo.ts';
import { EN } from '../src/data/en.ts';
import { KO } from '../src/data/ko.ts';
import { glosa, ponerIdioma, pregunta, tr } from '../src/idioma.ts';
import { REGLAS } from '../src/reglas.ts';
import { FACILES } from '../src/data/faciles.ts';
import { acabado, acomodar, BULTOS, cabe, cambiar, estrellasCarga, hayLugar, jugar, LADO, leerViaje, marcaCarga, nuevoViaje, parada, PARADAS, tanda, cargaDelDia, primerViaje, TANDAS_DIA, vale } from '../src/logic/parrilla.ts';
import { armarViaje, choca, CON_GLOSA, estrellas, PASOS } from '../src/logic/viaje.ts';
import { DEPTOS, POR_DEPTO, VIAJES } from '../src/data/deptos.ts';
import { preguntasDe } from '../src/logic/lugares.ts';
import { GRUPO, proximos, RACHA, SOLO, ULTIMO } from '../src/logic/avisos.ts';
import { anotar, CERO, leerCuenta, REGLAS as TOPES, toca } from '../src/anuncios/politica.ts';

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
  const cero = { partidas: 0, escapes: 0, atrapados: 0, viajes: 0, locas: 0, mejorFrente: 0, cabales: 0, mejor: 0, retos: 0, rachaMax: 0, filas: 0, recordViaje: 0, cargas: 0, redondos: 0, vuelta: 0, puntos: [0, 0, 0] } as never;
  assert.equal(ganadas(cero).length, 0);
  const tope = { partidas: 1, escapes: 1, atrapados: 3, viajes: 1, locas: 3, mejorFrente: 8, cabales: 50, mejor: 10, retos: 14, rachaMax: 30, filas: 400, recordViaje: 2200, cargas: 20, redondos: 15, vuelta: 66, puntos: [0] } as never;
  assert.equal(ganadas(tope).length, CALCOMANIAS.length);
  assert.equal(new Set(CALCOMANIAS.map((c) => c.id)).size, 24);
  assert.equal(proxima(tope), undefined);
  assert.equal(proxima({ ...(cero as object), partidas: 1, atrapados: 2 } as never)?.id, 'lupa');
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
  // El cambio saca de un apuro de verdad, y solo una vez.
  const apuro = { ...nuevoViaje([12, 12, 12]), g: Array.from({ length: LADO * LADO }, (_, k) => (k < LADO - 1 ? 1 : k >= LADO && (Math.floor(k / LADO) + k) % 2 ? 2 : 0)) };
  assert.ok(acabado(apuro)); const otro = cambiar(apuro, semilla(2)); assert.ok(!acabado(otro)); assert.equal(otro.cambios, 0); assert.equal(cambiar(otro), otro);
  assert.deepEqual(cargaDelDia(semilla(9)), cargaDelDia(semilla(9))); assert.notDeepEqual(cargaDelDia(semilla(9)), cargaDelDia(semilla(10)));
  assert.equal(cargaDelDia(semilla(1)).manos.length, TANDAS_DIA);
  for (const malo of ['', 'null', '{}', '[]', '{"g":[1],"mano":[0,0,0],"pts":0,"filas":0,"combo":0,"tandas":1,"cambios":1}', JSON.stringify({ ...nuevoViaje([0, 0, 99]) }), JSON.stringify({ ...nuevoViaje([0, 0, 0]), pts: -5 })]) assert.equal(leerViaje(malo), null, malo);
  assert.deepEqual([0, 419, 420, 799, 800, 1999].map(estrellasCarga), [1, 1, 2, 2, 3, 3]);
  assert.equal(parada(0), 0); assert.equal(parada(59), 0); assert.equal(parada(60), 1); assert.equal(parada(1e9), PARADAS.length - 1);
  PARADAS.forEach((p, i) => i && assert.ok(p.pts > PARADAS[i - 1].pts));
});

test('G1 siempre hay algo nuevo para uno', () => {
  const rng = semilla(21), manos = new Set(Array.from({ length: 500 }, () => tanda([], rng, 20).join())); assert.ok(manos.size > 450, String(manos.size));
  const dias = new Set(Array.from({ length: 365 }, (_, d) => JSON.stringify(cargaDelDia(semilla(d * 97 + 13))))); assert.equal(dias.size, 365);
});

test('G2 un viaje dura lo justo', () => {
  // Un jugador torpe: acomoda más o menos junto y se equivoca seguido.
  const feo = (g: number[]) => { let t = 0; for (let k = 0; k < LADO * LADO; k++) { if (g[k]) t += 0.8; if (k % LADO < LADO - 1 && !g[k] !== !g[k + 1]) t++; if (k < LADO * (LADO - 1) && !g[k] !== !g[k + LADO]) t++; } return t; };
  const largos = Array.from({ length: 41 }, (_, n) => {
    const rng = semilla(300 + n); let v = nuevoViaje(tanda([], rng)), j = 0;
    while (j < 400) {
      if (acabado(v)) { if (!v.cambios) break; v = cambiar(v, rng); continue; } let mejor = [0, 0, 0], b = Infinity; v.mano.forEach((p, i) => { if (p >= 0) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(v.g, p, x, y)) { const s = feo(acomodar(v.g, p, x, y).g) - 14 * Math.log(1 - rng()); if (s < b) { b = s; mejor = [i, x, y]; } } }); v = jugar(v, mejor[0], mejor[1], mejor[2], (g, t) => tanda(g, rng, t))!.v; j++; }
    return (j * 3) / 60;
  }).sort((a, b) => a - b);
  assert.ok(largos[20] >= 3 && largos[20] <= 12, `mediana ${largos[20]} min`); assert.ok(largos[4] >= 1, `los más cortos ${largos[4]} min`);
});

test('B5 inglés y coreano completos: nada se queda en español', () => {
  const archivos = ['App.tsx', 'src/ui.tsx', 'src/Avance.tsx', 'src/Postal.tsx', 'src/logic/viaje.ts', 'src/avisos.ts', ...readdirSync('src/screens').map((f) => `src/screens/${f}`)];
  const usados = archivos.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/tr\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\n/g, '\n')));
  assert.ok(usados.length > 80, String(usados.length));
  const datos = [...CATEGORIAS.map((c) => c.nombre), ...EVENTOS.flatMap((x) => [x.t, x.d]), ...CALCOMANIAS.flatMap((c) => [c.nombre, c.como]), ...Object.values(REGLAS).flat(), ...DEPTOS.map((d) => d.d), ...[...SOLO, ...GRUPO, RACHA, ULTIMO].flat(), ...Array.from({ length: 11 }, (_, i) => titulo(i)).flatMap((x) => [x.t, x.d])];
  for (const [idioma, TEXTOS, GLOSAS, TRIVIA] of [['en', EN, GLOSAS_EN, PREGUNTAS_EN], ['ko', KO, GLOSAS_KO, PREGUNTAS_KO]] as const) {
    assert.deepEqual([...new Set([...usados, ...datos])].filter((s) => !(s in TEXTOS)), [], idioma);
    for (const [es, t] of Object.entries(TEXTOS)) assert.deepEqual((t.match(/\{\w+\}/g) ?? []).sort(), (es.match(/\{\w+\}/g) ?? []).sort(), es);
    for (const c of CATEGORIAS) assert.equal(GLOSAS[c.id].length, c.palabras.length, `${idioma} ${c.id}`);
    assert.equal(TRIVIA.length, PREGUNTAS.length);
    ponerIdioma(idioma);
    PREGUNTAS.forEach((p, i) => {
      const e = pregunta(p.q), num = (s: string) => s.match(/\d+/g) ?? [];
      assert.equal(e.q, TRIVIA[i][0]); assert.equal(new Set([e.ok, ...e.no]).size, 4, e.q);
      // En coreano la fecha lleva también el número del mes.
      if (/^[+\d]/.test(p.ok)) assert.ok(num(p.ok).every((n) => num(e.ok).includes(n)) && (idioma === 'ko' || num(e.ok).length === num(p.ok).length), e.q);
    });
  }
  for (const [es, t] of [...Object.entries(KO), ...Object.entries(GLOSAS_KO).flatMap(([k, v]) => v.map((g) => [k, g])), ...PREGUNTAS_KO.map((p) => [p[0], p.join('')])]) assert.ok(/[가-힣]/.test(t) || !/\p{L}{3}/u.test(t), `sin coreano: ${es}`);
  assert.equal(tr('{a} de {b}', { a: 3, b: 5 }), '3 / 5'); assert.equal(glosa('Escoba'), '빗자루');
  ponerIdioma('en');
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

test('B5 viaje: siempre ocho pasos, una sola respuesta buena y nada ambiguo', () => {
  assert.equal(DEPTOS.length, 22); assert.equal(new Set(DEPTOS.map((d) => d.n)).size, 22);
  let ciertas = 0, dudas = 0;
  for (const idioma of ['es', 'en', 'ko'] as const) { ponerIdioma(idioma); for (let k = 0; k < 1500; k++) {
    const rng = semilla(k + 1), qs = barajar(PREGUNTAS.map((p) => p.q), rng).slice(0, 3), ps = barajar(CON_GLOSA, rng).slice(0, 6), v = armarViaje(qs, ps, rng, k % 22);
    // Todo lo que se marca como visto de verdad sale en pantalla.
    for (const x of qs) assert.ok(v.some((p) => 't' in p && p.t.q.startsWith(pregunta(x).q)), x);
    assert.equal(v.length, PASOS);
    for (const p of v) {
      if ('pares' in p) {
        assert.equal(p.pares.length, 4); assert.equal(new Set(p.pares.map((x) => x[1])).size, 4, JSON.stringify(p));
        for (const [i, a] of p.pares.entries()) for (const b of p.pares.slice(i + 1)) assert.ok(!choca(a[0], b[0]), `${a[0]} y ${b[0]}`);
      } else {
        assert.equal(new Set(p.t.opciones).size, p.t.opciones.length, JSON.stringify(p)); assert.ok(p.t.opciones[p.t.correcta]);
        if (p.t.opciones.length === 2) { dudas++; ciertas += p.t.correcta === 0 ? 1 : 0; }
      }
    }
  } }
  ponerIdioma('es');
  assert.ok(Math.abs(ciertas / dudas - 0.5) < 0.04, `cierto sale ${ciertas / dudas}`);
  assert.deepEqual([0, 1, 2, 3, 9].map(estrellas), [3, 2, 2, 1, 1]);
});

test('B5 la vuelta: cada viaje pregunta algo de su departamento y casi nada se repite en la semana', () => {
  for (let d = 0; d < DEPTOS.length; d++) assert.ok(PREGUNTAS.filter((p) => p.dep === d).length >= 2, DEPTOS[d].n);
  let vistas: string[] = [], total = 0, pronto = 0, local = 0;
  const salio = new Map<string, number>();
  // Treinta días de alguien que hace el reto y dos viajes diarios.
  for (let dia = 0; dia < 30; dia++) {
    const apartadas = new Set([0, 1, 2, 3, 4, 5, 6].flatMap((k) => conRisa(PREGUNTAS, dia + k))), ve = (qs: string[]) => { for (const q of qs) { total++; if (dia - (salio.get(q) ?? -99) < 7) pronto++; salio.set(q, dia); } vistas = marcar(vistas, qs); };
    ve(conRisa(PREGUNTAS, dia));
    for (let j = 0; j < 2; j++) {
      const v = (dia * 2 + j) % VIAJES, dep = Math.floor(v / POR_DEPTO), q = preguntasDe(dep, v % POR_DEPTO, apartadas, vistas);
      assert.equal(new Set(q).size, 3); ve(q);
      if (PREGUNTAS.find((p) => p.q === q[0])!.dep === dep) local++;
    }
  }
  assert.ok(local >= 57, `${local} de 60 viajes`); assert.ok(pronto / total < 0.1, `${pronto} de ${total}`);
});

test('H3 solo se rescata una racha recién rota y que valga la pena', () => {
  assert.deepEqual([[12, 10, 14], [12, 10, 12], [12, 10, 18], [12, 10, 19], [2, 10, 14], [12, -1, 3]].map(([r, u, h]) => rescatable(r, u, h)), [12, 0, 12, 0, 0, 0]);
});

test('H3 anuncios: nunca al principio, nunca seguidos y con tope diario', () => {
  const min = 60_000, base = { partidas: 9, ahora: 100 * min, dia: 5, abierta: 0 };
  for (let p = 0; p <= TOPES.libres; p++) assert.ok(!toca(CERO, { ...base, partidas: p }), `anuncio en la partida ${p}`);
  assert.ok(toca(CERO, base)); assert.ok(!toca(CERO, { ...base, abierta: base.ahora - 20_000 }), 'salió recién abierta la app');
  // Un día entero de jugar sin parar, con un resultado cada 40 segundos.
  let c = CERO; const salidas: number[] = [];
  for (let t = 0; t < 600 * min; t += 40_000) if (toca(c, { ...base, ahora: t })) { c = anotar(c, t, 5); salidas.push(t); }
  assert.equal(salidas.length, TOPES.porDia); salidas.forEach((t, i) => i && assert.ok(t - salidas[i - 1] >= TOPES.separacion));
  assert.ok(toca(c, { ...base, ahora: 2000 * min, dia: 6 }), 'mañana se reinicia');
  assert.ok(toca({ ...c, dia: 6, hoy: 1, ultimo: 9e12 }, { ...base, dia: 6 }), 'el reloj atrasado lo bloqueó');
  for (const malo of [null, '', '{}', '{"dia":"x"}', '[1]']) assert.deepEqual(leerCuenta(malo), CERO); assert.deepEqual(leerCuenta(JSON.stringify(c)), c);
});

test('B5 avisos: uno por día, siete días, todos distintos y a buena hora', () => {
  for (let k = 0; k < 400; k++) for (const [racha, sin] of [[0, 9], [1, 0], [3, 0], [3, 1], [5, 2]]) {
    const ahora = new Date(2026, 11, 23 + k, (k * 7) % 24, 13), a = proximos(ahora, racha, sin);
    assert.ok(a.length === 7);
    for (const x of a) { assert.ok(x.cuando > ahora); assert.equal(x.cuando.getHours(), x.cuando.getDay() === 0 ? 14 : 19); }
    assert.equal(new Set(a.map((x) => x.cuando.toDateString())).size, 7); assert.equal(new Set(a.map((x) => x.t)).size, 7, a.map((x) => x.t).join());
    if (sin === 0) assert.notEqual(a[0].cuando.toDateString(), ahora.toDateString());
    if (racha >= 2 && sin === 0) assert.equal(a[1].t, ULTIMO[0]);
  }
  assert.ok([...SOLO, ...GRUPO].every(([t, d]) => t.length <= 45 && d.length <= 60));
});

test('I1 el primer viaje y toda carga del día empiezan con algo que se vacía con un solo bulto', () => {
  for (let n = 0; n < 400; n++) for (const v of [primerViaje(semilla(n)), cargaDelDia(semilla(n * 97 + 13)).v]) {
    assert.ok(v.mano.some((p, i) => Array.from({ length: LADO * LADO }, (_, k) => jugar(v, i, k % LADO, Math.floor(k / LADO), () => null)).some((j) => j?.filas)), `semilla ${n}`);
    for (let l = 0; l < LADO; l++) assert.ok(v.g.slice(l * LADO, (l + 1) * LADO).some((c) => !c), 'empieza con una fila llena');
  }
});

test('J3 la mejor carga de la semana empieza de cero cada lunes y no tapa el récord de siempre', () => {
  const lunes = [...Array(14).keys()].filter((n) => new Date(Date.UTC(2026, 11, 22 + n)).getUTCDay() === 1);
  assert.ok(lunes.length === 2 && lunes.every((n) => semanaDe(n) === semanaDe(n - 1) + 1 && semanaDe(n) === semanaDe(n + 6)));
  const una = marcaCarga(200, 500, { semana: 0, mejorSemana: 450 }, 1);
  assert.deepEqual(una, { marca: null, semana: 1, mejorSemana: 200 }); // la primera de la semana todavía no le gana a nada
  assert.equal(marcaCarga(260, 500, una, 1).marca, 'semana');
  assert.equal(marcaCarga(180, 500, una, 1).mejorSemana, 200);
  assert.equal(marcaCarga(510, 500, una, 1).marca, 'siempre');
  assert.equal(marcaCarga(300, 0, { semana: -1, mejorSemana: 0 }, 1).marca, null);
});

test('K1 el reto abre y cierra con una escena de risa y ninguna vuelve antes de un mes', () => {
  const risa = new Set(PREGUNTAS.filter((p) => p.risa).map((p) => p.q)), tres = Array.from({ length: 30 }, (_, n) => conRisa(PREGUNTAS, n));
  for (const r of tres) { assert.equal(new Set(r).size, POR_DIA); assert.deepEqual(r.map((q) => risa.has(q)), [true, false, false, false, true]); }
  assert.equal(new Set(tres.flat()).size, 30 * POR_DIA);
  assert.ok(risa.size >= 60, String(risa.size));
});

test('la cadena aguanta dos bultos sin vaciar nada y se corta al tercero', () => {
  const g = Array<number>(LADO * LADO).fill(0); for (let x = 1; x < LADO; x++) g[x] = 1;
  const paso = (v: ReturnType<typeof nuevoViaje>, x: number, y: number) => jugar({ ...v, mano: [0, 0, 0] }, 0, x, y, () => null)!.v;
  let v = paso({ ...nuevoViaje([0, 0, 0]), g }, 0, 0); assert.deepEqual([v.combo, v.sin], [1, 0]);
  v = paso(paso(v, 0, 3), 2, 5); assert.deepEqual([v.combo, v.sin], [1, 2]);
  assert.equal(paso(v, 4, 7).combo, 0);
  const viejo = JSON.parse(JSON.stringify(v)); delete viejo.sin; assert.equal(leerViaje(JSON.stringify(viejo))?.sin, 0, 'un viaje guardado antes de este cambio se tiene que poder seguir');
});

test('Palabras nuestras: sin repetir, con tope y sin que tapen a las demás', () => {
  assert.deepEqual(agregarPropia(['Tía Mary'], '  tía  mary '), ['Tía Mary']); assert.deepEqual(agregarPropia([], '   '), []);
  assert.deepEqual(agregarPropia(['a'], ' 할머니  집 '), ['a', '할머니 집']);
  assert.equal(agregarPropia(Array.from({ length: MAX_PROPIAS }, (_, i) => `p${i}`), 'otra').length, MAX_PROPIAS);
  assert.deepEqual(intercalar(['x', 'y'], ['a', 'y', 'b', 'c']), ['x', 'a', 'y', 'b', 'c']);
  const rng = semilla(5), veces = (n: number) => Array.from({ length: 4000 }, () => tocaPropia(n, rng)).filter(Boolean).length / 4000;
  assert.equal(veces(0), 0); assert.ok(Math.abs(veces(2) - 0.2) < 0.03); assert.ok(Math.abs(veces(30) - 0.5) < 0.03);
});

test('Preguntas fáciles: tres idiomas, dos opciones, primero las primeras y nunca en el reto', () => {
  const normales = new Set(PREGUNTAS.map((p) => p.q));
  for (const i of ['es', 'en', 'ko'] as const) {
    ponerIdioma(i); assert.equal(new Set(PRIMERAS.map((p) => p[i][0])).size, PRIMERAS.length);
    for (const p of PRIMERAS) {
      const e = pregunta(p.es[0]), t = armar(e, semilla(3), true);
      assert.deepEqual([e.q, e.ok, e.no[0], e.x], p[i]); assert.notEqual(e.ok, e.no[0]); assert.ok(!normales.has(p.es[0]));
      assert.equal(t.opciones.length, 2); assert.equal(t.opciones[t.correcta], e.ok);
      if (i === 'ko') for (const s of p.ko) assert.ok(/[가-힣]/.test(s), s);
    }
    for (let k = 0; k < 400; k++) {
      const v = armarViaje(PREGUNTAS.slice(k % 200, (k % 200) + 3).map((p) => p.q), CON_GLOSA.slice(k % 40, (k % 40) + 6), semilla(k), k % 22, true);
      assert.equal(v.length, 8); for (const p of v) if ('t' in p) { assert.equal(new Set(p.t.opciones).size, p.t.opciones.length); assert.ok(p.t.correcta < p.t.opciones.length); }
    }
  }
  ponerIdioma('es');
  let vistas: string[] = []; const fijas = new Set(PRIMERAS.map((p) => p.es[0]));
  for (let v = 0; v < 12; v++) { const q = preguntasDe(Math.floor(v / 3), v % 3, new Set(), vistas, true); assert.equal(new Set(q).size, 3); assert.equal(q.filter((x) => fijas.has(x)).length, 2); vistas = [...vistas, ...q]; }
  assert.ok(!preguntasDe(5, 0, new Set(), vistas, true).some((x) => fijas.has(x))); assert.ok(!preguntasDe(0, 0, new Set(), []).some((x) => fijas.has(x)));
});
