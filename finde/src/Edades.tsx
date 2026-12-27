import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { T } from './base';
import { C, F } from './tema';
import type { Textos } from './textos';
/** Hasta antes de entrar a primaria. */
export const EDADES = [0, 1, 2, 3, 4, 5, 6];
export const textoEdad = (n: number, t: Textos) => (n === 0 ? t.bebe : `${n}${t.anios === '살' ? '' : ' '}${n === 1 ? t.aniosUno : t.anios}`);
/** «2 y 5 años»: las edades de todos los hermanos. */
export const textoEdades = (v: number[], t: Textos) => (v.length === 1 ? textoEdad(v[0], t) : t.varias(v));
/** Siete círculos en un renglón, iguales en la portada y en los ajustes. Se pueden marcar varios hermanos; tocar uno marcado lo quita. */
export function Edades({ edades, alElegir, id, fondo = C.blanco, t }: { edades: number[]; alElegir: (v: number[]) => void; id: string; fondo?: string; t: Textos }) {
  const mini = useWindowDimensions().width < 350;
  return <View style={s.edades}>{EDADES.map((n) => { const si = edades.includes(n); return <Pressable key={n} testID={`${id}-${n}`} accessibilityRole="button" accessibilityLabel={textoEdad(n, t)} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => alElegir(si ? edades.filter((x) => x !== n) : [...edades, n])} style={[s.edad, mini && { marginHorizontal: -3 }]}><View style={[s.disco, mini && s.discoMini, { backgroundColor: si ? C.verde : fondo }]}><T maxFontSizeMultiplier={1.2} style={{ fontFamily: F.medio, fontSize: 17, color: si ? C.blanco : C.tinta }}>{n}</T></View></Pressable>; })}</View>;
}
const s = StyleSheet.create({
  edades: { flexDirection: 'row', justifyContent: 'space-between', maxWidth: 380, marginHorizontal: -1 },
  edad: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disco: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  discoMini: { width: 35, height: 35 },
});
