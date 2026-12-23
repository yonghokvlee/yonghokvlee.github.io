import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { C } from './tema';

const R = '#C8201A', A = '#17479E', V = '#005A3F', S = '#FFC61A', K = '#1C1512', B = '#FFF6E0', P = '#E94F8A', N = '#F0600A';
const DIBUJO: Record<string, React.ReactNode> = {
  llanta: <><Circle cx={24} cy={24} r={16} fill={K} /><Circle cx={24} cy={24} r={9} fill="#D5D9DD" /><Circle cx={24} cy={24} r={3.5} fill={R} /></>,
  antifaz: <><Path d="M7 18 Q24 12 41 18 Q42 32 33 32 Q27 32 24 26 Q21 32 15 32 Q6 32 7 18 Z" fill={K} /><Circle cx={16} cy={23} r={4} fill={B} /><Circle cx={32} cy={23} r={4} fill={B} /></>,
  lupa: <><Path d="M29 29 L40 40" stroke={N} strokeWidth={6} strokeLinecap="round" /><Circle cx={21} cy={21} r={12} fill="#BFE3F2" stroke={K} strokeWidth={4} /></>,
  corona: <><Path d="M8 34 L6 15 L16 23 L24 10 L32 23 L42 15 L40 34 Z" fill={S} stroke={K} strokeWidth={2} strokeLinejoin="round" /><Circle cx={24} cy={28} r={3} fill={R} /></>,
  rayo: <Path d="M27 5 L11 27 H22 L19 43 L37 19 H26 Z" fill={P} stroke={K} strokeWidth={2} strokeLinejoin="round" />,
  cohete: <><Path d="M14 40 L20 28 M24 43 V31 M34 40 L28 28" stroke={N} strokeWidth={4} strokeLinecap="round" /><Path d="M24 4 Q33 13 32 29 H16 Q15 13 24 4 Z" fill={R} /><Circle cx={24} cy={18} r={4} fill={B} /></>,
  elote: <><Path d="M24 5 Q34 14 31 34 H17 Q14 14 24 5 Z" fill={S} /><Path d="M18 16 H30 M17 22 H31 M17 28 H31 M24 7 V34" stroke={N} strokeWidth={1.6} /><Path d="M24 44 Q8 38 12 20 Q20 28 24 44 Q28 28 36 20 Q40 38 24 44 Z" fill={V} /></>,
  quetzal: <><Path d="M22 22 Q18 36 24 45 Q26 36 30 24 Z" fill={V} /><Circle cx={23} cy={13} r={8} fill={V} /><Path d="M15 14 Q14 30 26 30 Q36 28 33 14 Z" fill={V} /><Path d="M17 20 Q18 30 26 29 Q27 22 23 17 Z" fill={R} /><Path d="M15 12 L8 15 L15 17 Z" fill={S} /><Circle cx={20} cy={11} r={1.8} fill={B} /></>,
  volcan: <><Path d="M4 40 L18 16 H30 L44 40 Z" fill={A} /><Path d="M18 16 H30 L33 22 L28 27 L24 21 L20 27 L15 22 Z" fill={R} /><Path d="M24 13 Q18 8 24 3 Q31 8 24 13 Z" fill={N} /></>,
  sol: <G><Circle cx={24} cy={24} r={9} fill={N} />{[0, 45, 90, 135, 180, 225, 270, 315].map((g) => <Path key={g} d="M24 4 V11" stroke={N} strokeWidth={4} strokeLinecap="round" transform={`rotate(${g} 24 24)`} />)}</G>,
  barrilete: <><Path d="M24 4 L38 12 V28 L24 36 L10 28 V12 Z" fill={P} /><Path d="M24 4 V36 M10 12 L38 28 M38 12 L10 28" stroke={B} strokeWidth={2} /><Path d="M24 36 Q18 40 24 45" stroke={K} strokeWidth={2} fill="none" /></>,
  marimba: <>{[0, 1, 2, 3, 4, 5].map((i) => <Rect key={i} x={6 + i * 6.2} y={10 + i * 1.5} width={5} height={28 - i * 3} rx={1.5} fill={i % 2 ? N : R} />)}<Path d="M5 18 L43 20 M5 32 L43 27" stroke={K} strokeWidth={2} /></>,
  canasto: <><Path d="M12 22 Q12 6 24 6 Q36 6 36 22" stroke="#8A6426" strokeWidth={4} fill="none" /><Path d="M6 22 H42 L37 41 H11 Z" fill="#C99B4F" stroke={K} strokeWidth={2} strokeLinejoin="round" /><Path d="M9 29 H39 M11 35 H37" stroke="#8A6426" strokeWidth={2.5} /></>,
  mapa: <><Path d="M6 12 L18 7 L30 12 L42 7 V36 L30 41 L18 36 L6 41 Z" fill={V} stroke={K} strokeWidth={2} strokeLinejoin="round" /><Path d="M11 34 Q18 20 25 26 Q31 30 37 14" stroke={S} strokeWidth={3.5} fill="none" strokeDasharray="5 3" /><Circle cx={37} cy={14} r={4} fill={R} /></>,
  mecate: <><Rect x={8} y={14} width={32} height={24} rx={5} fill={P} stroke={K} strokeWidth={2} /><Path d="M24 14 V38 M8 26 H40" stroke={S} strokeWidth={4} /><Path d="M24 14 Q12 2 14 12 Q16 15 24 14 Q32 15 34 12 Q36 2 24 14 Z" fill={S} stroke={K} strokeWidth={1.5} /></>,
};

/** Calcomanía redonda. Sin ganar se ve solo la silueta del lugar que le toca. */
export function Calco({ id, lado, ganada }: { id: string; lado: number; ganada: boolean }) {
  return <Svg width={lado} height={lado} viewBox="-6 -6 60 60">
    <Circle cx={24} cy={24} r={28} fill={ganada ? B : 'rgba(255,255,255,0.12)'} stroke={ganada ? S : 'rgba(255,255,255,0.6)'} strokeWidth={ganada ? 4 : 2} strokeDasharray={ganada ? undefined : '5 5'} />
    {ganada ? DIBUJO[id] : <Path d="M18 23 V19 A6 6 0 0 1 30 19 V23 M15 23 H33 V35 H15 Z" fill="none" stroke={C.blanco} strokeWidth={2.5} strokeLinejoin="round" />}
  </Svg>;
}

export function Estrella({ lado, llena }: { lado: number; llena: boolean }) {
  return <Svg width={lado} height={lado} viewBox="0 0 24 24"><Path d="M12 2 L15 9 L22.5 9.6 L16.8 14.5 L18.6 22 L12 18 L5.4 22 L7.2 14.5 L1.5 9.6 L9 9 Z" fill={llena ? S : 'rgba(0,0,0,0.12)'} stroke={llena ? K : 'rgba(0,0,0,0.45)'} strokeWidth={1.6} strokeLinejoin="round" /></Svg>;
}
