// Ajusta la meta de cada nivel midiendo cuántas veces la logra quien toca al azar con tres agujas.
// Uso: node herramientas/metas.mjs   (reescribe www/js/niveles.js)
import { writeFileSync } from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { cpus } from 'node:os';
import { preparar, estudiar, puedeJalar, camino, valores, tope } from '../www/js/nucleo.js'; import { CAMPANA, DIARIOS } from '../www/js/niveles.js';

/** Proporción de partidas al azar que logran la meta m antes del tercer error. */
export function suerte(n, est, m, T = 40) {
  let s = 20260101, gana = 0; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, mem = new Map();
  for (let r = 0; r < T; r++) {
    let jal = [], f = 0; while (f < 3) {
      const op = n.hilos.filter((h) => puedeJalar(n, jal, h.id)), x = op[Math.floor(az() * op.length)].id, k = [...jal].sort((a, b) => a - b).join() + '|' + x; let q = mem.get(k);
      if (q === undefined) { q = (valores(n, est, jal)[x] || 0) >= m ? 2 : camino(n, est, [...jal, x], m) ? 1 : 0; mem.set(k, q); }
      if (!q) { f++; continue; } jal.push(x); if (q === 2) { gana++; break; }
    }
  }
  return gana / T;
}
/** Lo que se busca en el nivel i: baja poco a poco y cada quinto nivel da un respiro. */
const buscada = (i) => Math.max(0.12, 0.74 - 0.38 * Math.min(1, i / 20) - 0.2 * Math.min(1, i / 160)) + (i % 5 === 0 ? 0.15 : 0);
function ajustar(nv, b) {
  const n = preparar(nv), est = estudiar(n), M = Math.min(7, tope(n, est)); let mejor = null;
  for (let m = 3; m <= M; m++) { if (!camino(n, est, [], m)) break; const s = suerte(n, est, m), d = Math.abs(s - b); if (!mejor || d < mejor.d) mejor = { m, s, d }; }
  return mejor ? [mejor.m, mejor.s] : [nv.m, null];
}
if (isMainThread) {
  const todo = [...CAMPANA.map((nv, i) => [nv, buscada(i), i < 5]), ...DIARIOS.map((nv) => [nv, 0.3, false])], sal = Array(todo.length), K = Math.max(1, cpus().length);
  await Promise.all(Array.from({ length: K }, (_, k) => new Promise((si) => { const w = new Worker(new URL(import.meta.url), { workerData: { k, K } }); w.on('message', ([i, r]) => { sal[i] = r; }); w.on('exit', si); })));
  todo.forEach(([nv, , fijo], i) => { if (!fijo) nv.m = sal[i][0]; });
  writeFileSync(new URL('../www/js/niveles.js', import.meta.url), `// Generado por herramientas/genera.mjs y herramientas/metas.mjs. No editar a mano.\nexport const CAMPANA = ${JSON.stringify(CAMPANA)};\nexport const DIARIOS = ${JSON.stringify(DIARIOS)};\n`);
  for (let a = 0; a < 300; a += 30) { const l = sal.slice(a, a + 30); console.log(a + 1, 'suerte', (l.reduce((q, r) => q + (r[1] ?? 0), 0) / 30).toFixed(2), 'metas', l.map((r) => r[0]).join('')); }
} else {
  const { k, K } = workerData, todo = [...CAMPANA.map((nv, i) => [nv, buscada(i)]), ...DIARIOS.map((nv) => [nv, 0.3])];
  for (let i = k; i < todo.length; i += K) parentPort.postMessage([i, i < 5 ? [todo[i][0].m, null] : ajustar(...todo[i])]);
}
