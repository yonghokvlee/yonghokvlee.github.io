import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
/** Si recargaron la página con algo abierto, los pasos de antes siguen en el historial: se cuentan para quitarlos. */
const pendientes = () => (Platform.OS === 'web' ? (window.history.state as { finde?: number } | null)?.finde ?? 0 : 0);
/** «Atrás» cierra lo último que se abrió antes de salir de la app. En Android llega como botón (las hojas lo atienden solas); en el navegador hay que dejar un paso en el historial por cada cosa abierta. */
export function useAtras(abiertas: (false | (() => void))[]) {
  const pila = abiertas.filter((x): x is () => void => !!x), n = pila.length, ultima = useRef<(() => void) | undefined>(undefined), pasos = useRef(pendientes()), propios = useRef(0);
  ultima.current = pila[n - 1];
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const ver = () => {
      if (propios.current) { propios.current--; return; } // este «atrás» lo pedimos al cerrar con el botón de la app
      if (pasos.current) { pasos.current--; ultima.current?.(); }
    };
    window.addEventListener('popstate', ver);
    return () => window.removeEventListener('popstate', ver);
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web') {
      try {
        for (; pasos.current < n; pasos.current++) window.history.pushState({ finde: pasos.current + 1 }, '');
        if (pasos.current > n) { const sobran = pasos.current - n; pasos.current = n; propios.current++; window.history.go(-sobran); }
      } catch { /* hay páginas que no dejan tocar el historial */ }
      return;
    }
    if (!n) return;
    const a = BackHandler.addEventListener('hardwareBackPress', () => { ultima.current?.(); return true; });
    return () => a.remove();
  }, [n]);
}
