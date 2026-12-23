import { EN } from './data/en.ts';
import { KO } from './data/ko.ts';
import { GLOSAS_EN } from './data/palabrasEn.ts';
import { GLOSAS_KO } from './data/palabrasKo.ts';
import { EJEMPLOS } from './data/ejemplos.ts';
import { PREGUNTAS_EN } from './data/triviaEn.ts';
import { PREGUNTAS_KO } from './data/triviaKo.ts';
import { CATEGORIAS } from './data/palabras.ts';
import { PREGUNTAS, type Pregunta } from './data/trivia.ts';

/** Cada idioma con su propio nombre, como se ve al escogerlo. */
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' } as const;
export type Idioma = keyof typeof IDIOMAS;
let actual: Idioma = 'es';
/** App lo pone antes de dibujar; al cambiarlo se vuelve a dibujar todo. */
export const ponerIdioma = (i: Idioma) => { actual = i; };
export const idiomaPuesto = () => actual;
export const idiomaDelTelefono = (): Idioma => { try { const l = Intl.DateTimeFormat().resolvedOptions().locale; return /^en/i.test(l) ? 'en' : /^ko/i.test(l) ? 'ko' : 'es'; } catch { return 'es'; } };

const TEXTOS: Record<Idioma, Record<string, string>> = { es: {}, en: EN, ko: KO };
export const tr = (s: string, v: Record<string, string | number> = {}) => (TEXTOS[actual][s] ?? s).replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));

const GLOSA = new Map(CATEGORIAS.flatMap((c) => c.palabras.map((p, i) => [p.t, { es: p.g, en: GLOSAS_EN[c.id][i], ko: GLOSAS_KO[c.id][i] }] as const)));
/** Explicación de una palabra; en inglés y en coreano la tienen todas. */
export const glosa = (t: string) => { const g = GLOSA.get(t)?.[actual]; return g && g.toLowerCase() !== t.toLowerCase() ? g : undefined; };
/** Solo el significado: en coreano la explicación empieza con la lectura («푸치카: …») y en una pregunta eso daría la respuesta. */
export const significado = (t: string) => (glosa(t) ?? t).replace(/^[가-힣 ]+: /, '');

const EJEMPLO = new Map(CATEGORIAS.find((c) => c.id === 'chapinismos')!.palabras.map((p, i) => [p.t, EJEMPLOS[i]]));
/** Una frase con la palabra; en inglés y en coreano, con su traducción abajo. */
export const ejemplo = (t: string) => { const [es, en, ko] = EJEMPLO.get(t)!; return actual === 'es' ? `“${es}”` : `“${es}”\n${actual === 'en' ? en : ko}`; };

const NUM = new Map(PREGUNTAS.map((p, i) => [p.q, i]));
/** La llave siempre es la pregunta en español: así el reto del día es el mismo en todos los idiomas. */
export function pregunta(q: string): Pregunta {
  const i = NUM.get(q)!;
  if (actual === 'es') return PREGUNTAS[i];
  const [t, ok, a, b, c, x] = (actual === 'en' ? PREGUNTAS_EN : PREGUNTAS_KO)[i];
  return { q: t, ok, no: [a, b, c], x };
}
