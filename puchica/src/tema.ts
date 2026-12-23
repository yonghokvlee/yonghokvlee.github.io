/** Dos colores de la casa: el amarillo de la portada y el vino de adentro. Los demás solo pintan camionetas y a Chepe. */
export const C = {
  sol: '#FFC61A', tinta: '#1C1512', crema: '#FFF6E0', arena: '#F1DFB6', cafe: '#5C4A3A',
  rojo: '#C8201A', verde: '#005A3F', azul: '#17479E', blanco: '#FFFFFF', letrero: '#17120F',
  vino: '#57111B', hondo: '#3D0A12', raya: '#CDB98C', cuadro: '#D8C394', sombra: '#F7E9C6', luz: '#FFDF78', cerro: '#F2AD0C', loma: '#E39A0A', milpa: '#C97F0A',
};
/** Los colores de la gente y de sus camionetas, y su sombra. */
export const ROPA = ['#D92B1F', '#1F56B5', '#8E63C7', '#149457', '#E8609A', '#F07F13'], ROPA_OSCURA = ['#8E1710', '#123672', '#57388A', '#0A5C35', '#A53566', '#A65205'];
/** Hilos de los tejidos y los papelitos: apagados, para que el amarillo del premio sea lo que brilla. */
export const HILOS = ['#B3261E', '#24427C', '#D4577F', '#2F7D55', '#DD8A22', '#2C8C99'];
export const F = { grande: 'BowlbyOne', texto: 'Barlow', medio: 'BarlowSemi', fuerte: 'BarlowBold' };
/** Las letras de arriba no traen coreano: un texto con hangul usa estas. */
export const COREANA: Record<string, string> = { BowlbyOne: 'CoreanoFuerte', Barlow: 'CoreanoTexto', BarlowSemi: 'CoreanoFuerte', BarlowBold: 'CoreanoFuerte' };
export type Ruta = 'subir' | 'impostor' | 'frente' | 'trivia';
export const RUTAS: Record<Ruta, { color: string; nombre: string; destino: string; lema: string }> = {
  trivia: { color: C.azul, nombre: '¿Qué tan chapín?', destino: 'A ver, pues', lema: 'Trivia' },
  subir: { color: '#7A3B12', nombre: '¡Suban, suban!', destino: 'Cada quien en la suya', lema: 'Rompecabezas' },
  impostor: { color: C.rojo, nombre: 'El Impostor', destino: 'Alguien miente', lema: '¿Quién miente? 3 a 12' },
  frente: { color: C.verde, nombre: 'En la Frente', destino: 'Pura mímica', lema: 'Mímica, 2 o más' },
};

/** Acompaña cada resultado que se manda, para que quien lo recibe pueda bajar la app. */
export const TIENDA = 'https://play.google.com/store/apps/details?id=com.yonghokvlee.puchica';
