/** Dos colores de la casa: el amarillo de la portada y el vino de adentro. Los demás solo pintan camionetas y a Chepe. */
export const C = {
  sol: '#FFC61A', tinta: '#1C1512', crema: '#FFF6E0', arena: '#F1DFB6', cafe: '#5C4A3A',
  rojo: '#C8201A', verde: '#005A3F', azul: '#17479E', blanco: '#FFFFFF', letrero: '#17120F',
  vino: '#57111B', hondo: '#3D0A12', raya: '#CDB98C', cuadro: '#D8C394', sombra: '#F7E9C6', luz: '#FFDF78', cerro: '#F2AD0C', loma: '#E39A0A', milpa: '#C97F0A',
};
/** Hilos de los bultos y los papelitos: apagados, para que el amarillo del premio sea lo que brilla. */
export const HILOS = ['#B3261E', '#24427C', '#D4577F', '#2F7D55', '#DD8A22', '#2C8C99'];
export const F = { grande: 'BowlbyOne', texto: 'Barlow', medio: 'BarlowSemi', fuerte: 'BarlowBold' };
/** Las letras de arriba no traen coreano: un texto con hangul usa estas. */
export const COREANA: Record<string, string> = { BowlbyOne: 'CoreanoFuerte', Barlow: 'CoreanoTexto', BarlowSemi: 'CoreanoFuerte', BarlowBold: 'CoreanoFuerte' };
export type Ruta = 'parrilla' | 'impostor' | 'frente' | 'trivia';
export const RUTAS: Record<Ruta, { color: string; nombre: string; destino: string; lema: string }> = {
  trivia: { color: C.azul, nombre: '¿Qué tan chapín?', destino: 'A ver, pues', lema: 'Solo o en grupo' },
  parrilla: { color: '#7A3B12', nombre: 'La Parrilla', destino: 'Todo cabe', lema: 'Para jugar solo' },
  impostor: { color: C.rojo, nombre: 'El Impostor', destino: 'Alguien miente', lema: '3 a 12 jugadores' },
  frente: { color: C.verde, nombre: 'En la Frente', destino: 'Pura mímica', lema: '2 o más jugadores' },
};

/** Acompaña cada resultado que se manda, para que quien lo recibe pueda bajar la app. */
export const TIENDA = 'https://play.google.com/store/apps/details?id=com.yonghokvlee.puchica';
