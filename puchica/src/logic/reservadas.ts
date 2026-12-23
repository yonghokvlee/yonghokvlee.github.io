import { PREGUNTAS } from '../data/trivia';
import { conRisa, numeroDe } from './reto';

/** Las preguntas de los retos de esta semana, para no arruinarlos. */
export const reservadas = () => { const hoy = numeroDe(new Date()); return new Set([0, 1, 2, 3, 4, 5, 6].flatMap((k) => conRisa(PREGUNTAS, hoy + k))); };
