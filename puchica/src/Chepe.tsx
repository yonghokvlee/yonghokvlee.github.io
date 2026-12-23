import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C, F } from './tema';
import { T } from './ui';

export type Cara = 'grita' | 'feliz' | 'ay';
const PLUMAS = [C.rojo, C.sol, C.verde, C.sol, C.azul, C.sol, C.rojo];
/** Chepe el chompipe, el brocha: el que va colgado de la puerta gritando “¡Dale, dale!”. */
export function Chepe({ cara = 'feliz', lado }: { cara?: Cara; lado: number }) {
  const K = C.tinta, cafe = '#7A4A2B', cabeza = '#7FB7CF', moco = '#D8322A', pico = '#F2A32C', triste = cara === 'ay';
  return <Svg width={lado} height={(lado * 104) / 126} viewBox="-13 -2 126 104">
    {/* cola en abanico, con los colores de las camionetas */}
    {PLUMAS.map((c, i) => <G key={i} transform={`rotate(${(i - 3) * (triste ? 17 : 27)} 50 70)`}><Ellipse cx={50} cy={34} rx={11} ry={27} fill={c} stroke={K} strokeWidth={2} /><Ellipse cx={50} cy={20} rx={4.5} ry={7} fill={C.crema} /></G>)}
    {/* patas, cuerpo y alas */}
    <Path d="M42 90 V98 M36 98 H46 M58 90 V98 M54 98 H64" stroke={pico} strokeWidth={4} strokeLinecap="round" />
    <Ellipse cx={50} cy={74} rx={27} ry={20} fill={cafe} stroke={K} strokeWidth={2.5} />
    <Path d={cara === 'grita' ? 'M72 74 Q92 64 94 42 Q80 46 68 64 Z' : triste ? 'M72 66 Q86 78 80 92 Q68 86 66 72 Z' : 'M72 68 Q92 70 92 82 Q78 88 66 78 Z'} fill="#9A6239" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
    <Path d="M28 66 Q14 78 22 90 Q34 86 35 72 Z" fill="#9A6239" stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
    {/* cangurera para el pasaje */}
    <Path d="M27 80 Q50 92 73 80" stroke={C.rojo} strokeWidth={4} fill="none" /><Rect x={41} y={79} width={18} height={11} rx={4} fill={C.rojo} stroke={K} strokeWidth={2} />
    {/* cabeza */}
    <Path d="M36 40 Q36 24 50 24 Q64 24 64 40 L62 64 Q50 70 38 64 Z" fill={cabeza} stroke={K} strokeWidth={2.5} strokeLinejoin="round" />
    {triste ? <><Circle cx={43} cy={41} r={5} fill={C.blanco} /><Circle cx={57} cy={41} r={5} fill={C.blanco} /><Circle cx={43} cy={43} r={2.6} fill={K} /><Circle cx={57} cy={43} r={2.6} fill={K} /><Path d="M37 36 L46 33.5 M63 36 L54 33.5" stroke={K} strokeWidth={2.6} strokeLinecap="round" /></>
      : <><Circle cx={43} cy={40} r={6} fill={C.blanco} /><Circle cx={57} cy={40} r={6} fill={C.blanco} /><Circle cx={44} cy={40} r={3.3} fill={K} /><Circle cx={56} cy={40} r={3.3} fill={K} /></>}
    {cara === 'grita' ? <><Path d="M41 48 L50 45 L59 48 L50 53 Z" fill={pico} stroke={K} strokeWidth={2} strokeLinejoin="round" /><Path d="M43 52 Q50 68 57 52 L50 54 Z" fill={moco} stroke={K} strokeWidth={2} strokeLinejoin="round" /></>
      : <Path d={triste ? 'M42 52 Q50 45 58 52 L50 56 Z' : 'M41 48 Q50 46 59 48 L50 57 Z'} fill={pico} stroke={K} strokeWidth={2} strokeLinejoin="round" />}
    {/* moco colgando al lado del pico */}
    <Path d="M58 47 Q67 50 64 61 Q59 64 58 55 Z" fill={moco} stroke={K} strokeWidth={2} strokeLinejoin="round" />
    {/* gorra */}
    <Path d="M34 27 Q34 9 50 9 Q66 9 66 27 Z" fill={C.azul} stroke={K} strokeWidth={2.5} /><Path d="M31 25 H58 Q72 25 81 19 Q80 31 62 31 H31 Z" fill={K} /><Rect x={43} y={13} width={14} height={8} rx={2} fill={C.sol} />
  </Svg>;
}

/** Chepe con lo que está diciendo. */
export function Dice({ texto, cara = 'feliz', testID, lado = 72 }: { texto: string; cara?: Cara; testID?: string; lado?: number }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
    <Chepe cara={cara} lado={lado} />
    <View style={{ width: 0, height: 0, borderTopWidth: 8, borderBottomWidth: 8, borderRightWidth: 12, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: C.crema }} />
    <View style={{ flex: 1, backgroundColor: C.crema, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginLeft: -5 }}><T testID={testID} style={{ fontFamily: F.medio, fontSize: 18, lineHeight: 24 }}>{texto}</T></View>
  </View>;
}
