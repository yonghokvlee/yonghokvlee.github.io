export type Inclinacion = { listo: boolean };
export type Gesto = 'cabal' | 'paso' | null;

const DISPARO = 0.75;
const NEUTRO = 0.35;

/**
 * z: gravedad hacia la pantalla, de -1 (pantalla al cielo) a 1 (pantalla al suelo).
 * Pantalla al suelo es "cabal", al cielo es "paso". Hay que volver al centro entre gestos.
 */
export function inclinar(e: Inclinacion, z: number): { e: Inclinacion; gesto: Gesto } {
  if (!e.listo) return { e: { listo: Math.abs(z) < NEUTRO }, gesto: null };
  if (z > DISPARO) return { e: { listo: false }, gesto: 'cabal' };
  if (z < -DISPARO) return { e: { listo: false }, gesto: 'paso' };
  return { e, gesto: null };
}
