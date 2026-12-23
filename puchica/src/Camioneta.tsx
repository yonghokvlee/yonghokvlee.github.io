import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C } from './tema';

const PIEL = ['#8A5A3C', '#C68A5E', '#6E4630', '#A9714B', '#D9A37C'];
const PELO = ['#1C1512', '#3A2418', '#1C1512', '#8C8C8C', '#1C1512'];

/** Camioneta de lado, 360 x 150. El nombre del juego va encima, como texto, sobre la franja. */
export const LLANTAS = [78, 288];
export function Camioneta({ color, ancho, sinLlantas }: { color: string; ancho: number; sinLlantas?: boolean }) {
  const franja = color === C.rojo ? '#17479E' : color === C.verde ? '#C8201A' : '#00694A';
  return <Svg width={ancho} height={(ancho * 150) / 360} viewBox="0 0 360 150">
    {/* parrilla con bultos */}
    <Rect x={40} y={20} width={200} height={3} fill={C.tinta} />
    {[44, 90, 140, 190, 234].map((x) => <Rect key={x} x={x} y={14} width={3} height={16} fill={C.tinta} />)}
    <Rect x={52} y={4} width={34} height={17} rx={3} fill="#A9713A" /><Path d="M52 12 H86 M69 4 V21" stroke="#5C3A1A" strokeWidth={2} />
    <Path d="M94 21 Q92 6 108 6 Q126 6 124 21 Z" fill="#E94F8A" /><Path d="M97 14 Q109 9 121 14" stroke={C.crema} strokeWidth={3} fill="none" />
    <Path d="M146 21 L150 8 H180 L184 21 Z" fill="#C99B4F" /><Path d="M149 14 H182" stroke="#8A6426" strokeWidth={2} />
    <Circle cx={156} cy={6} r={5} fill="#E0301E" /><Circle cx={166} cy={5} r={5} fill="#F28C1B" /><Circle cx={175} cy={6} r={5} fill="#3E9B3A" />
    <Rect x={196} y={7} width={30} height={14} rx={6} fill="#2E86C9" />
    {/* carrocería */}
    <Path d="M14 40 Q14 28 26 28 H286 Q298 28 301 40 L307 74 L340 80 Q350 82 350 94 V124 H14 Z" fill={color} />
    <Rect x={14} y={76} width={294} height={4} fill={C.sol} />
    <Rect x={14} y={114} width={336} height={6} fill={franja} /><Rect x={14} y={110} width={336} height={3} fill={C.sol} />
    <Path d="M14 28 H290" stroke={C.crema} strokeWidth={3} />
    {/* pasajeros */}
    {[26, 72, 118, 164, 210].map((x, i) => <G key={x}>
      <Rect x={x} y={38} width={40} height={32} rx={5} fill="#BFE3F2" />
      <Path d={`M${x + 8} 70 Q${x + 20} 56 ${x + 32} 70 Z`} fill={[C.sol, C.crema, '#E94F8A', '#2E86C9', '#F28C1B'][i]} />
      <Circle cx={x + 20} cy={55} r={8.5} fill={PIEL[i]} />
      <Path d={`M${x + 11} 54 Q${x + 11} 43 ${x + 20} 44 Q${x + 29} 43 ${x + 29} 54 Q${x + 20} 48 ${x + 11} 54 Z`} fill={PELO[i]} />
    </G>)}
    <Path d="M258 38 H288 Q292 38 293 42 L298 70 H258 Z" fill="#DFF3FA" /><Path d="M274 38 V70" stroke={color} strokeWidth={4} />
    {/* trompa, luces y defensa */}
    <Path d="M314 90 H344" stroke={C.crema} strokeWidth={2} /><Path d="M314 97 H346" stroke={C.crema} strokeWidth={2} />
    <Circle cx={342} cy={106} r={6} fill="#FFF3B0" stroke="#B9B9B9" strokeWidth={2} />
    <Rect x={334} y={120} width={24} height={8} rx={3} fill="#C9CDD2" /><Rect x={4} y={120} width={16} height={8} rx={3} fill="#C9CDD2" />
    {[36, 60, 84, 230, 254].map((x, i) => <Circle key={x} cx={x + 6} cy={32} r={2.6} fill={i % 2 ? '#FF7A1A' : C.sol} />)}
    {/* llantas */}
    {sinLlantas ? null : LLANTAS.map((x) => <G key={x} transform={`translate(${x - 22} 104)`}><Rueda /></G>)}
  </Svg>;
}
const Rueda = () => <><Circle cx={22} cy={22} r={22} fill={C.tinta} /><Circle cx={22} cy={22} r={12} fill="#C9CDD2" /><Circle cx={22} cy={22} r={5} fill={C.rojo} />
  {[0, 60, 120, 180, 240, 300].map((g) => <Circle key={g} cx={22 + 8.5 * Math.cos((g * Math.PI) / 180)} cy={22 + 8.5 * Math.sin((g * Math.PI) / 180)} r={1.4} fill={C.tinta} />)}</>;
/** Una llanta suelta, para que pueda girar. */
export const Llanta = ({ lado }: { lado: number }) => <Svg width={lado} height={lado} viewBox="0 0 44 44"><Rueda /></Svg>;
