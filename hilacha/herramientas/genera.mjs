// Hace la campaña y los encargos diarios. Uso: node herramientas/genera.mjs [nudos] [días] [--conservar]
// Con --conservar solo rehace los primeros y deja el resto como está.
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { hacer } from '../www/js/generador.js';

if (!isMainThread) for (const [c, i] of workerData) { const t = Date.now(); parentPort.postMessage([c, i, hacer(c, i), Date.now() - t]); }
else if (process.argv[1].endsWith('genera.mjs')) {
  const [N = 300, M = 366] = process.argv.slice(2).map(Number), t0 = Date.now(), H = cpus().length;
  const tareas = [...Array(N).keys()].map((i) => ['c', i]).concat([...Array(M).keys()].map((i) => ['d', i]));
  const viejo = process.argv.includes('--conservar') ? await import('../www/js/niveles.js') : null;
  const sal = { c: viejo ? [...viejo.CAMPANA] : [], d: viejo ? [...viejo.DIARIOS] : [] };
  let van = 0; await Promise.all(Array.from({ length: H }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: tareas.filter((_, j) => j % H === k) }); w.on('message', ([c, i, nv, ms]) => { sal[c][i] = nv; if (++van % 25 === 0) { console.error(van + '/' + tareas.length); } if (ms > 15000) console.error('lento', c, i, ms); }); w.on('exit', si); w.on('error', no); })));
  const faltan = tareas.filter(([c, i]) => !sal[c][i]); if (faltan.length) { console.error('Sin nudo:', faltan.join(' ')); process.exit(1); }
  writeFileSync(new URL('../www/js/niveles.js', import.meta.url), `// Generado por herramientas/genera.mjs. No editar a mano.\nexport const CAMPANA = ${JSON.stringify(sal.c)};\nexport const DIARIOS = ${JSON.stringify(sal.d)};\n`);
  console.log(sal.c.map((n, i) => `${i + 1}:${n.t.length}h${new Set(n.t.map((q) => q[0])).size}c${n.k}k ${n.d}/${n.h}${n.g ? ' gato' : ''}`).filter((_, i) => i < 30 || i % 7 === 0).join('  '));
  console.log(`${N} + ${M} nudos en ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
