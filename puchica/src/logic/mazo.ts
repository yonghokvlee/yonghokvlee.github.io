export type Rng = () => number;

export function barajar<T>(xs: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Saca n elementos sin repetir. `vistos` va del más viejo al más reciente y se puede guardar.
 * Si ya no hay nuevos, salen los que llevan más tiempo sin verse: nunca vuelve algo de hace un rato.
 * `parte` es qué tanto de lo más viejo entra al sorteo.
 */
export function sacar(ids: readonly string[], vistos: readonly string[], n: number, rng: Rng = Math.random, parte = 1 / 2) {
  const ya = new Set(vistos), mios = new Set(ids);
  const cartas = barajar(ids.filter((i) => !ya.has(i)), rng).slice(0, n), falta = n - cartas.length;
  if (falta > 0) {
    const viejas = vistos.filter((v) => mios.has(v));
    cartas.push(...barajar(viejas.slice(0, Math.max(falta, Math.ceil(viejas.length * parte))), rng).slice(0, falta));
  }
  return { cartas, vistos: marcar(vistos, cartas) };
}
export const marcar = (vistos: readonly string[], nuevas: readonly string[]) => [...vistos.filter((v) => !nuevas.includes(v)), ...nuevas];
