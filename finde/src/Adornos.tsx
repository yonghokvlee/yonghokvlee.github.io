import Svg, { Path, Rect } from 'react-native-svg';
import { View } from 'react-native';
import { C } from './tema';
/** Franja de tejido: rombos y zigzag como en un huipil. Dibujo propio y genérico, sin copiar el diseño de una comunidad. */
export function Tejido({ alto = 18 }: { alto?: number }) {
  const n = 40, w = 24;
  return <View style={{ height: alto, overflow: 'hidden', backgroundColor: C.rosa }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
    <Svg width={n * w} height={alto} viewBox={`0 0 ${n * w} 18`} preserveAspectRatio="xMinYMid slice">
      {Array.from({ length: n }, (_, i) => <Path key={i} d={`M${i * w + 12} 2 l8 7 l-8 7 l-8 -7 Z`} fill={[C.sol, C.blanco, C.jade, C.sol, C.azul][i % 5]} />)}
      {Array.from({ length: n }, (_, i) => <Path key={`c${i}`} d={`M${i * w + 12} 6 l3.5 3 l-3.5 3 l-3.5 -3 Z`} fill={C.rosa} />)}
      <Rect x={0} y={0} width={n * w} height={1.5} fill={C.sol} /><Rect x={0} y={16.5} width={n * w} height={1.5} fill={C.sol} />
    </Svg>
  </View>;
}
