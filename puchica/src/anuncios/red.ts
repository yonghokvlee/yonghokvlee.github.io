// Sin red de anuncios: así sale la primera versión. `node scripts/anuncios.mjs encender` pone aquí la de AdMob.
const nada = { cargar: () => {}, listo: () => false, mostrar: async () => false };
export const alCambiar = (_: () => void) => {};
export const pantalla = nada, premiado = nada;
export async function encender() {}
