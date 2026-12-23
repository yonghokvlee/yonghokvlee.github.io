import type { Juego } from './logic/juego';

/** Las reglas de cada juego, en tres pasos. Salen al empezar por primera vez y en la ayuda. */
export const REGLAS: Record<Exclude<Juego, 'reto' | 'prueba' | 'viaje'>, string[]> = {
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
  trivia: ['Contestá y avanzá por los 22 departamentos.', 'Si fallás una, vuelve a salir al final.', 'Cada tres viajes ganás una postal.'],
};
