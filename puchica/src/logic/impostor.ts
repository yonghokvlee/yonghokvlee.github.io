import type { Rng } from './mazo';

export const MIN_JUGADORES = 3;
export const MAX_JUGADORES = 12;
export const maxImpostores = (n: number) => (n >= 6 ? 2 : 1);

export function repartir(nJugadores: number, nImpostores: number, rng: Rng = Math.random) {
  const k = Math.min(Math.max(1, nImpostores), maxImpostores(nJugadores));
  const impostores = new Set<number>();
  while (impostores.size < k) impostores.add(Math.floor(rng() * nJugadores));
  return { impostores: [...impostores].sort((a, b) => a - b), empieza: Math.floor(rng() * nJugadores) };
}

export type Final = 'escapo' | 'atrapado' | 'adivino';

/** escapo: +3 a cada impostor. adivino: lo atraparon pero dijo la palabra, +2. atrapado: +1 a los demás. */
export function puntos(nJugadores: number, impostores: readonly number[], final: Final): number[] {
  return Array.from({ length: nJugadores }, (_, i) => {
    const imp = impostores.includes(i);
    if (final === 'escapo') return imp ? 3 : 0;
    if (final === 'adivino') return imp ? 2 : 0;
    return imp ? 0 : 1;
  });
}
