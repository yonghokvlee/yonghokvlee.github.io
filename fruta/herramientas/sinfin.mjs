// Arma y comprueba los pisos del árbol sin fin: node herramientas/sinfin.mjs [regiones]  →  src/niveles/bosque/sinfin.json
// Ocho por región, de fácil a difícil. Cada piso se guarda solo si tres robots torpes llegan arriba sin que los alcance lo que sube.
import fs from 'node:fs'; import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { ZONAS, PROPIAS } from '../src/niveles/recetas.js'; import { armar, azar } from '../src/niveles/salas.js'; import { nivel } from '../src/niveles/taller.js';
import { velocidad } from '../src/sinfin.js'; import { alcance, jugar } from '../src/motor/robot.js';
const SAL = fileURLToPath(new URL('../src/niveles/bosque/sinfin.json', import.meta.url)), TIPO = [0, 'agua', 'niebla', 'agua', 'niebla', 'niebla', 'lava', 'lava', 'niebla'];
const redondo = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(redondo) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, redondo(q)])) : v);
if (process.send) {
  const z = +process.argv[2], Z = ZONAS[z], r = {}; let nota = '', antes = []; const P = PROPIAS[z].filter((q) => !['cajas'].includes(q));
  for (let k = 1; k <= 8; k++) for (let s = 1; s < 120; s++) {
    const az = azar(z * 977 + k * 71 + s), l = [...P], salas = []; while (salas.length < (k < 3 ? 2 : 3)) salas.push(l.splice(Math.floor(az() * l.length), 1)[0]); if (k < 5 && antes.includes(salas[0])) continue; // los primeros pisos no abren dos veces igual
    const d = armar({ salas, F: Z.F, V: Z.V, d: Math.min(0.9, 0.05 + k * 0.08 + z * 0.02) }, s * 131 + z * 17 + k * 7);
    d.frutas = d.frutas.map(([t, x, h, op]) => [t, x, h, { ...op, extra: true }]); Object.assign(d, { id: `t${z}n${k}`, region: z, modo: 'sinfin', objetivo: 'cima', ambiente: {}, resorte: null, tiempo: 60, meta: 1e9, musica: Z.musica || undefined, marea: { v: velocidad(Math.ceil(k * 1.4)), espera: 4, tipo: TIPO[z], h0: -190 } });
    const n = nivel(d), g = [alcance(n), alcance(n, 'coati', true)]; let bien = 0, q = 0; for (let a = 1; a <= 4; a++) { const m = jugar(n, { azar: azar(s * 77 + a), tope: 110, atasco: 60, grafos: g, error: 0.1 }).m; if (m.terminado) { bien++; q += m.quemadas || 0; } if (a - bien > 1) break; }
    if (bien < 3 || q > 2) continue; r[d.id] = redondo(d); antes = [...antes, salas[0]].slice(-Math.min(3, P.length - 1)); nota += ` ${k}:${s}`; break;
  }
  process.send({ z, r, nota });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const zs = process.argv.slice(2).map(Number), T = fs.existsSync(SAL) ? JSON.parse(fs.readFileSync(SAL)) : {}, cola = zs.length ? zs : [1, 2, 3, 4, 5, 6, 7, 8];
  const una = () => { const z = cola.shift(); if (!z) return; const h = fork(fileURLToPath(import.meta.url), [z]); h.on('message', ({ r, nota }) => { Object.assign(T, r); fs.writeFileSync(SAL, JSON.stringify(Object.fromEntries(Object.entries(T).sort()))); console.log('región', z, Object.keys(r).length + '/8', nota); h.kill(); una(); }); };
  for (let i = 0; i < 3; i++) una();
}
