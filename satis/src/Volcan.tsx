import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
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
const CONO = 'M-10 226 Q92 178 150 74 Q160 62 170 67 Q180 72 191 66 Q202 62 210 76 Q262 176 372 226 V250 H-10 Z';
const P0 = [84, 196], P1 = [150, 168], P2 = [118, 128], P3 = [178, 66];
/** Punto del sendero, de 0 (abajo) a 1 (cumbre). */
export function punto(v: number): [number, number] {
  const t = Math.max(0, Math.min(1, v)), u = 1 - t, f = (i: number) => u ** 3 * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t ** 3 * P3[i];
  return [f(0), f(1)];
}
/** El volcán de la materia, con el sendero ya andado y Canche en el punto donde va la persona. */
export function Volcan({ color, v, ancho, alto = 250 }: { color: string; v: number; ancho: number; alto?: number }) {
  // En un espacio bajo se aleja el dibujo, para que quepan la bandera y el sol.
  const entero = alto / ancho < 250 / 360;
  const [x, y] = punto(v), hecho = Array.from({ length: 21 }, (_, i) => punto((v * i) / 20)).map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(' ');
  return <Svg width={ancho} height={alto} viewBox={entero ? '-30 28 420 222' : '0 0 360 250'} preserveAspectRatio="xMidYMax slice" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Defs><LinearGradient id="alba" gradientUnits="userSpaceOnUse" x1="0" y1={entero ? 28 : 0} x2="0" y2="250"><Stop offset="0" stopColor={C.noche} /><Stop offset="0.45" stopColor={C.alba} /><Stop offset="0.8" stopColor={C.horizonte} /></LinearGradient><ClipPath id="cono"><Path d={CONO} /></ClipPath></Defs>
    <Rect x={-60} y={0} width={480} height={250} fill="url(#alba)" />
    <Circle cx={300} cy={128} r={19} fill="#FFE7B0" />
    <Path d="M-60 176 L-6 140 L22 148 L62 118 L96 146 L150 150 L262 148 L318 122 L352 140 L420 128 V250 H-60 Z" fill="#7FA39C" />
    <Path d="M-60 200 Q-20 168 20 172 T96 178 T250 176 T330 160 T460 184 V250 H-60 Z" fill="#3F726F" />
    <Path d={CONO} fill={color} />
    <G clipPath="url(#cono)"><Path d="M178 58 Q186 110 172 150 Q160 200 190 250 H-20 V58 Z" fill="#06222A" opacity={0.34} /><Path d="M140 58 H222 L221 97 L207 88 L198 104 L186 90 L175 110 L163 92 L140 99 Z" fill={C.nube} /><Path d="M140 58 H178 L181 98 L175 110 L163 92 L140 99 Z" fill="#B9CCD0" /></G>
    <Path d={`M${P0} C${P1} ${P2} ${P3}`} stroke={C.nube} strokeWidth={2.6} strokeDasharray="0.5 8" strokeLinecap="round" fill="none" />
    <Path d={hecho} stroke={C.maiz} strokeWidth={4.5} strokeLinecap="round" fill="none" />
    <Path d="M178 66 V40" stroke={C.nube} strokeWidth={2.4} strokeLinecap="round" /><Path d="M179 40 L200 47 L179 54 Z" fill={C.lava} />
    <Path d="M-60 214 Q40 196 130 214 T360 208 T460 220 V250 H-60 Z" fill={C.pino} />
    {[[14, 214], [36, 220], [262, 216], [286, 212], [322, 218], [346, 213]].map(([a, b]) => <Path key={a} d={`M${a - 9} ${b} L${a} ${b - 26} L${a + 9} ${b} Z`} fill="#071F1D" />)}
    <Canche x={x} y={y + 1} k={0.92} />
  </Svg>;
}
