import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Icono, Opciones, T } from './src/base';
import { Consulta } from './src/Consulta';
import { useDatos, usePrefs } from './src/datos';
import type { Comb } from './src/logica';
import { Lugar } from './src/Lugar';
import { Semana } from './src/Semana';
import { C, F, M } from './src/tema';
import { TEXTOS } from './src/textos';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';

export default function App() {
  const [letra, error] = useFonts({ [F.medio]: BarlowCondensed_500Medium, [F.fuerte]: BarlowCondensed_700Bold });
  const d = useDatos(), { prefs: p, cambiar } = usePrefs(), [lugar, setLugar] = useState(false);
  const listo = (letra || !!error) && !!p;
  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  if (!listo) return null;
  const t = TEXTOS[p.idioma];
  return <SafeAreaProvider><SafeAreaView testID="listo" style={{ flex: 1, backgroundColor: C.papel }}>
    <StatusBar style="dark" />
    <ScrollView contentContainerStyle={s.cuerpo}>
      <Pressable testID="abrir-lugar" accessibilityRole="button" accessibilityLabel={`${p.mun}, ${t.tanque(p.tanque)}. ${t.cambiar}`} onPress={() => setLugar(true)} style={[s.lugar, !p.elegido && { backgroundColor: C.ambar }]}>
        {!p.elegido && <T testID="donde">{t.donde}</T>}<T style={s.mun}>{p.mun}</T><Icono de="abajo" tam={16} />{p.elegido && <T style={s.gal}>{p.tanque} {t.gal}</T>}
      </Pressable>
      <Semana d={d} p={p} t={t} />
      <Opciones margen={M} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} activa={p.comb} elegir={(comb) => cambiar({ comb })} />
      <Consulta d={d} p={p} t={t} cambiar={cambiar} elegirLugar={() => setLugar(true)} />
      <Pressable testID="fuente" accessibilityRole="link" onPress={() => { Linking.openURL(FUENTE).catch(() => {}); }} style={s.pie}><T style={s.pieT}>{t.manejo} {t.fuente} <T style={[s.pieT, { textDecorationLine: 'underline' }]}>{t.verFuente}</T></T></Pressable>
    </ScrollView>
    {lugar && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setLugar(false)} />}
  </SafeAreaView></SafeAreaProvider>;
}
const s = StyleSheet.create({
  cuerpo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  lugar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: M },
  mun: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 25, flexShrink: 1 },
  gal: { flexGrow: 1, flexShrink: 0, textAlign: 'right' },
  pie: { minHeight: 44, justifyContent: 'center', paddingHorizontal: M, paddingVertical: 10, borderTopWidth: 1, borderColor: C.linea },
  pieT: { fontSize: 15, lineHeight: 20, color: C.gris },
});
