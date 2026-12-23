// Simula 30 días de vida de la app con jugadores virtuales y la compara con promedios publicados de la industria.
// Uso: node scripts/retencion.mjs [jugadores]
// OJO: no son datos de usuarios reales. Lo marcado SUPUESTO se inventó con criterio; por eso cada resultado se repite
// con 60 juegos de supuestos distintos y se da el rango. Sirve para ordenar mejoras, no para predecir instalaciones.
import { conSemilla } from '../src/logic/reto.ts';
import { AHORA, ANTES, BASE, calibrar, DIAS, indice, med, MEDIANA, REF, VIAJE, vida } from './vida.mjs';

const N = Number(process.argv[2] ?? 20000);
const MEJORAS = {
  'Juego para uno sin fin (¡Suban, suban!)': { sinFin: true },
  'Rompecabezas diario igual para todos': { diario: 2 },
  'Ofrecer avisos tras cada juego para uno': { avisos: 0.18 },
  'Triplicar las preguntas (372)': { preguntas: 372 },
  'Ruta diaria de 22 departamentos': { ruta: 22 },
};
const pc = (x, d = 1) => `${(100 * x).toFixed(d)}%`, fila = (n, y) => console.log(`${n.padEnd(42)} | ${pc(y.d1)} | ${pc(y.d7)} | ${pc(y.d30, 2)} | ${y.sesion.toFixed(1)} min | ${y.dia.toFixed(1)} min | ${pc(y.mesa, 0)} | ${indice(y).toFixed(0)}`);

const S = calibrar(BASE);
console.log(`${N} jugadores virtuales, ${DIAS} días. Una sentada de ¡Suban, suban!: ${VIAJE.toFixed(1)} min (mediana de 21).`);
console.log(`Calibrado con la mediana de la industria: k=${S.k.toFixed(2)} caída=${S.caida.toFixed(2)} dispersión=${S.disp.toFixed(2)}\n`);
console.log('versión                                    | D1 | D7 | D30 | sesión | min por día a solas | días de reunión | índice');
fila('Juego casual normal (referencia)', vida(REF, S, N, 11, VIAJE)); fila('ANTES', vida(ANTES, S, N, 11, VIAJE)); fila('AHORA', vida(AHORA, S, N, 11, VIAJE));
console.log('\nCada mejora sola, sobre ANTES'); for (const [n, c] of Object.entries(MEJORAS)) fila(n, vida({ ...ANTES, ...c }, S, N, 11, VIAJE));
console.log('\nLo que falta, sobre AHORA'); for (const n of ['Triplicar las preguntas (372)']) fila(n, vida({ ...AHORA, ...MEJORAS[n] }, S, N, 11, VIAJE));

// ¿Aguanta la conclusión si los supuestos están mal?
const r = conSemilla(77), entre = (a, b) => a + (b - a) * r(), gana = {}, todo = { antes: [], ahora: [] }; let sube = 0; const VUELTAS = 60;
for (let i = 0; i < VUELTAS; i++) {
  const s = { ...S, k: S.k * entre(0.6, 1.5), caida: S.caida * entre(0.85, 1.15), m0: entre(2, 14), recuerda: entre(0.1, 0.7), olvido: entre(0.6, 1.4), racha: entre(1, 1.4), aviso: entre(1, 1.7), gancho: entre(1, 1.2) };
  const a = vida(ANTES, s, 4000, 200 + i, VIAJE), h = vida(AHORA, s, 4000, 200 + i, VIAJE); todo.antes.push(a); todo.ahora.push(h); if (h.d7 > a.d7) sube++;
  const o = Object.entries(MEJORAS).map(([n, c]) => [n, indice(vida({ ...ANTES, ...c }, s, 4000, 200 + i, VIAJE)) - indice(a)]).sort((x, y) => y[1] - x[1]);
  gana[o[0][0]] = (gana[o[0][0]] ?? 0) + 1;
}
const rango = (v, k, d = 1) => { const x = todo[v].map((y) => y[k]).sort((a, b) => a - b); return `${pc(x[Math.floor(VUELTAS * 0.1)], d)} a ${pc(x[Math.floor(VUELTAS * 0.9)], d)}`; };
console.log(`\nCon ${VUELTAS} juegos de supuestos distintos (del 10 al 90 %)`);
for (const v of ['antes', 'ahora']) console.log(`${v.toUpperCase()}: D1 ${rango(v, 'd1')}, D7 ${rango(v, 'd7')}, D30 ${rango(v, 'd30', 2)}, índice ${med(todo[v].map(indice)).toFixed(0)}`);
console.log(`AHORA, D7 sobre la mediana: ${todo.ahora.filter((y) => y.d7 > MEDIANA.d7).length} de ${VUELTAS}`);
console.log(`AHORA supera a ANTES en D7: ${sube} de ${VUELTAS}. Mejora número uno: ${Object.entries(gana).map(([n, c]) => `${n} ${c}`).join(', ')}`);
