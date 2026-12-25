// ¿Se puede creer la franja de «tu nivel»? Estudiantes virtuales con un nivel escondido contestan el diagnóstico; se compara la franja con su nota verdadera.
// Quien contesta NO sigue el mismo modelo: cada tema y cada pregunta traen su propia rareza. Es una prueba de la cuenta, no de estudiantes reales.
import { ITEMS, POR_ID } from '../src/data/banco.ts';
import { SUBTEMA } from '../src/logic/alcance.ts';
import { MATERIAS } from '../src/data/materias.ts';
import { conSemilla } from '../src/logic/azar.ts';
import { diagnostico, primeros, puntos } from '../src/logic/punto.ts';
import { responder } from '../src/logic/repaso.ts';
export const CASOS = [['len'], ['len', 'fis'], ['len', 'bio', 'qui'], ['len', 'mat', 'fis', 'qui'], ['len', 'mat', 'fis', 'qui', 'bio']];
export function probar(mats, veces = 300) {
  let dentro = 0, ancho = 0, n = 0, falso = 0, dijo = 0, flojo = 0, hay = 0, azarFlojo = 0;
  for (let k = 0; k < veces; k++) {
    const r = conSemilla(k * 31 + mats.length), z = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), g = z() * 0.9 - 0.1, niv = {}, raro = {};
    for (const m of mats) { const x = g + 0.6 * z(); MATERIAS[m].temas.forEach((_, t) => { niv[`${m}-${t}`] = x + 0.6 * z(); }); }
    const p = (i) => 0.25 + 0.75 / (1 + Math.exp(-1.5 * (niv[`${i.m}-${i.t}`] - ((i.d - 2) * 0.9 + (i.facil ? -0.8 : 0) + (raro[i.id] ??= 0.6 * z())))));
    const nota = (m) => { const { pesos } = MATERIAS[m], s = pesos.reduce((a, b) => a + b, 0); return 100 * pesos.reduce((a, w, t) => { const l = ITEMS.filter((i) => i.m === m && i.t === t); return a + (w / s) * l.reduce((q, i) => q + p(i), 0) / l.length; }, 0); };
    let mem = {}; for (const id of diagnostico(mats, r)) mem = responder(mem, id, r() < p(POR_ID.get(id)), 1);
    const ps = puntos(mem, mats), de = {}; for (const q of ps) { const v = de[q.m] = nota(q.m); n++; dentro += v >= q.de && v <= q.a; ancho += q.a - q.de; if (q.donde !== 'cerca') { dijo++; falso += (q.donde === 'arriba') !== (v >= 61); } }
    const temaP = (x) => { const l = ITEMS.filter((i) => SUBTEMA.get(i.id) === `${x.m}-${x.t}-${x.s}`); return l.reduce((a, i) => a + p(i), 0) / l.length; }, media = [...new Set(SUBTEMA.values())].filter((s) => mats.includes(s.slice(0, 3))).map((s) => { const [m, t, x] = s.split('-'); return temaP({ m, t: +t, s: +x }); }).sort((a, b) => a - b), mitad = media[Math.floor(media.length / 2)];
    for (const x of primeros(mem, ps)) { hay++; flojo += temaP(x) < mitad; } azarFlojo += 0.5;
  }
  return { pruebas: mats.length, enFranja: +(dentro / n).toFixed(2), ancho: Math.round(ancho / n), seAtreve: +(dijo / n).toFixed(2), seEquivoca: +(falso / Math.max(1, dijo)).toFixed(2), primerosFlojos: +(flojo / hay).toFixed(2) };
}
if (process.argv[1].endsWith('punto.mjs')) for (const c of CASOS) console.log(JSON.stringify(probar(c, +(process.argv[2] ?? 300))));
