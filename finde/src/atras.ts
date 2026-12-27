import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
/** Si recargaron la página con algo abierto, los pasos de antes siguen en el historial: se cuentan para quitarlos. */
const pendientes = () => (Platform.OS === 'web' ? (window.history.state as { finde?: number } | null)?.finde ?? 0 : 0);
const ESPERA = 800; // si el navegador no contesta, no se queda trabado
/** «Atrás» cierra lo último que se abrió antes de salir de la app. En Android llega como botón (las hojas lo atienden solas); en el navegador hay que dejar un paso en el historial por cada cosa abierta. */
export function useAtras(abiertas: (false | (() => void))[]) {
  const pila = abiertas.filter((x): x is () => void => !!x), n = pila.length, ultima = useRef<(() => void) | undefined>(undefined), cuantas = useRef(n), pasos = useRef(pendientes()), quitando = useRef<ReturnType<typeof setTimeout> | null>(null);
  ultima.current = pila[n - 1]; cuantas.current = n;
  /** Iguala el historial con lo que está abierto. Quitar pasos tarda: mientras tanto no se toca nada, o al tocar rápido se saldría de la app. */
  const igualar = useRef(() => {
    if (quitando.current) return;
    try {
      for (; pasos.current < cuantas.current; pasos.current++) window.history.pushState({ finde: pasos.current + 1 }, '');
      const sobran = pasos.current - cuantas.current;
      if (sobran > 0) { pasos.current = cuantas.current; quitando.current = setTimeout(listo.current, ESPERA); window.history.go(-sobran); }
    } catch { /* hay páginas que no dejan tocar el historial */ }
  });
  const listo = useRef(() => { if (quitando.current) clearTimeout(quitando.current); quitando.current = null; igualar.current(); });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const ver = () => {
      if (quitando.current) { listo.current(); return; } // este «atrás» lo pedimos al cerrar con el botón de la app
      if (pasos.current) { pasos.current--; ultima.current?.(); }
    };
    window.addEventListener('popstate', ver);
    return () => window.removeEventListener('popstate', ver);
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web') { igualar.current(); return; }
    if (!n) return;
    const a = BackHandler.addEventListener('hardwareBackPress', () => { ultima.current?.(); return true; });
    return () => a.remove();
  }, [n]);
}
