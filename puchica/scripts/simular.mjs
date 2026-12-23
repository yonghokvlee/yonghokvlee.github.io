// Jugadores virtuales por edad sobre las reglas y palabras reales. Uso: node scripts/simular.mjs [rondas por versión]
// Las reglas son las de la app. Cuánto se aburre cada edad y qué palabras conoce son SUPUESTOS: sirve para
// encontrar dónde se traba el juego y comparar versiones, no para probar que divierte.
import { readFileSync } from 'node:fs';
import { CATEGORIAS } from '../src/data/palabras.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';
import { META, puntos, repartir, sortearEvento } from '../src/logic/impostor.ts';
import { barajar, marcar, sacar } from '../src/logic/mazo.ts';
import { conSemilla, delDia } from '../src/logic/reto.ts';

const N = Number(process.argv[2] ?? 10000), idx = (n) => Array.from({ length: n }, (_, i) => i);
let rng; const normal = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0, pct = (x) => `${(100 * x).toFixed(0)}%`;

// pac: minutos que aguanta sin que pase nada bueno. esp: cuánto le molesta esperar turno. sabe: palabras que conoce.
const EDAD = {
  '8-12': { pac: 26, esp: 1.5, tri: 0.42, d: 0.6, sabe: { comida: 0.75, lugares: 0.55, chapinismos: 0.5, tradiciones: 0.55, navidad: 0.88, calle: 0.85, casa: 0.75, animales: 0.95, oficios: 0.88, mimica: 0.95 } },
  '13-17': { pac: 30, esp: 1.3, tri: 0.55, d: 1.0, sabe: { comida: 0.88, lugares: 0.75, chapinismos: 0.8, tradiciones: 0.7, navidad: 0.94, calle: 0.95, casa: 0.85, animales: 0.97, oficios: 0.95, mimica: 0.97 } },
  '18-34': { pac: 42, esp: 1.0, tri: 0.66, d: 1.3, sabe: { comida: 0.95, lugares: 0.9, chapinismos: 0.93, tradiciones: 0.85, navidad: 0.97, calle: 0.98, casa: 0.93, animales: 0.98, oficios: 0.98, mimica: 0.98 } },
  '35-54': { pac: 46, esp: 0.8, tri: 0.74, d: 1.2, sabe: { comida: 0.98, lugares: 0.95, chapinismos: 0.97, tradiciones: 0.95, navidad: 0.99, calle: 0.98, casa: 0.98, animales: 0.98, oficios: 0.99, mimica: 0.98 } },
  '60+': { pac: 44, esp: 0.7, tri: 0.76, d: 0.9, sabe: { comida: 0.99, lugares: 0.95, chapinismos: 0.95, tradiciones: 0.98, navidad: 0.98, calle: 0.94, casa: 0.99, animales: 0.97, oficios: 0.98, mimica: 0.92 } },
};
const GRUPOS = [...Object.keys(EDAD).map((e) => [e, [e]]), ['familia', Object.keys(EDAD)]];

