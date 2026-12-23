// Puntaje de 100 por persona. Une lo medido en la app real (tests/pantalla.mjs) con los 60 días simulados.
// Son medidas indirectas: ninguna persona de verdad ha dicho todavía si le gusta.
import fs from 'fs'; import { correr } from './simular.mjs'; import { personas } from './personas.mjs';
const { medidas, fallas } = JSON.parse(fs.readFileSync((process.env.SALIDA || '/tmp/cartas') + '/medidas.json')), { out } = correr(process.argv[2] || 'a'), t = x => Math.max(0, Math.min(1, x));
const baja = (v, bien, mal) => t((mal - v) / (mal - bien)), sube = (v, mal, bien) => t((v - mal) / (bien - mal));
const filas = out.map(o => { const m = medidas.find(x => x.n === o.n), P = {
  atractivo: 20 * (.3 * baja(m.palabrasInicio, 40, 80) + .3 * sube(m.arteInicio, 0, 3) + .3 * m.arteResultado + .1 * !(fallas.cortado || fallas.contraste)),
  aha: 20 * (.4 * baja(o.aha1, 12, 40) + .3 * baja(o.aha2, 90, 240) + .3 * o.acierto),
  estancia: 20 * (.5 * sube(o.sem1, 0, 3) + .5 * sube(o.desp, 0, 3)),
  volver: 15 * (.7 * (1 - o.solo1) + .3 * (o.vacios === 0)),
  facil: 15 * (.3 * m.opcionVisible + .2 * m.testVisible + .2 * m.preguntaCabe + .15 * m.juegoCabe + .15 * m.tablaCabe),
  mandar: 10 * [m.waDia, m.waResultado, m.waTabla, m.waAzar, m.waJuego, m.waPareja].filter(Boolean).length / 6 }; P.total = Object.values(P).reduce((a, b) => a + b); return { n: o.n, ...P, aha1: o.aha1, aha2: o.aha2, sem1: o.sem1, desp: o.desp }; });
const ks = Object.keys(filas[0]).slice(1); if (process.argv.includes('tabla')) console.table(filas.map(f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v]))));
console.log(ks.map(k => `${k} ${(filas.reduce((a, f) => a + f[k], 0) / filas.length).toFixed(1)}`).join(' | ')); console.log('más bajas: ' + [...filas].sort((a, b) => a.total - b.total).slice(0, 5).map(f => `${f.n} ${f.total.toFixed(0)}`).join(', '));
