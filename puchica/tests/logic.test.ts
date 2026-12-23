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
import { EJEMPLOS } from '../src/data/ejemplos.ts';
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
import { armarViaje, choca, CON_GLOSA, estrellas, PASOS } from '../src/logic/viaje.ts';
import { DEPTOS } from '../src/data/deptos.ts';
import { GRUPO, proximos, RACHA, SOLO, ULTIMO } from '../src/logic/avisos.ts';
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
  const cero = { partidas: 0, escapes: 0, atrapados: 0, viajes: 0, locas: 0, mejorFrente: 0, cabales: 0, mejor: 0, retos: 0, rachaMax: 0, puntos: [0, 0, 0] } as never;
  assert.equal(ganadas(cero).length, 0);
  const tope = { partidas: 1, escapes: 1, atrapados: 3, viajes: 1, locas: 3, mejorFrente: 8, cabales: 50, mejor: 10, retos: 1, rachaMax: 10, puntos: [0] } as never;
  assert.equal(ganadas(tope).length, CALCOMANIAS.length);
  assert.equal(new Set(CALCOMANIAS.map((c) => c.id)).size, 12);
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

test('B5 inglés y coreano completos: nada se queda en español', () => {
  const archivos = ['App.tsx', 'src/ui.tsx', 'src/Avance.tsx', 'src/Postal.tsx', 'src/logic/viaje.ts', 'src/avisos.ts', ...readdirSync('src/screens').map((f) => `src/screens/${f}`)];
  const usados = archivos.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/tr\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\n/g, '\n')));
  assert.ok(usados.length > 80, String(usados.length));
  const datos = [...CATEGORIAS.map((c) => c.nombre), ...EVENTOS.flatMap((x) => [x.t, x.d]), ...CALCOMANIAS.flatMap((c) => [c.nombre, c.como]), ...NIVELES.map((n) => n.t), ...Object.values(REGLAS).flat(), ...DEPTOS.map((d) => d.d), ...[...SOLO, ...GRUPO, RACHA, ULTIMO].flat(), ...Array.from({ length: 11 }, (_, i) => titulo(i)).flatMap((x) => [x.t, x.d])];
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

const norma = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const silabas = (p: string) => Math.max(1, (p.toLowerCase().replace(/qu|gu(?=[eiéí])/g, 'k').match(/[aeoáéó]?[iuü]?[aeoáéó][iuüy]?(?![a-záéíóúñ]*$)|[aeiouáéíóúü]+/g) ?? []).length);
test('F2 reglas cortas y fáciles de leer', () => {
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

test('F2 cada explicación se entiende a los 13 años: dos frases o más, cortas y con palabras fáciles', () => {
  const frases = (x: string) => x.split(/(?<=[.!?]”?\.?)\s+/).filter((f) => /\p{L}/u.test(f));
  const notas = PREGUNTAS.map((p, i) => {
    for (const [x, largo] of [[p.x, 175], [PREGUNTAS_EN[i][5], 175], [PREGUNTAS_KO[i][5], 100]] as const) {
      assert.ok(frases(x).length >= 2, x); assert.ok([...x].length <= largo, `${[...x].length}: ${x}`);
      for (const f of frases(x)) assert.ok(f.match(/[\p{L}\d]+/gu)!.length <= 26, f);
    }
    const w = p.x.match(/\p{L}+/gu)!;
    return 206.84 - (60 * w.reduce((a, x) => a + silabas(x), 0)) / w.length - (1.02 * w.length) / frases(p.x).length;
  });
  // La misma fórmula de arriba. 70 o más es de primaria a básicos; un nombre largo puede bajar una sola.
  const media = notas.reduce((a, x) => a + x, 0) / notas.length;
  assert.ok(media >= 75, `media ${media.toFixed(0)}`);
  for (const [i, n] of notas.entries()) assert.ok(n >= 50, `${n.toFixed(0)}: ${PREGUNTAS[i].x}`);
  assert.equal(EJEMPLOS.length, CON_GLOSA.length);
  for (const [i, t] of CON_GLOSA.entries()) assert.ok(norma(EJEMPLOS[i][0]).includes(norma(t).slice(0, -1)), `${t}: ${EJEMPLOS[i][0]}`);
});

test('B5 viaje: siempre ocho pasos, una sola respuesta buena y nada ambiguo', () => {
  assert.equal(DEPTOS.length, 22); assert.equal(new Set(DEPTOS.map((d) => d.n)).size, 22);
  let ciertas = 0, dudas = 0;
  for (const idioma of ['es', 'en', 'ko'] as const) { ponerIdioma(idioma); for (let k = 0; k < 1500; k++) {
    const rng = semilla(k + 1), qs = barajar(PREGUNTAS.map((p) => p.q), rng).slice(0, 5), ps = barajar(CON_GLOSA, rng).slice(0, 6), v = armarViaje(qs, ps, rng);
    assert.equal(v.length, PASOS);
    for (const p of v) {
      if ('pares' in p) {
        assert.equal(p.pares.length, 4); assert.equal(new Set(p.pares.map((x) => x[1])).size, 4, JSON.stringify(p));
        for (const [i, a] of p.pares.entries()) for (const b of p.pares.slice(i + 1)) assert.ok(!choca(a[0], b[0]), `${a[0]} y ${b[0]}`);
      } else {
        assert.equal(new Set(p.t.opciones).size, p.t.opciones.length, JSON.stringify(p)); assert.ok(p.t.opciones[p.t.correcta]); assert.ok(!/[!?.]\./.test(p.t.x), p.t.x);
        if (p.t.opciones.length === 2) { dudas++; ciertas += p.t.correcta === 0 ? 1 : 0; }
      }
    }
  } }
  ponerIdioma('es');
  assert.ok(Math.abs(ciertas / dudas - 0.5) < 0.04, `cierto sale ${ciertas / dudas}`);
  assert.deepEqual([0, 1, 2, 3, 9].map(estrellas), [3, 2, 2, 1, 1]);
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