// La versión anterior, copiada de lo que estaba publicado antes de este cambio.
function sacarViejo(ids, vistos, n) {
  const ya = new Set(vistos), libres = barajar(ids.filter((i) => !ya.has(i)), rng);
  if (libres.length >= n) { const cartas = libres.slice(0, n); return { cartas, vistos: [...vistos, ...cartas] }; }
  const cartas = [...libres, ...barajar(ids.filter((i) => !libres.includes(i)), rng).slice(0, n - libres.length)];
  return { cartas, vistos: [...vistos.filter((v) => !ids.includes(v)), ...cartas] };
}
// Los temas de fábrica se leen del código para que no se desfasen.
const temas = (k) => [...readFileSync('src/guardado.ts', 'utf8').match(new RegExp(`${k}: \\[([^\\]]+)\\],`))[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
const INICIAL = { catsImpostor: temas('catsImpostor'), catsFrente: temas('catsFrente') };
const FACILES = ['animales', 'mimica', 'casa', 'navidad', 'oficios'];
const ANTES = { nombre: 'ANTES', meta: 10, dos: false, turno: false, sacar: sacarViejo, reserva: false, imp: ['navidad', 'comida', 'calle'], fre: ['mimica', 'navidad', 'animales'] };
const AHORA = { nombre: 'AHORA', meta: META, dos: true, turno: true, sacar: (i, v, n) => sacar(i, v, n, rng), reserva: true, imp: INICIAL.catsImpostor, fre: INICIAL.catsFrente };
const DE = new Map(CATEGORIAS.flatMap((c) => c.palabras.map((p) => [p.t, { cat: c.id, glosa: !!p.g }])));
const mazo = (cats) => CATEGORIAS.filter((c) => cats.includes(c.id)).flatMap((c) => c.palabras.map((p) => p.t)), QS = PREGUNTAS.map((p) => p.q);

function correr(V, edades, cuota, S) {
  let hechas = 0;
  while (hechas < cuota) {
    const n = 3 + Math.floor(rng() * 6), js = idx(n).map((i) => EDAD[edades[i % edades.length]]), quien = idx(n).map((i) => edades[i % edades.length]);
    const k = V.dos && n >= 6 ? 2 : 1, dia0 = Math.floor(rng() * 200);
    let vistos = [], vt = [], ronda = 0; const ultima = new Map(); // el teléfono recuerda entre reuniones
    for (let reunion = 0; reunion < 4 && hechas < cuota; reunion++) {
      let p = Array(n).fill(0), espera = Array(n).fill(0), aguante = js.map((j) => j.pac * Math.exp(0.3 * normal())), mins = 0, rs = 0, desde = 0, mejor = 0;
      const culpas = js.map(() => ({ cansancio: 0, repetida: 0, espera: 0, 'no la conoce': 0, 'partida larga': 0, 'va perdiendo': 0 })), fuera = new Set();
      let juego = rng() < 0.5 ? 'impostor' : rng() < 0.65 ? 'frente' : 'trivia';
      for (;;) {
        ronda++; rs++; hechas++; let m, bueno = 0, cartas = [];
        const pesa = (i, c, x) => { culpas[i][c] += x; };
        const repetidas = (cs) => { let r = 0; for (const c of cs) { if (ronda - (ultima.get(c) ?? -99) <= 8) r++; ultima.set(c, ronda); } S.cartas += cs.length; S.rep += r; return r; };
        if (juego === 'impostor') {
          const ev = sortearEvento(rs - 1, rng), { impostores: im } = repartir(n, k, rng, V.turno ? espera : []);
          espera = espera.map((x, i) => (im.includes(i) ? 0 : x + 1));
          const s = V.sacar(mazo(V.imp), vistos, 1); vistos = s.vistos; cartas = s.cartas;
          const d = js.reduce((a, j) => a + j.d, 0) / n, pub = idx(n).map((j) => 0.7 * normal() + (im.includes(j) ? d : 0)), v = Array(n).fill(0);
          for (const a of idx(n)) { let b = -1, mx = -Infinity; for (const j of idx(n)) { if (j === a || (im.includes(a) && im.includes(j))) continue; const q = pub[j] + 0.7 * normal(); if (q > mx) { mx = q; b = j; } } v[b]++; }
          const mx = Math.max(...v), top = idx(n).filter((j) => v[j] === mx), ac = top[Math.floor(rng() * top.length)];
          const fin = !im.includes(ac) ? 'escapo' : rng() < 0.25 ? 'adivino' : 'atrapado';
          S.imp++; if (fin === 'escapo') S.escapa++;
          p = p.map((x, i) => x + puntos(n, im, fin)[i] * (ev?.factor ?? 1));
          m = (n * 12 + (ev?.segundos ?? Math.min(180, n * 20)) + 45) / 60; desde++; if (ev) bueno += 1.5;
          const w = DE.get(cartas[0]), lider = Math.max(...p);
          js.forEach((j, i) => { if (!im.includes(i) && rng() > j.sabe[w.cat]) { S.nosabe++; pesa(i, 'no la conoce', w.glosa ? 1.5 : 3); } if (espera[i] >= 5) pesa(i, 'espera', 1.5 * j.esp); if (desde > 7) pesa(i, 'partida larga', 1.5 * j.esp); if (lider - p[i] >= 5) pesa(i, 'va perdiendo', 1); });
          if (lider >= V.meta) { bueno += 4; S.partidas++; S.minPartida.push(desde * m); p = p.map(() => 0); desde = 0; }
        } else if (juego === 'frente') {
          const s = V.sacar(mazo(V.fre), V.sacar === sacarViejo && mazo(V.fre).filter((x) => !vistos.includes(x)).length < 40 ? vistos.filter((x) => !mazo(V.fre).includes(x)) : vistos, 40);
          const a = (rs - 1) % n; cartas = s.cartas.slice(0, 8 + Math.floor(rng() * 6)); vistos = marcar(vistos, cartas);
          const ok = cartas.filter((c) => rng() < 0.75 * js[a].sabe[DE.get(c).cat]).length; if (ok > mejor) { mejor = ok; bueno += 2; }
          m = 1.6; cartas.forEach((c) => { if (rng() > js[a].sabe[DE.get(c).cat]) { S.nosabe++; pesa(a, 'no la conoce', 0.7); } }); bueno += 0.6;
          js.forEach((j, i) => { if (i !== a && n > 5) pesa(i, 'espera', 0.25 * j.esp); });
        } else {
          const res = V.reserva ? new Set(idx(7).flatMap((q) => delDia(QS, dia0 + reunion * 7 + q))) : new Set(), s = V.sacar(QS.filter((q) => !res.has(q)), vt, 10); vt = s.vistos; cartas = s.cartas;
          m = 3; const ok = cartas.filter(() => rng() < Math.max(...js.map((j) => j.tri))).length; if (ok >= 8) bueno += 2; if (ok <= 4) js.forEach((_, i) => pesa(i, 'va perdiendo', 1));
        }
        const r = repetidas(cartas); if (r) js.forEach((_, i) => pesa(i, 'repetida', Math.min(4, juego === 'impostor' ? 4 * r : 0.8 * r)));
        mins += m; js.forEach((_, i) => { pesa(i, 'cansancio', m); aguante[i] += bueno; });
        js.forEach((_, i) => {
          const c = culpas[i], t = Object.values(c).reduce((a, b) => a + b, 0);
          if (fuera.has(i) || t < aguante[i]) return;
          fuera.add(i); const peor = Object.entries(c).filter(([q]) => q !== 'cansancio').sort((a, b) => b[1] - a[1])[0], por = peor[1] >= 0.15 * t ? peor[0] : 'cansancio';
          (S.porque[quien[i]] ??= {})[por] = (S.porque[quien[i]][por] ?? 0) + 1;
          if (fuera.size === 1) S.primero[quien[i]] = (S.primero[quien[i]] ?? 0) + 1;
        });
        if (fuera.size * 2 >= n || hechas >= cuota) break;
        S.otra++; if (rng() < 0.12) juego = ['impostor', 'frente', 'trivia'][Math.floor(rng() * 3)];
      }
      S.rondas.push(rs); S.mins.push(mins);
    }
  }
  S.n += hechas;
}
const nuevo = () => ({ n: 0, otra: 0, cartas: 0, rep: 0, imp: 0, escapa: 0, nosabe: 0, partidas: 0, minPartida: [], rondas: [], mins: [], porque: {}, primero: {} });
for (const V of process.argv[3] === 'ahora' ? [AHORA] : [ANTES, AHORA]) {
  rng = conSemilla(20261223);
  console.log(`\n${V.nombre}: ${N} rondas, ${Math.round(N / 6)} por grupo de edad`);
  console.log('grupo    | rondas/reunión | minutos | "otra" | carta repetida reciente | gana el impostor | min por partida | por qué se cansan');
  const cuotas = GRUPOS.map((_, i) => Math.floor(((i + 1) * N) / 6) - Math.floor((i * N) / 6)), total = nuevo();
  const fila = (nom, S) => { const w = {}; for (const e of Object.values(S.porque)) for (const [c, v] of Object.entries(e)) w[c] = (w[c] ?? 0) + v; const t = Object.values(w).reduce((a, b) => a + b, 0);
    console.log(`${nom.padEnd(8)} | ${String(med(S.rondas)).padStart(6)}         | ${med(S.mins).toFixed(0).padStart(5)}   | ${pct(S.otra / S.n).padStart(5)}  | ${pct(S.rep / S.cartas).padStart(8)}                | ${pct(S.escapa / S.imp).padStart(8)}         | ${med(S.minPartida).toFixed(0).padStart(6)}          | ${Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, v]) => `${c} ${pct(v / t)}`).join(', ')}`); };
  GRUPOS.forEach(([nom, ed], g) => { const S = nuevo(); correr(V, ed, cuotas[g], S); fila(nom, S); for (const c of ['n', 'otra', 'cartas', 'rep', 'imp', 'escapa', 'nosabe', 'partidas']) total[c] += S[c]; for (const c of ['minPartida', 'rondas', 'mins']) total[c].push(...S[c]); total.porque[nom] = Object.values(S.porque).reduce((a, e) => { for (const [c, v] of Object.entries(e)) a[c] = (a[c] ?? 0) + v; return a; }, {});
    if (nom === 'familia') { const t = Object.values(S.primero).reduce((a, b) => a + b, 0); total.fam = Object.entries(S.primero).sort((a, b) => b[1] - a[1]).map(([e, v]) => `${e} ${pct(v / t)}`).join(', '); } });
  if (V.reserva) { const S = nuevo(); correr({ ...V, imp: FACILES, fre: FACILES }, ['8-12'], 1667, S); fila('8-12 con «Palabras fáciles» (aparte)', S); }
  fila('TOTAL', total); console.log(`En familia, quién se aburre primero: ${total.fam}`);
}
