import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Nivel } from './logica';

const punto = (r: number, g: number) => { const a = (g * Math.PI) / 180; return `${(60 + r * Math.sin(a)).toFixed(1)} ${(60 - r * Math.cos(a)).toFixed(1)}`; };
const MARCAS = Array.from({ length: 13 }, (_, i) => -78 + i * 13);
/** Grados de la aguja: cada veredicto tiene su tramo y dentro de él se mueve con la diferencia por galón. */
const TRAMO: Record<Nivel, [number, number, number, number]> = { bueno: [-1.5, 0.1, -72, -26], normal: [0, 1.5, -10, 10], algo: [0.1, 1.5, 24, 44], caro: [1, 4, 54, 74] };
/** Aguja como la del tanque: a la izquierda barato, a la derecha caro. Arranca en vacío, sube y se pasa un poco, como una de verdad. */
export function Medidor({ dif, nivel, color }: { dif: number; nivel: Nivel; color: string }) {
  const [a, b, x0, x1] = TRAMO[nivel], g = x0 + Math.max(0, Math.min(1, (dif - a) / (b - a))) * (x1 - x0), giro = useRef(new Animated.Value(-78)).current;
  useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((quieto) => { if (vivo) Animated.timing(giro, { toValue: g, duration: quieto ? 0 : 700, easing: Easing.out(Easing.back(1.6)), useNativeDriver: Platform.OS !== 'web' }).start(); });
    return () => { vivo = false; };
  }, [g, giro]);
  // La aguja vive en un cuadrado centrado en el eje, así gira sobre él
  return <View style={{ width: 120, height: 70, marginHorizontal: -4, overflow: 'hidden' }} accessible={false}>
    <Svg width={120} height={70} viewBox="0 0 120 70">{MARCAS.map((x, i) => <Path key={x} d={`M${punto(i % 6 ? (i % 3 ? 50 : 46) : 42, x)} L${punto(55, x)}`} stroke={color} strokeWidth={i % 6 ? 1.6 : 3.4} />)}</Svg>
    <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: 120, height: 120, transform: [{ rotate: giro.interpolate({ inputRange: [-180, 180], outputRange: ['-180deg', '180deg'] }) }] }}>
      <Svg width={120} height={120} viewBox="0 0 120 120"><Path d="M58 68 L59.2 19 H60.8 L62 68 Z" fill={color} /><Path d="M54 60 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" fill={color} /></Svg>
    </Animated.View>
  </View>;
}
