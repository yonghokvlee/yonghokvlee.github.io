// Cada edad, 60 mañanas: ¿hay un motivo nuevo para abrir la app? Mide la app, no la conducta: que haya motivo no prueba que la gente vuelva.
import { readFileSync } from 'node:fs';
import { elegir, ZONAS } from '../src/elegir.ts';
import { sumar, type Evento } from '../src/logica.ts';
import { retoDe } from '../src/retos.ts';
const evs: Evento[] = JSON.parse(readFileSync('datos/eventos.json', 'utf8')).eventos;
let dias = 0, soloPlanes = 0, conJuego = 0; const repite: Record<number, number> = {};
for (let edad = 0; edad <= 9; edad++) for (const zona of Object.keys(ZONAS)) {
  const vistos: Record<string, string[]> = {}, todos = new Set<string>(), juegos = new Set<string>(); repite[edad] = 60;
  for (let d = 0; d < 60; d++) {
    const f = sumar('2026-12-26', d), ids = elegir(evs, { edad, zona, siesta: null, gratis: false, lluvia: false, fecha: f, hoy: f, ahora: 480, vistos }).map((x) => x.evento.id), j = retoDe(f, edad).id;
    dias++; const plan = ids.some((x) => !todos.has(x)); if (juegos.has(j) && repite[edad] === 60) repite[edad] = d; if (plan) soloPlanes++; if (plan || !juegos.has(j)) conJuego++;
    ids.forEach((x) => todos.add(x)); juegos.add(j); vistos[f] = ids;
  }
}
console.log(JSON.stringify({ diasConPlanNuncaVisto: `${(100 * soloPlanes / dias).toFixed(0)}%`, diasConPlanOJuegoNuncaVisto: `${(100 * conJuego / dias).toFixed(0)}%`, diasHastaRepetirJuego: repite }));
