export type Rng = () => number;

export function barajar<T>(xs: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Saca n elementos sin repetir ninguno hasta que se acaba el mazo. `vistos` se puede guardar. */
export function sacar(ids: readonly string[], vistos: readonly string[], n: number, rng: Rng = Math.random) {
  const ya = new Set(vistos);
  const libres = barajar(ids.filter((i) => !ya.has(i)), rng);
  if (libres.length >= n) {
    const cartas = libres.slice(0, n);
    return { cartas, vistos: [...vistos, ...cartas] };
  }
  // Se acabó: usa lo que queda y vuelve a barajar solo las cartas de este mazo.
  const propias = new Set(ids);
  const resto = barajar(ids.filter((i) => !libres.includes(i)), rng).slice(0, n - libres.length);
  const cartas = [...libres, ...resto];
  return { cartas, vistos: [...vistos.filter((v) => !propias.has(v)), ...cartas] };
}
