import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { anotar, CERO, leerCuenta, toca } from './politica';
import { alCambiar, encender, pantalla, premiado } from './red';

const CLAVE = 'anuncios:v1', abierta = Date.now(), oyen = new Set<() => void>();
let cuenta = CERO, encendido = false;
const diaDe = (f: Date) => Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 86400000);

export async function iniciarAnuncios() {
  if (encendido) return; encendido = true;
  alCambiar(() => oyen.forEach((f) => f()));
  try { cuenta = leerCuenta(await AsyncStorage.getItem(CLAVE)); await encender(); pantalla.cargar(); premiado.cargar(); } catch { /* si falla, el juego sigue igual */ }
}
/** Llamar solo después de una pantalla de resultado. `luego` corre siempre, haya anuncio o no. */
export function entreJuegos(partidas: number, luego: () => void) {
  const ahora = Date.now(), dia = diaDe(new Date());
  if (!toca(cuenta, { partidas, ahora, dia, abierta }) || !pantalla.listo()) { pantalla.cargar(); return luego(); }
  cuenta = anotar(cuenta, ahora, dia); AsyncStorage.setItem(CLAVE, JSON.stringify(cuenta)).catch(() => {});
  pantalla.mostrar().catch(() => false).then(luego);
}
/** El que la persona escoge ver a cambio de algo. Devuelve si ganó el premio. */
export async function verPorPremio(): Promise<boolean> {
  const gano = await premiado.mostrar().catch(() => false);
  // Después de ver uno por gusto, el otro no sale enseguida.
  if (gano) { cuenta = { ...cuenta, ultimo: Date.now() }; AsyncStorage.setItem(CLAVE, JSON.stringify(cuenta)).catch(() => {}); }
  return gano;
}
export function useHayPremio() {
  const [hay, setHay] = useState(premiado.listo);
  useEffect(() => { const f = () => setHay(premiado.listo()); oyen.add(f); f(); premiado.cargar(); return () => { oyen.delete(f); }; }, []);
  return hay;
}
