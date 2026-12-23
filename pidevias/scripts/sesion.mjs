// Una sola sentada: ¿en qué minuto deja el celular cada persona y por qué? Compara la app sin y con el juego y el viaje.
// OJO: los números de ánimo de abajo son supuestos nuestros, no medidas de gente. Sirve para hallar dónde se acaba lo nuevo; no prueba que divierta.
// Uso: node --no-warnings scripts/sesion.mjs [repeticiones] [novedad 0 a 1]
import { avanzar, cambiarLuz, ejeDe, empezar, limite } from '../src/agente.ts';
import { anotar, armarVuelta, azar } from '../src/motor.ts';
import { kmPor, kmTurno, llegadas, tramo } from '../src/viaje.ts';
import { PERSONAS } from './personas.mjs';
const REP = Number(process.argv[2] ?? 40), NOVEDAD = Number(process.argv[3] ?? 1), DIA = 20000, SEG = { texto: 19, senal: 9, cruce: 17, velo: 13, calle: 13 }, media = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1), mediana = (x) => [...x].sort((a, b) => a - b)[x.length >> 1];
// Supuestos: ánimo inicial según la paciencia, cansancio por minuto (sube si se repite lo mismo), lo nuevo y lo logrado lo suben.
const S = { cansaPreguntas: 0.085, cansaJuego: 0.055, repetir: 0.3, nuevo: 0.16, llegar: 0.22, ganar: 0.1, perder: -0.05, cerca: 0.06, cierre: 0.3 };
function turno(n, s, mira) { // un turno del juego de verdad, con un jugador que decide cada tantos segundos
  const r = azar(s); let j = empezar(n), m = 0;
  while (!j.fin && j.t < 240) { if ((m -= 1 / 20) <= 0) { m = mira; const otros = j.autos.filter((v) => ejeDe(v.de) !== j.verde && !v.entro), mios = j.autos.filter((v) => ejeDe(v.de) === j.verde && !v.entro && v.y < 420), ap = Math.max(0, ...otros.map((v) => v.espera / limite(j.turno, v))); if (otros.length && (ap > 0.6 || otros.length > mios.length + 1)) j = cambiarLuz(j); } j = avanzar(j, 1 / 20, r); }
  return { gano: j.fin === 'gano', est: j.fin === 'gano' ? j.vidas : 0, seg: j.t + 12 };
}
export function sentada(p, s, conJuego, limiteMin = 30) {
  const r = azar(s); let min = 0.7, animo = 0.45 + 0.6 * p.aguante, km = 0, mem = {}, nivel = 1, porque = 'se acabó el rato'; const veces = {}, est = {}; let previa = '', seguidasIgual = 0, paradas = 0, hechas = 0;
  while (min < limiteMin) {
    // Escoge: primero preguntas; después alterna según lo que ofrece la pantalla. Quien tiene poca paciencia busca antes el juego.
    const op = ['vuelta', 'pico', 'contra', ...(conJuego ? ['agente', 'agente'] : [])], que = !hechas ? 'vuelta' : previa === 'vuelta' && r() < 0.75 - 0.35 * p.aguante ? op[1 + Math.floor(r() * (op.length - 1))] : previa === 'agente' && r() < 0.45 ? 'agente' : 'vuelta';
    seguidasIgual = que === previa ? seguidasIgual + 1 : 0; previa = que; veces[que] = (veces[que] ?? 0) + 1; hechas++; const antes = km; let dur, sube = 0;
    if (que === 'vuelta') { let seg = 12, ok = 0, racha = 0; const it = armarVuelta(mem, p.lic, DIA, r); for (const i of it) { const b = r() < p.sabe + (1 - p.sabe) / 3; seg += SEG[i.f] * (1.25 - 0.35 * p.sabe); racha = b ? racha + 1 : 0; if (b) { ok++; km += kmPor(racha); } mem = anotar(mem, i.id, b, DIA); } dur = seg / 60; sube += ok >= 6 ? S.ganar : ok <= 3 ? S.perder : 0.03; }
    else if (que === 'agente') { const x = turno(nivel, s * 31 + hechas, 0.45 + 0.8 * r()); dur = x.seg / 60; km += kmTurno(est[nivel] ?? 0, x.est); est[nivel] = Math.max(est[nivel] ?? 0, x.est); if (x.gano) nivel++; sube += x.gano ? S.ganar : S.perder; if (x.gano && [3, 5, 6].includes(nivel)) sube += 0.05; }
    else { dur = que === 'pico' ? 1.2 + r() : 1.1; sube += r() < 0.5 ? S.ganar : 0; if (que === 'pico') km += 6; }
    min += dur; const n = veces[que]; animo -= dur * (que === 'vuelta' ? S.cansaPreguntas : S.cansaJuego) * (1 + S.repetir * seguidasIgual);
    animo += sube + NOVEDAD * (n === 1 ? S.nuevo : n === 2 ? S.nuevo / 3 : 0); let meta = false;
    if (conJuego) { const ll = llegadas(antes, km); paradas += ll.length; if (ll.length) animo += NOVEDAD * S.llegar; meta = tramo(km) > 0.6; if (meta) animo += S.cerca; }
    if (animo <= 0) { porque = seguidasIgual >= 1 || (veces[que] ?? 0) > 3 ? 'se repite lo mismo' : 'se cansó'; break; }
    if (que === 'vuelta' && r() < S.cierre * (1 - p.aguante) * (meta ? 0.4 : 1)) { porque = 'sintió que ya terminó'; break; }
  }
  return { min, porque, paradas, nivel, veces };
}
const corre = (con, tope) => PERSONAS.map((p, k) => { const x = Array.from({ length: REP }, (_, s) => sentada(p, 1000 * k + s + 7, con, tope)); return { p, min: mediana(x.map((y) => y.min)), quince: media(x.map((y) => +(y.min >= 15))), paradas: media(x.map((y) => y.paradas)), causas: x.map((y) => y.porque) }; });
if (process.argv[1].endsWith('sesion.mjs')) {
  const a = corre(false), b = corre(true); console.log('antes | ahora | >=15 antes | >=15 ahora | paradas'); a.forEach((x, k) => console.log(`${x.min.toFixed(1).padStart(5)} | ${b[k].min.toFixed(1).padStart(5)} | ${String(Math.round(x.quince * 100)).padStart(3)}% | ${String(Math.round(b[k].quince * 100)).padStart(3)}% | ${b[k].paradas.toFixed(1)}  ${x.p.nombre} (paciencia ${x.p.aguante})`));
  for (const [n, y] of [['ANTES', a], ['AHORA', b]]) { const c = {}, todas = y.flatMap((x) => x.causas); for (const q of todas) c[q] = (c[q] ?? 0) + 1; console.log(n, `mediana ${mediana(y.map((x) => x.min)).toFixed(1)} min, personas que llegan a 15: ${y.filter((x) => x.min >= 15).length} de ${y.length}`, Object.fromEntries(Object.entries(c).map(([q, v]) => [q, `${Math.round((100 * v) / todas.length)}%`]))); }
}
