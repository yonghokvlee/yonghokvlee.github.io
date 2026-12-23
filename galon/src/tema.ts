import type { Nivel } from './logica';
/** Dos colores propios: el negro verdoso de la bomba y el ámbar de sus números. Verde y rojo solo aparecen para decir barato o caro. */
export const C = { noche: '#101C19', ambar: '#FFB81C', papel: '#F6F7F4', tinta: '#101C19', gris: '#55625D', linea: '#CDD3CD', blanco: '#FFFFFF', bajo: '#0A6B4B', alto: '#B3301B', tenue: '#9FB0A9', bajoClaro: '#6FDCA8', altoClaro: '#FF9C86', sombra: '#1C2C27' };
export const F = { medio: 'BarlowC', fuerte: 'BarlowCB', bomba: 'DSEG7' };
export const NIVEL: Record<Nivel, { fondo: string; texto: string }> = {
  bueno: { fondo: C.bajo, texto: C.blanco },
  normal: { fondo: '#DCE1DB', texto: C.tinta },
  algo: { fondo: C.ambar, texto: C.tinta },
  caro: { fondo: C.alto, texto: C.blanco },
};
/** Margen lateral único para toda la app. */
export const M = 20;
