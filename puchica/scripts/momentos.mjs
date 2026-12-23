// Encanto, tiempo y momento "¡ajá!": 36 personas inventadas juegan 30 días, evento por evento, con las reglas reales de la app.
// Uso: node scripts/momentos.mjs [vidas por persona] [minutos]   Con minutos, repite con supuestos distintos hasta que se acabe el tiempo.
// OJO: no son usuarios reales. El encanto no se puede medir sin gente; aquí se mide lo que lo produce: cada cuánto pasa algo bueno,
// qué tan pronto llega el primer gusto y cuántos días traen algo nuevo. Los segundos por acción son SUPUESTOS.
import { appendFileSync } from 'node:fs';
import { PERSONAS } from './gente.mjs';
import { calcular, simular } from './sesion.mjs';

const VIDAS = Number(process.argv[2] ?? 40), MIN = Number(process.argv[3] ?? 0), t0 = Date.now(), pc = (x) => `${(100 * x).toFixed(0)}%`;
const y = PERSONAS.map((p, i) => ({ p, ...simular(p, VIDAS, 1000 + i) }));
console.log('persona | primera camioneta | primera sesión | un día normal | segundos entre premios | días con algo nuevo');
for (const x of y) console.log(`${x.p.n}, ${x.p.edad} | ${x.fila.toFixed(0)} s | ${x.primera.toFixed(1)} min | ${x.dia.toFixed(1)} min | ${x.hueco.toFixed(0)} | ${pc(x.nuevos)}`);
const t = calcular(y); console.log(`\n${JSON.stringify(t)}`);
for (let v = 1; (Date.now() - t0) / 60e3 < MIN; v++) {
  const k = [0.7, 1, 1.4][v % 3], r = [0.7, 1, 1.3][Math.floor(v / 3) % 3];
  const z = calcular(PERSONAS.map((p, i) => ({ p, ...simular({ ...p, seg: p.seg * k, ruido: p.ruido * r }, VIDAS, 1000 * (v + 1) + i) })));
  appendFileSync('.cache/larga.jsonl', `${JSON.stringify({ min: +((Date.now() - t0) / 60e3).toFixed(1), v, k, r, ...z })}\n`);
}
