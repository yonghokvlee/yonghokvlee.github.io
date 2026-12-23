import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type TextProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from './tema';
const hangul = (x: ReactNode): boolean => (Array.isArray(x) ? x.some(hangul) : typeof x === 'string' && /[가-힣]/.test(x));
/** La letra de la app no trae coreano: en ese caso usa la del sistema, para que las negritas sigan siendo negritas. */
export function T({ style, ...p }: TextProps) {
  const e = StyleSheet.flatten([s.t, style])!;
  return <Text maxFontSizeMultiplier={1.3} {...p} style={hangul(p.children) ? { ...e, fontFamily: undefined, fontWeight: e.fontFamily === F.fuerte ? '700' : '400', fontSize: Math.round(e.fontSize! * 0.88) } : e} />;
}

/** Trazos de Iconoir (MIT, ver CREDITOS.md); el de borrar es propio, con el mismo grosor. */
const TRAZOS = { abajo: 'M6 9L12 15L18 9', borrar: 'M8.5 5.5H20V18.5H8.5L3 12Z M11.5 9.5L16.5 14.5M16.5 9.5L11.5 14.5', listo: 'M5 13L9 17L19 7', mas: 'M6 12H18M12 6V18', menos: 'M6 12H18' };
export const Icono = ({ de, color = C.tinta, tam = 24 }: { de: keyof typeof TRAZOS; color?: string; tam?: number }) => <Svg width={tam} height={tam} viewBox="0 0 24 24"><Path d={TRAZOS[de]} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
export const Flecha = ({ sube, color }: { sube: boolean; color: string }) => <Svg width={20} height={18} viewBox="0 0 20 18"><Path d={sube ? 'M10 1 L19 17 H1 Z' : 'M10 17 L1 1 H19 Z'} fill={color} /></Svg>;

/** Una fila de opciones en texto; la elegida va subrayada. */
export function Opciones<K extends string | number>({ lista, activa, elegir, oscuro, margen = 0 }: { lista: { k: K; id: string; texto: string }[]; activa: K; elegir: (k: K) => void; oscuro?: boolean; margen?: number }) {
  return <View style={[s.fila, { paddingHorizontal: margen }]}>{lista.map(({ k, id, texto }) => { const si = k === activa; return <Pressable key={k} testID={id} accessibilityRole="button" accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => elegir(k)} style={s.opcion}>
    <View style={[s.raya, si && { borderColor: C.ambar }]}><T style={[s.opcionT, { color: oscuro ? (si ? C.blanco : C.tenue) : si ? C.tinta : C.gris }, si && { fontFamily: F.fuerte }]}>{texto}</T></View>
  </Pressable>; })}</View>;
}
export function Boton({ texto, onPress, fuerte, testID }: { texto: string; onPress: () => void; fuerte?: boolean; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.boton, fuerte ? { backgroundColor: C.noche } : { borderColor: C.tinta, borderWidth: 1.5 }, pressed && { opacity: 0.7 }]}>
    <T style={[s.botonT, fuerte && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
const s = StyleSheet.create({
  t: { fontFamily: F.medio, fontSize: 18, lineHeight: 24, color: C.tinta },
  fila: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24 },
  opcion: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  raya: { borderBottomWidth: 3, borderColor: 'transparent', paddingTop: 3 },
  opcionT: { fontSize: 19, lineHeight: 24 },
  boton: { flex: 1, minHeight: 52, paddingHorizontal: 12, borderRadius: 3, justifyContent: 'center', alignItems: 'center' },
  botonT: { fontFamily: F.fuerte, fontSize: 19, lineHeight: 24, textAlign: 'center' },
});
