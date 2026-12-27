// Sin anuncios en la primera versión: la app no lleva ningún SDK. Se encienden cuando pase de 100 usuarios diarios.
// Este es el ÚNICO lugar donde podrá salir uno: cuando la partida ya terminó y la persona toca un botón para seguir.
// Nunca mientras se canta, ni en pausa, ni al abrir, ni entre las tres manos de la feria. Reglas en docs/anuncios.md.
export const ENCENDIDO = false;
export async function alTerminar() { if (!ENCENDIDO) return false; return false; }
