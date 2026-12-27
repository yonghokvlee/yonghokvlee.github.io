export type Idioma = 'es' | 'en' | 'ko';
/** Los temas de la guía de estudio de la prueba teórica. El examen saca un número fijo de preguntas de cada uno. */
export type Bloque = 'via' | 'vertical' | 'horizontal' | 'deberes' | 'transito' | 'seguridad' | 'riesgo' | 'vehiculo' | 'moto' | 'equipo' | 'revision' | 'carga' | 'pasajeros';
/** Marca pintada en la calle que se enseña con la pregunta. */
export type Raya = 'amarilla' | 'amarillaD' | 'doble' | 'dobleD' | 'mixta' | 'mixtaD' | 'chevron' | 'blanca' | 'blancaD' | 'alto' | 'cebra' | 'rojo' | 'azul' | 'cruce' | 'flecha';
export type Licencia = 'C' | 'M' | 'B' | 'A';
/** [pregunta, opciones (la primera es la correcta), explicación] */
export type Texto = [string, string[], string];
export type Textos = Record<Idioma, Texto>;
export type Escrita = { id: string; t: Bloque; a: string; lic?: Licencia[]; img?: string; raya?: Raya } & Textos;
export type Brazo = 'N' | 'S' | 'E' | 'O';
export type ClaseAuto = 'carro' | 'bus' | 'pickup' | 'moto' | 'bici' | 'ambulancia' | 'peaton' | 'tuctuc' | 'jeep';
export type Auto = { id: 'A' | 'B' | 'C'; k: ClaseAuto; de: Brazo; a: Brazo; color?: string };
export type Poste = { b: Brazo; s: 'alto' | 'ceda' | 'rojo' | 'verde' | 'rojoInt' | 'amarilloInt' };
export type Escena = { autos: Auto[]; postes?: Poste[]; glorieta?: true; tierra?: 'NS' | 'EO'; angosta?: 'NS' | 'EO'; ancha?: 'NS' | 'EO'; privado?: Brazo; agente?: true; nombres?: Partial<Record<'NS' | 'EO', Record<Idioma, string>>>; fija?: true };
export type Cruce = { id: string; t: Bloque; a: string; escena: Escena; orden: ('A' | 'B' | 'C')[] } & Record<Idioma, [string, string]>;
export type Velo = { id: string; t: Bloque; a: string; r: number } & Record<Idioma, [string, string]>;
export type Lugar = 'libre' | 'hidrante' | 'esquina' | 'bus' | 'cebra' | 'rampa' | 'roja' | 'entrada';
export type Calle = { id: string; t: Bloque; a: string; lugares: Lugar[]; } & Record<Idioma, [string, string]>;
/** Lo que se ve en pantalla. `ok` es el índice de la opción correcta después de revolver. */
export type Item = { id: string; t: Bloque; a: string; lic?: Licencia[] } & (
  | { f: 'texto'; img?: string; raya?: Raya; txt: Textos }
  | { f: 'senal'; senal: string; otras: string[] }
  | { f: 'cruce'; c: Cruce }
  | { f: 'velo'; v: Velo }
  | { f: 'calle'; k: Calle }
);
