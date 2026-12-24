import type { Rng } from './mazo';

export const MIN_JUGADORES = 3;
export const MAX_JUGADORES = 12;
export const maxImpostores = (n: number) => (n >= 6 ? 2 : 1);

/** `espera`: rondas que lleva cada quien sin ser impostor. Más espera, más probable, pero nunca seguro. */
export function repartir(nJugadores: number, nImpostores: number, rng: Rng = Math.random, espera: readonly number[] = []) {
  const k = Math.min(Math.max(1, nImpostores), maxImpostores(nJugadores));
  const impostores = new Set<number>();
  const peso = Array.from({ length: nJugadores }, (_, i) => 1 + (espera[i] ?? 0) / 3), total = peso.reduce((a, b) => a + b, 0);
  while (impostores.size < k) {
    let x = rng() * total, i = 0;
    while (i < nJugadores - 1 && (x -= peso[i]) >= 0) i++;
    impostores.add(i);
  }
  return { impostores: [...impostores].sort((a, b) => a - b), empieza: Math.floor(rng() * nJugadores) };
}

export const META = 7;
/** Quienes llegaron a la meta con el puntaje más alto; vacío si nadie ha llegado. */
export function ganadores(pts: readonly number[]): number[] {
  const m = Math.max(...pts);
  return m >= META ? pts.flatMap((p, i) => (p === m ? [i] : [])) : [];
}

export type Evento = { id: string; t: string; d: string; factor?: number; segundos?: number; muda?: boolean };
export const EVENTOS: Evento[] = [
  { id: 'doble', t: 'Puntos dobles', d: 'En esta ronda todo vale el doble.', factor: 2 },
  { id: 'relampago', t: 'Ronda relámpago', d: 'Solo tienen un minuto para hablar.', segundos: 60 },
  { id: 'mimica', t: 'Ronda muda', d: 'Las pistas se dan con gestos, sin hablar.', muda: true },
  { id: 'cantada', t: 'Ronda cantada', d: 'Las pistas se dicen cantando.' },
  { id: 'susurro', t: 'Ronda de chisme', d: 'Las pistas se dicen como contando un chisme.' },
];
/** La primera ronda siempre es normal; después, dos de cada cinco traen sorpresa. */
export function sortearEvento(ronda: number, rng: Rng = Math.random): Evento | null {
  if (ronda === 0 || rng() >= 0.4) return null;
  return EVENTOS[Math.floor(rng() * EVENTOS.length)];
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
