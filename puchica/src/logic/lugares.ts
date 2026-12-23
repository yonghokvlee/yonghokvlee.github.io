import { PREGUNTAS } from '../data/trivia.ts';
import { sacar } from './mazo.ts';
import { PREGUNTAS_POR_VIAJE } from './viaje.ts';

/** Las tres preguntas de un viaje: la primera es del departamento donde va la camioneta y las demás son de todo el país. */
export function preguntasDe(dep: number, viaje: number, reservadas: Set<string>, vistas: readonly string[]): string[] {
  const libres = PREGUNTAS.filter((p) => !reservadas.has(p.q));
  // Primero las que no se han visto; si ya salieron todas, una se repasa.
  const suyas = libres.filter((p) => p.dep === dep).map((p) => p.q), nuevas = suyas.filter((q) => !vistas.includes(q));
  const propia = nuevas[0] ?? suyas[viaje % Math.max(1, suyas.length)];
  // Lo de otros departamentos se guarda para cuando se llegue ahí.
  const resto = libres.filter((p) => p.dep === undefined || p.dep === dep).map((p) => p.q).filter((q) => q !== propia);
  const n = PREGUNTAS_POR_VIAJE - (propia ? 1 : 0);
  return [...(propia ? [propia] : []), ...sacar(resto, vistas, n, Math.random, 1 / 4).cartas];
}
