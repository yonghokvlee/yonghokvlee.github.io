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
  { id: 'canasto', nombre: 'Todos caben', como: 'Subí a 150 personas a su camioneta', meta: 150, va: (d) => d.gente },
  { id: 'mapa', nombre: 'Interamericana', como: 'Pasá el nivel 10 de ¡Suban, suban!', meta: 10, va: (d) => d.nivel },
  { id: 'mecate', nombre: 'Cliente fijo', como: 'Hacé 7 rompecabezas del día', meta: 7, va: (d) => d.diarios },
  { id: 'redondo', nombre: 'Redondito', como: 'Completá 3 días redondos', meta: 3, va: (d) => d.redondos },
  { id: 'postal', nombre: 'Postalero', como: 'Ganá 4 postales', meta: 4, va: (d) => Math.floor(d.vuelta / 3) },
  { id: 'reloj', nombre: 'Puntualito', como: 'Completá 14 retos del día', meta: 14, va: (d) => d.retos },
  { id: 'maleta', nombre: 'Hora pico', como: 'Subí a 1000 personas a su camioneta', meta: 1000, va: (d) => d.gente },
  { id: 'niebla', nombre: 'Los Encuentros', como: 'Pasá el nivel 40 de ¡Suban, suban!', meta: 40, va: (d) => d.nivel },
  { id: 'cadena', nombre: 'Brocha de planta', como: 'Hacé 20 rompecabezas del día', meta: 20, va: (d) => d.diarios },
  { id: 'luna', nombre: 'Un mes entero', como: 'Racha de 30 días jugando', meta: 30, va: (d) => d.rachaMax },
  { id: 'medalla', nombre: 'Día tras día', como: 'Completá 15 días redondos', meta: 15, va: (d) => d.redondos },
  { id: 'pais', nombre: 'Guate entera', como: 'Ganá las 22 postales', meta: 22, va: (d) => Math.floor(d.vuelta / 3) },
];
export const ganada = (c: Calcomania, d: Datos) => c.va(d) >= c.meta;
export const ganadas = (d: Datos) => CALCOMANIAS.filter((c) => ganada(c, d));
/** La que está más cerca de completarse. */
export const proxima = (d: Datos): Calcomania | undefined => CALCOMANIAS.filter((c) => !ganada(c, d)).sort((a, b) => b.va(d) / b.meta - a.va(d) / a.meta)[0];
