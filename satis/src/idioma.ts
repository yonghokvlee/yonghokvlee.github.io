import { EN, KO } from './data/idiomas.ts';
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' } as const;
export type Idioma = keyof typeof IDIOMAS;
let actual: Idioma = 'es';
export const idiomaActual = () => actual;
export const ponerIdioma = (i: Idioma) => { actual = i; };
export const idiomaDelTelefono = (): Idioma => { try { const l = Intl.DateTimeFormat().resolvedOptions().locale; return /^en/i.test(l) ? 'en' : /^ko/i.test(l) ? 'ko' : 'es'; } catch { return 'es'; } };
/** Textos que salieron en español por falta de traducción: las pruebas exigen que no haya ninguno. */
const sin = new Set<string>();
/** Las preguntas siempre van en español, como en la prueba; se traduce todo lo demás. */
export const tr = (s: string, v: Record<string, string | number> = {}) => {
  const x = actual === 'es' ? s : (actual === 'en' ? EN : KO)[s]; if (x === undefined) { sin.add(s); (globalThis as { sinTraducir?: string[] }).sinTraducir = [...sin]; }
  return (x ?? s).replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
};
export const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
