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
/** Palabras del grupo: con pocas salen menos, para que no se adivine cuál es; con cinco o más, la mitad de las veces. */
export const MAX_PROPIAS = 40;
export const tocaPropia = (cuantas: number, rng: Rng = Math.random) => rng() < Math.min(0.5, cuantas / 10);
/** Agrega una palabra sin repetir ni pasarse. */
export const agregarPropia = (xs: readonly string[], x: string) => {
  const t = x.trim().replace(/\s+/g, ' ');
  return !t || xs.length >= MAX_PROPIAS || xs.some((y) => y.toLowerCase() === t.toLowerCase()) ? [...xs] : [...xs, t];
};
/** Mazo de la frente: una propia y una de fábrica, hasta que se acaban las propias. */
export const intercalar = (propias: readonly string[], otras: readonly string[]) => {
  const de = otras.filter((x) => !propias.includes(x));
  return [...propias.flatMap((x, i) => (de[i] ? [x, de[i]] : [x])), ...de.slice(propias.length)];
};
export const marcar = (vistos: readonly string[], nuevas: readonly string[]) => [...vistos.filter((v) => !nuevas.includes(v)), ...nuevas];
