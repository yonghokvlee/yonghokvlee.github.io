import type { Nivel } from './logica';
export const C = { noche: '#0F2E2A', verde: '#0B6E4F', crema: '#FFF8E8', blanco: '#FFFFFF', tinta: '#15231F', gris: '#52625C', linea: '#E2D8BE', ambar: '#FFC629', rojo: '#B8321C', azul: '#23577A' };
export const F = { medio: 'BarlowC', fuerte: 'BarlowCB' };
export const NIVEL: Record<Nivel, { fondo: string; texto: string; cara: string }> = {
  bueno: { fondo: '#0B6E4F', texto: '#FFFFFF', cara: 'M8 15 q4 4 8 0' },
  normal: { fondo: C.azul, texto: '#FFFFFF', cara: 'M8 16 h8' },
  algo: { fondo: '#FFC629', texto: '#15231F', cara: 'M8 16.5 q4 -2 8 0' },
  caro: { fondo: '#B8321C', texto: '#FFFFFF', cara: 'M8 17 q4 -4 8 0' },
};
