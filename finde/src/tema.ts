import type { Categoria } from './logica';
/** Dos tintes con historia en Guatemala: añil y grana (cochinilla). Todo lo demás es blanco y grises del mismo añil. */
export const C = { anil: '#22305F', grana: '#A81F3D', blanco: '#FFFFFF', tinta: '#161D33', gris: '#555E78', linea: '#DADEE8', niebla: '#F1F3F8' };
export const F = { texto: 'Archivo', medio: 'ArchivoSemi', fuerte: 'ArchivoBold' };
/** Figuras de punto de cruz, 11 x 11. Se escribe la mitad izquierda; la derecha es su espejo. Dibujos propios y genéricos. */
export const FIGURAS: Record<Categoria, string[]> = {
  navidad: ['.....#', '.....#', '....##', '...###', '....##', '...###', '..####', '...###', '..####', '.#####', '.....#'],
  museo: ['...###', '...#.#', '...###', '..####', '..##.#', '..####', '.#####', '.####.', '.####.', '#####.', '#####.'],
  luces: ['.....#', '#....#', '.#...#', '..#..#', '...###', '######', '...###', '..#..#', '.#...#', '#....#', '.....#'],
  taller: ['.....#', '....#.', '...#.#', '..#.#.', '.#.#.#', '#.#.##', '.#.#.#', '..#.#.', '...#.#', '....#.', '.....#'],
  aire: ['...###', '..####', '.#####', '.##.##', '.#####', '..##.#', '.....#', '....##', '.....#', '....##', '..####'],
  parque: ['.....#', '....##', '...#.#', '..#..#', '.#####', '..#..#', '...#.#', '....##', '.....#', '....#.', '.....#'],
  bazar: ['...###', '..#...', '.#....', '.#....', '######', '#.#.#.', '######', '.#.#.#', '.#####', '..#.#.', '..####'],
};
