import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Licencia } from '../data/tipos.ts';
import { C, NATIVO } from '../tema.ts';
import { MIO, PINTURA, Vehiculo } from './Autos.tsx';
import { Tx } from './Base.tsx';
import { Arbol, Techo } from './Cruce.tsx';
const medidas = (w: number) => { const cw = Math.min(300, w * 0.74), x0 = (w - cw) / 2; return { cw, x0, sep: x0 + cw * 0.63 }; };
/** Lo que no cambia de la calle. Va aparte para que el parpadeo del pidevías no la vuelva a dibujar. */
const Calzada = memo(function Calzada({ w, h, ym }: { w: number; h: number; ym: number }) {
  const { cw, x0, sep } = medidas(w), casas = Math.ceil(h / 150);
  return (
      <Svg width={w} height={h} style={{ position: 'absolute' }}>
        {Array.from({ length: casas }, (_, i) => { const b = i * 150; return <G key={i}><Techo x={-22} y={b + 26} w={x0 - 6} h={64} c={i % 2 ? '#8FA3AE' : '#C46A4A'} lamina /><Arbol x={x0 - 34} y={b + 122} r={13} /><Techo x={w - x0 + 32} y={b + 74} w={x0 - 8} h={58} c={i % 2 ? '#D3B25E' : '#D9D2C1'} lamina={i % 2 === 1} /><Arbol x={w - x0 + 36} y={b + 34} r={14} /></G>; })}
        <Rect x={x0 - 12} width={cw + 24} height={h} fill={C.acera} /><Rect x={x0} width={cw} height={h} fill={C.asfalto} />
        <Defs><LinearGradient id="brillo" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor="#000" stopOpacity="0.14" /><Stop offset="0.25" stopColor="#000" stopOpacity="0" /><Stop offset="0.75" stopColor="#000" stopOpacity="0" /><Stop offset="1" stopColor="#000" stopOpacity="0.14" /></LinearGradient></Defs>
        <Rect x={x0} width={cw} height={h} fill="url(#brillo)" />
        <Path d={`M${x0 + 8} 0V${h}M${x0 + cw - 8} 0V${h}`} stroke={C.pintura} strokeWidth="3" /><Path d={`M${sep} -6V${h}`} stroke={C.pintura} strokeWidth="4" strokeDasharray="26 22" />
        <Rect x={x0} y={ym - 3} width={cw} height="6" fill={C.pintura} opacity="0.95" />
      </Svg>
  );
});
/** Una camioneta y una moto que pasan en sentido contrario al abrir. Solo una vez, para que después se lea la nota. */
const Pasan = memo(function Pasan({ x, h }: { x: number; h: number }) {
  const y = useRef(new Animated.Value(0)).current, [paso, setPaso] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((quieto) => { if (quieto) setPaso(true); else Animated.timing(y, { toValue: 1, duration: 1900, delay: 150, easing: Easing.linear, useNativeDriver: NATIVO }).start(() => setPaso(true)); }); }, [y]);
  if (paso) return null;
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 30, width: 60, top: 0, alignItems: 'center', gap: 34, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-250, h + 20] }) }] }}><View style={{ transform: [{ rotate: '180deg' }] }}><Vehiculo k="moto" color={PINTURA.B} escala={1.3} /></View><View style={{ transform: [{ rotate: '180deg' }] }}><Vehiculo k="bus" color={PINTURA.A} escala={1.3} /></View></Animated.View>;
});
/** La calle de la portada: el carro espera el rótulo y arranca al empezar. */
export function Camino({ w, h, prende, arranca, rotulo, lic = 'C', sube = 66 }: { w: number; h: number; prende: boolean; arranca?: boolean; rotulo: string; lic?: Licencia; /** a qué altura cruza el rótulo, de 0 a 100 */ sube?: number }) {
  const { cw, x0, sep } = medidas(w), y = (n: number) => h - 46 - (n / 100) * (h - 92), mio = MIO[lic], ym = y(sube);
  const pos = useRef(new Animated.Value(y(0))).current;
  useEffect(() => { if (arranca) Animated.timing(pos, { toValue: -140, duration: 520, easing: Easing.in(Easing.quad), useNativeDriver: NATIVO }).start(); }, [arranca, pos]);
  return (
    <View style={{ width: w, height: h, overflow: 'hidden', backgroundColor: '#C2CDB2' }}>
      <Calzada w={w} h={h} ym={ym} />
      <Pasan x={x0 + cw * 0.32} h={h} />
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: sep, width: x0 + cw - sep - 4, top: -42, height: 84, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pos }] }}><Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.95 : 1.3} pide={mio.k === 'moto' ? undefined : 'izq'} prende={prende} /></Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', left: x0 - 9, width: cw + 18, top: ym - 21, height: 42, flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, height: 7, top: 21, backgroundColor: '#8A9490' }} /><View style={{ position: 'absolute', left: -3, width: 12, height: 12, borderRadius: 6, top: 18, backgroundColor: '#6D7773' }} /><View style={{ position: 'absolute', right: -3, width: 12, height: 12, borderRadius: 6, top: 18, backgroundColor: '#6D7773' }} />
        <View style={{ marginLeft: 20, backgroundColor: C.verde, padding: 3, borderRadius: 7 }}><View style={{ borderWidth: 1.5, borderColor: '#fff', borderRadius: 5, paddingHorizontal: 11, paddingTop: 5, paddingBottom: 2 }}><Tx t={15.5} p="g" c="#fff" maxFontSizeMultiplier={1.1} style={{ lineHeight: 20 }}>{rotulo}</Tx></View></View>
      </View>
    </View>
  );
}
