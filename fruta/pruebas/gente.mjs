// node pruebas/gente.mjs [prefijo o lista con comas] [personas por árbol] [salida.json]
// 36 personas inventadas juegan los árboles: distinta puntería, reflejos, paciencia y animal. Sirve para hallar dónde se atora la gente
// y estimar cuánto dura el juego. NO mide si es divertido: eso solo lo dice una persona de verdad.
import { fork } from 'node:child_process'; import fs from 'node:fs'; import { cpus } from 'node:os'; import { fileURLToPath } from 'node:url';
import { arboles, nivelDe, ponerBosque } from '../src/niveles/indice.js'; import { azar } from '../src/niveles/salas.js';
const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {}; for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR)))); ponerBosque(bosque);
import { GENTE } from './personas.mjs';
if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js'); const { resultado, crearMundo } = await import('../src/motor/mundo.js');
  process.on('message', ({ id, quienes }) => {
    const n = nivelDe(id), g = [alcance(n, 'coati', false), alcance(n, 'coati', true)], r = [];
    for (const q of quienes) { const p = GENTE[q], az = azar(q * 91 + id.length * 7 + 3); let k, t = 0, muere = 0;
      // Sin corazones se empieza de nuevo, y desde la segunda vez con uno más, hasta que se acaba la paciencia.
      do { const m = crearMundo(n, p.animal); if (m.cor) m.cor = m.corTope = Math.min(6, m.cor + Math.max(0, muere - 1)); k = jugar(n, { ...p, azar: az, tope: p.paciencia * 1.6 - t, atasco: Math.max(60, p.paciencia * 0.45), grafos: g, mundo: m }).m; t += k.t; if (k.fallo && k.cor === 0) muere++; } while (k.fallo && k.cor === 0 && t < p.paciencia);
      r.push({ q, t: Math.round(t), muere, ok: !!k.terminado, hojas: k.terminado ? resultado(k).hojas.filter(Boolean).length : 0, puntos: k.terminado ? resultado(k).puntos : 0, vuelos: k.vuelos, faltan: k.total - k.frutas, puaj: k.puaj }); }
    process.send({ id, modo: n.modo || 'normal', r });
  });
} else {
  const [, , pre = '', cuantos = 12, sal = '/tmp/gente.json'] = process.argv, ids = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(arboles).filter((i) => (pre.includes(',') ? pre.split(',').includes(i) : i.startsWith(pre)) && nivelDe(i)), todo = {};
  const cola = ids.map((id, k) => ({ id, quienes: Array.from({ length: +cuantos }, (_, i) => (i * Math.floor(36 / cuantos) + k * 5) % 36).filter((q, i, a) => a.indexOf(q) === i) }));
  for (let k = 0, N = Math.min(cpus().length, cola.length); k < N; k++) {
    const h = fork(fileURLToPath(import.meta.url)), sigue = () => (cola.length ? h.send(cola.shift()) : h.kill());
    h.on('message', (v) => { todo[v.id] = v; fs.writeFileSync(sal, JSON.stringify(todo)); const b = v.r.filter((x) => x.ok), t = b.map((x) => x.t).sort((x, y) => x - y); console.log(`${v.id.padEnd(6)} ${v.modo.padEnd(8)} terminan ${b.length}/${v.r.length} mediana ${t[t.length >> 1] ?? '-'}s (${t[0] ?? '-'}–${t.at(-1) ?? '-'}) hojas ${(b.reduce((s, x) => s + x.hojas, 0) / (b.length || 1)).toFixed(1)} otra vez ${(v.r.reduce((s, x) => s + x.muere, 0) / v.r.length).toFixed(1)}`); sigue(); }); sigue();
  }
}
