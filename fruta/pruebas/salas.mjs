// node pruebas/salas.mjs [sala]  → prueba cada forma de sala sola, con varias semillas y paletas.
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { SALAS, armar, azar } from '../src/niveles/salas.js'; import { nivel } from '../src/niveles/taller.js';
if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js');
  process.on('message', (k) => { const t0 = Date.now(); let ok = 0, falla = {}, tt = [], N = 0; const P = [[['banana', 'coco', 'limon', 'mango'], ['pepino']], [['banana', 'pina', 'mango'], ['brocoli', 'pepino']], [['guayaba', 'papaya', 'carambola', 'guanabana'], ['berenjena', 'chile']]];
    for (let s = 1; s <= 3; s++) { const [F, V] = P[s - 1], d = armar({ salas: [k, 'escalones'], F, V, d: s * 0.3 - 0.2 }, s), n = nivel({ id: 'x', ...d }), v = alcance(n), w = alcance(n, 'coati', true), falta = n.colgantes.filter((c, i) => c.clase === 'fruta' && !v.has('c' + i) && !w.has('c' + i)); N++;
      for (const c of falta) { const q = (c.dorada ? '*' : '') + n.colgantes.filter((z) => !!z.dorada === !!c.dorada && z.clase === 'fruta').indexOf(c); falla[q] = (falla[q] || 0) + 1; }
      const r = jugar(n, { azar: azar(s * 77), tope: 200, grafos: [v, w] }); tt.push(r.m.terminado ? Math.round(r.m.t) : `no${r.m.frutas}/${r.m.total}`); if (!falta.length && r.m.terminado) ok++; }
    process.send(`${k.padEnd(11)} ${ok}/${N}  robot ${tt.join(' ')}  sin alcance ${JSON.stringify(falla)} ${Date.now() - t0}ms`); });
} else { const q = Object.keys(SALAS).filter((k) => !process.argv[2] || process.argv[2].split(',').includes(k)); let v = 4; for (let i = 0; i < 4; i++) { const h = fork(fileURLToPath(import.meta.url)); const s = () => (q.length ? h.send(q.shift()) : h.kill()); h.on('message', (t) => { console.log(t); s(); }); s(); } }
