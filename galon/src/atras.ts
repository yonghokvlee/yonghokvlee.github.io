import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

// En la web hay una sola entrada de más en el historial mientras quede algo abierto. Se ajusta al final de cada cambio, porque retroceder y agregar entradas a la vez sacaba de la app
const pila: { cerrar: () => void }[] = [];
let puesta = false, propia = false, pendiente = false;
const ajustar = () => {
  if (pendiente) return;
  pendiente = true;
  setTimeout(() => { pendiente = false; if (propia) return; if (pila.length && !puesta) { puesta = true; window.history.pushState(null, ''); } else if (!pila.length && puesta) { puesta = false; propia = true; window.history.back(); } }, 0);
};
if (Platform.OS === 'web' && typeof window !== 'undefined') window.addEventListener('popstate', () => { if (propia) propia = false; else { puesta = false; pila.pop()?.cerrar(); } ajustar(); });
/** Mientras esté activo, Atrás hace esto en lugar de salir de la app. */
export function useAtras(activo: boolean, cerrar: () => void) {
  const f = useRef(cerrar);
  useEffect(() => { f.current = cerrar; });
  useEffect(() => {
    if (!activo) return;
    if (Platform.OS !== 'web') { const s = BackHandler.addEventListener('hardwareBackPress', () => { f.current(); return true; }); return () => s.remove(); }
    const yo = { cerrar: () => f.current() };
    pila.push(yo); ajustar();
    return () => { const i = pila.indexOf(yo); if (i >= 0) pila.splice(i, 1); ajustar(); };
  }, [activo]);
}
