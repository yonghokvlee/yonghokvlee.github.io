import { FIGURAS, type Dibujo } from './figuras.ts';
import type { Categoria, Evento } from './logica.ts';
/** Dos tintes con historia en Guatemala: añil y grana (cochinilla). Todo lo demás es blanco y grises del mismo añil. */
export const C = { anil: '#22305F', grana: '#A81F3D', blanco: '#FFFFFF', tinta: '#161D33', gris: '#555E78', linea: '#DADEE8', niebla: '#F1F3F8' };
export const F = { texto: 'Archivo', medio: 'ArchivoSemi', fuerte: 'ArchivoBold' };
/** Figura que representa cada tipo de plan cuando el evento no trae la suya. */
export const FIGURA_DE: Record<Categoria, Dibujo> = { taller: 'pintura', navidad: 'pino', museo: 'museo', luces: 'estrella', aire: 'arbol', bazar: 'regalo', parque: 'juegos' };
export const dibujoDe = (e: Pick<Evento, 'categoria' | 'figura'>): Dibujo => (e.figura && e.figura in FIGURAS ? (e.figura as Dibujo) : FIGURA_DE[e.categoria]);
