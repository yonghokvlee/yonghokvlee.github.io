import { Linking, Pressable, StyleSheet, Text, type TextProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from './tema';
export const abrir = (u: string) => { Linking.openURL(u).catch(() => {}); };
const HANGUL = /[가-힣]/, PESO: Record<string, '400' | '600' | '700'> = { [F.texto]: '400', [F.medio]: '600', [F.fuerte]: '700' };
const plano = (x: unknown): string => (Array.isArray(x) ? x.map(plano).join('') : typeof x === 'string' ? x : '');
/** Archivo no trae coreano: ahí se usa la letra del teléfono con el mismo peso, para que los títulos no salgan delgados. */
export function T({ style, ...p }: TextProps) {
  const e = StyleSheet.flatten([s.t, style])!;
  return <Text maxFontSizeMultiplier={1.4} {...p} style={HANGUL.test(plano(p.children)) ? { ...e, fontFamily: undefined, fontWeight: PESO[e.fontFamily ?? F.texto] } : e} />;
}
export function Ficha({ texto, activa, onPress, testID, ancho, claro, llama }: { /** En amarillo: es lo que hay que tocar. */ llama?: boolean; /** Sobre el color del día. */ claro?: boolean; texto: string; activa: boolean; onPress: () => void; testID?: string; /** Ancho mínimo, para que una cuadrícula quede pareja. */ ancho?: number }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: activa }} aria-pressed={activa} onPress={onPress} style={({ pressed }) => [s.ficha, ancho ? { minWidth: ancho, paddingHorizontal: 8 } : null, activa && s.si, claro && s.fichaClara, llama && { backgroundColor: C.amarillo, borderColor: C.amarillo }, claro && activa && { backgroundColor: C.blanco }, pressed && { opacity: 0.7 }]}>
    <T numberOfLines={1} style={[s.fichaT, activa !== !!claro && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
/** `fuerte`: la acción principal. `claro`: sobre el color del día. Sin ninguno: un enlace de texto. */
export function Boton({ texto, onPress, fuerte, claro, blanco, testID, etiqueta }: { /** Enlace sobre el color del día. */ blanco?: boolean; texto: string; onPress: () => void; fuerte?: boolean; claro?: boolean; testID?: string; etiqueta?: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={etiqueta ?? texto} onPress={onPress} style={({ pressed }) => [s.boton, fuerte && { backgroundColor: claro ? C.amarillo : C.tinta, paddingHorizontal: 16, alignItems: 'center' }, pressed && { opacity: 0.7 }]}>
    <T numberOfLines={1} style={[s.botonT, { color: blanco ? C.blanco : !!fuerte === !!claro ? C.tinta : C.blanco }, !fuerte && s.enlace]}>{texto}</T>
  </Pressable>;
}
const TRAZO = { mandar: 'M4 20 l1.4 -4.2 A8.5 8.5 0 1 1 8.6 18.7 Z', guardar: 'M6 4 h12 v16 l-6 -4.5 L6 20 Z' };
/** Un solo trazo y un solo grosor para todos los iconos. */
export function Icono({ cual, etiqueta, onPress, color = C.tinta, lleno, testID }: { cual: keyof typeof TRAZO; etiqueta: string; onPress: () => void; color?: string; lleno?: boolean; testID?: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} style={({ pressed }) => [s.icono, pressed && { opacity: 0.5 }]}>
    <Svg width={22} height={22} viewBox="0 0 24 24"><Path d={TRAZO[cual]} stroke={color} strokeWidth={1.8} fill={lleno ? color : 'none'} strokeLinejoin="round" /></Svg>
  </Pressable>;
}
const s = StyleSheet.create({
  t: { fontFamily: F.texto, fontSize: 16, lineHeight: 23, color: C.tinta },
  ficha: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, borderRadius: 4, borderWidth: 1, borderColor: C.linea, backgroundColor: C.blanco, justifyContent: 'center', alignItems: 'center' },
  si: { backgroundColor: C.tinta, borderColor: C.tinta },
  fichaClara: { backgroundColor: 'transparent', borderColor: '#FFFFFF8C' },
  fichaT: { fontFamily: F.medio, fontSize: 16 },
  boton: { minHeight: 44, minWidth: 44, borderRadius: 4, justifyContent: 'center', alignItems: 'flex-start' },
  botonT: { fontFamily: F.medio, fontSize: 16 },
  enlace: { textDecorationLine: 'underline' },
  icono: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
