import { Linking } from 'react-native';
/** Amanecer en la cumbre: verde petróleo de noche, horizonte durazno y un solo amarillo maíz para lo que se toca. El resto es papel blanco y tinta. */
export const C = { noche: '#0D3B45', alba: '#5E9492', horizonte: '#F5C795', nube: '#FFFFFF', tinta: '#10262B', gris: '#4B5D61', linea: '#CCD6D6', maiz: '#FFC63A', lava: '#E4572E', pino: '#0B2E2B', bien: '#1B6B3A', bienF: '#E3F3E7', mal: '#A32018', malF: '#FBE7E4', hoja: '#FFFFFF' };
/** Barlow nació de los rótulos de carretera; la versión angosta sirve para alturas y títulos, como los letreros de un sendero. */
export const F = { t: 'Bar', m: 'BarM', g: 'BarG' };
export const TIENDA = 'https://play.google.com/store/apps/details?id=com.yonghokvlee.satis';
/** Correo público para reportar errores. Vacío: el botón no sale. Antes abría GitHub, en inglés y con cuenta, y nadie pudo reportar nada. */
export const CORREO: string = '';
/** La única fuente oficial de carreras, pruebas y fechas. */
export const abrirSun = () => { Linking.openURL('https://sun.usac.edu.gt').catch(() => {}); };
