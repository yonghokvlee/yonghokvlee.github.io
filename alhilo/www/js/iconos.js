// Iconos de Tabler (MIT): github.com/tabler/tabler-icons. Los de calcular y mezcla son propios.
const P = {
  calcular: 'M3 20h18M3 14h18M3 8h18M9 8v6M16 8v6M6 14v6M12 14v6M18 14v6M3 8v12M21 8v12M3 4h18',
  mezcla: 'M4 7a8 4 0 1 0 16 0a8 4 0 1 0 -16 0M4 7c0 .664 .088 1.324 .263 1.965l2.737 10.035c.5 1.5 2.239 2 5 2s4.5 -.5 5 -2c.333 -1 1.246 -4.345 2.737 -10.035a7.45 7.45 0 0 0 .263 -1.965',
  lista: 'M9.615 20h-2.615a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8M14 19l2 2l4 -4M9 8h4M9 12h2',
  ajustes: 'M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 6l8 0M16 6l4 0M6 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 12l2 0M10 12l10 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M4 18l11 0M19 18l1 0',
  seguir: 'M9 6l6 6l-6 6', atras: 'M15 6l-6 6l6 6', abajo: 'M6 9l6 6l6 -6',
  mas: 'M12 5l0 14M5 12l14 0', menos: 'M5 12l14 0', cerrar: 'M18 6l-12 12M6 6l12 12', sigue: 'M9 6l6 6l-6 6', visto: 'M5 12l5 5l10 -10',
  enviar: 'M3 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M15 6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M8.7 10.7l6.6 -3.4M8.7 13.3l6.6 3.4',
  borrar: 'M4 7l16 0M10 11l0 6M14 11l0 6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3',
};
export const icono = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
