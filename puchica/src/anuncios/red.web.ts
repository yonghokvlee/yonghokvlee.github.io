// En la web no hay anuncios. Las pruebas ponen `__anuncios` para revisar dónde saldrían.
type Falso = { vistos: string[]; premio: boolean };
const falso = () => (globalThis as { __anuncios?: Falso }).__anuncios;
const uno = (cual: string) => ({ cargar: () => {}, listo: () => !!falso(), mostrar: async () => { const f = falso(); if (!f) return false; f.vistos.push(cual); return cual === 'pantalla' || f.premio; } });
export const alCambiar = (_: () => void) => {};
export const pantalla = uno('pantalla'), premiado = uno('premiado');
export async function encender() {}
