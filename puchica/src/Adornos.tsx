import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { pideCalma } from './quieto';
import { C, HILOS } from './tema';

/** Faja de rombos, la misma que lleva pintada la frente de la camioneta. Rombos y picos salen de GeoPattern (ver LICENCIAS.md). */
export function Faja({ fondo = C.vino, a = C.sol, b = C.crema, alto = 28 }: { fondo?: string; a?: string; b?: string; alto?: number }) {
  const w = alto * 0.8, id = `faja${fondo}${a}${alto}`.replace(/\W/g, '');
  return <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: alto, alignSelf: 'stretch', overflow: 'hidden' }}><Svg width="100%" height={alto}>
    <Defs><Pattern id={id} width={w * 2} height={alto} patternUnits="userSpaceOnUse">
      <Path d={`M${w / 2} ${alto * 0.18} L${w * 0.9} ${alto / 2} L${w / 2} ${alto * 0.82} L${w * 0.1} ${alto / 2} Z`} fill={a} />
      <Path d={`M${w * 1.5} ${alto * 0.32} L${w * 1.72} ${alto / 2} L${w * 1.5} ${alto * 0.68} L${w * 1.28} ${alto / 2} Z`} fill={b} />
    </Pattern></Defs>
    <Rect width="100%" height={alto} fill={fondo} /><Rect width="100%" height={alto} fill={`url(#${id})`} />
  </Svg></View>;
}

const PAPEL = [C.sol, C.crema, HILOS[2], HILOS[5], HILOS[4]], azar = (a: number, b: number) => a + Math.random() * (b - a);
/** Papelitos de fiesta: suben de golpe y caen despacio. El movimiento es el de react-native-confetti-cannon (ver LICENCIAS.md). */
export function Papelitos({ cuantos = 36 }: { cuantos?: number }) {
  const { width, height } = useWindowDimensions(), [x] = useState(() => new Animated.Value(0)), [fin, setFin] = useState(false);
  const [piezas] = useState(() => Array.from({ length: cuantos }, (_, i) => ({ c: PAPEL[i % PAPEL.length], x: Math.random(), y: azar(0.55, 1), va: azar(0.2, 1), g: azar(0.3, 1), w: azar(7, 12), h: azar(9, 16) })));
  useEffect(() => {
    if (pideCalma()) return setFin(true);
    const a = Animated.sequence([Animated.timing(x, { toValue: 1, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }), Animated.timing(x, { toValue: 2, duration: 2600, easing: Easing.quad, useNativeDriver: true })]);
    a.start(({ finished }) => { if (finished) setFin(true); });
    return () => a.stop();
  }, []);
  if (fin) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}>{piezas.map((p, i) => <Animated.View key={i} style={{ position: 'absolute', left: 0, top: 0, width: p.w, height: p.h, backgroundColor: p.c, transform: [
    ...(Platform.OS === 'android' ? [{ perspective: 400 }] : []),
    { translateX: x.interpolate({ inputRange: [0, 1, 1.4, 2], outputRange: [width / 2, p.x * width, p.x * width + p.va * 30, p.x * width - p.va * 30] }) },
    { translateY: x.interpolate({ inputRange: [0, 1, 2], outputRange: [height + 20, height * (1 - p.y), height + 20] }) },
    { rotateX: x.interpolate({ inputRange: [0, 2], outputRange: ['0deg', `${p.g * 1800}deg`] }) }, { rotate: x.interpolate({ inputRange: [0, 2], outputRange: ['0deg', `${p.g * 540}deg`] }) }] }} />)}</View>;
}
