import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EDADES, textoEdad } from './Ajustes';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { Foto } from './Foto';
import type { Foto as Nombre } from './fotos';
import { Idiomas } from './Idiomas';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Cada columna: fotos y cuánto pesa cada una. */
const MOSAICO: [Nombre, number][][] = [[['galletas', 2], ['lugar-relieve', 3]], [['lugar-arqueologia', 3], ['lugar-zoo', 3]], [['lugar-sexta', 3], ['crayones', 2]]];
/** Solo la primera vez: una pantalla para decir la edad y la zona. Nada avanza por accidente; solo el botón. */
export function Portada({ prefs, cambiar, t }: { prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions(), ancha = width >= 800 && width > height, mini = height < 620 || width < 350, [zonas, setZonas] = useState(false);
  const arriba = zonas ? <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.zonas, { paddingTop: m.top + 16 }]} testID="portada-zonas">
    {Object.keys(ZONAS).map((z) => <Ficha key={z} ancho={52} testID={`p-zona-${z}`} texto={z} activa={prefs.zona === z} onPress={() => { cambiar({ zona: z }); setZonas(false); }} />)}
    <Ficha testID="p-zona-no" texto={t.sinZona} activa={false} onPress={() => { cambiar({ zona: null }); setZonas(false); }} />
  </ScrollView> : <View style={s.mosaico}>
    {MOSAICO.map((col, k) => <View key={k} style={[s.columna, { marginTop: k === 1 ? 6 : -14, marginBottom: k === 1 ? 0 : 14 }]}>{col.map(([f, n]) => <View key={f} style={{ flex: n }}><Foto cual={f} style={s.foto} /></View>)}</View>)}
  </View>;
  return <View testID="portada" style={[s.todo, ancha && { flexDirection: 'row' }]}>
    <View style={{ flex: 1, minHeight: 120 }}>{arriba}</View>
    <View style={[s.panel, ancha && s.panelAncho, { paddingBottom: m.bottom + 16 }, mini && { paddingTop: 4 }]}>
      <View style={{ marginLeft: -5 }}><Idiomas i={prefs.idioma} alElegir={(idioma) => cambiar({ idioma })} /></View>
      <T role="heading" testID="lema" style={[s.titulo, mini && { fontSize: 25, lineHeight: 30 }]}>{t.lema}</T>
      <T style={{ fontSize: 15, lineHeight: 21, color: C.verde, marginTop: 4 }}>{t.introQue}</T>
      <T style={[s.rotulo, mini && { marginTop: 8 }]}>{t.edadCorta}</T>
      <View style={s.edades}>{EDADES.map((n) => { const si = prefs.edad === n; return <Pressable key={n} testID={`p-edad-${n}`} accessibilityRole="button" accessibilityLabel={textoEdad(n, t)} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => cambiar({ edad: si ? null : n })} style={[s.edad, width < 350 && { marginHorizontal: -3 }]}><View style={[s.disco, width < 350 && s.discoMini, si && { backgroundColor: C.verde }]}><T maxFontSizeMultiplier={1.2} style={{ fontFamily: F.medio, fontSize: 17, color: si ? C.blanco : C.tinta }}>{n}</T></View></Pressable>; })}</View>
      <Pressable testID="elegir-zona" accessibilityRole="button" aria-expanded={zonas} onPress={() => setZonas(!zonas)} style={s.zona}><T style={{ fontSize: 15, color: C.verde }}>{t.zonaCorta}</T><T numberOfLines={1} style={{ fontFamily: F.fuerte, flexShrink: 1 }}>{prefs.zona ?? t.elegir}  {zonas ? '−' : '+'}</T></Pressable>
      <Boton testID="empezar" fuerte texto={t.empezar} onPress={() => cambiar({ paso: 3 })} />
    </View>
  </View>;
}
const s = StyleSheet.create({
  todo: { flex: 1, backgroundColor: C.salvia },
  mosaico: { flex: 1, flexDirection: 'row', gap: 6, marginHorizontal: -26, overflow: 'hidden' },
  columna: { flex: 1, gap: 6 },
  foto: { height: '100%', borderRadius: 10 },
  zonas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 20, paddingBottom: 12, width: '100%', maxWidth: 600, alignSelf: 'center' },
  panel: { paddingHorizontal: 22, paddingTop: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  panelAncho: { width: 460, paddingHorizontal: 44 },
  titulo: { fontFamily: F.fuerte, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: C.verde },
  rotulo: { fontSize: 15, color: C.verde, marginTop: 14, marginBottom: 6 },
  edades: { flexDirection: 'row', justifyContent: 'space-between', maxWidth: 380, marginHorizontal: -1 },
  edad: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disco: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.blanco, alignItems: 'center', justifyContent: 'center' },
  discoMini: { width: 35, height: 35 },
  zona: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, gap: 16, marginVertical: 4 },
});
