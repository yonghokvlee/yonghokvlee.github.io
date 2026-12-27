/** Un toque doble no debe apretar lo que acaba de salir en el mismo lugar: por un momento la pantalla no recibe toques. */
let calma: (ms: number) => void = () => {};
export const alCalmar = (f: (ms: number) => void) => { calma = f; };
export const calmar = (ms = 350) => calma(ms);
