// Una persona virtual usando la app: qué pasa y en qué segundo. Lo usan momentos.mjs y score.mjs.
import { CALCOMANIAS } from '../src/logic/calcomanias.ts';
import { conSemilla, POR_DIA } from '../src/logic/reto.ts';
import { sumarSemana } from '../src/logic/semana.ts';
import { nivel } from './pasajero.mjs';
import { med } from './vida.mjs';

const DIAS = 30, PRUEBA = 1, PORTADA = 3, PRESENTACION = 5; // SUPUESTO: segundos que alguien ve la portada y la presentación antes de tocar el botón
// SUPUESTO: las ganas de parar dependen del tiempo y no de cuántas partidas van: 45 % cada SENTADA minutos, igual que con el juego anterior.
const SENTADA = 7;

export function simular(p, vidas, semilla) {
  const r = conSemilla(semilla), diarias = Array.from({ length: 30 }, (_, d) => nivel(p, r, `d${d + 1}`)), hechos = [], elNivel = (k) => (hechos[k] ??= nivel(p, r, `n${k}`));
  const acierta = Math.min(0.92, 0.42 + 0.28 * p.sabe), lee = 3 + p.seg * 1.6; // SUPUESTO: segundos por pregunta según qué tan ligero es
  const filas = [], primeras = [], dias = [], huecos = []; let nuevos = 0, total = 0;
  for (let u = 0; u < vidas; u++) {
    const d = { partidas: 0, escapes: 0, atrapados: 0, viajes: 0, puntos: [0], locas: 0, mejorFrente: 0, cabales: 0, mejor: 0, retos: 0, rachaMax: 0, gente: 0, nivel: 0, diarios: 0, redondos: 0, vuelta: 0, semana: -1, diasSemana: 0, semanas: [] }; let tiene = new Set(), vuelta = 0, primera = null;
    for (let dia = 0; dia < DIAS; dia++) {
      let s = 0, ultimo = 0, algo = false; const tope = p.libre * 60 * (0.7 + 0.6 * r());
      const premio = (t, nuevo) => { huecos.push(t - ultimo); ultimo = t; if (nuevo) algo = true; };
      const preguntas = (n) => { let ok = 0; for (let i = 0; i < n; i++) { s += lee * (0.7 + 0.6 * r()); if (r() < acierta) { ok++; premio(s); } s += 2.5; } return ok; };
      const fin = () => { d.partidas++; for (const c of CALCOMANIAS) if (!tiene.has(c.id) && c.va(d) >= c.meta) { tiene.add(c.id); premio(s, true); s += 3; } };
      const jugada = (x) => { for (const [t, q] of x.ev) { premio(s + t); if (q === 'camioneta') primera ??= s + t; } s += x.s; d.gente += x.gente; };
      // Un nivel nuevo cuenta como algo nuevo solo si trae algo que no había salido: canastos, sombrillas o el difícil de cada cinco.
      const libre = () => { const k = d.nivel; jugada(elNivel(k)); d.nivel++; premio(s, k < 10 ? [0, 5, 8].includes(k) : k % 5 === 4); fin(); };
      const aventura = () => { preguntas(8); vuelta++; d.vuelta = vuelta; premio(s, vuelta % 3 === 0 && vuelta <= 66); fin(); };
      const reto = () => { preguntas(POR_DIA); d.retos++; premio(s); fin(); };
      const diario = () => { const x = diarias[dia]; jugada(x); const w = sumarSemana(d, Math.floor((dia + 2) / 7)); Object.assign(d, w.guarda); d.diarios++; d.redondos++; premio(s, w.gano); fin(); };
      d.rachaMax = dia + 1;
      // El camino que la app propone: primero la prueba y “estoy solo”; después, lo de hoy, y luego lo que más le guste.
      const cola = dia === 0 ? [() => { s += PORTADA + PRESENTACION; preguntas(PRUEBA); fin(); s += 4; }, libre, libre, libre, reto, diario] : [reto, diario];
      while (s < tope) { const f = cola.shift() ?? (r() < (p.sabe > 1.1 ? 0.45 : 0.25) ? aventura : libre); const a = s; f(); if (!cola.length && r() < 1 - 0.55 ** ((s - a) / 60 / SENTADA)) break; }
      if (dia === 0) primeras.push(Math.min(s, tope) / 60); else { dias.push(Math.min(s, tope) / 60); nuevos += algo; total++; }
      if (dia === 0) filas.push(primera ?? 9999);
    }
  }
  return { fila: med(filas), primera: med(primeras), dia: med(dias), hueco: med(huecos), nuevos: nuevos / total };
}
/** Lo que se califica, sobre todas las personas. */
export const calcular = (y) => ({
  ajaMediana: med(y.map((x) => x.fila)), ajaPeor: Math.max(...y.map((x) => x.fila)), primera: med(y.map((x) => x.primera)), dia: med(y.map((x) => x.dia)),
  corta: y.filter((x) => x.dia < 3).length, hueco: med(y.map((x) => x.hueco)), huecoPeor: Math.max(...y.map((x) => x.hueco)), nuevos: med(y.map((x) => x.nuevos)),
});
