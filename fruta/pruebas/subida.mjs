// ¿Hasta dónde llega la gente en el árbol sin fin? node pruebas/subida.mjs [subidas por persona] [regiones abiertas]
// Mide pisos, minutos y qué los termina. Los platos se eligen al azar: el mejor caso lo pone quien juega de verdad.
import { fork } from 'node:child_process'; import { serialize, deserialize } from 'node:v8'; import { tmpdir } from 'node:os'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { ponerBosque, nivelDe } from '../src/niveles/indice.js'; import { azar } from '../src/niveles/salas.js'; import { GENTE } from './personas.mjs';
import { pelear } from './peleador.mjs'; import { nueva, preparar, ofrecer, comer, sumar, mundoDe, PODERES, INICIALES } from '../src/sinfin.js';
const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {}; for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR)))); ponerBosque(bosque);
const Z = (process.argv[3] || '1,2,3,4,5,6,7,8').split(',').map(Number).filter((z) => bosque[`t${z}n8`]);
if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js'), G = {};
  // Calcular a dónde se llega desde cada rama tarda; se guarda en el disco para la próxima vez.
  const grafo = (id) => (G[id] ||= (() => { const n = nivelDe(id), f = `${tmpdir()}/grafo-${id}-${createHash('md5').update(JSON.stringify(n)).digest('hex').slice(0, 10)}`; if (fs.existsSync(f)) return deserialize(fs.readFileSync(f)).map(([v, a]) => Object.assign(v, { aristas: a })); const g = [alcance(n), alcance(n, 'coati', true)]; fs.writeFileSync(f, serialize(g.map((v) => [new Map(v), v.aristas]))); return g; })());
  process.on('message', ({ q, k }) => {
    const p = GENTE[q], az = azar(q * 77 + k * 13 + 5), c = preparar(nueva(Z, q * 1009 + k)); let t = 0, fin = 'corazones'; const muere = {};
    while (c.piso < 26) {
      const m = mundoDe(c, p.animal), g = grafo(c.id), cor = m.cor;
      if (m.jefe) pelear(m, az, 120, 120 + p.error * 900); else jugar(m.nivel, { ...p, azar: az, tope: 150, atasco: 70, grafos: g, mundo: m }); t += m.t; muere.salta = (muere.salta || 0) + (m.yaSalvo && !c.salvo ? 1 : 0); muere.salvado = (muere.salvado || 0) + (m.yaSalvo && !c.salvo && m.cor > 0 ? 1 : 0); muere.quema = (muere.quema || 0) + (m.quemadas || 0); muere.verdura = (muere.verdura || 0) + m.puaj; muere.cura = (muere.cura || 0) + (m.curas || 0); muere.pisos = (muere.pisos || 0) + 1; muere.fruta = (muere.fruta || 0) + (m.comidas || 0); muere.otros = (muere.otros || 0) + Math.max(0, cor - m.cor + (m.curas || 0) - m.puaj - (m.quemadas || 0));
      if (!m.terminado) { if (m.cor > 0) fin = 'atasco ' + c.id; break; }
      sumar(c, m); c.piso++; preparar(c); const l = ofrecer(c, Object.keys(PODERES).filter((k) => INICIALES.includes(k) || q % 2)); comer(c, l[Math.floor(az() * l.length)]);
    }
    process.send({ q, n: p.n, piso: c.piso, t: Math.round(t), fin, f: c.frutas, muere, donde: c.id + (c.raro ? ':' + c.raro : '') });
  });
} else {
  const N = +(process.argv[2] || 1), cola = GENTE.flatMap((_, q) => Array.from({ length: N }, (_, k) => ({ q, k }))), R = [];
  for (let i = 0; i < 4; i++) { const h = fork(fileURLToPath(import.meta.url), process.argv.slice(2)), sigue = () => (cola.length ? h.send(cola.shift()) : h.kill()); h.on('message', (r) => { R.push(r); if (R.length % 12 === 0) ver(); sigue(); }); sigue(); }
  const ver = () => { const med = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)], P = R.map((r) => r.piso); console.log(`pisos: mediana ${med([...P])}, mejor ${Math.max(...P)}, uno o dos ${P.filter((x) => x < 3).length}/${P.length}, minutos ${(med(R.map((r) => r.t)) / 60).toFixed(1)}`);
    const T = {}; for (const r of R) (T[r.n.split(' ·')[0]] ||= []).push(r.piso); for (const [k, v] of Object.entries(T)) console.log(' ', k.padEnd(24), v.join(' ')); console.log('  atascos:', R.filter((r) => r.fin !== 'corazones').map((r) => r.fin).join(', ') || 'ninguno');
    const D = {}; for (const r of R) if (r.piso < 26) D[r.donde] = (D[r.donde] || 0) + 1; console.log('  dónde:', Object.entries(D).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '));
    const M = {}; for (const r of R) for (const [k, v] of Object.entries(r.muere)) M[k] = (M[k] || 0) + v; console.log('  por qué se pierde y qué se gana:', JSON.stringify(M)); };
}
