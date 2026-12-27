import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Idioma, Licencia } from '../data/tipos.ts';
import { META } from '../motor.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { MIO, Vehiculo } from './Autos.tsx';
import { Tx } from './Base.tsx';
/** La calle hacia los 75 puntos: el carro va por los que ya están ganados. */
export function Marcador({ cuantas, p, antes = p, lic, idioma, w, prende }: { /** mientras se cuentan acertadas, la meta va en acertadas y no en puntos: dos unidades juntas se confundían */ cuantas?: number; p: number; antes?: number; lic: Licencia; idioma: Idioma; w: number; prende: boolean }) {
  const mio = MIO[lic], linea = 4 + 0.75 * (w - 54) + 48, /* a los 75 el carro ya pasó completo la línea */ paso = (x: number) => (x < META ? 4 + (x / 100) * (w - 54) : linea + 3 + ((Math.min(100, x) - META) / (100 - META)) * (w - 53 - linea)), x = useRef(new Animated.Value(paso(antes))).current, meta = linea, ancho = 84;
  useEffect(() => { Animated.timing(x, { toValue: paso(p), duration: 1100, delay: 450, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [p, w]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(p) }} style={{ height: 74, width: w }}>
      <View style={{ position: 'absolute', left: Math.min(w - ancho, meta - ancho / 2), top: 0, width: ancho, height: 27, borderRadius: 5, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Tx t={14.5} p="g" c={C.verde} maxFontSizeMultiplier={1.05} numberOfLines={1} style={{ lineHeight: 18, paddingTop: 2 }}>{cuantas ? tx(idioma, 'metaN', { n: cuantas }) : tx(idioma, 'puntos', { n: META })}</Tx></View>
      <Svg width={w} height={74} style={{ position: 'absolute' }}><Rect y="38" width={w} height="36" rx="7" fill={C.asfaltoOsc} /><Path d={`M9 56H${w - 9}`} stroke="rgba(255,255,255,.55)" strokeWidth="3" strokeDasharray="13 9" />{[25, 50].map((n) => <Path key={n} d={`M${paso(n) + 48} 38V74`} stroke="rgba(255,255,255,.45)" strokeWidth="2.5" />)}<Path d={`M${meta} 27V74`} stroke="#fff" strokeWidth="4" /></Svg>
      <Animated.View style={{ position: 'absolute', left: 0, top: 38, width: 46, height: 36, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { rotate: '90deg' }] }}><Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.53 : mio.k === 'moto' ? 1.1 : 0.8} prende={prende} pide={mio.k === 'moto' ? undefined : 'izq'} /></Animated.View>
    </View>
  );
}
