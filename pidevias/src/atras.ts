import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
/** Lo que se cierra primero con el botón de atrás: una hoja abierta, una tarjeta, una pantalla de adentro. */
const pila: (() => void)[] = [];
/** En el navegador: cierra lo de encima y dice si había algo. */
export const cerrarEncima = () => { const f = pila.at(-1); f?.(); return !!f; };
export function useAtras(activo: boolean, cerrar: () => void) {
  const f = useRef(cerrar); f.current = cerrar;
  useEffect(() => {
    if (!activo) return; const g = () => f.current();
    if (Platform.OS === 'web') { pila.push(g); return () => { pila.splice(pila.indexOf(g), 1); }; }
    const s = BackHandler.addEventListener('hardwareBackPress', () => { g(); return true; }); return () => s.remove();
  }, [activo]);
}
