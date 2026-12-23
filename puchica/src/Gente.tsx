import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Figura } from './logic/semana';
import { C, HILOS, ROPA, ROPA_OSCURA } from './tema';

const PIEL = ['#8A5A3C', '#C68A5E', '#6E4630', '#A9714B', '#D9A37C', '#B87B52'], TINTA = C.tinta;
/** Cada color es también una persona distinta, para no depender solo del color: sombrero, gorra, moño, colochos, trenzas y gorro. */
const PEINADO = [
  <G key={0}><Path d="M-19 -4 Q0 -11 19 -4 L17 -1 Q0 -6 -17 -1 Z" fill={C.arena} /><Path d="M-9 -6 Q-9 -17 0 -16 Q9 -17 9 -6 Z" fill={C.arena} /><Path d="M-9 -7 H9" stroke={ROPA[0]} strokeWidth={3} /></G>,
  <Path key={1} d="M-11 -2 Q-12 -14 0 -14 Q12 -14 11 -3 H18 Q18 1 9 0 Z" fill={ROPA[1]} />,
  <G key={2}><Path d="M-12 2 Q-13 -13 0 -13 Q13 -13 12 2 Q8 -6 0 -6 Q-8 -6 -12 2 Z" fill={TINTA} /><Circle cy={-16} r={6} fill={TINTA} /><Circle cy={-12} r={3} fill={C.sol} /></G>,
  <Path key={3} d="M-13 1 a5 5 0 0 1 -1 -8 a6 6 0 0 1 6 -7 a7 7 0 0 1 14 0 a6 6 0 0 1 7 7 a5 5 0 0 1 0 8 Q8 -5 0 -5 T-13 1 Z" fill="#3A2418" />,
  <G key={4}><Path d="M-12 1 Q-13 -13 0 -13 Q13 -13 12 1 Q7 -8 0 -8 Q-7 -8 -12 1 Z" fill={TINTA} /><Path d="M-12 0 Q-17 9 -12 17 M12 0 Q17 9 12 17" stroke={TINTA} strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M-14 15 h5 M9 15 h5" stroke={ROPA[4]} strokeWidth={4} /></G>,
  <G key={5}><Path d="M-12 -2 Q-11 -17 0 -17 Q11 -17 12 -2 Z" fill={ROPA[5]} /><Path d="M-12 -3 H12" stroke={C.crema} strokeWidth={4} /><Circle cy={-18} r={4} fill={C.crema} /></G>,
];
const Cabeza = ({ c }: { c: number }) => <>
  <Circle r={11} fill={PIEL[c]} />{PEINADO[c]}
  <Circle cx={-4} cy={2} r={1.7} fill={TINTA} /><Circle cx={4} cy={2} r={1.7} fill={TINTA} /><Path d="M-3.5 6 Q0 9 3.5 6" stroke={TINTA} strokeWidth={1.6} fill="none" strokeLinecap="round" />
