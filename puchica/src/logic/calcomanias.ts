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
  { id: 'mapa', nombre: 'Interamericana', como: 'Llegá a Chimaltenango en un viaje', meta: 1000, va: (d) => d.recordViaje },
  { id: 'mecate', nombre: 'Bien amarrado', como: 'Hacé 7 rompecabezas del día', meta: 7, va: (d) => d.cargas },
  { id: 'redondo', nombre: 'Redondito', como: 'Completá 3 días redondos', meta: 3, va: (d) => d.redondos },
  { id: 'postal', nombre: 'Postalero', como: 'Ganá 4 postales', meta: 4, va: (d) => Math.floor(d.vuelta / 3) },
  { id: 'reloj', nombre: 'Puntualito', como: 'Completá 14 retos del día', meta: 14, va: (d) => d.retos },
  { id: 'maleta', nombre: 'Techo lleno', como: 'Vaciá 400 filas en La Parrilla', meta: 400, va: (d) => d.filas },
  { id: 'niebla', nombre: 'Los Encuentros', como: 'Hacé 2200 puntos en un viaje', meta: 2200, va: (d) => d.recordViaje },
  { id: 'cadena', nombre: 'Cargador', como: 'Hacé 20 rompecabezas del día', meta: 20, va: (d) => d.cargas },
  { id: 'luna', nombre: 'Un mes entero', como: 'Racha de 30 días jugando', meta: 30, va: (d) => d.rachaMax },
  { id: 'medalla', nombre: 'Día tras día', como: 'Completá 15 días redondos', meta: 15, va: (d) => d.redondos },
  { id: 'pais', nombre: 'Guate entera', como: 'Ganá las 22 postales', meta: 22, va: (d) => Math.floor(d.vuelta / 3) },
];
export const ganada = (c: Calcomania, d: Datos) => c.va(d) >= c.meta;
export const ganadas = (d: Datos) => CALCOMANIAS.filter((c) => ganada(c, d));
/** La que está más cerca de completarse. */
export const proxima = (d: Datos): Calcomania | undefined => CALCOMANIAS.filter((c) => !ganada(c, d)).sort((a, b) => b.va(d) / b.meta - a.va(d) / a.meta)[0];
