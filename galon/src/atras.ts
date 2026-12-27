import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

// En la web, cada pantalla abierta es una entrada del historial; `propias` cuenta las que cerró la app y no el botón Atrás
const pila: { cerrar: () => void }[] = [];
let propias = 0;
if (Platform.OS === 'web' && typeof window !== 'undefined') window.addEventListener('popstate', () => { if (propias) propias--; else pila.pop()?.cerrar(); });
/** Mientras esté activo, Atrás hace esto en lugar de salir de la app. */
export function useAtras(activo: boolean, cerrar: () => void) {
  const f = useRef(cerrar);
  useEffect(() => { f.current = cerrar; });
  useEffect(() => {
    if (!activo) return;
    if (Platform.OS !== 'web') { const s = BackHandler.addEventListener('hardwareBackPress', () => { f.current(); return true; }); return () => s.remove(); }
    const yo = { cerrar: () => f.current() };
    pila.push(yo); window.history.pushState(null, '');
    return () => { const i = pila.indexOf(yo); if (i >= 0) { pila.splice(i, 1); propias++; window.history.back(); } };
  }, [activo]);
}
