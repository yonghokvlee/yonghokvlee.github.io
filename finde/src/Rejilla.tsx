import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Opciones } from './Tarjeta';
/** Fotos en columnas de distinto alto que terminan parejas. Lo que no tiene foto, o sobraría en la última vuelta, va abajo en renglones: así no quedan huecos. */
export function Rejilla<X>({ lista, dibujar, conFoto, fija }: { lista: X[]; dibujar: (x: X, o: Opciones) => ReactNode; conFoto: (x: X) => boolean; /** Siempre dos columnas, con foto o sin ella. */ fija?: boolean }) {
  const { width, fontScale } = useWindowDimensions(), n = fontScale > 1.3 ? 1 : fija || width < 680 ? 2 : width < 960 ? 3 : 4;
  const fotos = fija ? lista : lista.filter(conFoto), vueltas = n === 1 ? 0 : Math.floor(fotos.length / n), arriba = fotos.slice(0, vueltas * n), resto = lista.filter((x) => !arriba.includes(x));
  // Una foto alta y una baja se turnan; si la última vuelta queda sola, todas miden lo mismo.
  const alto = (c: number, v: number) => (v === vueltas - 1 && vueltas % 2 ? 0.8 : (c + v) % 2 ? 0.8 : 1.08);
  return <View>
    {arriba.length ? <View style={{ flexDirection: 'row', gap: 12 }}>{Array.from({ length: n }, (_, c) => <View key={c} style={{ flex: 1 }}>{arriba.map((x, k) => (k % n === c ? dibujar(x, { forma: 'cuadro', alto: alto(c, Math.floor(k / n)) }) : null))}</View>)}</View> : null}
    {resto.map((x) => dibujar(x, { forma: 'fila' }))}
  </View>;
}
