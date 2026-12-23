// Una persona virtual usando la app: qué pasa y en qué segundo. Lo usan momentos.mjs y score.mjs.
import { CALCOMANIAS } from '../src/logic/calcomanias.ts';
import { acabado, acomodar, cabe, cambiar, estrellasCarga, jugar, LADO, marcaCarga, NOVATO, nuevoViaje, parada, primerViaje, tanda, cargaDelDia } from '../src/logic/parrilla.ts';
import { conSemilla, POR_DIA } from '../src/logic/reto.ts';
import { med } from './vida.mjs';

const DIAS = 30, PRUEBA = 1, PORTADA = 3, PRESENTACION = 5; // SUPUESTO: segundos que alguien ve la portada y la presentación antes de tocar el botón
const feo = (g) => { let t = 0; for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) { const f = !!g[y * LADO + x]; if (f) t += 0.8; if (x < LADO - 1 && f !== !!g[y * LADO + x + 1]) t++; if (y < LADO - 1 && f !== !!g[(y + 1) * LADO + x]) t++; } return t; };

/** Un viaje completo: en qué segundo pasó cada cosa buena. */
export function viaje(p, r, diario, primero, suave) {
  const dado = diario ? cargaDelDia(r) : null; let v = dado ? dado.v : primero ? primerViaje(r) : nuevoViaje(tanda([], r)), s = 0;
  const ev = [];
  for (let n = 0; n < 500; n++) {
    if (acabado(v)) { if (!v.cambios || v.mano.every((q) => q < 0)) break; v = cambiar(v, r); s += 4; continue; }
    let mejor, b = Infinity;
    v.mano.forEach((q, i) => { if (q >= 0) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) if (cabe(v.g, q, x, y)) { const f = feo(acomodar(v.g, q, x, y).g) - p.ruido * Math.log(1 - r()); if (f < b) { b = f; mejor = [i, x, y]; } } });
    const a = parada(v.pts), j = jugar(v, ...mejor, (g, t) => (dado ? dado.manos[t] ?? null : tanda(g, r, t, suave))); v = j.v; s += p.seg * (0.6 + 0.8 * r());
    if (j.filas) ev.push([s, 'fila']); if (parada(v.pts) > a) ev.push([s, 'parada']);
  }
  return { s: s + 3, ev, pts: v.pts, filas: v.filas };
}

export function simular(p, vidas, semilla) {
  const r = conSemilla(semilla), libres = Array.from({ length: 30 }, () => viaje(p, r, false)), suaves = Array.from({ length: 30 }, () => viaje(p, r, false, false, true)), diarias = Array.from({ length: 30 }, () => viaje(p, r, true)), estrenos = Array.from({ length: 15 }, () => viaje(p, r, false, true, true)), una = (a) => a[Math.floor(r() * a.length)];
  const acierta = Math.min(0.92, 0.42 + 0.28 * p.sabe), lee = 3 + p.seg * 1.6; // SUPUESTO: segundos por pregunta según qué tan ligero es
  const filas = [], primeras = [], dias = [], huecos = []; let nuevos = 0, total = 0;
  for (let u = 0; u < vidas; u++) {
    const d = { partidas: 0, escapes: 0, atrapados: 0, viajes: 0, puntos: [0], locas: 0, mejorFrente: 0, cabales: 0, mejor: 0, retos: 0, rachaMax: 0, filas: 0, recordViaje: 0, cargas: 0, redondos: 0, vuelta: 0, mejorCarga: 0, semana: -1, mejorSemana: 0 }; let tiene = new Set(), vuelta = 0, primera = null;
    for (let dia = 0; dia < DIAS; dia++) {
      let s = 0, ultimo = 0, algo = false; const tope = p.libre * 60 * (0.7 + 0.6 * r());
      const premio = (t, nuevo) => { huecos.push(t - ultimo); ultimo = t; if (nuevo) algo = true; };
      const preguntas = (n) => { let ok = 0; for (let i = 0; i < n; i++) { s += lee * (0.7 + 0.6 * r()); if (r() < acierta) { ok++; premio(s); } s += 2.5; } return ok; };
      const fin = () => { d.partidas++; for (const c of CALCOMANIAS) if (!tiene.has(c.id) && c.va(d) >= c.meta) { tiene.add(c.id); premio(s, true); s += 3; } };
      const jugada = (x) => { for (const [t, q] of x.ev) { premio(s + t); if (q === 'fila') primera ??= s + t; } s += x.s; d.filas += x.filas; };
      const libre = (x = una(d.recordViaje < NOVATO ? suaves : libres)) => { const rec = x.pts > d.recordViaje && d.recordViaje > 0; jugada(x); d.recordViaje = Math.max(d.recordViaje, x.pts); if (rec) premio(s, true); fin(); };
      const aventura = () => { preguntas(8); vuelta++; d.vuelta = vuelta; premio(s, vuelta % 3 === 0 && vuelta <= 66); fin(); };
      const reto = () => { preguntas(POR_DIA); d.retos++; premio(s); fin(); };
      const carga = () => { const x = diarias[dia]; jugada(x); const { marca, ...sem } = marcaCarga(x.pts, d.mejorCarga, d, Math.floor(dia / 7)), mejor = !!marca; Object.assign(d, sem); d.mejorCarga = Math.max(d.mejorCarga, x.pts); d.cargas++; d.redondos++; premio(s, mejor || estrellasCarga(x.pts) === 3); fin(); };
      d.rachaMax = dia + 1;
      // El camino que la app propone: primero la prueba y “estoy solo”; después, lo de hoy, y luego lo que más le guste.
      const cola = dia === 0 ? [() => { s += PORTADA + PRESENTACION; preguntas(PRUEBA); fin(); s += 4; }, () => libre(una(estrenos)), reto, carga] : [reto, carga];
      while (s < tope) { const f = cola.shift() ?? (r() < (p.sabe > 1.1 ? 0.45 : 0.25) ? aventura : libre); f(); if (!cola.length && r() < 0.45) break; }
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
