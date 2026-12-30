// ¿Se puede vencer a cada jefe? Un robot que mira 2 segundos adelante, con reacción de persona. node pruebas/jefes.mjs [región]
import { nivelDe } from '../src/niveles/indice.js'; import { crearMundo, resultado } from '../src/motor/mundo.js'; import { azar } from '../src/niveles/salas.js'; import { pelear } from './peleador.mjs';
const zs = process.argv[2] ? [+process.argv[2]] : [1, 2, 3, 4, 5, 6, 7, 8];
for (const z of zs) for (const s of [1, 2]) {
  const n = nivelDe(`r${z}c`), m = crearMundo(n), { golpes, tiros } = pelear(m, azar(z * 91 + s));
  console.log(`r${z}c`, m.terminado ? 'vencido' : m.cor === 0 ? 'SIN CORAZONES' : 'NO', m.t.toFixed(0) + 's', 'golpes', golpes, 'de tiros', tiros, m.jefe ? 'vidas ' + m.jefe.vidas : 'libres ' + m.fuga.filter((f) => !f.atrapado).length, resultado(m).puntos);
}
