import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type StyleProp, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C } from './tema.ts';
import { Canche } from './Volcan.tsx';

/** Con «quitar animaciones» activado en el teléfono, todo llega de una vez. */
let quieto = false;
AccessibilityInfo.isReduceMotionEnabled().then((v) => { quieto = v; }).catch(() => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { quieto = v; });
const nativo = Platform.OS !== 'web';
export const mover = (v: Animated.Value, a: number, ms: number) => { if (quieto) { v.setValue(a); return; } Animated.timing(v, { toValue: a, duration: ms, easing: Easing.out(Easing.cubic), useNativeDriver: nativo }).start(); };

/** Lleva un número de un lugar a otro, cuadro por cuadro, para dibujos que no se pueden animar de otra forma. */
export function andar(de: number, a: number, ms: number, pone: (x: number) => void): () => void {
  if (quieto) { pone(a); return () => {}; }
  let id = 0; const t0 = Date.now(), paso = () => { const t = Math.min(1, (Date.now() - t0) / ms); pone(de + (a - de) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)); if (t < 1) id = requestAnimationFrame(paso); };
  id = requestAnimationFrame(paso); return () => cancelAnimationFrame(id);
}
/** Lo que entra se acomoda desde un poco más abajo (o desde la derecha), en vez de aparecer de golpe. */
export function Entra({ children, lado, style, ms = 200 }: { children: ReactNode; lado?: boolean; style?: StyleProp<ViewStyle>; ms?: number }) {
  const [v] = useState(() => new Animated.Value(quieto ? 1 : 0)); useEffect(() => { mover(v, 1, ms); }, []);
  const d = v.interpolate({ inputRange: [0, 1], outputRange: [lado ? 18 : 12, 0] });
  return <Animated.View testID="entra" style={[style, { opacity: v, transform: [lado ? { translateX: d } : { translateY: d }] }]}>{children}</Animated.View>;
}

const ALTO = 44, PASOS = 12, PERRO = 34;
/** La loma: sube hacia la derecha con un par de descansos. */
const loma = (t: number) => ALTO - 5 - 21 * t - 2.2 * Math.sin(t * 11);
/** El camino de esta subida. Canche avanza con cada acierto y se queda donde está con cada falla; al final llega a la bandera. */
export function Sendero({ v, oscuro }: { v: number; /** Sobre la franja oscura del final. */ oscuro?: boolean }) {
  const [w, setW] = useState(0), [x] = useState(() => new Animated.Value(v)), [salto] = useState(() => new Animated.Value(0)), antes = useRef(v);
  useEffect(() => { if (v === antes.current) return; antes.current = v; mover(x, v, 520); if (!quieto) Animated.sequence([1, 0, 1, 0].map((a) => Animated.timing(salto, { toValue: a, duration: 130, useNativeDriver: nativo }))).start(); }, [v]);
  const largo = Math.max(1, w - PERRO - 14), t = Array.from({ length: PASOS + 1 }, (_, i) => i / PASOS), linea = (n: number) => Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${(PERRO / 2 + largo * n * (i / 24)).toFixed(1)} ${loma(n * (i / 24)).toFixed(1)}`).join(' ');
  return <View testID="sendero" style={{ height: ALTO }} onLayout={(q) => setW(q.nativeEvent.layout.width)}>{w ? <>
    <Svg width={w} height={ALTO} style={{ position: 'absolute' }}><Path d={linea(1)} stroke={oscuro ? '#5F8489' : '#9FB1B3'} strokeWidth={2.4} strokeDasharray="0.5 7" strokeLinecap="round" fill="none" /><Path d={linea(Math.max(0.001, v))} stroke={C.maiz} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d={`M${PERRO / 2 + largo} ${loma(1)} v-15 l11 4 l-11 4`} stroke={oscuro ? C.maiz : C.lava} strokeWidth={2} fill={oscuro ? C.maiz : C.lava} strokeLinejoin="round" /></Svg>
    <Animated.View testID="canche" style={{ position: 'absolute', left: 0, top: -PERRO + 3, width: PERRO, height: PERRO, transform: [{ translateX: x.interpolate({ inputRange: t, outputRange: t.map((k) => largo * k) }) }, { translateY: x.interpolate({ inputRange: t, outputRange: t.map(loma) }) }, { translateY: salto.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) }] }}><Svg width={PERRO} height={PERRO} viewBox="-28 -38 66 40"><Canche /></Svg></Animated.View></> : null}
  </View>;
}
