import { num } from '../data/calculo.ts';
import { GLOSARIO, norma } from '../data/glosario.ts';
import { NOTAS } from '../data/notas.ts';
import type { Vista } from '../data/banco.ts';
import type { Pregunta } from '../data/tipos.ts';

const NUMERO = /^[Q−-]?\s?([\d,]*\.?\d+)([^\d]*)$/;
const valor = (s: string) => Number(s.replace(/,/g, ''));
/** De qué cuenta sale un resultado equivocado, si sale de operar los números de la pregunta. Con más de tres números hay demasiadas cuentas posibles y se estaría adivinando. */
export function cuentaDe(q: string, ok: string, o: string): string {
  const a = NUMERO.exec(o.trim()), b = NUMERO.exec(ok.trim()); if (!a || !b) return '';
  /* Donde no hay que calcular nada, hablar de la cuenta confundía. */
  const cuenta = /^¿Cuánto (es|vale)|^Resolvé/.test(q) && !/i²|dominio/.test(q), x = valor(a[1]), menos = /^[−-]/;
  if (x === valor(b[1]) && a[2] === b[2]) return cuenta && menos.test(o.trim()) !== menos.test(ok.trim()) ? 'La cuenta va bien, pero revisá el signo.' : '';
  if (menos.test(o.trim()) || /[²³⁰-⁹₀-₉√/^·]|múltiplo|divisor|cifras|sucesión|no puede|posible|paralel|conjunto|función|pasos|obreros|descuento|interés/.test(q)) return '';
  const n = [...new Set((q.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((y) => valor(y.replace(/,$/, ''))))]; if (n.length < 2 || n.length > 3 || n.includes(x)) return '';
  const l: string[] = [], va = (y: number, t: string) => { if (Math.abs(y - x) < 1e-9 && !l.includes(t)) l.push(t); };
  for (const [i, c] of n.entries()) for (const [j, d] of n.entries()) { if (i < j) { va(c + d, `sumar ${num(c)} + ${num(d)}`); va(c * d, `multiplicar ${num(c)} × ${num(d)}`); } if (i !== j) { va(c - d, `restar ${num(c)} − ${num(d)}`); if (d) va(c / d, `dividir ${num(c)} ÷ ${num(d)}`); } }
  if (!l.length && n.length === 3) va(n[0] + n[1] + n[2], `sumar ${n.map(num).join(' + ')}`);
  return l.length === 1 ? `Ese resultado sale de ${l[0]}.` : '';
}
/** Errores con nombre en las preguntas de números que cambian: adivinar la cuenta decía «sale de 3 × 5» cuando era la parte de la otra persona. */
const DE_CUENTA: Record<string, (v: Record<string, number>, o: number) => string> = {
  'mat-3-c6': ({ a, b, u }, o) => (o === a * u ? 'Eso le toca a quien lleva menos.' : o === u ? 'Eso vale una sola parte.' : o === (u * (a + b)) / 2 ? 'Eso sería repartir en partes iguales.' : ''),
  'mat-3-c9': ({ c1, i, a }, o) => (o === (c1 * i) / 100 ? 'Ese es el interés de un solo año.' : o === c1 + (c1 * i * a) / 100 ? 'Eso es todo lo que te devuelven: lo prestado más el interés.' : ''),
};
/** Qué tenía de malo la opción escogida, o vacío si no hay nada cierto que decir. */
export function porque(p: Pregunta, o: string): string {
  const k = p.no.indexOf(o); if (k < 0) return '';
  const nota = NOTAS.get(p.id)?.[k]; if (nota) return `${nota}.`.replace(/([.?!])\.$/, '$1');
  const suya = DE_CUENTA[p.id]?.((p as Vista).v ?? {}, valor(o)); if (suya) return suya;
  const que = GLOSARIO[p.m].get(norma(o)); if (que) { const t = o.replace(/\.$/, '').replace(/^((En|De|en|de) )?((El|La|Los|Las|Un|Una|el|la|los|las|un|una) )?(de )?/, ''); return `${/^[a-z] /.test(t) ? t : t[0].toUpperCase() + t.slice(1)}: ${que.replace(/^(es|son) /, '')}.`; }
  // En estas dos, la cuenta coincide por casualidad.
  return p.id === 'fis-5-d1' || p.id === 'mat-2-c9' ? '' : cuentaDe(p.q, p.ok, o);
}
