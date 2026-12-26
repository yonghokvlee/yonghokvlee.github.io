// node pruebas/gente.mjs [prefijo o lista con comas] [personas por árbol] [salida.json]
// 36 personas inventadas juegan los árboles: distinta puntería, reflejos, paciencia y animal. Sirve para hallar dónde se atora la gente
// y estimar cuánto dura el juego. NO mide si es divertido: eso solo lo dice una persona de verdad.
import { fork } from 'node:child_process'; import fs from 'node:fs'; import { cpus } from 'node:os'; import { fileURLToPath } from 'node:url';
import { arboles, nivelDe, ponerBosque } from '../src/niveles/indice.js'; import { azar } from '../src/niveles/salas.js';
const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {}; for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR)))); ponerBosque(bosque);
// error: cuánto falla la palanca · demora: segundos que piensa antes de soltar · justo: cuántas veces busca el ¡ZAS! · paciencia: segundos que aguanta en un árbol
const TIPOS = [['niña de 6', 0.32, 1.1, 0.1, 240], ['niño de 9', 0.2, 0.6, 0.25, 300], ['adolescente', 0.08, 0.25, 0.6, 420], ['mamá en el bus', 0.16, 0.7, 0.3, 240], ['papá que casi no juega', 0.26, 0.9, 0.15, 200], ['abuela', 0.34, 1.4, 0.05, 300], ['jugadora de siempre', 0.05, 0.2, 0.75, 600], ['oficinista en el almuerzo', 0.14, 0.5, 0.35, 260], ['estudiante distraído', 0.18, 0.4, 0.3, 220]];
export const GENTE = ['coati', 'capibara', 'rana', 'jaguar'].flatMap((animal, a) => TIPOS.map(([n, error, demora, justo, paciencia], i) => ({ n: `${n} · ${animal}`, animal, error: error * (0.85 + a * 0.1), demora, justo, paciencia, s: a * 9 + i })));
if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js'); const { resultado } = await import('../src/motor/mundo.js');
  process.on('message', ({ id, quienes }) => {
    const n = nivelDe(id), g = [alcance(n, 'coati', false), alcance(n, 'coati', true)], r = [];
    for (const q of quienes) { const p = GENTE[q], v = jugar(n, { ...p, azar: azar(q * 91 + id.length * 7 + 3), tope: p.paciencia * 1.6, atasco: Math.max(60, p.paciencia * 0.45), grafos: g }), k = v.m; r.push({ q, t: Math.round(k.t), ok: !!k.terminado, hojas: k.terminado ? resultado(k).hojas.filter(Boolean).length : 0, puntos: k.terminado ? resultado(k).puntos : 0, vuelos: k.vuelos, faltan: k.total - k.frutas, puaj: k.puaj }); }
    process.send({ id, modo: n.modo || 'normal', r });
  });
} else {
  const [, , pre = '', cuantos = 12, sal = '/tmp/gente.json'] = process.argv, ids = [1, 2, 3, 4, 5, 6, 7, 8].flatMap(arboles).filter((i) => (pre.includes(',') ? pre.split(',').includes(i) : i.startsWith(pre)) && nivelDe(i)), todo = {};
  const cola = ids.map((id, k) => ({ id, quienes: Array.from({ length: +cuantos }, (_, i) => (i * Math.floor(36 / cuantos) + k * 5) % 36).filter((q, i, a) => a.indexOf(q) === i) }));
  for (let k = 0, N = Math.min(cpus().length, cola.length); k < N; k++) {
    const h = fork(fileURLToPath(import.meta.url)), sigue = () => (cola.length ? h.send(cola.shift()) : h.kill());
    h.on('message', (v) => { todo[v.id] = v; fs.writeFileSync(sal, JSON.stringify(todo)); const b = v.r.filter((x) => x.ok), t = b.map((x) => x.t).sort((x, y) => x - y); console.log(`${v.id.padEnd(6)} ${v.modo.padEnd(8)} terminan ${b.length}/${v.r.length} mediana ${t[t.length >> 1] ?? '-'}s (${t[0] ?? '-'}–${t.at(-1) ?? '-'}) hojas ${(b.reduce((s, x) => s + x.hojas, 0) / (b.length || 1)).toFixed(1)}`); sigue(); }); sigue();
  }
}
