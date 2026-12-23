import type { Datos } from '../guardado';
import { META } from './impostor.ts';

export type Calcomania = { id: string; nombre: string; como: string; meta: number; va: (d: Datos) => number };
export const CALCOMANIAS: Calcomania[] = [
  { id: 'llanta', nombre: 'Primer viaje', como: 'Terminá una partida', meta: 1, va: (d) => d.partidas },
  { id: 'antifaz', nombre: 'Se peló', como: 'Que un impostor se escape', meta: 1, va: (d) => d.escapes },
  { id: 'lupa', nombre: 'Ojo de águila', como: 'Atrapen a 3 impostores', meta: 3, va: (d) => d.atrapados },
  { id: 'corona', nombre: 'Rey de la ruta', como: 'Que alguien llegue a {n} puntos', meta: META, va: (d) => (d.viajes ? META : Math.min(META - 1, Math.max(0, ...d.puntos))) },
  { id: 'rayo', nombre: 'Ronda loca', como: 'Jueguen 3 rondas sorpresa', meta: 3, va: (d) => d.locas },
  { id: 'cohete', nombre: 'Cohetillo', como: 'Adiviná 8 en un turno', meta: 8, va: (d) => d.mejorFrente },
  { id: 'elote', nombre: 'Buen diente', como: 'Adivinen 50 palabras', meta: 50, va: (d) => d.cabales },
  { id: 'quetzal', nombre: 'Vuelo alto', como: 'Sacá 8 de 10 en la trivia', meta: 8, va: (d) => d.mejor },
  { id: 'volcan', nombre: 'Tajumulco', como: 'Sacá 10 de 10 en la trivia', meta: 10, va: (d) => d.mejor },
  { id: 'sol', nombre: 'Madrugador', como: 'Completá un reto del día', meta: 1, va: (d) => d.retos },
  { id: 'barrilete', nombre: 'Agarró viento', como: 'Racha de 3 días jugando', meta: 3, va: (d) => d.rachaMax },
  { id: 'marimba', nombre: 'Pura marimba', como: 'Racha de 10 días jugando', meta: 10, va: (d) => d.rachaMax },
  { id: 'canasto', nombre: 'Todo cabe', como: 'Vaciá 100 filas en La Parrilla', meta: 100, va: (d) => d.filas },
  { id: 'mapa', nombre: 'Interamericana', como: 'Llegá a Chimaltenango en un viaje', meta: 700, va: (d) => d.recordViaje },
  { id: 'mecate', nombre: 'Bien amarrado', como: 'Hacé 7 cargas del día', meta: 7, va: (d) => d.cargas },
];
export const ganada = (c: Calcomania, d: Datos) => c.va(d) >= c.meta;
export const ganadas = (d: Datos) => CALCOMANIAS.filter((c) => ganada(c, d));
/** La que está más cerca de completarse. */
export const proxima = (d: Datos): Calcomania | undefined => CALCOMANIAS.filter((c) => !ganada(c, d)).sort((a, b) => b.va(d) / b.meta - a.va(d) / a.meta)[0];
