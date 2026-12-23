import Svg, { Path } from 'react-native-svg';
import { View } from 'react-native';
import type { Categoria } from './logica';
import { C, FIGURAS } from './tema';
const punto = (x: number, y: number) => `M${x + 0.08} ${y + 0.08}h.84v.84h-.84Z`;
const entera = (m: string) => m + [...m.slice(0, -1)].reverse().join('');
const trazo = (filas: string[], dx = 0) => filas.flatMap((f, y) => [...f].map((c, x) => (c === '#' ? punto(x + dx, y) : ''))).join('');
const DIBUJO = Object.fromEntries(Object.entries(FIGURAS).map(([k, v]) => [k, trazo(v.map(entera))])) as Record<Categoria, string>;
/** Figura bordada del tipo de plan. Adorno: el texto ya dice lo mismo. */
export const Figura = ({ cual, lado, color }: { cual: Categoria; lado: number; color: string }) => <View aria-hidden importantForAccessibility="no-hide-descendants"><Svg width={lado} height={lado} viewBox="0 0 11 11"><Path d={DIBUJO[cual]} fill={color} /></Svg></View>;
const GRECA = ['#.....#.....', '.#...#...#..', '..#.#...###.', '...#.....#..'], ANCHO = 12, VECES = 40;
const LINEA = Array.from({ length: VECES }, (_, k) => trazo(GRECA, k * ANCHO)).join('');
/** La única franja de color: una greca bordada. Genérica, sin copiar el diseño de una comunidad. */
export function Tejido({ alto = 12 }: { alto?: number }) {
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ height: alto, overflow: 'hidden' }}>
    <Svg width={(ANCHO * VECES * alto) / 4} height={alto} viewBox={`0 0 ${ANCHO * VECES} 4`}><Path d={LINEA} fill={C.grana} /></Svg>
  </View>;
}
