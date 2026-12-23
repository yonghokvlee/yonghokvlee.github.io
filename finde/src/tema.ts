import type { Categoria } from './logica';
export const C = { azul: '#1746A2', noche: '#0E2A66', cielo: '#E9F0FB', rosa: '#E0246C', jade: '#0B8A6A', blanco: '#FFFFFF', tinta: '#14203A', gris: '#55617A', linea: '#C9D6F0', sol: '#FFD23F', coral: '#D93A2B', verde: '#0B7A4B' };
export const F = { texto: 'Baloo', medio: 'BalooSemi', fuerte: 'BalooBold' };
/** Color y dibujo (24 x 24) por tipo de plan. Dibujos propios: nunca fotos ni afiches de terceros. */
export const CAT: Record<Categoria, { color: string; d: string }> = {
  taller: { color: '#D93A2B', d: 'M4 20 L15 9 M13 5 l6 6 M16 3 l5 5 l-3 3 l-5 -5 Z M5 5 v4 M3 7 h4' },
  navidad: { color: '#0B7A4B', d: 'M12 3 L6 11 h3 L4 18 h16 L15 11 h3 Z M12 18 v3' },
  museo: { color: '#7A3E9D', d: 'M3 9 L12 4 l9 5 Z M5 9 v9 M10 9 v9 M14 9 v9 M19 9 v9 M3 20 h18' },
  luces: { color: '#B45309', d: 'M9 17 h6 M10 20.5 h4 M9 17 c0 -3 -3.5 -4 -3.5 -8 a6.5 6.5 0 0 1 13 0 c0 4 -3.5 5 -3.5 8' },
  aire: { color: '#0F766E', d: 'M12 14 a5 5 0 1 1 .1 0 M12 14 v7 M8 21 h8 M12 18 l3 -2' },
  parque: { color: '#2F7D1E', d: 'M4 20 L9 6 h6 l5 14 M9 6 v6 M15 6 v6 M7 12 h10 M12 6 v-2' },
  bazar: { color: '#1746A2', d: 'M4 9 h16 l-2 -5 H6 Z M5 9 v11 h14 V9 M10 20 v-6 h4 v6' },
};
