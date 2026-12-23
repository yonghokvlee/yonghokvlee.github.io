import { EN } from './data/en.ts';
import { GLOSAS_EN } from './data/palabrasEn.ts';
import { PREGUNTAS_EN } from './data/triviaEn.ts';
import { CATEGORIAS } from './data/palabras.ts';
import { PREGUNTAS, type Pregunta } from './data/trivia.ts';

export type Idioma = 'es' | 'en';
let actual: Idioma = 'es';
/** App lo pone antes de dibujar; al cambiarlo se vuelve a dibujar todo. */
export const ponerIdioma = (i: Idioma) => { actual = i; };
export const idiomaDelTelefono = (): Idioma => { try { return /^en/i.test(Intl.DateTimeFormat().resolvedOptions().locale) ? 'en' : 'es'; } catch { return 'es'; } };

export const tr = (s: string, v: Record<string, string | number> = {}) => (actual === 'en' ? EN[s] ?? s : s).replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const GLOSA = new Map(CATEGORIAS.flatMap((c) => c.palabras.map((p, i) => [p.t, { es: p.g, en: GLOSAS_EN[c.id][i] }] as const)));
/** Explicación de una palabra; en inglés la tienen todas. */
export const glosa = (t: string) => { const g = GLOSA.get(t)?.[actual]; return g && g.toLowerCase() !== t.toLowerCase() ? g : undefined; };

const NUM = new Map(PREGUNTAS.map((p, i) => [p.q, i]));
/** La llave siempre es la pregunta en español: así el reto del día es el mismo en los dos idiomas. */
export function pregunta(q: string): Pregunta {
  const i = NUM.get(q)!;
  if (actual === 'es') return PREGUNTAS[i];
  const [en, ok, a, b, c, x] = PREGUNTAS_EN[i];
  return { q: en, ok, no: [a, b, c], x };
}
