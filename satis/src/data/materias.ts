import type { Materia } from './tipos.ts';
/** Cada prueba es un volcán de Guatemala. `pesos`: importancia de cada tema en la guía del SUN (Lenguaje 2025, Física 2020); donde la guía no la publica, todos valen igual. */
export const MATERIAS: Record<Materia, { nombre: string; volcan: string; metros: number; color: string; temas: string[]; pesos: number[] }> = {
  len: { nombre: 'Lenguaje', volcan: 'Volcán de Agua', metros: 3760, color: '#1F6FB2', temas: ['Comunicación', 'Lengua y signos', 'Ortografía', 'Gramática y vocabulario', 'Redacción y exposición', 'Comprensión lectora'], pesos: [11, 9, 13, 20, 22, 25] },
  mat: { nombre: 'Matemática', volcan: 'Volcán Acatenango', metros: 3976, color: '#7A3FA0', temas: ['Matemática maya', 'Lógica', 'Conjuntos numéricos', 'Razones y proporciones', 'Polinomios', 'Ecuaciones e inecuaciones', 'Factorización', 'Funciones', 'Geometría', 'Triángulos', 'Estadística y probabilidad'], pesos: Array(11).fill(1) },
  fis: { nombre: 'Física', volcan: 'Volcán de Fuego', metros: 3763, color: '#B8381F', temas: ['Medición', 'Vectores', 'Movimiento en línea recta', 'Movimiento en el plano', 'Caída libre', 'Leyes de Newton', 'Trabajo y energía', 'Impulso y cantidad de movimiento', 'Choques'], pesos: [7, 12, 20, 5, 7, 25, 12, 6, 6] },
  qui: { nombre: 'Química', volcan: 'Volcán de Pacaya', metros: 2552, color: '#8A5A00', temas: ['Conceptos básicos', 'Cálculo y medición', 'La materia', 'Átomo y tabla periódica', 'Enlace químico', 'Estequiometría', 'Nomenclatura', 'Ecuaciones y ácido-base'], pesos: Array(8).fill(1) },
  bio: { nombre: 'Biología', volcan: 'Volcán Atitlán', metros: 3535, color: '#1E7A46', temas: ['Método científico', 'Química de la vida', 'Virus y célula', 'Organización de los seres vivos', 'Cuerpo humano', 'Vida saludable', 'Genética', 'Evolución', 'Ecología'], pesos: Array(9).fill(1) },
};
export const ORDEN: Materia[] = ['len', 'mat', 'fis', 'qui', 'bio'];
/** Pruebas básicas por facultad, Campus Central, ciclo 2027. Puede cambiar en cada ciclo: la app siempre manda a confirmar con el SUN. */
export const CARRERAS: [string, Materia[]][] = [
  ['Agronomía', ['len']], ['Arquitectura', ['len', 'mat']], ['Ciencia Política', ['len', 'mat']], ['Ciencias Económicas', ['mat']], ['Comunicación', ['len', 'mat']], ['Derecho', ['len']], ['Enfermería', ['len', 'bio']], ['Física o Matemática', ['len', 'fis']], ['Historia', ['len']], ['Humanidades', ['len']], ['Ingeniería', ['len', 'fis']], ['Medicina', ['len', 'fis', 'qui', 'mat']], ['Odontología', ['len', 'mat', 'bio', 'qui', 'fis']], ['Psicología', ['len', 'bio', 'mat']], ['Química y Farmacia', ['len', 'mat', 'bio', 'qui', 'fis']], ['Trabajo Social', ['len']], ['Veterinaria', ['len', 'mat', 'qui', 'fis', 'bio']], ['Zootecnia', ['len', 'mat']],
];
