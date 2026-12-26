import * as Location from 'expo-location';
import type { Aqui } from './logica';

/** Ubicación aproximada, solo cuando la persona toca el botón. Se usa para ordenar la lista y no se guarda ni se envía.
 * `High` deja usar también el GPS si no hay red; con el permiso aproximado, Android igual entrega un punto difuso. */
export async function dondeEstoy(): Promise<Aqui | null> {
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return null;
    // Recién encendida la ubicación, el teléfono puede contestar «no sé»: se vuelve a preguntar hasta que pasen 15 segundos
    const fin = Date.now() + 15e3, guardada = () => Location.getLastKnownPositionAsync({ maxAge: 10 * 6e4 }).catch(() => null);
    let x = await guardada();
    while (!x && Date.now() < fin) {
      x = await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), fin - Date.now()))]);
      if (!x) { await new Promise((r) => setTimeout(r, 1000)); x = await guardada(); }
    }
    return x && { lon: x.coords.longitude, lat: x.coords.latitude };
  } catch { return null; }
}
