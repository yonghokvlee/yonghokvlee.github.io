import type { Juego } from './logic/juego';

/** Las reglas de los juegos de grupo, en tres pasos. Los que se juegan solo se explican jugando. Salen al empezar por primera vez y en la ayuda. */
export const REGLAS: Record<Extract<Juego, 'impostor' | 'frente'>, string[]> = {
  impostor: [
    'Pasen el teléfono. Todos ven la misma palabra, menos el impostor.',
    'Por turnos, cada quien dice una palabra que tenga que ver.',
    'Al final, señalen a quien creen que miente.',
  ],
  frente: [
    'Ponete el teléfono en la frente, con la pantalla hacia los demás.',
    'Ellos te dan pistas o te lo actúan, sin decir la palabra.',
    '¿Le atinaste? Pantalla hacia el suelo. ¿La pasás? Pantalla hacia el cielo.',
  ],
};
