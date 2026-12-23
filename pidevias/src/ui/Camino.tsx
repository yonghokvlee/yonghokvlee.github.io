import { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Idioma } from '../data/tipos.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { miAuto } from '../viaje.ts';
import { PINTURA, Vehiculo } from './Autos.tsx';
import { Tx } from './Base.tsx';
import { Arbol, Techo } from './Cruce.tsx';
const DE = 28, A = 100;
/** De seis de la tarde a seis de la mañana la calle está de noche, con luces. */
export const esNoche = (d = new Date()) => d.getHours() >= 18 || d.getHours() < 6;
const medidas = (w: number) => { const cw = Math.min(300, w * 0.74), x0 = (w - cw) / 2; return { cw, x0, sep: x0 + cw * 0.63 }; };
/** Lo que no cambia de la calle. Va aparte para que el parpadeo del pidevías no la vuelva a dibujar. */
const Calzada = memo(function Calzada({ w, h, flecha, ym, noche }: { w: number; h: number; flecha: boolean; ym: number; noche: boolean }) {
  const { cw, x0, sep } = medidas(w), casas = Math.ceil(h / 150);
  return (
      <Svg width={w} height={h} style={{ position: 'absolute' }}>
        {Array.from({ length: casas }, (_, i) => { const b = i * 150; return <G key={i}><Techo x={-22} y={b + 26} w={x0 - 6} h={64} c={i % 2 ? '#8FA3AE' : '#C46A4A'} lamina /><Arbol x={x0 - 34} y={b + 122} r={13} /><Techo x={w - x0 + 32} y={b + 74} w={x0 - 8} h={58} c={i % 2 ? '#D3B25E' : '#D9D2C1'} lamina={i % 2 === 1} /><Arbol x={w - x0 + 36} y={b + 34} r={14} /></G>; })}
        <Rect x={x0 - 12} width={cw + 24} height={h} fill={C.acera} /><Rect x={x0} width={cw} height={h} fill={C.asfalto} />
        <Defs><LinearGradient id="brillo" x1="0" x2="1" y1="0" y2="0"><Stop offset="0" stopColor="#000" stopOpacity="0.14" /><Stop offset="0.25" stopColor="#000" stopOpacity="0" /><Stop offset="0.75" stopColor="#000" stopOpacity="0" /><Stop offset="1" stopColor="#000" stopOpacity="0.14" /></LinearGradient></Defs>
        <Rect x={x0} width={cw} height={h} fill="url(#brillo)" />
        <Path d={`M${x0 + 8} 0V${h}M${x0 + cw - 8} 0V${h}`} stroke={C.pintura} strokeWidth="3" /><Path d={`M${sep} -6V${h}`} stroke={C.pintura} strokeWidth="4" strokeDasharray="26 22" />
        {noche && <><Rect width={w} height={h} fill="#0A1628" opacity="0.62" />
          <Defs><RadialGradient id="farol" cx="50%" cy="50%" r="50%"><Stop offset="0" stopColor="#FFD98A" stopOpacity="0.5" /><Stop offset="0.5" stopColor="#FFC861" stopOpacity="0.17" /><Stop offset="1" stopColor="#FFC861" stopOpacity="0" /></RadialGradient></Defs>
          {Array.from({ length: casas }, (_, i) => { const izq = i % 2 === 0, x = izq ? x0 - 6 : x0 + cw + 6, b = i * 150 + 100; return <G key={i}><Circle cx={x} cy={b} r={84} fill="url(#farol)" /><Circle cx={x} cy={b} r={4} fill="#FFF1CC" /></G>; })}</>}
        {flecha && <G transform={`translate(${x0 + cw * 0.33} ${h - 34})`}><Path d="M-9 0V-96H-34L0 -168L34 -96H9V0Z" fill={C.pintura} opacity="0.94" /></G>}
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
/** La calle de la nota: el carro va por donde va la nota y pasa bajo el rótulo al llegar a la mínima. */
export function Camino({ w, h, nota, antes, meta, idioma, prende, arranca, rotulo, portada, auto = 'rojo', cifra }: { cifra?: { t: string; n: string }; w: number; h: number; nota: number | null; antes?: number; meta: number; idioma: Idioma; prende: boolean; arranca?: boolean; rotulo: string; portada?: boolean; auto?: string }) {
  const { cw, x0, sep } = medidas(w), y = (n: number) => h - 46 - ((Math.max(DE, Math.min(A, n)) - DE) / (A - DE)) * (h - 92);
  const pos = useRef(new Animated.Value(y(antes ?? nota ?? DE))).current, destino = arranca ? -140 : y(nota ?? DE), ym = y(meta);
  useEffect(() => { Animated.timing(pos, { toValue: destino, duration: arranca ? 520 : 1300, delay: arranca ? 0 : 350, easing: arranca ? Easing.in(Easing.quad) : Easing.inOut(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [destino, arranca, pos]);
  const mio = miAuto(auto), noche = !portada && esNoche();
  return (
    <View style={{ width: w, height: h, overflow: 'hidden', backgroundColor: '#C2CDB2' }}>
      <Calzada w={w} h={h} flecha={nota === null && !portada && !cifra} ym={ym} noche={noche} />
      {cifra && <View pointerEvents="none" style={{ position: 'absolute', left: x0, width: cw * 0.63, bottom: 34, alignItems: 'center' }}><Tx t={17} p="g" c={C.pintura} centro numberOfLines={1} maxFontSizeMultiplier={1} style={{ transform: [{ scaleY: 1.25 }], marginBottom: 12 }}>{cifra.t}</Tx><Tx t={46} p="g" c={C.pintura} centro numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1} style={{ lineHeight: 52, letterSpacing: -2, transform: [{ scaleY: 1.4 }] }}>{cifra.n}</Tx></View>}
      {nota !== null && <View pointerEvents="none" style={{ position: 'absolute', left: x0, width: cw * 0.63, bottom: 20, alignItems: 'center' }}>
        <Tx t={17} p="g" c={C.pintura} centro numberOfLines={1} maxFontSizeMultiplier={1} style={{ transform: [{ scaleY: 1.25 }], marginBottom: h < 380 ? 14 : 20 }}>{tx(idioma, 'hoy')}</Tx>
        <Tx testID="nota" t={h < 310 ? 56 : h < 380 ? 74 : 92} p="g" c={C.pintura} style={{ lineHeight: h < 310 ? 62 : h < 380 ? 80 : 100, letterSpacing: -3, transform: [{ scaleY: 1.4 }], marginBottom: 12 }}>{nota}</Tx>
      </View>}
      {antes === undefined && (portada || nota !== null) && <Pasan x={x0 + cw * 0.32} h={h} />}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: sep, width: x0 + cw - sep - 4, top: -42, height: 84, alignItems: 'center', justifyContent: 'center', transform: [{ translateY: pos }] }}>
        {noche && <Svg width={110} height={130} style={{ position: 'absolute', bottom: 62 }}><Defs><LinearGradient id="faros" x1="0" x2="0" y1="1" y2="0"><Stop offset="0" stopColor="#FFF4D2" stopOpacity="0.62" /><Stop offset="1" stopColor="#FFF4D2" stopOpacity="0" /></LinearGradient></Defs><Path d="M46 130L22 0H62L52 130ZM58 130L48 0H88L64 130Z" fill="url(#faros)" /></Svg>}
        <Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.95 : 1.3} pide={mio.k === 'moto' ? undefined : 'izq'} prende={prende} /></Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', left: x0 - 9, width: cw + 18, top: ym - 21, height: 42, flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, height: 7, top: 21, backgroundColor: '#8A9490' }} /><View style={{ position: 'absolute', left: -3, width: 12, height: 12, borderRadius: 6, top: 18, backgroundColor: '#6D7773' }} /><View style={{ position: 'absolute', right: -3, width: 12, height: 12, borderRadius: 6, top: 18, backgroundColor: '#6D7773' }} />
        <View style={{ marginLeft: 20, backgroundColor: C.verde, padding: 3, borderRadius: 7 }}><View style={{ borderWidth: 1.5, borderColor: '#fff', borderRadius: 5, paddingHorizontal: 11, paddingTop: 5, paddingBottom: 2 }}><Tx t={15.5} p="g" c="#fff" maxFontSizeMultiplier={1.1} style={{ lineHeight: 20 }}>{rotulo}</Tx></View></View>
      </View>
    </View>
  );
}
