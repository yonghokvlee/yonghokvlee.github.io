import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Camioneta } from './Camioneta';
import { DEPTOS } from './data/deptos';
import { tr } from './idioma';
import { C, F } from './tema';
import { T } from './ui';

const K = C.tinta;
/** Dibujos sencillos para las postales: el color y el orden cambian según el lugar. */
const PAISAJE: Record<string, (c: string) => React.ReactNode> = {
  volcan: (c) => <><Path d="M20 150 L105 38 H125 L215 150 Z" fill={c} /><Path d="M105 38 H125 L140 58 L128 66 L116 56 L104 68 L92 55 Z" fill="#4A4541" /><Path d="M78 74 Q80 62 94 66 Q102 54 116 62 Q132 56 138 68 Q152 68 150 78 H82 Q76 80 78 74 Z" fill={C.crema} /></>,
  lago: (c) => <><Path d="M-5 105 L45 48 L95 105 Z M70 105 L125 40 L180 105 Z M150 105 L205 55 L260 105 Z" fill={c} /><Rect x={0} y={98} width={250} height={60} fill="#7FB7CF" /><Path d="M20 116 H70 M120 124 H190 M60 134 H110" stroke={C.crema} strokeWidth={3} strokeLinecap="round" /></>,
  templo: (c) => <><Path d="M60 130 L78 100 H84 L96 74 H102 L108 50 H142 L148 74 H154 L166 100 H172 L190 130 Z" fill={C.arena} stroke={K} strokeWidth={2} /><Rect x={113} y={30} width={24} height={20} fill={C.arena} stroke={K} strokeWidth={2} /><Path d="M117 130 L121 52 H129 L133 130 Z" fill="#D9BF8A" /><Circle cx={25} cy={112} r={26} fill={c} /><Circle cx={225} cy={108} r={30} fill={c} /></>,
  playa: () => <><Rect x={0} y={78} width={250} height={36} fill="#3E8FB0" /><Path d="M0 84 Q20 78 40 84 T80 84 T120 84 T160 84 T200 84 T250 84" stroke={C.crema} strokeWidth={3} fill="none" /><Path d="M196 118 Q204 80 192 46" stroke="#7A4A2B" strokeWidth={7} fill="none" strokeLinecap="round" /><Path d="M192 46 Q168 34 152 52 M192 46 Q176 22 156 28 M192 46 Q212 24 230 36 M192 46 Q216 42 228 62" stroke={C.verde} strokeWidth={8} fill="none" strokeLinecap="round" /></>,
  iglesia: (c) => <><Path d="M80 130 V62 H170 V130 Z M80 62 V44 H100 V62 M150 62 V44 H170 V62" fill={c} stroke={K} strokeWidth={2} /><Path d="M104 62 Q125 30 146 62 Z" fill={c} stroke={K} strokeWidth={2} /><Path d="M125 42 V28 M119 33 H131" stroke={K} strokeWidth={3} /><Path d="M114 130 V104 Q125 90 136 104 V130 Z" fill="#7A4A2B" /><Circle cx={125} cy={78} r={8} fill={C.crema} stroke={K} strokeWidth={2} /></>,
  arco: (c) => <><Path d="M120 130 L190 48 L250 130 Z" fill="#4E7D9B" /><Path d="M40 130 V66 H175 V130 H150 V104 Q108 62 66 104 V130 Z" fill={c} stroke={K} strokeWidth={2} /><Path d="M92 66 V44 H123 V66 M88 44 L107 28 L127 44 Z" fill={c} stroke={K} strokeWidth={2} /><Circle cx={107} cy={54} r={6} fill={C.crema} stroke={K} strokeWidth={2} /></>,
  montana: (c) => <><Path d="M-10 130 Q40 40 95 110 Q140 30 190 100 Q220 60 260 120 V150 H-10 Z" fill={c} />{[[60, 106], [128, 100], [205, 112]].map(([x, y]) => <G key={x}><Ellipse cx={x} cy={y} rx={11} ry={8} fill={C.crema} /><Circle cx={x + 11} cy={y - 3} r={4.5} fill={K} /><Path d={`M${x - 5} ${y + 7} V${y + 13} M${x + 5} ${y + 7} V${y + 13}`} stroke={K} strokeWidth={2.5} /></G>)}</>,
};
export function Postal({ i }: { i: number }) {
  const d = DEPTOS[i], bus = [C.rojo, C.azul, C.verde][i % 3], cielo = ['#BFE3F2', '#FFD98A', '#F7B7A3', '#CFE8D2'][i % 4];
  return <View style={{ backgroundColor: C.crema, borderRadius: 10, padding: 10, transform: [{ rotate: i % 2 ? '3deg' : '-3deg' }] }}>
    <View style={{ width: 250, height: 170, borderRadius: 6, overflow: 'hidden', backgroundColor: cielo }}>
      <Svg width={250} height={170} viewBox="0 0 250 170"><Circle cx={i % 2 ? 38 : 214} cy={30} r={17} fill={C.sol} />{PAISAJE[d.vista](d.color)}<Rect x={0} y={128} width={250} height={42} fill={d.vista === 'playa' ? '#4A4541' : C.verde} /></Svg>
      <View style={{ position: 'absolute', left: i % 2 ? 100 : 14, bottom: 4 }}><Camioneta color={bus} ancho={130} /></View>
    </View>
    <T style={{ fontFamily: F.fuerte, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 6 }}>{tr('Saludos desde {d}', { d: d.n })}</T>
  </View>;
}
