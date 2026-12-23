import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { C, F } from './tema';
import type { Textos } from './textos';
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' };
export const EDADES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export const SIESTAS = ['11-13', '12-14', '13-15', '14-16'];
export const textoEdad = (n: number, t: Textos) => (n === 0 ? t.bebe : `${n}${t.anios === '세' ? '' : ' '}${n === 1 ? t.aniosUno : t.anios}`);
export const textoSiesta = (s: string) => s.split('-').map((h) => `${+h}:00`).join('–');
export function Ajustes({ visible, cerrar, prefs, cambiar, t }: { visible: boolean; cerrar: () => void; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const m = useSafeAreaInsets();
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={cerrar}>
    <Pressable style={s.velo} accessibilityLabel={t.listo} onPress={cerrar} />
    <View style={[s.hoja, { paddingBottom: m.bottom + 14 }]} testID="ajustes">
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <View style={s.f}>{(['es', 'en', 'ko'] as const).map((x) => <Ficha key={x} testID={`idioma-${x}`} texto={IDIOMAS[x]} activa={prefs.idioma === x} onPress={() => cambiar({ idioma: x })} />)}</View>
        <T style={s.h}>{t.edadPeque}</T>
        <View style={s.f}><Ficha texto={t.cualquiera} activa={prefs.edad === null} onPress={() => cambiar({ edad: null })} />{EDADES.map((n) => <Ficha key={n} testID={`edad-${n}`} texto={n ? String(n) : t.bebe} activa={prefs.edad === n} onPress={() => cambiar({ edad: n })} />)}</View>
        <T style={s.h}>{t.zona}</T>
        <View style={s.f}><Ficha texto={t.sinZona} activa={!prefs.zona} onPress={() => cambiar({ zona: null })} />{Object.keys(ZONAS).map((z) => <Ficha key={z} testID={`zona-${z}`} texto={z.replace('Zona ', 'Z')} activa={prefs.zona === z} onPress={() => cambiar({ zona: z })} />)}</View>
        <T style={s.h}>{t.siesta}</T>
        <View style={s.f}><Ficha texto={t.noSiesta} activa={!prefs.siesta} onPress={() => cambiar({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`siesta-${x}`} texto={textoSiesta(x)} activa={prefs.siesta === x} onPress={() => cambiar({ siesta: x })} />)}</View>
        <T style={{ color: C.gris, fontSize: 14, marginTop: 14 }}>{t.privado}</T>
      </ScrollView>
      <Boton testID="cerrar-ajustes" fuerte texto={t.listo} onPress={cerrar} />
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  velo: { flex: 1, backgroundColor: 'rgba(22,29,51,0.6)' },
  hoja: { backgroundColor: C.blanco, padding: 16, maxHeight: '85%', borderTopLeftRadius: 8, borderTopRightRadius: 8, width: '100%', maxWidth: 592, alignSelf: 'center' },
  h: { fontFamily: F.fuerte, fontSize: 18, marginTop: 10, marginBottom: 6 },
  f: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
