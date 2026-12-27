import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { FORMULAS, leida, partir, type Trozo } from './data/formulas.ts';
import { C, F } from './tema.ts';
import { T } from './ui.tsx';

const Fila = ({ l, z }: { l: Trozo[]; z: number }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: z * 0.22 }}>{l.map((x, k) => <Pieza key={k} x={x} z={z} />)}</View>;
function Pieza({ x, z }: { x: Trozo; z: number }) {
  if (typeof x === 'string') return <T style={{ fontFamily: F.m, fontSize: z, lineHeight: z * 1.35 }}>{x.replace(/\)\(/g, ')\u200a(')}</T>;
  if ('r' in x) return <View style={{ flexDirection: 'row', alignItems: 'stretch' }}><View style={{ width: z * 0.55 }}><Svg width="100%" height="100%" viewBox="0 0 10 20" preserveAspectRatio="none"><Path d="M0.5 12 L2.6 10.6 L5.4 18.8 L9.6 0.8" stroke={C.tinta} strokeWidth={1.7} fill="none" strokeLinejoin="round" /></Svg></View><View style={{ borderTopWidth: 2, borderColor: C.tinta, paddingHorizontal: 3, paddingTop: 1 }}><Fila l={x.r} z={z} /></View></View>;
  const chica = z * 0.92;
  return <View style={{ alignItems: 'center' }}><View style={{ paddingHorizontal: 5, paddingBottom: 1 }}><Fila l={x.n} z={chica} /></View><View style={{ height: 2, alignSelf: 'stretch', backgroundColor: C.tinta }} /><View style={{ paddingHorizontal: 5, paddingTop: 1 }}><Fila l={x.d} z={chica} /></View></View>;
}
/** Las fórmulas del tema, dibujadas como en el cuaderno. */
export function Formula({ k }: { k: string }) {
  const l = FORMULAS[k]; if (!l) return null;
  return <View testID="formula" style={{ marginTop: 18, gap: 14 }}>{l.map((f) => <View key={f} accessible accessibilityRole="text" accessibilityLabel={leida(f)}><Fila l={partir(f)} z={f.replace(/\{([^{}]*)\}\/\{([^{}]*)\}/g, (_, a: string, b: string) => (a.length > b.length ? a : b)).length > 30 ? 19 : 23} /></View>)}</View>;
}
