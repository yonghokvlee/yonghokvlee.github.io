import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
/** Se pregunta una vez al abrir, antes de mostrar nada. */
export const mov = { quieto: false };
export const preguntarMovimiento = () => AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((x) => { mov.quieto = x; });

/** Corre los números hasta el valor, como una bomba despachando. */
export function useCorrido(valor: number) {
  const [v, setV] = useState(mov.quieto ? valor : 0), actual = useRef(v);
  useEffect(() => {
    if (mov.quieto) { setV(valor); return; }
    const de = actual.current, dura = de ? 450 : 1100, t0 = Date.now(); let id = 0;
    const paso = () => { const k = Math.min(1, (Date.now() - t0) / dura), x = k === 1 ? valor : de + (valor - de) * (1 - (1 - k) ** 3); actual.current = x; setV(x); if (k < 1) id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [valor]);
  return v;
}
