import { Pressable, StyleSheet, Text, type TextProps } from 'react-native';
import { C, F } from './tema';
export const T = ({ style, ...p }: TextProps) => <Text maxFontSizeMultiplier={1.3} {...p} style={[s.t, style]} />;
export function Ficha({ texto, activa, onPress, testID }: { texto: string; activa: boolean; onPress: () => void; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: activa }} aria-pressed={activa} onPress={onPress} style={[s.ficha, activa && s.si]}>
    <T style={[s.fichaT, activa && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
export function Boton({ texto, onPress, fuerte, testID }: { texto: string; onPress: () => void; fuerte?: boolean; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.boton, fuerte && { backgroundColor: C.noche }, pressed && { opacity: 0.75 }]}>
    <T style={[s.botonT, fuerte && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
const s = StyleSheet.create({
  t: { fontFamily: F.medio, fontSize: 18, lineHeight: 24, color: C.tinta },
  ficha: { flex: 1, minHeight: 44, paddingHorizontal: 4, borderRadius: 12, borderWidth: 1.5, borderColor: C.linea, backgroundColor: C.blanco, justifyContent: 'center', alignItems: 'center' },
  si: { backgroundColor: C.noche, borderColor: C.noche },
  fichaT: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 21, textAlign: 'center' },
  boton: { flex: 1, minHeight: 48, paddingHorizontal: 12, borderRadius: 14, borderWidth: 2, borderColor: C.noche, justifyContent: 'center', alignItems: 'center' },
  botonT: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 22, textAlign: 'center', color: C.noche },
});