</>;
/** Una persona de pie, de `alto` puntos. Con `tapado` va debajo de una sombrilla y no se sabe quién es. */
export const Persona = memo(function Persona({ c, alto, tapado }: { c: number; alto: number; tapado?: boolean }) {
  return <Svg width={(alto * 42) / 60} height={alto} viewBox="-21 -28 42 60">
    <Ellipse cy={29} rx={15} ry={3} fill="#000000" fillOpacity={0.25} />
    <Path d="M-6 20 V27 M6 20 V27" stroke={tapado ? C.cafe : '#2A2030'} strokeWidth={7} strokeLinecap="round" />
    <Path d="M-15 21 Q-16 5 0 5 Q16 5 15 21 Q0 26 -15 21 Z" fill={tapado ? C.cafe : ROPA[c]} />
    {tapado ? <><Path d="M0 -22 V16" stroke={C.crema} strokeWidth={2.5} /><Path d="M-20 0 Q-18 -22 0 -22 Q18 -22 20 0 Q13 -5 7 0 Q0 -5 -7 0 Q-13 -5 -20 0 Z" fill={C.raya} /><Path d="M-7 0 Q-6 -16 0 -22 Q6 -16 7 0" stroke={C.cafe} strokeWidth={1.5} fill="none" /></>
      : <><Path d="M-15 17 Q0 22 15 17" stroke={C.crema} strokeOpacity={0.6} strokeWidth={2.5} fill="none" /><G transform="translate(0 -5)"><Cabeza c={c} /></G></>}
  </Svg>;
});
/** Canasto de mercado: ocupa lugar y no se mueve. */
export const Canasto = memo(function Canasto({ lado }: { lado: number }) {
  return <Svg width={lado} height={lado} viewBox="0 0 48 48">
    <Circle cx={15} cy={18} r={7} fill="#C8201A" /><Circle cx={25} cy={15} r={7} fill="#DD8A22" /><Circle cx={34} cy={18} r={7} fill="#2F7D55" />
    <Path d="M5 20 H43 L38 42 Q37 44 34 44 H14 Q11 44 10 42 Z" fill="#B98242" /><Path d="M7 28 H41 M9 36 H39 M17 20 L19 44 M31 20 L29 44" stroke="#8A5A26" strokeWidth={2} /><Rect x={3} y={17} width={42} height={6} rx={3} fill="#D7A765" />
  </Svg>;
});
export const BUS = { w: 246, h: 114 };
/** La camioneta del nivel: tres asientos. Los vacíos enseñan, en sombra, a quién espera. */
export const Bus = memo(function Bus({ c, van, ancho }: { c: number; van: number; ancho: number }) {
  return <Svg width={ancho} height={(ancho * BUS.h) / BUS.w} viewBox={`0 0 ${BUS.w} ${BUS.h}`}>
    <Path d="M18 12 H180 M28 6 V18 M97 6 V18 M168 6 V18" stroke={TINTA} strokeWidth={3} /><Rect x={34} y={0} width={24} height={12} rx={2} fill="#A9713A" /><Rect x={66} y={3} width={28} height={9} rx={4.5} fill="#2E86C9" /><Path d="M110 12 L114 1 H140 L144 12 Z" fill="#C99B4F" />
    <Path d="M4 30 Q4 18 16 18 H194 Q203 18 205 28 L210 56 L236 61 Q244 63 244 72 V94 H4 Z" fill={ROPA[c]} /><Path d="M6 20 H198" stroke={C.crema} strokeWidth={3} />
    <Path d="M4 82 H244" stroke={ROPA_OSCURA[c]} strokeWidth={8} /><Path d="M4 76 H244" stroke={C.crema} strokeWidth={2.5} />
    {[0, 1, 2].map((k) => <G key={k}><Rect x={12 + k * 58} y={26} width={50} height={44} rx={6} fill="#CDEBF6" />{ancho > 100 ? <G transform={`translate(${37 + k * 58} 53) scale(1.25)`} opacity={k < van ? 1 : 0.22}><Cabeza c={c} /></G> : null}</G>)}
    <Path d="M186 26 H193 Q198 26 199 31 L203 56 H186 Z" fill="#DFF3FA" /><Circle cx={236} cy={78} r={5.5} fill="#FFF3B0" stroke="#B9B9B9" strokeWidth={2} />
    {[40, 208].map((x) => <G key={x}><Circle cx={x} cy={96} r={16} fill={TINTA} /><Circle cx={x} cy={96} r={8.5} fill="#C9CDD2" /><Circle cx={x} cy={96} r={3.5} fill={C.rojo} /></G>)}
  </Svg>;
});
/** Un tejido de ocho por siete puntadas, con su orilla. */
export const Tejido = memo(function Tejido({ figura, lado }: { figura: Figura; lado: number }) {
  const u = 10;
  return <View><Svg width={lado} height={lado} viewBox="0 0 100 100">
    <Rect width={100} height={100} rx={4} fill={C.crema} /><Path d="M5 5 H95 M5 95 H95" stroke={C.vino} strokeWidth={5} strokeDasharray="6 4" />
    {figura.d.split('/').flatMap((f, y) => [...f].map((n, x) => (n === '.' ? null : <G key={`${x}-${y}`}><Rect x={10 + x * u} y={15 + y * u} width={u - 1} height={u - 1} rx={1} fill={HILOS[Number(n) - 1]} /><Path d={`M${11 + x * u} ${18 + y * u} h${u - 3} M${11 + x * u} ${21 + y * u} h${u - 3}`} stroke={C.crema} strokeOpacity={0.4} strokeWidth={1} /></G>)))}
  </Svg></View>;
});
