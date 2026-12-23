// Simula 30 días de vida de la app con jugadores virtuales y la compara con promedios publicados de la industria.
// Uso: node scripts/retencion.mjs [jugadores]
// OJO: no son datos de usuarios reales. Lo marcado SUPUESTO se inventó con criterio; por eso cada resultado se repite
// con 60 juegos de supuestos distintos y se da el rango. Sirve para ordenar mejoras, no para predecir instalaciones.
import { PREGUNTAS } from '../src/data/trivia.ts';
import { acabado, acomodar, cabe, cambiar, jugar, LADO, nuevoViaje, tanda } from '../src/logic/parrilla.ts';
import { conSemilla, POR_DIA } from '../src/logic/reto.ts';

const N = Number(process.argv[2] ?? 20000), DIAS = 30;
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

// Peso: usuarios de Facebook en Guatemala por edad (NapoleonCat, nov. 2026). 13-17 no se publica: SUPUESTO 12 %.
// reunion: chance diaria de estar en un grupo con ganas de jugar. libre: minutos al día para juegos en el teléfono. SUPUESTOS.
const GENTE = [
  { e: '13-17', peso: 0.12, reunion: 0.18, libre: 25 }, { e: '18-24', peso: 0.246, reunion: 0.18, libre: 18 }, { e: '25-34', peso: 0.326, reunion: 0.14, libre: 14 },
  { e: '35-44', peso: 0.149, reunion: 0.14, libre: 11 }, { e: '45+', peso: 0.159, reunion: 0.14, libre: 13 },
];
// Mediana de la industria: D1 22.91 % y sesión 4:45 (GameAnalytics T1 2024); D7 y D30 (GameAnalytics 2026).
const MEDIANA = { d1: 0.229, d7: 0.039, d30: 0.0074 };
// [vale 0, vale 50 (mediana), vale 100 (mejor 25 %)] y cuánto pesa en el índice.
const METAS = { d1: [0.11, 0.229, 0.30, 25], d7: [0.015, 0.039, 0.065, 25], d30: [0, 0.0074, 0.017, 30], sesion: [0, 4.75, 8.5, 20] };
const indice = (r) => Object.entries(METAS).reduce((a, [k, [cero, m, t, p]]) => a + p * Math.max(0, Math.min(1, r[k] < m ? 0.5 * (r[k] - cero) / (m - cero) : 0.5 + 0.5 * (r[k] - m) / (t - m))), 0);

/** Duración de un viaje en La Parrilla, con un jugador torpe sobre las reglas reales. SUPUESTO: 3 segundos por bulto. */
function minutosDeViaje(r) {
  const feo = (g) => { let t = 0; for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) { const f = !!g[y * LADO + x]; if (f) t += 0.8; if (x < LADO - 1 && f !== !!g[y * LADO + x + 1]) t++; if (y < LADO - 1 && f !== !!g[(y + 1) * LADO + x]) t++; } return t; };
  let v = nuevoViaje(tanda([], r)), n = 0;
  while (n < 500) {
    if (acabado(v)) { if (!v.cambios) break; v = cambiar(v, r); continue; }
    let mejor, b = Infinity;
    v.mano.forEach((p, i) => { if (p >= 0) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(v.g, p, x, y)) { const s = feo(acomodar(v.g, p, x, y).g) - 14 * Math.log(1 - r()); if (s < b) { b = s; mejor = [i, x, y]; } } });
    v = jugar(v, ...mejor, (g, t) => tanda(g, r, t)).v; n++;
  }
  return (n * 3) / 60;
}

// Lo que cambia entre versiones. sinFin: hay juego para uno que no se agota. preguntas: tamaño del banco. avisos: parte que los activa. diario: algo nuevo e igual para todos.
const ANTES = { grupo: true, preguntas: PREGUNTAS.length, sinFin: false, avisos: 0.06, diario: 1, racha: true };
const REF = { grupo: false, preguntas: 0, sinFin: true, avisos: 0, diario: 0, racha: false };
// recuerda y olvido: cuánto se acuerda el grupo de la app en una reunión, y qué tan rápido se le olvida. Un juego de impostor muy bajado (2.1 M de
// instalaciones) tiene 130 mil activos al mes y 112 mil instalaciones nuevas al mes (AppGoblin): casi nadie vuelve. Por eso se olvida rápido.
const BASE = { k: 0, caida: 0, disp: 0, m0: 6, recuerda: 0.35, olvido: 1, racha: 1.15, aviso: 1.3, gancho: 1.08 };

