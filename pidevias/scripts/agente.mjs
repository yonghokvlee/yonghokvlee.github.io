// Prueba el juego de dirigir el tránsito con jugadores automáticos: que se pueda ganar, que se ponga difícil poco a poco y que no hacer nada pierda. Uso: node --no-warnings scripts/agente.mjs
import { avanzar, cambiarLuz, ejeDe, empezar, limite } from '../src/agente.ts';
import { azar } from '../src/motor.ts';
const DT = 1 / 30, REP = 60;
// mira: cada cuánto decide. descuido: probabilidad de cambiar sin fijarse si el cruce está libre.
const JUEGA = { nada: null, atento: { mira: 0.25, descuido: 0.02, urge: 0.45 }, normal: { mira: 0.6, descuido: 0.12, urge: 0.6 }, lento: { mira: 1.1, descuido: 0.25, urge: 0.7 } };
function partida(n, q, s) {
  const r = azar(s), r2 = azar(s + 9); let j = empezar(n), mira = 0;
  while (!j.fin && j.t < 240) {
    if (q && (mira -= DT) <= 0) { mira = q.mira; const otros = j.autos.filter((v) => ejeDe(v.de) !== j.verde && !v.entro), mios = j.autos.filter((v) => ejeDe(v.de) === j.verde && !v.entro && v.y < 420), apuro = Math.max(0, ...otros.map((v) => v.espera / limite(j.turno, v))), grande = j.autos.some((v) => v.entro && ejeDe(v.de) === j.verde && v.y > 130 && v.k === 'bus'); if (otros.length && (apuro > q.urge || otros.filter((v) => v.y < 420).length > mios.length + 1) && (!grande || r2() < q.descuido)) j = cambiarLuz(j); }
    j = avanzar(j, DT, r);
  }
  return j;
}
const fila = (n) => Object.entries(JUEGA).map(([k, q]) => { const x = Array.from({ length: REP }, (_, s) => partida(n, q, s * 77 + n)); return `${k} gana ${String(Math.round((100 * x.filter((j) => j.fin === 'gano').length) / REP)).padStart(3)}% ${(x.reduce((a, j) => a + (j.fin === 'gano' ? j.vidas : 0), 0) / REP).toFixed(1)}★ ${Math.round(x.reduce((a, j) => a + j.t, 0) / REP)}s`; }).join(' | ');
for (const n of [1, 2, 3, 4, 5, 7, 10, 13, 16, 20]) console.log(`turno ${String(n).padStart(2)} meta ${empezar(n).turno.meta}: ${fila(n)}`);
