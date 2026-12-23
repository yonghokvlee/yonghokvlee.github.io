import Svg, { Path } from 'react-native-svg';
import type { Nivel } from './logica';

const punto = (r: number, g: number) => { const a = (g * Math.PI) / 180; return `${(60 + r * Math.sin(a)).toFixed(1)} ${(60 - r * Math.cos(a)).toFixed(1)}`; };
/** Grados de la aguja: cada veredicto tiene su tramo y dentro de él se mueve con la diferencia por galón. */
const TRAMO: Record<Nivel, [number, number, number, number]> = { bueno: [-1.5, 0.1, -78, -26], normal: [0, 1.5, -10, 10], algo: [0.1, 1.5, 24, 44], caro: [1, 4, 56, 78] };
/** Aguja como la del tanque: a la izquierda barato, a la derecha caro. */
export function Medidor({ dif, nivel, color }: { dif: number; nivel: Nivel; color: string }) {
  const [a, b, x0, x1] = TRAMO[nivel], g = x0 + Math.max(0, Math.min(1, (dif - a) / (b - a))) * (x1 - x0);
  return <Svg width={112} height={66} viewBox="0 0 120 70">
    {[-78, -52, -26, 0, 26, 52, 78].map((x) => <Path key={x} d={`M${punto(Math.abs(x) === 78 || !x ? 42 : 47, x)} L${punto(55, x)}`} stroke={color} strokeWidth={Math.abs(x) === 78 || !x ? 3.5 : 2} />)}
    <Path d={`M${punto(-7, g)} L${punto(40, g)}`} stroke={color} strokeWidth={4} /><Path d="M54.5 60 a5.5 5.5 0 1 0 11 0 a5.5 5.5 0 1 0 -11 0" fill={color} />
  </Svg>;
}
