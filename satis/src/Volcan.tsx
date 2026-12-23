import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { C } from './tema.ts';

/** Canche: un chucho de los que acompañan a la gente que sube los volcanes. */
export function Canche({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) {
  return <G transform={`translate(${x} ${y}) scale(${k})`}>
    <Path d="M-15 -12 C-24 -16 -25 -25 -20 -28" stroke="#C98A2B" strokeWidth={5} fill="none" strokeLinecap="round" />
    <Path d="M-15 0 V-9 M-8 0 V-9 M7 0 V-9 M13 0 V-9" stroke="#C98A2B" strokeWidth={5} strokeLinecap="round" />
    <Path d="M-17 -9 Q-18 -21 -6 -21 H10 Q17 -21 16 -9 Z" fill="#E8AE4A" />
    <Path d="M-7 -21 Q-8 -32 1 -32 Q8 -32 7 -21 Z" fill="#C23B2A" /><Path d="M-4 -26 H4" stroke="#F6D58A" strokeWidth={2.5} />
    <Path d="M9 -17 Q8 -34 18 -34 Q27 -34 28 -27 L34 -24 Q35 -18 27 -18 Q22 -15 16 -15 Z" fill="#E8AE4A" />
    <Path d="M14 -33 Q8 -34 9 -24 Q13 -23 17 -30 Z" fill="#A86C1C" /><Circle cx={22} cy={-27} r={2} fill={C.tinta} /><Ellipse cx={33} cy={-23.5} rx={2.4} ry={2} fill={C.tinta} />
  </G>;
}
const P0 = [84, 196], P1 = [150, 168], P2 = [118, 128], P3 = [178, 66];
/** Punto del sendero, de 0 (abajo) a 1 (cumbre). */
export function punto(v: number): [number, number] {
  const t = Math.max(0, Math.min(1, v)), u = 1 - t, f = (i: number) => u ** 3 * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t ** 3 * P3[i];
  return [f(0), f(1)];
}
/** El volcán de la materia, con el sendero ya andado y Canche en el punto donde va la persona. */
export function Volcan({ color, v, ancho, alto = 250 }: { color: string; v: number; ancho: number; alto?: number }) {
  const [x, y] = punto(v), hecho = Array.from({ length: 21 }, (_, i) => punto((v * i) / 20)).map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ');
  return <Svg width={ancho} height={alto} viewBox="0 0 360 250" preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Circle cx={292} cy={48} r={20} fill="#FFD76A" />
    <Path d="M-40 92 Q-20 78 0 86 Q14 70 38 82 Q58 80 62 92 Z M236 104 Q250 90 268 97 Q288 86 304 98 Q322 96 326 106 Z" fill={C.nube} />
    <Path d="M-60 186 L20 128 L70 164 L128 140 L300 150 L352 118 L420 190 V250 H-60 Z" fill="#9CC3D5" />
    <Path d="M-10 226 Q92 178 150 74 Q160 62 170 67 Q180 72 191 66 Q202 62 210 76 Q262 176 372 226 V250 H-10 Z" fill={color} />
    <Path d="M150 74 Q160 62 170 67 Q180 72 191 66 Q202 62 210 76 L219 93 L206 87 L197 99 L184 86 L172 101 L160 88 L140 93 Z" fill={C.nube} opacity={0.92} />
    <Path d={`M${P0} C${P1} ${P2} ${P3}`} stroke={C.nube} strokeWidth={3} strokeDasharray="1 8" strokeLinecap="round" fill="none" />
    <Path d={hecho} stroke="#FFD76A" strokeWidth={5} strokeLinecap="round" fill="none" />
    <Path d="M178 66 V40" stroke={C.tinta} strokeWidth={3} strokeLinecap="round" /><Path d="M179 40 L200 47 L179 54 Z" fill={C.lava} />
    <Path d="M-60 214 Q40 196 130 214 T360 208 T460 220 V250 H-60 Z" fill={C.pino} />
    {[[14, 214], [36, 220], [262, 216], [286, 212], [322, 218], [346, 213]].map(([a, b]) => <Path key={a} d={`M${a - 9} ${b} L${a} ${b - 26} L${a + 9} ${b} Z`} fill="#163D2F" />)}
    <Canche x={x} y={y + 1} k={0.92} />
  </Svg>;
}
