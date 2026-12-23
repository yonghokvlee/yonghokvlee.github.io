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

/** Todos los íconos salen de aquí: mismo grosor, puntas rectas. */
const TRAZOS = { abajo: 'M5 9 l7 7 l7 -7', borrar: 'M8 5 H21 V19 H8 L2 12 Z M11.5 9 l6 6 M17.5 9 l-6 6', listo: 'M4 12.5 L9.5 18 L20 6.5', mas: 'M12 4 V20 M4 12 H20', menos: 'M4 12 H20' };
export const Icono = ({ de, color = C.tinta, tam = 22 }: { de: keyof typeof TRAZOS; color?: string; tam?: number }) => <Svg width={tam} height={tam} viewBox="0 0 24 24"><Path d={TRAZOS[de]} stroke={color} strokeWidth={2} fill="none" strokeLinecap="square" /></Svg>;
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
