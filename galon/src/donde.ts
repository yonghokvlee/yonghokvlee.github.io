import * as Location from 'expo-location';
import type { Aqui } from './logica';

/** Ubicación aproximada, solo cuando la persona toca el botón. Se usa para ordenar la lista y no se guarda ni se envía.
 * `High` deja usar también el GPS si no hay red; con el permiso aproximado, Android igual entrega un punto difuso. */
export async function dondeEstoy(): Promise<Aqui | null> {
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return null;
    const x = (await Location.getLastKnownPositionAsync({ maxAge: 10 * 6e4 }).catch(() => null))
      ?? (await Promise.race([Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), new Promise<null>((r) => setTimeout(() => r(null), 12e3))]));
    return x && { lon: x.coords.longitude, lat: x.coords.latitude };
  } catch { return null; }
}
