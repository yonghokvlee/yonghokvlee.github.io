import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Ficha, T } from './base';
import { PRIVACIDAD_URL } from './config';
import { Licencias } from './Licencias';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { C, F } from './tema';
import type { Textos } from './textos';
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' };
/** Hasta antes de entrar a primaria. */
export const EDADES = [0, 1, 2, 3, 4, 5, 6];
export const SIESTAS = ['11-13', '12-14', '13-15', '14-16'];
export const textoEdad = (n: number, t: Textos) => (n === 0 ? t.bebe : `${n}${t.anios === '살' ? '' : ' '}${n === 1 ? t.aniosUno : t.anios}`);
export const textoSiesta = (s: string) => s.split('-').map((h) => `${+h}:00`).join('–');
export function Ajustes({ visible, cerrar, prefs, cambiar, t }: { visible: boolean; cerrar: () => void; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const m = useSafeAreaInsets(), [licencias, setLicencias] = useState(false), cierra = () => { setLicencias(false); cerrar(); };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={licencias ? () => setLicencias(false) : cierra}>
    <Pressable style={s.velo} accessibilityLabel={t.listo} onPress={cierra} />
    <View style={[s.hoja, { paddingBottom: m.bottom + 14 }]} testID="ajustes">
      {licencias ? <Licencias volver={() => setLicencias(false)} t={t} /> : <><ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <T style={s.h}>{t.edadPeque}</T>
        <View style={s.f}>{EDADES.map((n) => <Ficha key={n} ancho={48} testID={`edad-${n}`} texto={n ? String(n) : t.bebe} activa={prefs.edad === n} onPress={() => cambiar({ edad: n })} />)}<Ficha texto={t.cualquiera} activa={prefs.edad === null} onPress={() => cambiar({ edad: null })} /></View>
        <T style={s.h}>{t.zona}</T>
        <View style={s.f}>{Object.keys(ZONAS).map((z) => <Ficha key={z} ancho={60} testID={`zona-${z}`} texto={z.replace('Zona ', 'Z')} activa={prefs.zona === z} onPress={() => cambiar({ zona: z })} />)}<Ficha texto={t.sinZona} activa={!prefs.zona} onPress={() => cambiar({ zona: null })} /></View>
        <T style={s.h}>{t.siesta}</T>
        <View style={s.f}><Ficha texto={t.noSiesta} activa={!prefs.siesta} onPress={() => cambiar({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`siesta-${x}`} texto={textoSiesta(x)} activa={prefs.siesta === x} onPress={() => cambiar({ siesta: x })} />)}</View>
        <T style={{ color: C.gris, fontSize: 14, marginTop: 14 }}>{t.privado}</T>
        <T style={{ color: C.gris, fontSize: 14, marginTop: 8 }}>{t.creditos}</T>
        <Boton testID="privacidad" texto={t.privacidad} url={PRIVACIDAD_URL} />
        <Boton testID="licencias" texto={t.licencias} onPress={() => setLicencias(true)} />
      </ScrollView>
      <Boton testID="cerrar-ajustes" fuerte texto={t.listo} onPress={cierra} /></>}
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  velo: { flex: 1, backgroundColor: 'rgba(20,28,23,0.55)' },
  hoja: { backgroundColor: C.blanco, padding: 20, maxHeight: '85%', borderTopLeftRadius: 16, borderTopRightRadius: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  h: { fontFamily: F.fuerte, fontSize: 18, marginTop: 18, marginBottom: 8 },
  f: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
