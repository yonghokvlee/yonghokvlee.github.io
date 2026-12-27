// Puntaje de 100 por persona: lo medido en la app real (tests/pantalla.mjs y tests/meses.mjs) más las notas de gracia.mjs.
// Ninguna persona de verdad ha dicho todavía si le gusta. Uso: node scripts/puntaje.mjs vidas.json [tabla]
import fs from 'fs'; import { personas } from './personas.mjs'; import { gracia, flojos } from './gracia.mjs';
const { medidas, fallas } = JSON.parse(fs.readFileSync((process.env.SALIDA || '/tmp/cartas') + '/medidas.json')), vidas = process.argv[2].split(',').flatMap(f => JSON.parse(fs.readFileSync(f))), t = x => Math.max(0, Math.min(1, x));
const baja = (v, bien, mal) => t((mal - v) / (mal - bien)), sube = (v, mal, bien) => t((v - mal) / (bien - mal));
const filas = personas.map(p => { const m = medidas.find(x => x.n === p.n), o = vidas.find(x => x.n === p.n), P = {
  gracia: 30 * sube(gracia(p).total, 3, 9),
  atractivo: 15 * (.35 * m.portadaCabe + .25 * baja(m.palabrasInicio, 30, 70) + .25 * m.heroeCabe + .15 * !(fallas.cortado || fallas.contraste)),
  aja: 15 * (.5 * baja(o.aha1, 45, 180) + .5 * o.clavo),
  estancia: 15 * (.5 * sube(o.sem1, 0, 3) + .5 * sube(o.desp, 0, 3)),
  volver: 10 * (1 - o.sinnada / o.dias),
  facil: 10 * (.4 * m.preguntaCabe + .2 * m.juegoCabe + .2 * m.tablaCabe + .2 * !fallas.chico),
  mandar: 5 * [m.waResultado, m.waTabla, m.waAzar, m.waJuego, m.waPareja].filter(Boolean).length / 5 }; P.total = Object.values(P).reduce((a, b) => a + b); return { n: p.n, ...P }; });
const ks = Object.keys(filas[0]).slice(1); if (process.argv.includes('tabla')) console.table(filas.map(f => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(1) : v]))));
console.log(ks.map(k => `${k} ${(filas.reduce((a, f) => a + f[k], 0) / filas.length).toFixed(1)}`).join(' | ')); console.log('más bajas: ' + [...filas].sort((a, b) => a.total - b.total).slice(0, 5).map(f => `${f.n} ${f.total.toFixed(0)}`).join(', '));
for (const v of ['vieja', 'nueva']) { const g = personas.map(p => gracia(p, v)), m = k => (g.reduce((a, x) => a + x[k], 0) / g.length).toFixed(1); console.log(`gracia ${v}: terminarlo ${m('termina')}, risa ${m('risa')}, mandarlo ${m('manda')}, total ${m('total')} de 10 (${(30 * g.reduce((a, x) => a + sube(x.total, 3, 9), 0) / g.length).toFixed(1)}/30). Flojos: ${flojos(v).length}`); }
