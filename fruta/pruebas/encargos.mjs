// ¿Se pueden cumplir los encargos de las verduras? node pruebas/encargos.mjs [verduras] [intentos por persona] [cuál, de 1 a 4]
// Nueve maneras de jugar lo intentan; se imprime cuántas veces sale y cuánto llega a llevar quien no lo logra.
import { fork } from 'node:child_process'; import { serialize, deserialize } from 'node:v8'; import { tmpdir } from 'node:os'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { ponerBosque, nivelDe } from '../src/niveles/indice.js'; import { azar } from '../src/niveles/salas.js'; import { GENTE } from './personas.mjs';
import { preparar, sumar, mundoDe, porEncargo } from '../src/sinfin.js'; import { VERDURAS, ENCARGOS, encargo, lleva } from '../src/encargos.js';
const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {}; for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR)))); ponerBosque(bosque);
if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js'), G = {};
  const grafo = (id) => (G[id] ||= (() => { const n = nivelDe(id), f = `${tmpdir()}/grafo-${id}-${createHash('md5').update(JSON.stringify(n)).digest('hex').slice(0, 10)}`; if (fs.existsSync(f)) return deserialize(fs.readFileSync(f)).map(([v, a]) => Object.assign(v, { aristas: a })); const g = [alcance(n), alcance(n, 'coati', true)]; fs.writeFileSync(f, serialize(g.map((v) => [new Map(v), v.aristas]))); return g; })());
  process.on('message', ({ v, i, q, k }) => {
    const p = GENTE[q], az = azar(q * 77 + k * 13 + 5), z = VERDURAS.indexOf(v) + 1, c = porEncargo(v, i, Array.from({ length: Math.min(8, z + 1) }, (_, j) => j + 1), q * 1009 + k * 31), E = encargo(c); let t = 0, si = false, lle = 0;
    while (c.piso < 40) {
      const m = mundoDe(c, p.animal); jugar(m.nivel, { ...p, azar: az, tope: 150, atasco: 60, grafos: grafo(c.id), mundo: m }); t += m.t; lle = lleva(c, m);
      if (lle >= E.meta[1]) { si = true; break; } if (!m.terminado) break; sumar(c, m); c.piso++; preparar(c);
    }
    process.send({ v, i, q, si, lle, t, piso: c.piso, id: c.id });
  });
} else {
  const quien = (process.argv[2] || VERDURAS.join()).split(','), N = +(process.argv[3] || 1), cola = [], R = {}; for (const v of quien) for (const i of ENCARGOS[v].keys()) if (!process.argv[4] || +process.argv[4] === i + 1) for (let q = 0; q < 9; q++) for (let k = 0; k < N; k++) cola.push({ v, i, q: q + 9 * ((q + k) % 4), k });
  const faltan = cola.length; let n = 0;
  for (let h = 0; h < 4; h++) { const w = fork(fileURLToPath(import.meta.url)), sigue = () => (cola.length ? w.send(cola.shift()) : w.kill()); w.on('message', (r) => { (R[`${r.v} ${r.i + 1}`] ||= []).push(r); if (++n === faltan) ver(); sigue(); }); sigue(); }
  const ver = () => { for (const [k, l] of Object.entries(R)) { const [v, i] = k.split(' '), E = ENCARGOS[v][i - 1], no = l.filter((r) => !r.si); console.log(k.padEnd(13), E.meta.join(' ').padEnd(12), `cumplen ${l.length - no.length}/${l.length}`, `minutos ${(l.reduce((s, r) => s + r.t, 0) / l.length / 60).toFixed(1)}`, no.length ? `se quedan en ${no.map((r) => `${r.lle}(${r.id})`).join(' ')}` : ''); } };
}
