import { Pressable, StyleSheet, View } from 'react-native';
import { Icono, T } from './base';
import { C, F } from './tema';
import type { Textos } from './textos';

export const SECCIONES = ['revisar', 'precios', 'calcular', 'cargas'] as const;
export type Seccion = (typeof SECCIONES)[number];
export function Barra({ t, activa, nuevo, ir }: { t: Textos; nuevo: boolean; activa: Seccion; ir: (x: Seccion) => void }) {
  return <View accessibilityRole="tablist" style={s.barra}>{SECCIONES.map((k, i) => { const si = k === activa; return <Pressable key={k} testID={`ir-${k}`} accessibilityRole="tab" accessibilityState={{ selected: si }} aria-selected={si} onPress={() => ir(k)} style={[s.boton, si && s.activo]}>
    <View><Icono de={k} tam={22} color={si ? C.tinta : C.gris} />{k === 'precios' && nuevo && <View testID="hay-nuevo" style={s.punto} />}</View><T numberOfLines={1} maxFontSizeMultiplier={1} style={[s.texto, si && { color: C.tinta, fontFamily: F.fuerte }]}>{t.tabs[i]}</T>
  </Pressable>; })}</View>;
}
const s = StyleSheet.create({
  barra: { flexDirection: 'row', width: '100%', maxWidth: 520, alignSelf: 'center', borderTopWidth: 1, borderColor: C.linea, backgroundColor: C.papel },
  boton: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 1, borderTopWidth: 3, borderColor: 'transparent' },
  activo: { borderColor: C.ambar },
  punto: { position: 'absolute', top: -2, right: -6, width: 11, height: 11, borderRadius: 6, backgroundColor: C.alto, borderWidth: 2, borderColor: C.papel },
  texto: { fontSize: 14, lineHeight: 18, color: C.gris },
});
