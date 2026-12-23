import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { FIGURAS, type Dibujo } from './figuras';
import { C, PAPEL } from './tema';

const punto = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
/** Un gajo de papel entre dos radios. */
const gajo = (r1: number, r2: number, a: number, b: number) => `M${punto(r1, a)}L${punto(r2, a)}A${r2} ${r2} 0 0 1 ${punto(r2, b)}L${punto(r1, b)}A${r1} ${r1} 0 0 0 ${punto(r1, a)}Z`;
/** Un anillo de n piezas, repartido en dos colores. */
const anillo = (n: number, pieza: (a: number, b: number) => string) => [0, 1].map((par) => Array.from({ length: n }, (_, k) => (k % 2 === par ? pieza((k * 2 * Math.PI) / n, ((k + 1) * 2 * Math.PI) / n) : '')).join(''));
const medio = (a: number, b: number) => (a + b) / 2;
const CORTES: ((a: number, b: number) => string)[] = [
  (a, b) => `M${punto(46, a)}L${punto(82, medio(a, b))}L${punto(46, b)}Z`, // picos
  (a, b) => `M${punto(48, medio(a, b))}L${punto(65, a + (b - a) * 0.1)}L${punto(82, medio(a, b))}L${punto(65, b - (b - a) * 0.1)}Z`, // rombos
  (a, b) => `M${punto(46, a)}Q${punto(100, medio(a, b))} ${punto(46, b)}Z`, // pétalos
  (a, b) => `M${punto(82, a)}L${punto(50, medio(a, b))}L${punto(82, b)}Z`, // picos hacia adentro
];
const FLECOS = anillo(48, (a, b) => gajo(86, 98, a + 0.012, b - 0.012));
const huella = (x: string) => [...x].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Dibujo recortado en papel. Adorno: el texto ya dice lo mismo. */
export function Figura({ cual, lado, color = C.tinta }: { cual: Dibujo; lado: number; color?: string }) {
  const [v, d] = FIGURAS[cual];
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Svg width={lado} height={lado} viewBox={`0 0 ${v} ${v}`}><Path d={d} fill={color} /></Svg></View>;
}
/** El vuelo: sube, se acomoda y se mece un rato. Quieto si el teléfono pide menos movimiento. */
export function Vuelo({ children, clave, corto }: { children: React.ReactNode; clave: string; corto?: boolean }) {
  const sube = useRef(new Animated.Value(0)).current, mece = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let vivo = true; const nativo = Platform.OS !== 'web'; sube.setValue(0); mece.setValue(0);
    const tramo = (toValue: number, duration: number) => Animated.timing(mece, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: nativo });
    const viento = Animated.sequence([Animated.timing(sube, { toValue: 1, duration: corto ? 420 : 700, easing: Easing.out(Easing.back(1.4)), useNativeDriver: nativo }), Animated.loop(Animated.sequence([tramo(1, 1700), tramo(-1, 3400), tramo(0, 1700)]), { iterations: 5 })]);
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((quieto) => { if (vivo) quieto ? sube.setValue(1) : viento.start(); });
    return () => { vivo = false; viento.stop(); };
  }, [clave]);
  return <Animated.View style={{ transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [corto ? 24 : 70, 0] }) }, { rotate: sube.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '0deg'] }) }, { rotate: mece.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] }) }] }}>{children}</Animated.View>;
}
/** Un barrilete redondo de papel de china, como los de Sumpango. El patrón sale del nombre del plan: cada lugar tiene el suyo. */
export const Barrilete = memo(function Barrilete({ semilla, cual, lado, evitar }: { semilla: string; /** Sin dibujo lleva un signo de pregunta. */ cual?: Dibujo; lado: number; /** Color del fondo: no se usa en el papel. */ evitar?: string }) {
  const h = huella(semilla), n = [8, 10, 12, 16][h % 4], papel = PAPEL.filter((x) => x !== evitar), c = (k: number) => papel[(h + k) % papel.length], chico = lado < 90;
  const [a1, a2] = anillo(n, (a, b) => gajo(44, 84, a, b)), [b1, b2] = anillo(n, CORTES[(h >>> 3) % CORTES.length]), [v, d] = cual ? FIGURAS[cual] : [1, ''], w = chico ? 66 : 54;
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Svg width={lado} height={lado} viewBox="-100 -100 200 200">
    <Path d={FLECOS[0]} fill={c(0)} /><Path d={FLECOS[1]} fill={C.blanco} />
    <Path d={a1} fill={c(1)} /><Path d={a2} fill={c(2)} /><Path d={b1} fill={c(0)} /><Path d={b2} fill={C.amarillo} />
    <Circle r={chico ? 56 : 46} fill={C.blanco} />
    {cual ? <G transform={`translate(${-w / 2} ${-w / 2}) scale(${w / v})`}><Path d={d} fill={C.tinta} /></G> : <><Path d="M-13 -12a13 13 0 1 1 18 12c-4 2 -5 4 -5 9" stroke={C.tinta} strokeWidth={8} strokeLinecap="round" fill="none" /><Circle cy={24} r={5} fill={C.tinta} /></>}
  </Svg></View>;
});
/** El barrilete de la familia: doce gajos, uno por juego o paseo. */
export function Gajos({ dibujos, lado, nuevo }: { dibujos: (Dibujo | undefined)[]; lado: number; nuevo?: number }) {
  const N = 12, [crece, setCrece] = useState(1), paso = (2 * Math.PI) / N;
  useEffect(() => {
    if (nuevo === undefined) return;
    let vivo = true, reloj: ReturnType<typeof setInterval> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((quieto) => { if (!vivo || quieto) return; setCrece(0.1); reloj = setInterval(() => setCrece((x) => { if (x >= 1) clearInterval(reloj); return Math.min(1, x + 0.09); }), 40); });
    return () => { vivo = false; clearInterval(reloj); };
  }, [nuevo]);
  const listo = dibujos.length === N;
  return <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><Svg width={lado} height={lado} viewBox="-100 -100 200 200">
    {listo ? <><Path d={FLECOS[0]} fill={C.rosa} /><Path d={FLECOS[1]} fill={C.amarillo} /></> : null}
    {Array.from({ length: N }, (_, k) => {
      const a = k * paso, x = dibujos[k], esc = k === nuevo ? crece : 1, r = 24 + 60 * esc;
      if (!x) return <Path key={k} d={gajo(24, 84, a + 0.02, a + paso - 0.02)} fill={PAPEL[k % PAPEL.length]} opacity={0.13} />;
      const [v, d] = FIGURAS[x], m = a + paso / 2, w = 23;
      return <G key={k}><Path d={gajo(24, r, a + 0.012, a + paso - 0.012)} fill={PAPEL[k % PAPEL.length]} />{esc === 1 ? <G transform={`translate(${64 * Math.sin(m) - w / 2} ${-64 * Math.cos(m) - w / 2}) scale(${w / v})`}><Path d={d} fill={PAPEL[k % PAPEL.length] === C.amarillo ? C.tinta : C.blanco} /></G> : null}</G>;
    })}
    <Circle r={20} fill={listo ? C.amarillo : C.blanco} stroke={C.linea} strokeWidth={listo ? 0 : 0.8} />
  </Svg></View>;
}
