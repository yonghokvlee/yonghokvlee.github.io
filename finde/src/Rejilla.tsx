import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Opciones } from './Tarjeta';
const ALTOS = [1, 0.8, 0.88, 1.08];
/** Fotos en columnas de distinto alto. Con un solo plan se usa un renglón, para no dejar un hueco. */
export function Rejilla<X>({ lista, dibujar, fija }: { lista: X[]; dibujar: (x: X, o: Opciones) => ReactNode; /** Siempre dos columnas. */ fija?: boolean }) {
  const { width, fontScale } = useWindowDimensions(), n = fontScale > 1.3 ? 1 : fija || width < 680 ? 2 : width < 960 ? 3 : 4;
  if (lista.length === 1 || n === 1) return <View>{lista.map((x) => dibujar(x, { forma: 'fila' }))}</View>;
  return <View style={{ flexDirection: 'row', gap: 12 }}>{Array.from({ length: n }, (_, c) => <View key={c} style={{ flex: 1 }}>{lista.map((x, k) => (k % n === c ? dibujar(x, { forma: 'cuadro', alto: lista.length <= n ? 0.8 : ALTOS[(c + Math.floor(k / n) * 3) % 4] }) : null))}</View>)}</View>;
}
