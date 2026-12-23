import type { Datos } from '../guardado';

export type Calcomania = { id: string; nombre: string; como: string; ya: (d: Datos) => boolean };
export const CALCOMANIAS: Calcomania[] = [
  { id: 'llanta', nombre: 'Primer viaje', como: 'Terminá una partida', ya: (d) => d.partidas >= 1 },
  { id: 'antifaz', nombre: 'Se peló', como: 'Que un impostor se escape', ya: (d) => d.escapes >= 1 },
  { id: 'lupa', nombre: 'Ojo de águila', como: 'Atrapen a 3 impostores', ya: (d) => d.atrapados >= 3 },
  { id: 'corona', nombre: 'Rey de la ruta', como: 'Que alguien llegue a 10 puntos', ya: (d) => d.viajes >= 1 },
  { id: 'rayo', nombre: 'Ronda loca', como: 'Jueguen 3 rondas sorpresa', ya: (d) => d.locas >= 3 },
  { id: 'cohete', nombre: 'Cohetillo', como: 'Adiviná 8 en un turno', ya: (d) => d.mejorFrente >= 8 },
  { id: 'elote', nombre: 'Buen diente', como: 'Adivinen 50 palabras', ya: (d) => d.cabales >= 50 },
  { id: 'quetzal', nombre: 'Vuelo alto', como: 'Sacá 8 de 10 en la trivia', ya: (d) => d.mejor >= 8 },
  { id: 'volcan', nombre: 'Tajumulco', como: 'Sacá 10 de 10 en la trivia', ya: (d) => d.mejor >= 10 },
  { id: 'sol', nombre: 'Madrugador', como: 'Completá un reto del día', ya: (d) => d.retos >= 1 },
  { id: 'barrilete', nombre: 'Agarró viento', como: 'Racha de 3 retos', ya: (d) => d.rachaMax >= 3 },
  { id: 'marimba', nombre: 'Pura marimba', como: 'Racha de 10 retos', ya: (d) => d.rachaMax >= 10 },
];
export const ganadas = (d: Datos) => CALCOMANIAS.filter((c) => c.ya(d));
