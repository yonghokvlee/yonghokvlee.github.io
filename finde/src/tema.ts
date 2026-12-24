import { FOTOS, type Foto } from './fotos';
import type { Categoria, Evento } from './logica.ts';
/** Fondo blanco, verde de monte para lo que se toca y salvia para la portada. El color lo ponen las fotos. */
export const C = { verde: '#20382C', salvia: '#DFE6DA', hoja: '#EDF1EA', blanco: '#FFFFFF', tinta: '#1D1D1B', gris: '#5A5C57', linea: '#E3E6DF' };
export const F = { texto: 'Instrument', medio: 'InstrumentMedio', fuerte: 'InstrumentSemi' };
/** Foto para cada tipo de plan cuando el evento no trae la suya. */
const FOTO_DE: Record<Categoria, Foto> = { taller: 'pintura', navidad: 'esfera', museo: 'museo', luces: 'luces', aire: 'arbol', bazar: 'bazar', parque: 'juegos' };
export const fotoDe = (e: Pick<Evento, 'categoria' | 'foto'>): Foto => (e.foto && e.foto in FOTOS ? (e.foto as Foto) : FOTO_DE[e.categoria]);
