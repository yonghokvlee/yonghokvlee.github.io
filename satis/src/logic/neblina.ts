import type { Rapida } from '../data/rapidas.ts';
import { RITMO_INICIAL } from './ritmo.ts';
/** La neblina: Canche sube mientras la neblina lo alcanza. Cada acierto lo aleja; cada falla no.
 *  Se eligió la neblina y no la lava: por el Volcán de Fuego murió mucha gente en 2018 y eso no es un juego. */
export const POR_VOLCAN = 12, RETEN = 4, TOPE_MARGEN = 24, INICIO = 13, VISTAS = 240;
/** Aciertos para llegar al siguiente campamento: seis en el primer volcán y uno más en cada volcán, hasta diez. No hay último campamento: con 30 se acababan al tercer día (ronda 38). */
export const pasosDe = (camp: number) => Math.min(10, 6 + Math.floor(camp / POR_VOLCAN));
/** Lo que se escoge en cada campamento, una de dos. */
export const AYUDAS = ['linterna', 'cuerda', 'pista'] as const;
export type Ayuda = (typeof AYUDAS)[number];
export type Partida = { camp: number; paso: number; seguidas: number; aciertos: number; margen: number; linterna: boolean; cuerdas: number; pistas: number };
export type Marca = { mejor: number; veces: number; aciertos: number; vistas: string[]; puesto: string; /** Partidas seguidas sin pasar del mejor campamento. */ trabas: number };
export const SIN_MARCA: Marca = { mejor: 0, veces: 0, aciertos: 0, vistas: [], puesto: '', trabas: 0 };
/** Se sale del último campamento grande (cada cuatro) al que ya se llegó: perder no regresa al principio. */
export const salida = (mejor: number) => Math.floor(mejor / RETEN) * RETEN;
/** A quien lleva dos partidas sin pasar de ahí le espera una cuerda en la salida; con cuatro, también más pistas. */
export const nueva = (camp: number, trabas = 0): Partida => ({ camp, paso: 0, seguidas: 0, aciertos: 0, margen: INICIO, linterna: false, cuerdas: +(trabas >= 2), pistas: trabas >= 4 ? 3 : 1 });
/** De los tres niveles de pregunta, el que toca según qué tan arriba va. */
export const nivel = (camp: number) => (camp < 5 ? 1 : camp < 15 ? 2 : 3);
/** Segundos que regala un acierto: lo que cuesta leer la pregunta al ritmo de cada quien, y cada vez un poco menos. */
export function regalo(p: Pick<Rapida, 'q' | 'ok' | 'no' | 'n'>, camp: number, ritmo: number, linterna: boolean) {
  const pal = `${p.q} ${p.ok} ${p.no.join(' ')}`.split(/\s+/).length, mio = Math.max(0.8, Math.min(1.9, ritmo / RITMO_INICIAL));
  return (2.6 + pal * 0.32 + (p.n - 1) * 1.1) * mio * Math.max(0.5, 1.2 - camp * 0.016) * (linterna ? 1.3 : 1);
}
/** Tres aciertos seguidos: Canche corre y avanza dos pasos. */
export function acertar(x: Partida, segundos: number): Partida & { corre: boolean; llego: boolean } {
  const seguidas = x.seguidas + 1, corre = seguidas % 3 === 0, paso = x.paso + (corre ? 2 : 1);
  return { ...x, seguidas, aciertos: x.aciertos + 1, paso: Math.min(pasosDe(x.camp), paso), margen: Math.min(TOPE_MARGEN, x.margen + segundos), corre, llego: paso >= pasosDe(x.camp) };
}
export const acampar = (x: Partida, a: Ayuda): Partida => ({ ...x, camp: x.camp + 1, paso: 0, margen: Math.max(x.margen, INICIO), linterna: a === 'linterna', cuerdas: x.cuerdas + +(a === 'cuerda'), pistas: x.pistas + (a === 'pista' ? 2 : 0) });
/** Lo que Canche se gana y se puede poner. `en`: campamento. */
export const PRENDAS = [['panuelo', 2], ['gorro', 5], ['lentes', 9], ['capa', 14], ['sombrero', 20], ['flores', 27], ['casco', 36], ['corona', 48]] as const;
export type Prenda = (typeof PRENDAS)[number][0];
export const proxima = (mejor: number) => PRENDAS.find(([, en]) => en > mejor) ?? null;
/** Anota una partida: el mejor campamento, lo que ya salió y la prenda nueva, que se estrena sola. */
export function anotar(m: Marca, camp: number, aciertos: number, vistas: string[]): Marca {
  const gano = [...PRENDAS].reverse().find(([, en]) => en > m.mejor && en <= camp);
  return { mejor: Math.max(m.mejor, camp), veces: m.veces + 1, aciertos: m.aciertos + aciertos, vistas: [...m.vistas, ...vistas].slice(-VISTAS), puesto: gano ? gano[0] : m.puesto, trabas: camp > m.mejor ? 0 : m.trabas + 1 };
}
