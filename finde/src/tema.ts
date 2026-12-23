import { FIGURAS, type Dibujo } from './figuras.ts';
import type { Categoria, Evento } from './logica.ts';
/** Papel de china: los colores de los barriletes de Sumpango y Santiago. Cada día usa uno de fondo; el amarillo es solo para el botón principal y los recortes. */
export const C = { rosa: '#B8245F', jade: '#0B6B5E', papaya: '#BD4317', azul: '#1D5799', amarillo: '#FFC12E', blanco: '#FFFFFF', tinta: '#1E1B2E', gris: '#5F5B6E', linea: '#DFDCE5', niebla: '#F4F2F6' };
export const PAPEL = [C.rosa, C.jade, C.papaya, C.azul, C.amarillo];
const FONDOS = [C.jade, C.rosa, C.azul, C.papaya];
/** El color del día: cambia a diario, y al tocar otro día se nota. */
export const fondoDe = (fecha: string) => FONDOS[Math.floor(Date.parse(fecha) / 864e5) % FONDOS.length];
export const F = { texto: 'Archivo', medio: 'ArchivoSemi', fuerte: 'ArchivoBold' };
/** Figura que representa cada tipo de plan cuando el evento no trae la suya. */
export const FIGURA_DE: Record<Categoria, Dibujo> = { taller: 'pintura', navidad: 'pino', museo: 'museo', luces: 'estrella', aire: 'arbol', bazar: 'regalo', parque: 'juegos' };
export const dibujoDe = (e: Pick<Evento, 'categoria' | 'figura'>): Dibujo => (e.figura && e.figura in FIGURAS ? (e.figura as Dibujo) : FIGURA_DE[e.categoria]);
