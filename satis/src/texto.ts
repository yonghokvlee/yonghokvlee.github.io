/** Una cuenta corrida: «2x + 3 = 7», «a² + b² = c²», «CH₄ + 2O₂ → CO₂». */
const OPERA = '[+=<>≤≥≠≈→]', TERMINO = '(?:[^\\s,;:.¿?«»]|[.,](?=\\d)){1,16}', RUN = new RegExp(`${TERMINO}(?: ${OPERA} ${TERMINO})+`, 'gu');
/** Hasta aquí cabe en un renglón de teléfono, aun con letra grande. Si es más larga, se corta antes de un igual o de una flecha y no a media suma. */
const CABE = 20;
const unir = (x: string): string => (x.length <= CABE ? [x] : x.split(/ (?=[=→≤≥<>≈] )/)).map((y) => (y.length <= CABE + 4 ? y.replace(/ /g, '\u00a0') : y)).join(' ');
/** Junta lo que se lee de un golpe para que no se parta entre dos renglones: «4 m», «F = ma», «13 − 6», «-ecer». */
export const junta = (x: string): string => x
  .replace(/([[(]−?[\d∞]+), (−?[\d∞]+[\])])/g, '$1,\u00a0$2')
  .replace(/ ([−×÷·∧∨]) /g, '\u00a0$1\u00a0')
  .replace(/(\d) (?=(?:m|s|h|N|J|W|kg|g|mg|cm|km|mol|min|L|mL|K|°C|%)(?![\p{L}\d]))/gu, '$1\u00a0')
  .replace(/(^|[\s(«])([\p{L}½][\p{L}₀-₉ₓᵧ²³]{0,2}) = (?=\S{1,7}(?:[\s.,;)»]|$))/gu, '$1$2\u00a0=\u00a0')
  .replace(/(^|[\s«(])-(?=\p{L})/gu, '$1\u2011')
  .replace(/(^|[\s(=])-(?=\d)/g, '$1−')
  .replace(/\b(sen|cos|tan|log|Z) (?=\S)/g, '$1\u00a0')
  .replace(/\)\(/g, ')\u200a(')
  .replace(RUN, unir);
