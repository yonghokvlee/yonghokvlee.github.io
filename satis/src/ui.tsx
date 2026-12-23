import { useEffect, useRef, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { idiomaActual, tr } from './idioma.ts';
import { C, F } from './tema.ts';

const COREANO = Platform.OS === 'web' ? ({ wordBreak: 'keep-all', overflowWrap: 'break-word' } as unknown as TextStyle) : null;
/** Barlow no trae hangul y el teléfono lo pintaba siempre delgado: en coreano se usa la letra del sistema con su grosor real. */
const GROSOR: Record<string, TextStyle['fontWeight']> = { [F.t]: '400', [F.m]: '600', [F.g]: '700' };
export function T({ children, style, ...r }: { children: ReactNode; style?: StyleProp<TextStyle>; accessibilityRole?: 'header'; accessibilityLiveRegion?: 'polite'; testID?: string }) {
  const f = StyleSheet.flatten([e.t, COREANO, style]) as TextStyle;
  return <Text maxFontSizeMultiplier={1.4} {...r} style={idiomaActual() === 'ko' ? [f, { fontFamily: undefined, fontWeight: GROSOR[f.fontFamily ?? F.t] }] : f}>{children}</Text>;
}
export const H = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <T accessibilityRole="header" style={[e.h, style]}>{children}</T>;
export function Boton({ texto, detalle, onPress, tono = 'lava', testID, style, color }: { color?: string; texto: string; detalle?: string; onPress: () => void; tono?: 'lava' | 'claro' | 'texto'; testID?: string; style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto} testID={testID} onPress={onPress}
    style={({ pressed }) => [e.boton, tono === 'claro' && e.claro, tono === 'texto' && e.texto, pressed && { transform: [{ scale: 0.98 }] }, style]}>
    <T style={[e.botonT, tono !== 'lava' && { fontFamily: F.m, fontSize: 18, lineHeight: 24 }, color ? { color } : null]}>{texto}</T>
    {detalle ? <T style={{ fontSize: 16, lineHeight: 21, textAlign: 'center' }}>{detalle}</T> : null}
  </Pressable>;
}
export function Icono({ d, color = C.tinta, tam = 24, lleno }: { d: string; color?: string; tam?: number; lleno?: boolean }) {
  return <Svg width={tam} height={tam} viewBox="0 0 24 24"><Path d={d} stroke={lleno ? 'none' : color} fill={lleno ? color : 'none'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
}
export const I = {
  sigue: 'M9 5 L16 12 L9 19', atras: 'M15 4 L7 12 L15 20', x: 'M5 5 L19 19 M19 5 L5 19', si: 'M4 13 L10 19 L20 6', llama: 'M12 2 C13 7 18 9 18 15 A6 6 0 0 1 6 15 C6 12 8 11 8.5 8 C10 9 10.5 10 10.8 11 C12 9 12.5 6 12 2 Z', carpa: 'M12 4 L22 20 H15 L12 13 L9 20 H2 Z',
  ajustes: 'M4 7 H12 M18 7 H20 M4 17 H6 M12 17 H20 M15 4 V10 M9 14 V20', rayo: 'M13 2 L5 14 H11 L10 22 L19 9 H13 Z', gente: 'M8 11 A3.5 3.5 0 1 0 8 4 A3.5 3.5 0 0 0 8 11 M2 20 C2 15 14 15 14 20 M16 11 A3 3 0 1 0 16 5 M17 15 C20 15 22 17 22 20', hoja: 'M6 3 H18 V21 H6 Z M9 8 H15 M9 12 H15 M9 16 H12', lista: 'M4 20 L9 12 L13 16 L20 4',
};
export function Redondo({ d, onPress, nombre, testID, color }: { color?: string; d: string; onPress: () => void; nombre: string; testID: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={nombre} testID={testID} onPress={onPress} hitSlop={4} style={e.redondo}><Icono d={d} color={color} /></Pressable>;
}
export function Pantalla({ children, titulo, salir, pie, fondo = C.hoja, cabeza, vista, banda }: { /** Franja oscura de lado a lado, para el resultado. */ banda?: ReactNode; children: ReactNode; titulo?: string; salir?: () => void; pie?: ReactNode; fondo?: string; cabeza?: ReactNode; vista?: string }) {
  const m = useSafeAreaInsets(), rollo = useRef<ScrollViewInstance>(null);
  // `vista`: 'fin' baja hasta las opciones cuando sale la explicación, que las tapaba en pantallas chicas o con letra grande; otro valor vuelve arriba.
  const acomodar = () => { if (vista === 'fin') rollo.current?.scrollToEnd({ animated: true }); };
  useEffect(() => { if (vista === 'fin') acomodar(); else if (vista) rollo.current?.scrollTo({ y: 0, animated: false }); }, [vista]);
  return <View style={{ flex: 1, backgroundColor: fondo }}>
    <View style={{ paddingTop: m.top + 8, paddingHorizontal: 12, paddingBottom: 6, minHeight: banda ? m.top + 14 : 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: banda ? C.noche : undefined }}>
      {salir ? <Redondo d={cabeza ? I.x : I.atras} onPress={salir} nombre={tr(cabeza ? 'Salir' : 'Regresar')} testID="atras" color={banda ? C.nube : C.tinta} /> : null}
      <View style={{ flex: 1 }}>{cabeza ?? (titulo ? <T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 24, lineHeight: 29, color: banda ? C.nube : C.tinta }}>{titulo}</T> : null)}</View>
    </View>
    <ScrollView ref={rollo} onLayout={acomodar} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: banda ? 0 : 8, paddingBottom: 24, alignItems: 'center' }}>{banda ? <View style={{ alignSelf: 'stretch', marginHorizontal: -20, paddingHorizontal: 20, paddingBottom: 22, marginBottom: 6, backgroundColor: C.noche, alignItems: 'center' }}><View style={e.ancho}>{banda}</View></View> : null}<View style={e.ancho}>{children}</View></ScrollView>
    {pie ? <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(m.bottom, 12) + 4, alignItems: 'center' }}><View style={[e.ancho, { gap: 8 }]}>{pie}</View></View> : null}
  </View>;
}
export function Ficha({ texto, activa, onPress, testID }: { texto: string; activa: boolean; onPress: () => void; testID?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={texto} accessibilityState={{ selected: activa }} testID={testID} onPress={onPress} style={[e.ficha, activa && { backgroundColor: C.tinta, borderColor: C.tinta }]}>
    <T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, color: activa ? C.nube : C.tinta }}>{texto}</T>
  </Pressable>;
}
export function Barra({ v, color = C.maiz, alto = 8 }: { v: number; color?: string; alto?: number }) {
  return <View style={{ height: alto, borderRadius: alto, backgroundColor: C.linea, overflow: 'hidden' }}><View style={{ height: alto, borderRadius: alto, width: `${Math.max(v > 0 ? 3 : 0, Math.min(100, v * 100))}%`, backgroundColor: color }} /></View>;
}
export function useAtras(fn: () => void) {
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { ref.current(); return true; }); return () => s.remove(); }, []);
}
export const e = StyleSheet.create({
  t: { fontFamily: F.t, fontSize: 18, lineHeight: 25, color: C.tinta },
  h: { fontFamily: F.g, fontSize: 32, lineHeight: 36 },
  boton: { minHeight: 58, borderRadius: 8, backgroundColor: C.maiz, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9, alignSelf: 'stretch' },
  claro: { backgroundColor: C.nube, borderWidth: 1.5, borderColor: C.tinta, minHeight: 52 }, texto: { backgroundColor: 'transparent', minHeight: 46, paddingVertical: 4 },
  botonT: { fontFamily: F.g, fontSize: 24, lineHeight: 29, textAlign: 'center' },
  redondo: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  ancho: { width: '100%', maxWidth: 520 }, filas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ficha: { minHeight: 46, maxWidth: '100%', paddingVertical: 8, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 6, borderWidth: 1.5, borderColor: C.linea, backgroundColor: C.nube },
  /** Renglón con una línea fina abajo: listas y opciones, sin tarjetas. */
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingVertical: 11, borderBottomWidth: 1, borderColor: C.linea },
});
