import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ficha, T } from './src/base';
import { Consulta } from './src/Consulta';
import { useDatos, usePrefs } from './src/datos';
import type { Comb, Idioma } from './src/logica';
import { Lugar } from './src/Lugar';
import { Semana } from './src/Semana';
import { C, F } from './src/tema';
import { TEXTOS } from './src/textos';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';
const IDIOMAS: [Idioma, string][] = [['es', 'ES'], ['en', 'EN'], ['ko', '한국어']];

export default function App() {
  const [letra, error] = useFonts({ [F.medio]: BarlowCondensed_500Medium, [F.fuerte]: BarlowCondensed_700Bold });
  const d = useDatos(), { prefs: p, cambiar } = usePrefs(), [lugar, setLugar] = useState(false), chico = useWindowDimensions().height < 660;
  const listo = (letra || !!error) && !!p;
  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  if (!listo) return null;
  const t = TEXTOS[p.idioma];
  return <SafeAreaProvider><SafeAreaView testID="listo" style={{ flex: 1, backgroundColor: C.noche }}>
    <StatusBar style="light" />
    <View style={s.cabeza}>
      <T accessibilityRole="header" maxFontSizeMultiplier={1} numberOfLines={1} style={s.nombre}>Galón Justo</T>
      {IDIOMAS.map(([i, n]) => <Pressable key={i} testID={`idioma-${i}`} accessibilityRole="button" accessibilityState={{ selected: p.idioma === i }} onPress={() => cambiar({ idioma: i })} style={[s.idioma, p.idioma === i && { backgroundColor: C.ambar }]}><T maxFontSizeMultiplier={1} style={[s.idiomaT, p.idioma === i && { color: C.tinta }]}>{n}</T></Pressable>)}
    </View>
    <ScrollView style={{ backgroundColor: C.crema }} contentContainerStyle={[s.cuerpo, chico && { paddingVertical: 6, gap: 6 }]}>
      <Pressable testID="abrir-lugar" accessibilityRole="button" accessibilityLabel={`${p.mun}, ${t.tanque(p.tanque)}. ${t.cambiar}`} onPress={() => setLugar(true)} style={[s.lugar, !p.elegido && { backgroundColor: C.ambar, borderColor: C.tinta }]}>
        {!p.elegido && <T testID="donde">{t.donde}</T>}<T style={{ fontFamily: F.fuerte, flexShrink: 1 }}>{p.mun}</T><T style={{ color: C.gris, flexGrow: 1, flexShrink: 1 }}>{p.elegido ? `${p.tanque} ${t.gal}` : ''}</T><T style={{ fontFamily: F.fuerte, color: C.noche }}>✎</T>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 8 }}>{([0, 1, 2] as Comb[]).map((c) => <Ficha key={c} testID={`comb-${c}`} texto={t.comb[c]} activa={p.comb === c} onPress={() => cambiar({ comb: c })} />)}</View>
      <Semana d={d} p={p} t={t} />
      <Consulta d={d} p={p} t={t} cambiar={cambiar} elegirLugar={() => setLugar(true)} />
      <T style={s.pie}>{t.manejo} {t.fuente}</T>
      <Pressable testID="fuente" accessibilityRole="link" onPress={() => { Linking.openURL(FUENTE).catch(() => {}); }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ color: C.verde, fontFamily: F.fuerte, textDecorationLine: 'underline' }}>{t.verFuente}</T></Pressable>
    </ScrollView>
    {lugar && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setLugar(false)} />}
  </SafeAreaView></SafeAreaProvider>;
}
const s = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 48, width: '100%', maxWidth: 520, alignSelf: 'center' },
  nombre: { flex: 1, fontFamily: F.fuerte, fontSize: 25, lineHeight: 30, color: C.ambar },
  idioma: { minWidth: 44, height: 44, paddingHorizontal: 8, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  idiomaT: { fontFamily: F.fuerte, fontSize: 16, color: C.blanco },
  cuerpo: { padding: 10, gap: 8, width: '100%', maxWidth: 520, alignSelf: 'center' },
  lugar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.blanco, borderWidth: 1.5, borderColor: C.linea },
  pie: { fontSize: 15, lineHeight: 20, color: C.gris },
});
