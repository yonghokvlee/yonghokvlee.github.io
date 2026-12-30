// node pruebas/mapas.mjs [región]  → en cada mapa: ¿se alcanza todo el oro y se llega a cada puerta y vecino?
import { nivelDe } from '../src/niveles/indice.js';
import { alcance } from '../src/motor/robot.js';
import { alturaEn } from '../src/motor/mundo.js';
let mal = 0;
for (const z of process.argv[2] ? [+process.argv[2]] : [1, 2, 3, 4, 5, 6, 7, 8]) {
  const n = nivelDe(`r${z}m`), v = alcance(n), w = alcance(n, 'coati', true);
  const oro = n.colgantes.map((c, i) => [c, i]).filter(([c]) => c.dorada), lejos = oro.filter(([, i]) => !v.has('c' + i) && !w.has('c' + i)).map(([c]) => `${c.x | 0},${-c.y | 0}`);
  const pisos = [...v.keys(), ...w.keys()].filter((k) => k[0] !== 'c'), llega = (p) => { const i = n.superficies.findIndex((s) => { const y = alturaEn(s, p.x); return y !== null && Math.abs(y - p.y) < 60; }); return i >= 0 && pisos.some((k) => k.startsWith(`s${i}:`) && Math.abs(+k.split(':')[1] * 120 - p.x) < 260); };
  const cerradas = n.puertas.filter((p) => !llega(p)).map((p) => p.destino);
  if (lejos.length || cerradas.length) mal++; console.log(`r${z}m oro ${oro.length} ${lejos.length ? 'SIN ALCANCE ' + lejos.join(' ') : 'ok'} puertas ${n.puertas.length} ${cerradas.length ? 'LEJOS ' + cerradas.join(' ') : 'ok'}`);
}
process.exitCode = mal ? 1 : 0;
