// node pruebas/alcance.mjs [prefijo] [desde] [cada]  → qué frutas no se alcanzan y cuánto tarda un robot torpe en cada árbol del bosque.
// Cada árbol corre en su propio proceso, para usar todos los núcleos. "desde" y "cada" reparten el trabajo en tandas (0 3, 1 3, 2 3).
import { fork } from 'node:child_process';
import fs from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { ZONAS_N, arboles, nivelDe, ponerBosque } from '../src/niveles/indice.js';

const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {};
for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR))));
ponerBosque(bosque);

if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js');
  const { azar } = await import('../src/niveles/salas.js');
  process.on('message', (id) => {
    const n = nivelDe(id), v = alcance(n, 'coati', false), w = alcance(n, 'coati', true);
    const falta = n.colgantes.filter((c, k) => c.clase === 'fruta' && !v.has('c' + k) && !w.has('c' + k));
    const rs = []; for (const s of [1, 2, 3, 4]) { const r = jugar(n, { azar: azar(s * 77), tope: 420, atasco: 75, grafos: [v, w] }); rs.push(r.m.terminado ? Math.round(r.m.tFin) : 'no'); if (rs.filter((x) => x !== 'no').length === 2) break; }
    const ok = !falta.length && rs.some((x) => x !== 'no');
    process.send({ id, ok, linea: `${id.padEnd(6)} ${(n.modo || '').padEnd(8)} robot ${rs.join(' ')} ${falta.length ? 'SIN ALCANCE: ' + falta.map((c) => `${c.dorada ? '*' : ''}${c.fruta}@${c.x | 0},${-c.y | 0}`).join(' ') : ok ? 'ok' : 'MAL'}` });
  });
} else {
  const [, , prefijo = '', desde = 0, cada = 1] = process.argv;
  const todos = Array.from({ length: ZONAS_N }, (_, k) => arboles(k + 1)).flat().filter((id) => id.startsWith(prefijo));
  for (const id of todos) if (!nivelDe(id)) console.log(id, 'FALTA'); 
  const cola = todos.filter((id, i) => nivelDe(id) && i % cada === +desde); let mal = 0;
  for (let k = 0, N = Math.min(cpus().length, cola.length); k < N; k++) {
    const h = fork(fileURLToPath(import.meta.url)), sigue = () => (cola.length ? h.send(cola.shift()) : h.kill());
    h.on('message', (r) => { console.log(r.linea); if (!r.ok) { mal++; process.exitCode = 1; } sigue(); }); sigue();
  }
}