function vida(V, S, n, semilla, viaje = 7) {
  const r = conSemilla(semilla), cuenta = Array(DIAS + 1).fill(0); let mins = 0, ses = 0, abre = 0, solos = 0, mesas = 0;
  for (let u = 0; u < n; u++) {
    let q = r(), g = GENTE[0]; for (const x of GENTE) { g = x; if ((q -= x.peso) < 0) break; }
    const f = Math.exp(S.disp * normal(r)), avisa = r() < V.avisos; let ayer = true, vistas = 0, faltas = 0;
    for (let d = 0; d <= DIAS; d++) {
      const frescas = Math.max(0, V.preguntas - vistas), retoNuevo = V.preguntas && d * POR_DIA < V.preguntas;
      // Minutos de juego para uno que hoy todavía son nuevos.
      const m = Math.min(g.libre, (V.preguntas ? (retoNuevo ? 1.5 : 0.7) : 0) + Math.min(6, frescas * 0.25) + (V.sinFin ? g.libre : 0));
      let p = 1 - Math.exp(-S.k * f * (m / (m + S.m0)) * Math.pow(d + 1, -S.caida) * Math.pow(0.98, faltas));
      if (V.racha && ayer) p *= S.racha; if (avisa) p *= S.aviso; p *= S.gancho ** (V.diario + (d < (V.ruta ?? 0) ? 1 : 0));
      // Los mismos dados para todas las versiones: así la diferencia es de la app y no de la suerte.
      const [a1, a2, a3, a4, a5] = [r(), r(), r(), r(), r()], pm = V.grupo ? g.reunion * S.recuerda * Math.min(1, f) * Math.pow(d + 1, -S.olvido) : 0;
      p = Math.min(0.97, p); const mesa = a1 < pm, solo = d === 0 || a2 < p; cuenta[d] += d ? 1 - (1 - p) * (1 - pm) : 1;
      ayer = solo || mesa;
      if (!ayer) { faltas++; continue; }
      faltas = 0; if (d === 0) continue;
      abre++;
      // SUPUESTO: 40 % agrega una trivia; 45 % repite viaje y 20 % va por el tercero.
      if (solo) {
        const trivia = a3 < 0.4, x = Math.min(g.libre, V.sinFin ? viaje * (1 + (a4 < 0.45) + (a5 < 0.2)) : 1.5 + (trivia ? 2.5 : 0));
        mins += x; solos++; ses += 1 + (V.sinFin && a5 < 0.3); vistas += Math.min(frescas, POR_DIA + (trivia ? 10 : 0));
      }
      if (mesa) mesas++;
    }
  }
  return { d1: cuenta[1] / n, d7: cuenta[7] / n, d30: cuenta[30] / n, sesion: mins / Math.max(1, ses), dia: mins / Math.max(1, solos), mesa: mesas / Math.max(1, abre) };
}
/** Se buscan las tres perillas con las que un juego casual normal da la mediana publicada. */
function calibrar(S) {
  let mejor, e = Infinity;
  for (const disp of [0.8, 1.2, 1.6]) for (const caida of [0.8, 1, 1.2, 1.4, 1.6]) for (const k of [0.2, 0.35, 0.5, 0.7, 1]) {
    const x = { ...S, k, caida, disp }, y = vida(REF, x, 2500, 5), q = ['d1', 'd7', 'd30'].reduce((a, c) => a + Math.log(Math.max(1e-4, y[c]) / MEDIANA[c]) ** 2, 0);
    if (q < e) { e = q; mejor = x; }
  }
  // Un ajuste fino alrededor.
  for (let v = 0, r = conSemilla(3); v < 60; v++) { const x = { ...mejor, k: mejor.k * Math.exp(0.15 * normal(r)), caida: mejor.caida + 0.1 * normal(r), disp: Math.max(0.3, mejor.disp + 0.12 * normal(r)) }, y = vida(REF, x, 6000, 5), q = ['d1', 'd7', 'd30'].reduce((a, c) => a + Math.log(Math.max(1e-4, y[c]) / MEDIANA[c]) ** 2, 0); if (v === 0) e = q; if (q < e) { e = q; mejor = x; } }
  return mejor;
}

const VIAJE = med(Array.from({ length: 21 }, (_, i) => minutosDeViaje(conSemilla(100 + i))));
const MEJORAS = {
  'Juego para uno sin fin (La Parrilla)': { sinFin: true },
  'Carga diaria igual para todos': { diario: 2 },
  'Ofrecer avisos tras cada juego para uno': { avisos: 0.18 },
  'Triplicar las preguntas (372)': { preguntas: 372 },
  'Ruta diaria de 22 departamentos': { ruta: 22 },
};
const AHORA = { ...ANTES, sinFin: true, diario: 2, avisos: 0.18, ruta: 22 };
const pc = (x, d = 1) => `${(100 * x).toFixed(d)}%`, fila = (n, y) => console.log(`${n.padEnd(42)} | ${pc(y.d1)} | ${pc(y.d7)} | ${pc(y.d30, 2)} | ${y.sesion.toFixed(1)} min | ${y.dia.toFixed(1)} min | ${pc(y.mesa, 0)} | ${indice(y).toFixed(0)}`);

const S = calibrar(BASE);
console.log(`${N} jugadores virtuales, ${DIAS} días. Un viaje en La Parrilla: ${VIAJE.toFixed(1)} min (mediana de 21).`);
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
