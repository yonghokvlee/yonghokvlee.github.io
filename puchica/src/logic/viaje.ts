import { CATEGORIAS } from '../data/palabras.ts';
import { DEPTOS } from '../data/deptos.ts';
import { idiomaPuesto, pregunta, significado, tr } from '../idioma.ts';
import { barajar, type Rng } from './mazo.ts';
import { armar, type Turno } from './trivia.ts';

/** Un viaje: ocho ejercicios. `t` es una pregunta con opciones; `pares` es para juntar. */
export type Paso = { t: Turno; titulo?: string } | { pares: [string, string][] };
export const PASOS = 8, PREGUNTAS_POR_VIAJE = 3, PALABRAS_POR_VIAJE = 6;
/** Las que tienen explicación en español; en inglés se usan las mismas para que el viaje sea igual. */
export const CON_GLOSA = CATEGORIAS.find((c) => c.id === 'chapinismos')!.palabras.map((p) => p.t);
// Significan casi lo mismo: nunca salen juntas como opciones.
const PARECIDAS = [['Patojo', 'Güiro', 'Ishto', 'Muchá', 'Traido'], ['Codo', 'Alagartado'], ['Cachito', 'Pushito', 'Chipuste'], ['Chilero', 'Nítido', 'Cabal'], ['Cuate', 'Mara', 'Muchá', 'Traido'],
  ['Casaca', 'Casaquero', 'Chirmolero', 'Shute', 'Bochinche', 'Caquero'], ['Chunche', 'Achimería'], ['Len', 'Choca', 'Pisto'], ['Púchica', 'Chish', 'Sho', 'Vonós']];
export const choca = (a: string, b: string) => a === b || PARECIDAS.some((g) => g.includes(a) && g.includes(b));
// Los Cuchumatanes y el Biotopo del Quetzal quedan pegados al departamento vecino.
const VECINOS = [[7, 8], [9, 10]];
// Para “¿cuál no va?” solo temas que no se pueden confundir entre sí.
const CLAROS = ['animales', 'oficios', 'lugares', 'comida'];
// Quien juega en coreano no conoce la palabra: sin el significado al lado solo podría adivinar.
const conSentido = (x: string, facil: boolean) => ((facil || idiomaPuesto() === 'ko') && significado(x) !== x ? `${x}: ${significado(x)}` : x);
const varias = (n: number, de: readonly string[], rng: Rng, ya: string[] = []) => {
  const r = [...ya];
  for (const x of barajar(de, rng)) { if (r.length >= n + ya.length) break; if (!r.some((y) => choca(x, y))) r.push(x); }
  return r.slice(ya.length);
};

export function armarViaje(preguntas: readonly string[], palabras: readonly string[], rng: Rng = Math.random, dep = 0, facil = false): Paso[] {
  const [a, b, c] = preguntas, [p1, p2, ...resto] = palabras;
  const q = (x: string): Paso => ({ t: armar(pregunta(x), rng, facil) });
  const cierto = (texto: string, si: boolean, x: string): Paso => ({ titulo: tr('¿Cierto o casaca?'), t: { q: texto, opciones: [tr('Cierto'), tr('Casaca')], correcta: si ? 0 : 1, x } });
  const deduda = (x: string) => { const p = pregunta(x), si = rng() < 0.5; return cierto(`${p.q}\n${si ? p.ok : p.no[Math.floor(rng() * p.no.length)]}`, si, `${p.ok}. ${p.x}`); };
  const g = significado;
  const significa: Paso = { t: armar({ q: tr('¿Qué quiere decir “{p}”?', { p: p1 }), ok: g(p1), no: varias(3, CON_GLOSA, rng, [p1]).map(g), x: `${p1}: ${g(p1)}.` }, rng, facil) };
  const si = rng() < 0.5, otra = si ? p2 : varias(1, CON_GLOSA, rng, [p2])[0];
  const palabra = cierto(tr('“{p}” quiere decir: {g}', { p: p2, g: g(otra) }), si, `${p2}: ${g(p2)}.`);
  const [ca, cb] = barajar(CLAROS, rng).map((id) => CATEGORIAS.find((x) => x.id === id)!);
  const tres = barajar(ca.palabras, rng).slice(0, 3).map((x) => x.t), una = cb.palabras[Math.floor(rng() * cb.palabras.length)].t;
  const cual: Paso = { t: armar({ q: tr('¿Cuál no va con las demás?'), ok: conSentido(una, facil), no: tres.map((x) => conSentido(x, facil)), x: tr('{p} es de otro tema: {t}.', { p: una, t: tr(cb.nombre) }) }, rng) };
  const juntar = varias(4, [...resto], rng); for (const x of varias(4 - juntar.length, CON_GLOSA, rng, juntar)) juntar.push(x);
  // Repaso de un lugar por donde ya pasó la camioneta. En el primer departamento sale cualquiera.
  const cerca = (k: number) => VECINOS.find((g) => g.includes(k)) ?? [], ya = Math.floor(rng() * (dep || DEPTOS.length)), donde = DEPTOS[ya];
  const otros = barajar(DEPTOS.map((_, k) => k).filter((k) => k !== ya && !cerca(ya).includes(k)), rng).slice(0, 3).map((k) => DEPTOS[k].n);
  const lugar: Paso = { t: armar({ q: tr('¿En qué departamento queda {l}?', { l: donde.lugar }), ok: donde.n, no: otros as [string, string, string], x: `${donde.lugar}: ${tr(donde.d)}` }, rng, facil) };
  // Empieza con algo del lugar, los pares van a la mitad y cierra con una pregunta de verdad.
  return [q(a), palabra, deduda(b), { pares: juntar.map((x): [string, string] => [x, g(x)]) }, significa, cual, lugar, q(c)];
}
/** Tres estrellas sin fallar, dos con uno o dos errores. */
export const estrellas = (errores: number) => (errores === 0 ? 3 : errores <= 2 ? 2 : 1);
