/** [dificultad 1-3, pregunta, correcta, incorrecta, incorrecta, incorrecta, explicación, lectura opcional, figura opcional] */
export type Fila = [1 | 2 | 3, string, string, string, string, string, string, string?, string?];
export type Pregunta = { id: string; m: Materia; t: number; d: 1 | 2 | 3; q: string; ok: string; no: [string, string, string]; x: string; l?: string; /** Dibujo de la pregunta: «tipo dato|dato». */ f?: string };
export type Materia = 'len' | 'mat' | 'fis' | 'qui' | 'bio';
