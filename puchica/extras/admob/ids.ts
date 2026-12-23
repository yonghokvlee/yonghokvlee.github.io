/**
 * Los números de AdMob. Mientras sean null salen los anuncios de prueba de Google, que no pagan.
 * Para cobrar: crear la cuenta de AdMob, poner aquí los dos bloques y el número de la app en app.json (androidAppId).
 * Nunca hay que tocar anuncios reales propios: Google cierra la cuenta. Para probar se usan los de prueba.
 */
export const IDS: { pantalla: string | null; premiado: string | null } = { pantalla: null, premiado: null };
