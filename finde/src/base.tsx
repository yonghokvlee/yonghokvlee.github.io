import { Linking, Pressable, StyleSheet, Text, type TextProps } from 'react-native';
import { C, F } from './tema';
export const abrir = (u: string) => { Linking.openURL(u).catch(() => {}); };
export const T = ({ style, ...p }: TextProps) => <Text maxFontSizeMultiplier={1.4} {...p} style={[s.t, style]} />;
export function Ficha({ texto, activa, onPress, testID }: { texto: string; activa: boolean; onPress: () => void; testID?: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: activa }} aria-pressed={activa} onPress={onPress} style={[s.ficha, activa && s.si]}>
    <T numberOfLines={1} style={[s.fichaT, activa && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
export function Boton({ texto, onPress, fuerte, testID, etiqueta, angosto }: { texto: string; onPress: () => void; fuerte?: boolean; testID?: string; etiqueta?: string; angosto?: boolean }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={etiqueta ?? texto} onPress={onPress} style={({ pressed }) => [s.boton, angosto && { paddingHorizontal: 8 }, fuerte && { backgroundColor: C.azul }, pressed && { opacity: 0.75 }]}>
    <T numberOfLines={1} style={{ fontFamily: F.fuerte, fontSize: 15, color: fuerte ? C.blanco : C.azul }}>{texto}</T>
  </Pressable>;
}
const s = StyleSheet.create({
  t: { fontFamily: F.texto, fontSize: 16, lineHeight: 23, color: C.tinta },
  ficha: { minHeight: 44, minWidth: 44, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1.5, borderColor: C.linea, backgroundColor: C.blanco, justifyContent: 'center', alignItems: 'center' },
  si: { backgroundColor: C.azul, borderColor: C.azul },
  fichaT: { fontFamily: F.medio, fontSize: 15 },
  boton: { minHeight: 44, paddingHorizontal: 13, borderRadius: 12, borderWidth: 1.5, borderColor: C.azul, alignItems: 'center', justifyContent: 'center' },
});
