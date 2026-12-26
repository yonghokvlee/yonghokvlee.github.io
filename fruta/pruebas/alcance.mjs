// node pruebas/alcance.mjs [prefijo]  → qué frutas no se alcanzan y cuánto tarda un robot torpe.
// Cada nivel corre en su propio proceso, para usar todos los núcleos.
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import { NIVELES } from '../src/niveles/indice.js';

if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js');
  const azar = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  process.on('message', (i) => {
    const n = NIVELES[i], v = alcance(n, 'coati', false), w = alcance(n, 'coati', true);
    const falta = n.colgantes.filter((c, k) => c.clase === 'fruta' && !v.has('c' + k) && !w.has('c' + k));
    const rs = [1, 2, 3].map((s) => jugar(n, { azar: azar(s * 77), tope: 400, grafos: [v, w] }));
    const tiempos = rs.map((r) => (r.m.terminado ? Math.round(r.m.t) : `no(${r.m.frutas}/${r.m.total})`));
    const ok = !falta.length && rs.some((r) => r.m.terminado);
    process.send({ i, ok, linea: `${n.id} frutas ${n.colgantes.filter((c) => c.clase === 'fruta' && !c.extra).length} robot(s): ${tiempos.join(' ')} ${falta.length ? 'SIN ALCANCE: ' + falta.map((c) => `${c.dorada ? '*' : ''}${c.fruta}@${c.x},${-c.y}`).join(' ') : 'ok'}` });
  });
} else {
  const cola = NIVELES.map((n, i) => i).filter((i) => NIVELES[i].tipo === 'arbol' && (!process.argv[2] || NIVELES[i].id.startsWith(process.argv[2])));
  const lineas = {}; let mal = 0, vivos = 0;
  const todos = [...cola];
  for (let k = 0; k < Math.min(cpus().length, todos.length); k++) {
    const h = fork(fileURLToPath(import.meta.url)); vivos++;
    const sigue = () => (cola.length ? h.send(cola.shift()) : h.kill());
    h.on('message', (r) => { lineas[r.i] = r.linea; if (!r.ok) mal++; sigue(); });
    h.on('exit', () => { if (--vivos === 0) { for (const i of todos) console.log(lineas[i] || NIVELES[i].id + ' ERROR'); process.exitCode = mal ? 1 : 0; } });
    sigue();
  }
}
