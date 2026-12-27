/** Números al azar repetibles (mulberry32): la misma semilla da siempre lo mismo. */
export type Azar = () => number;
export function conSemilla(s: number): Azar {
  let a = s >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const entero = (r: Azar, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const uno = <T,>(r: Azar, x: readonly T[]): T => x[Math.floor(r() * x.length)];
export function mezclar<T>(x: readonly T[], r: Azar): T[] { const a = [...x]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
