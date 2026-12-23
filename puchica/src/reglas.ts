import type { Juego } from './logic/ruta';

/** Las reglas de cada juego, en tres pasos. Salen al empezar por primera vez y en la ayuda. */
export const REGLAS: Record<Exclude<Juego, 'reto' | 'prueba'>, string[]> = {
  parrilla: [
    'Poné los bultos en la parrilla de la camioneta.',
    'Fila o columna llena, se vacía y te da puntos.',
    'Si ya no cabe nada, se acaba el viaje.',
  ],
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
  trivia: ['Son diez preguntas de Guate. En grupo, respondan entre todos.', 'Tenés 20 segundos para cada una.', 'Al final, compartí tu resultado.'],
};
