import type { ReactNode } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from './tema';
const hangul = (x: ReactNode): boolean => (Array.isArray(x) ? x.some(hangul) : typeof x === 'string' && /[가-힣]/.test(x));
/** La letra de la app no trae coreano: en ese caso usa la del sistema, para que las negritas sigan siendo negritas. */
export function T({ style, ...p }: TextProps) {
  const e = StyleSheet.flatten([s.t, style])!;
  return <Text maxFontSizeMultiplier={1.3} {...p} style={hangul(p.children) ? { ...e, fontFamily: undefined, fontWeight: e.fontFamily === F.fuerte ? '700' : '400', fontSize: Math.round(e.fontSize! * 0.88) } : e} />;
}

/** Trazos de Iconoir (MIT, ver CREDITOS.md); el de borrar es propio, con el mismo grosor. */
const TRAZOS = { abajo: 'M6 9L12 15L18 9', borrar: 'M8.5 5.5H20V18.5H8.5L3 12Z M11.5 9.5L16.5 14.5M16.5 9.5L11.5 14.5', listo: 'M5 13L9 17L19 7', mas: 'M6 12H18M12 6V18', menos: 'M6 12H18',
  revisar: 'M12 4L12 8M4 8L6.5 10.5M17.5 10.5L20 8M3 17H6M12 17L13 11M18 17H21M8.5 20.001H4C2.74418 18.3295 2 16.2516 2 14C2 8.47715 6.47715 4 12 4C17.5228 4 22 8.47715 22 14C22 16.2516 21.2558 18.3295 20 20.001L15.5 20M12 23C13.6569 23 15 21.6569 15 20C15 18.3431 13.6569 17 12 17C10.3431 17 9 18.3431 9 20C9 21.6569 10.3431 23 12 23Z',
  precios: 'M20 20H4V4M4 16.5L12 9L15 12L19.5 7.5',
  calcular: 'M1 21V3C1 1.89543 1.89543 1 3 1H21C22.1046 1 23 1.89543 23 3V21C23 22.1046 22.1046 23 21 23H3C1.89543 23 1 22.1046 1 21ZM15 7L17 7H19M15 15.5H17L19 15.5M15 18.5H17H19M5 7H7M9 7H7M7 7V5M7 7V9M5.58609 18.4142L7.0003 17M8.41452 15.5858L7.0003 17M7.0003 17L5.58609 15.5858M7.0003 17L8.41452 18.4142',
  cargas: 'M8 14L16 14M8 10L10 10M8 18L12 18M10 3H6C4.89543 3 4 3.89543 4 5V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V5C20 3.89543 19.1046 3 18 3H14.5M10 3V1M10 3V5' };
export const Icono = ({ de, color = C.tinta, tam = 24 }: { de: keyof typeof TRAZOS; color?: string; tam?: number }) => <Svg width={tam} height={tam} viewBox="0 0 24 24"><Path d={TRAZOS[de]} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
export const Flecha = ({ sube, color }: { sube: boolean; color: string }) => <Svg width={20} height={18} viewBox="0 0 20 18"><Path d={sube ? 'M10 1 L19 17 H1 Z' : 'M10 17 L1 1 H19 Z'} fill={color} /></Svg>;

/** Una fila de opciones en texto; la elegida va subrayada. */
export function Opciones<K extends string | number>({ lista, activa, elegir, oscuro, margen = 0 }: { lista: { k: K; id: string; texto: string }[]; activa: K; elegir: (k: K) => void; oscuro?: boolean; margen?: number }) {
  return <View style={[s.fila, { paddingHorizontal: margen }]}>{lista.map(({ k, id, texto }) => { const si = k === activa; return <Pressable key={k} testID={id} accessibilityRole="button" accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => elegir(k)} style={s.opcion}>
    <View style={[s.raya, si && { borderColor: C.ambar }]}><T style={[s.opcionT, { color: oscuro ? (si ? C.blanco : C.tenue) : si ? C.tinta : C.gris }, si && { fontFamily: F.fuerte }]}>{texto}</T></View>
  </Pressable>; })}</View>;
}
/** Abre una página fuera de la app. En la web es un enlace de verdad, para que el navegador no lo bloquee. */
export const Enlace = ({ url, testID, style, children }: { url: string; testID: string; style?: StyleProp<ViewStyle>; children: ReactNode }) => <Pressable testID={testID} accessibilityRole="link" style={style} {...(Platform.OS === 'web' ? { href: url, hrefAttrs: { target: '_blank', rel: 'noopener' } } : { onPress: () => { Linking.openURL(url).catch(() => {}); } })}>{children}</Pressable>;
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
