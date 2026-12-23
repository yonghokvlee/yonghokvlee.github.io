// Jugadores automáticos para el juego de manejar: que se pueda avanzar respetando la ley, que correr sin mirar pierda pronto y que siempre haya por dónde pasar.
// Uso: node --no-warnings scripts/volante.mjs
import { avanzar, CARRIL, empezar, metros } from '../src/volante.ts';
import { azar } from '../src/motor.ts';
import { TALLA } from '../src/geometria.ts';
const DT = 1 / 60, REP = 200;
function decide(j, q, r) { // mira la calle: dice si aprieta y a qué carril va
  if (q.ciego) return [true, 180]; const c = j.tramos.find((x) => j.d < x.l + 12 && x.l - j.d < 460), mira = [...j.estorbos, ...j.tramos.flatMap((x) => (x.k === 'bloqueo' ? x.cola : []))];
  const espacio = CARRIL.map((x) => Math.min(620, ...mira.filter((m) => Math.abs(m.x - x) < 26 && m.p > j.d - 60).map((m) => (m.p - (TALLA[m.k]?.[1] ?? 40) / 2 - j.d) * (m.que === 'bache' ? 1.2 : 1) + (m.v ?? 0) * 0.8))); let va = CARRIL.reduce((b, x, i) => (espacio[i] - 40 * Math.abs(x - j.x) / 40 > espacio[CARRIL.indexOf(b)] - 40 * Math.abs(b - j.x) / 40 + 15 ? x : b), CARRIL.reduce((b, x) => (Math.abs(x - j.x) < Math.abs(b - j.x) ? x : b)));
  if (j.amb && j.amb.p < j.d && !(r() < q.ignora * 0.02)) va = 226; const cerca = espacio[CARRIL.indexOf(CARRIL.reduce((b, x) => (Math.abs(x - j.x) < Math.abs(b - j.x) ? x : b)))];
  const freno = (j.v * j.v) / 900 + 14 + j.v * q.tarda; if (cerca < freno * 0.75 + 14) return [j.v < 40 && (cerca > 26 || Math.abs(va - j.x) > 5), va]; if (!c) return [true, va]; const f = c.l - j.d; c.ig ??= r() < q.ignora; if (c.ig) return [true, va];
  if (c.k === 'escuela' && f < 420 && !c.suave) return [false, va]; if (f > freno) return [true, va];
  const libre = !c.autos.some((m) => { const e = ((180 - m.x) * m.s + 80) / 170; return e > -0.1 && e < 1.6 - q.arrisca && !(m.v < 5); });
  if (c.k === 'alto') return [c.paro && libre, va]; if (c.k === 'calle') return [libre, va]; if (c.k === 'semaforo') return [c.luz === 2 || (c.luz === 1 && f < 24), va]; if (c.k === 'bloqueo') { const i = CARRIL.reduce((b, x, n) => (Math.abs(x - j.x) < Math.abs(CARRIL[b] - j.x) ? n : b), 0); return [!c.cola.some((m) => Math.abs(m.x - CARRIL[i]) < 20 && m.p - 45 < c.l + 210), va]; } if (c.gente.length) return [!c.gente.some((g) => (g.s < 0 ? g.x > j.x - 24 : g.x < j.x + 24)), va]; return [true, va];
}
const J = { corre: { ciego: true }, cuidadoso: { tarda: 0.12, ignora: 0, arrisca: 0 }, normal: { tarda: 0.2, ignora: 0.08, arrisca: 0.2 }, nuevo: { tarda: 0.28, ignora: 0.3, arrisca: 0.4 } };
for (const [n, q] of Object.entries(J)) { const x = Array.from({ length: REP }, (_, s) => { const r = azar(s + 1), r2 = azar(s + 99); let j = empezar(r, s % 2 ? 1 + (s % 5) : 0), quieto = 0; while (!j.fin && j.t < 400) { const [a, v] = decide(j, q, r2); j = avanzar(j, DT, a, v, r); if (j.v < 8) quieto += DT; } j.parado = quieto / j.t; return j; }), m = x.map((j) => metros(j.d)).sort((a, b) => a - b), c = {}, f = {}; for (const j of x) { const k = j.fin ? j.fin.por + (j.fin.causa ? `:${j.fin.causa}` : '') : 'sigue'; c[k] = (c[k] ?? 0) + 1; for (const y of j.faltas) f[y.f] = (f[y.f] ?? 0) + 1; } console.log(n.padEnd(10), `metros ${m[20]} / ${m[100]} / ${m[180]}, segundos ${(x.reduce((a, j) => a + j.t, 0) / REP).toFixed(0)}, parado ${Math.round((100 * x.reduce((a, j) => a + j.parado, 0)) / REP)}%`, JSON.stringify(c), JSON.stringify(f)); }
