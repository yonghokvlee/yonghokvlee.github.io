import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as T } from 'react-native-svg';
import type { Lugar } from '../data/tipos.ts';
import { PICTO } from '../data/iconos.ts';
import { C, F, NATIVO } from '../tema.ts';
import { PINTURA, Vehiculo } from './Autos.tsx';
import { Senal } from './Senal.tsx';
const W = 360, H = 300, CAJON = 108, X0 = 30;
const Silla = ({ x, y, s }: { x: number; y: number; s: number }) => <G transform={`translate(${x} ${y}) scale(${s / 15})`}>{PICTO.silla.d.map((d, i) => <Path key={i} d={d} fill="#fff" />)}</G>;
/** Lo que hay junto a cada espacio. `x` es donde empieza el espacio. */
function Cosa({ l, x }: { l: Lugar; x: number }) {
  if (l === 'hidrante') return <G><Rect x={x + 44} y="84" width="20" height="24" rx="3" fill="#C4161C" /><Path d={`M${x + 46} 84q8-13 16 0z`} fill="#C4161C" /><Rect x={x + 38} y="91" width="32" height="7" rx="3" fill="#C4161C" /><Circle cx={x + 54} cy="94.500" r="4" fill="#F0B429" /><Rect x={x + 41} y="106" width="26" height="5" rx="2" fill="#8E1015" /></G>;
  if (l === 'bus') return <G><Rect x={x + 2} y="118" width={CAJON - 4} height="66" fill="none" stroke={C.ambar} strokeWidth="3" strokeDasharray="10 5" /><T x={x + CAJON / 2} y="162" fontSize="30" fontFamily={F.g} fontWeight="800" fill={C.ambar} textAnchor="middle">BUS</T></G>;
  if (l === 'cebra') return <G>{[122, 136, 150, 164, 178, 192, 206, 220, 234, 248].map((y) => <Rect key={y} x={x - 30} y={y} width="46" height="8" fill={C.pintura} />)}</G>;
  if (l === 'rampa') return <G><Path d={`M${x + 24} 117L${x + 34} 82H${x + 74}L${x + 84} 117Z`} fill="#2B6CB0" /><Silla x={x + 42} y={86} s={25} /></G>;
  if (l === 'roja') return <Rect x={x} y="112" width={CAJON} height="7" fill="#C4161C" />;
  if (l === 'entrada') return <G><Rect x={x + 14} y="40" width="80" height="78" fill="#A9ADA8" /><Rect x={x + 14} y="0" width="80" height="42" fill="#7B5B43" />{[8, 17, 26, 35].map((y) => <Line key={y} x1={x + 14} y1={y} x2={x + 94} y2={y} stroke="#5F4533" strokeWidth="2" />)}</G>;
  if (l === 'esquina') return <G><Path d={`M-10 -10H${x + 20}V98Q${x + 20} 118 ${x + 42} 118H-10Z`} fill={C.asfalto} /><Path d={`M${x + 20} -10V98Q${x + 20} 118 ${x + 42} 118`} stroke="#B4B6AE" strokeWidth="4" fill="none" /></G>;
  return <G><Circle cx={x + 57} cy="83" r="17" fill="rgba(20,30,25,.16)" /><Circle cx={x + 54} cy="80" r="17" fill="#5C8A54" /><Circle cx={x + 50} cy="76" r="10" fill="#72A066" /></G>;
}
export function CalleViva({ lugares, ancho, elegido, marcado, alTocar }: { lugares: Lugar[]; ancho: number; elegido: number | null; marcado?: number | null; alTocar: (i: number) => void }) {
  const k = ancho / W, bueno = lugares.indexOf('libre'), entra = useRef(new Animated.Value(0)).current, hecho = elegido !== null;
  useEffect(() => { if (hecho) Animated.timing(entra, { toValue: 1, duration: 1500, delay: elegido === bueno ? 100 : 500, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVO }).start(); }, [hecho, elegido, bueno, entra]);
  const meta = X0 + bueno * (CAJON - 3) + CAJON / 2;
  return (
    <View style={{ width: ancho, height: H * k, overflow: 'hidden' }}>
      <Svg width={ancho} height={H * k} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
        <Rect width={W} height="118" fill={C.acera} /><Rect width={W} height="46" fill="#C98B6B" />{Array.from({ length: 40 }, (_, i) => <Line key={i} x1={i * 9} y1="0" x2={i * 9} y2="46" stroke="rgba(0,0,0,.1)" strokeWidth="1.500" />)}
        <Rect y="46" width={W} height="5" fill="rgba(20,30,25,.16)" /><Path d="M0 84H360" stroke="#C2C4BC" strokeWidth="1" />
        <Rect y="118" width={W} height="140" fill={C.asfalto} /><Rect y="114" width={W} height="4" fill="#B4B6AE" /><Rect y="258" width={W} height="42" fill={C.acera} /><Rect y="256" width={W} height="4" fill="#B4B6AE" />
        <Path d="M0 226H360" stroke={C.pintura} strokeWidth="2" opacity="0.0" />
        {lugares.map((l, i) => <Cosa key={i} l={l} x={X0 + i * (CAJON - 3)} />)}
      </Svg>
      {lugares.map((l, i) => {
        const puesto = !hecho && marcado === i, ok = hecho && i === bueno, mal = hecho && elegido === i && i !== bueno;
        return (
          <Pressable key={i} testID={`lugar-${i}`} accessibilityRole="button" accessibilityLabel={`${i + 1}`} disabled={hecho} onPress={() => alTocar(i)} style={{ position: 'absolute', left: (X0 + i * (CAJON - 3) + 4) * k, top: 60 * k, width: (CAJON - 11) * k, height: 126 * k, justifyContent: 'flex-end', alignItems: 'center' }}>
            <View style={{ width: '100%', height: 58 * k, borderWidth: ok || mal ? 3 : 2, borderStyle: hecho ? 'solid' : 'dashed', borderColor: ok ? '#35C27F' : mal ? '#FF5A5F' : l === 'bus' ? 'transparent' : '#fff', borderRadius: 5 }} />
            {!ok && <View style={{ position: 'absolute', bottom: -13, width: 28, height: 28, borderRadius: 14, backgroundColor: mal ? C.rojo : puesto ? C.tinta : '#fff', borderWidth: 1.5, borderColor: mal || puesto ? '#fff' : C.tinta, alignItems: 'center', justifyContent: 'center' }}><Text allowFontScaling={false} style={{ fontFamily: F.g, fontSize: 14, lineHeight: 18, color: mal || puesto ? '#fff' : C.tinta }}>{'ABC'[i]}</Text></View>}
          </Pressable>
        );
      })}
      {lugares.map((l, i) => l === 'bus' && <View key={i} pointerEvents="none" style={{ position: 'absolute', left: (X0 + i * (CAJON - 3) + 36) * k, top: 66 * k }}><Senal id="parada" s={40 * k} /></View>)}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -25 * k, top: -25 * k, width: 50 * k, height: 50 * k, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: entra.interpolate({ inputRange: [0, 0.65, 1], outputRange: [326 * k, (meta + 26) * k, meta * k] }) }, { translateY: entra.interpolate({ inputRange: [0, 0.4, 1], outputRange: [228 * k, 226 * k, 151 * k] }) }, { rotate: entra.interpolate({ inputRange: [0, 0.4, 0.75, 1], outputRange: ['-90deg', '-90deg', '-64deg', '-90deg'] }) }] }}><Vehiculo k="carro" color={PINTURA.A} escala={k * 1.15} pide="der" prende={hecho} /></Animated.View>
    </View>
  );
}
