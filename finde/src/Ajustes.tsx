import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Ficha, Hoja, T } from './base';
import { PRIVACIDAD_URL } from './config';
import { Edades } from './Edades';
import { Licencias } from './Licencias';
import type { Prefs } from './datos';
import { conEdades, DEPTOS, ZONAS } from './elegir';
import { C, F } from './tema';
import type { Textos } from './textos';
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' };
export const SIESTAS = ['11-13', '12-14', '13-15', '14-16'];
export const textoSiesta = (s: string) => s.split('-').map((h) => `${+h}:00`).join('–');
export function Ajustes({ licencias, setLicencias, visible, cerrar, prefs, cambiar, t }: { licencias: boolean; setLicencias: (x: boolean) => void; visible: boolean; cerrar: () => void; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const m = useSafeAreaInsets(), cierra = () => { setLicencias(false); cerrar(); };
  return <Hoja visible={visible} cerrar={cierra} alVolver={licencias ? () => setLicencias(false) : cierra} etiqueta={t.listo} testID="ajustes" style={{ padding: 20, paddingBottom: m.bottom + 14 }}>
      {licencias ? <Licencias volver={() => setLicencias(false)} t={t} /> : <><ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <T style={[s.h, { marginTop: 0 }]}>{t.edadPeque}</T>
        <Edades edades={prefs.edades} alElegir={(v) => cambiar(conEdades(v))} id="edad" fondo={C.hoja} t={t} />
        <View style={[s.f, { marginTop: 8 }]}><Ficha texto={t.cualquiera} activa={prefs.edad === null} onPress={() => cambiar(conEdades([]))} /></View>
        <T style={s.h}>{t.zona}</T>
        <T style={{ color: C.gris, fontSize: 14, marginTop: -4, marginBottom: 8 }}>{t.pocosFuera}</T>
        <View style={s.f}><Ficha texto={t.sinZona} activa={!prefs.zona} onPress={() => cambiar({ zona: null })} />{Object.keys(ZONAS).map((z) => <Ficha key={z} ancho={60} testID={`zona-${z}`} texto={z.replace('Zona ', 'Z')} activa={prefs.zona === z} onPress={() => cambiar({ zona: z })} />)}</View>
        <T style={{ fontFamily: F.medio, marginTop: 14, marginBottom: 8 }}>{t.otrosDeptos}</T>
        <View style={s.f}>{Object.keys(DEPTOS).map((z) => <Ficha key={z} testID={`zona-${z}`} texto={z} activa={prefs.zona === z} onPress={() => cambiar({ zona: z })} />)}</View>
        <T style={s.h}>{t.siesta}</T>
        <T style={{ color: C.gris, fontSize: 14, marginTop: -4, marginBottom: 8 }}>{t.paraSiesta}</T>
        <View style={s.f}><Ficha texto={t.noSiesta} activa={!prefs.siesta} onPress={() => cambiar({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`siesta-${x}`} texto={textoSiesta(x)} activa={prefs.siesta === x} onPress={() => cambiar({ siesta: x })} />)}</View>
        <T style={s.h}>{t.idiomas}</T>
        <View style={s.f}>{(['es', 'en', 'ko'] as const).map((x) => <Ficha key={x} testID={`idioma-${x}`} texto={IDIOMAS[x]} activa={prefs.idioma === x} onPress={() => cambiar({ idioma: x })} />)}</View>
        <T style={{ color: C.gris, fontSize: 14, marginTop: 14 }}>{t.privado}</T>
        <T style={{ color: C.gris, fontSize: 14, marginTop: 8 }}>{t.creditos}</T>
        <Boton testID="privacidad" texto={t.privacidad} url={PRIVACIDAD_URL} />
        <Boton testID="licencias" texto={t.licencias} onPress={() => setLicencias(true)} />
      </ScrollView>
      <View style={{ paddingTop: 10 }}><Boton testID="cerrar-ajustes" fuerte texto={t.listo} onPress={cierra} /></View></>}
  </Hoja>;
}
const s = StyleSheet.create({
  h: { fontFamily: F.fuerte, fontSize: 18, marginTop: 18, marginBottom: 8 },
  f: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
