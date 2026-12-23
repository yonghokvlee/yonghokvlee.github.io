import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { ClaseAuto } from '../data/tipos.ts';
import { TALLA } from '../geometria.ts';
export const PINTURA = { A: '#C8322B', B: '#2468B0', C: '#E8E6DD' };
const osc = 'rgba(0,0,0,.22)', vid = '#24343D';
/** Vehículos vistos desde arriba, con el frente hacia el norte. */
const FORMA: Record<ClaseAuto, (c: string) => React.ReactNode> = {
  carro: (c) => <><Path d="M3 9Q3.500 1 13.500 1T24 9V43Q24 49 13.500 49T3 43Z" fill={c} /><Path d="M5 16Q13.500 11 22 16L20 22H7Z" fill={vid} /><Path d="M6 40Q13.500 43 21 40L19.500 35.500H7.500Z" fill={vid} /><Path d="M4.600 18L6 22.500V34L4.600 38ZM22.400 18L21 22.500V34L22.400 38Z" fill={vid} /><Path d="M7 23H20V34.500H7Z" fill="#fff" opacity=".13" /><Path d="M5 4.500l4-1.800M22 4.500l-4-1.800" stroke="#FFF6D8" strokeWidth="1.800" /><Path d="M5 47l4 1M22 47l-4 1" stroke="#FF6B5E" strokeWidth="1.800" /><Rect x="1" y="17.500" width="2.600" height="3" rx="1" fill={c} /><Rect x="23.400" y="17.500" width="2.600" height="3" rx="1" fill={c} /></>,
  pickup: (c) => <><Path d="M3 8Q3.500 1 14 1T25 8V53Q25 55 23 55H5Q3 55 3 53Z" fill={c} /><Path d="M5.500 14Q14 10 22.500 14L21 19.500H7Z" fill={vid} /><Path d="M7 26.500H21V29H7Z" fill={vid} /><Path d="M7 20H21V26H7Z" fill="#fff" opacity=".13" /><Rect x="6" y="31.500" width="16" height="20.500" fill={osc} /><Path d="M9.500 32V52M14 32V52M18.500 32V52" stroke={osc} strokeWidth="1" /><Path d="M5 4.300l4-1.800M23 4.300l-4-1.800" stroke="#FFF6D8" strokeWidth="1.800" /><Rect x="0.800" y="16" width="2.600" height="3" rx="1" fill={c} /><Rect x="24.600" y="16" width="2.600" height="3" rx="1" fill={c} /></>,
  // Camioneta de parrilla
  bus: () => <><Rect x="3" y="2" width="27" height="81" rx="5" fill="#C8322B" /><Path d="M7 2.500H26L27 11H6Z" fill="#F0B429" /><Path d="M5.500 12H27.500L26 17.500H7Z" fill={vid} /><Rect x="6" y="20" width="21" height="58" rx="2" fill="#F4EFE0" /><Path d="M6 24H27M6 72H27" stroke="#1E7A4C" strokeWidth="3.500" /><Path d="M6 28.500H27M6 67.500H27" stroke="#2468B0" strokeWidth="2" /><Rect x="9" y="33" width="15" height="31" fill="none" stroke="#7A7F7C" strokeWidth="1.400" /><Path d="M9 40.700H24M9 48.500H24M9 56.300H24M16.500 33V64" stroke="#7A7F7C" strokeWidth="1.100" /><Rect x="10.500" y="42" width="5" height="5.200" fill="#B9773F" /><Rect x="17.600" y="50" width="5.300" height="5" fill="#5B7D3A" /><Path d="M6 4.500h4M23 4.500h4" stroke="#FFF6D8" strokeWidth="2" /></>,
  moto: (c) => <><Rect x="6" y="0.500" width="4" height="10" rx="2" fill="#15181A" /><Rect x="5.700" y="25" width="4.600" height="10.500" rx="2" fill="#15181A" /><Path d="M1.500 10.500Q8 6.500 14.500 10.500" stroke="#2C3236" strokeWidth="2" fill="none" strokeLinecap="round" /><Path d="M5 9h6l1 18H4z" fill={c} /><Path d="M3.500 17.500Q8 13 12.500 17.500L11.500 25H4.500Z" fill="#F07A1C" /><Path d="M4.500 20.500H11.500" stroke="#E9ECEA" strokeWidth="1.600" /><Circle cx="8" cy="16.500" r="4.300" fill="#1D2326" /></>,
  bici: (c) => <><Rect x="5.800" y="0.500" width="2.400" height="11" rx="1.200" fill="#15181A" /><Rect x="5.800" y="22" width="2.400" height="11.500" rx="1.200" fill="#15181A" /><Path d="M1.500 9.500H12.500" stroke="#15181A" strokeWidth="1.700" strokeLinecap="round" /><Path d="M7 9V25" stroke={c} strokeWidth="2" /><Path d="M2.500 17Q7 13 11.500 17L10 23H4Z" fill="#3F9A63" /><Path d="M3 17L2.500 10M11 17L11.500 10" stroke="#B9773F" strokeWidth="2" strokeLinecap="round" /><Circle cx="7" cy="15.800" r="3.500" fill="#F4F4EF" /></>,
  ambulancia: () => <><Path d="M4 9Q4.500 1.500 15 1.500T26 9V56Q26 58.500 23.500 58.500H6.500Q4 58.500 4 56Z" fill="#FBFBF8" /><Path d="M6 13Q15 9 24 13L22.500 19H7.500Z" fill={vid} /><Rect x="7" y="23" width="16" height="33" rx="1.500" fill="#fff" stroke="#D8DCD9" strokeWidth="1" /><Path d="M13 33h4v5h5v4h-5v5h-4v-5H8v-4h5z" fill="#C4161C" /><Path d="M4 24V54M26 24V54" stroke="#C4161C" strokeWidth="1.800" /><Path d="M6 4.500l4-1.800M24 4.500l-4-1.800" stroke="#FFF6D8" strokeWidth="1.800" /></>,
  peaton: () => <><Ellipse cx="10" cy="11" rx="8.500" ry="4.600" fill="#7A3FA0" /><Path d="M4 9L4.500 3.500M16 9L15.500 4" stroke="#B9773F" strokeWidth="2.600" strokeLinecap="round" /><Circle cx="10" cy="10.200" r="4.200" fill="#2B1D16" /></>,
};
export function Vehiculo({ k, color, escala, pide, prende, sirena }: { k: ClaseAuto; color: string; escala: number; pide?: 'izq' | 'der'; prende?: boolean; sirena?: boolean }) {
  const [w, h] = TALLA[k], x = pide === 'izq' ? 3.5 : w - 3.5;
  return (
    <Svg width={w * escala} height={h * escala} viewBox={`0 0 ${w} ${h}`}>
      {k !== 'peaton' && k !== 'bici' && k !== 'moto' && <Rect x="2" y="3" width={w - 2} height={h - 3} rx="6" fill="rgba(0,0,0,.18)" />}
      {FORMA[k](color)}
      {pide && <G opacity={prende ? 1 : 0}><Circle cx={x} cy="4.500" r="3.600" fill="#FFB21A" /><Circle cx={x} cy={h - 4.5} r="3.600" fill="#FFB21A" /></G>}
      {sirena && <Rect x={prende ? 8 : 15.500} y="19.800" width="6.500" height="3.400" rx="1.200" fill="#16B364" />}
    </Svg>
  );
}
