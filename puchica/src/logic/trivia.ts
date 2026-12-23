import type { Rng } from './mazo';

type P = { q: string; ok: string; no: readonly string[]; x: string };
export type Turno = { q: string; opciones: string[]; correcta: number; x: string };

/** Con `facil` solo quedan dos opciones: la buena y una de las otras. */
export function armar(p: P, rng: Rng = Math.random, facil = false): Turno {
  const opciones = facil ? [p.no[Math.floor(rng() * p.no.length)]] : [...p.no];
  const correcta = Math.floor(rng() * (opciones.length + 1));
  for (let i = opciones.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [opciones[i], opciones[j]] = [opciones[j], opciones[i]];
  }
  opciones.splice(correcta, 0, p.ok);
  return { q: p.q, opciones, correcta, x: p.x };
}

export function titulo(aciertos: number): { t: string; d: string } {
  if (aciertos <= 3) return { t: 'Turista perdido', d: 'Todavía pedís el shuco sin guacamol.' };
  if (aciertos <= 6) return { t: 'Chapín de fin de semana', d: 'Vas bien, pero te falta mercado.' };
  if (aciertos <= 8) return { t: 'Chapín cabal', d: 'Sabés dónde venden los mejores tamales.' };
  if (aciertos === 9) return { t: 'Puro frijol volteado', d: 'Más chapín no se puede. Bueno, casi.' };
  return { t: 'Nivel abuelita', d: 'Diez de diez. ¡Púchica, qué nivel!' };
}
