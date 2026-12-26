import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Enlace, Icono, T } from './src/base';
import { Barra, type Seccion } from './src/Barra';
import { Calcular } from './src/Calcular';
import { MisCargas } from './src/Cargas';
import { Precios } from './src/Precios';
import { Intro } from './src/Intro';
import { Consulta } from './src/Consulta';
import { Hoy } from './src/Hoy';
import { useCargas, useDatos, usePrefs } from './src/datos';
import { preguntarMovimiento } from './src/movimiento';
import { Ajustes, Lugar } from './src/Lugar';
import { C, F, M } from './src/tema';
import { TEXTOS } from './src/textos';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';

export default function App() {
  const [letra, error] = useFonts({ [F.medio]: BarlowCondensed_500Medium, [F.fuerte]: BarlowCondensed_700Bold, [F.bomba]: require('./assets/letra/DSEG7Classic-Bold.ttf') });
  const { datos: d, leidos } = useDatos(), { prefs: p, cambiar } = usePrefs(), [hoja, setHoja] = useState<'' | 'lugar' | 'ajustes'>(''), [mira, setMira] = useState(false), [sec, setSec] = useState<Seccion>('hoy'), cargas = useCargas();
  const rollo = useRef<ScrollViewInstance>(null);
  useEffect(() => { preguntarMovimiento().then(() => setMira(true)); }, []);
  const listo = (letra || !!error) && !!p && mira && leidos;
  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  if (!listo) return null;
  const t = TEXTOS[p.idioma];
  if (!p.visto) return <SafeAreaProvider><Intro d={d} p={p} t={t} cambiar={cambiar} /></SafeAreaProvider>;
  const ir = (x: Seccion) => { setSec(x); rollo.current?.scrollTo({ y: 0, animated: false }); };
  return <SafeAreaProvider><SafeAreaView testID="listo" style={{ flex: 1, backgroundColor: C.papel }}>
    <StatusBar style="dark" />
    <ScrollView ref={rollo} keyboardShouldPersistTaps="handled" contentContainerStyle={s.cuerpo}>
      <View style={[s.cabeza, !p.elegido && { backgroundColor: C.ambar }]}>
        <Pressable testID="abrir-lugar" accessibilityRole="button" accessibilityLabel={`${p.mun}. ${t.cambiar}`} onPress={() => setHoja('lugar')} style={s.lugar}>
          {!p.elegido && <T testID="donde">{t.donde}</T>}<T style={s.mun}>{p.mun}</T><Icono de="abajo" tam={20} />
        </Pressable>
        <Pressable testID="abrir-ajustes" accessibilityRole="button" onPress={() => setHoja('ajustes')} style={s.idioma}><T style={s.idiomaT}>{t.ajustesT}</T></Pressable>
      </View>
      {sec === 'hoy' ? <Hoy d={d} p={p} t={t} cambiar={cambiar} cargas={cargas} ir={ir} />
        : sec === 'revisar' ? <Consulta d={d} p={p} t={t} cambiar={cambiar} cargas={cargas} ir={ir} />
        : sec === 'precios' ? <Precios d={d} p={p} t={t} cambiar={cambiar} />
        : sec === 'calcular' ? <Calcular d={d} p={p} t={t} cambiar={cambiar} />
        : <MisCargas p={p} t={t} cargas={cargas} ir={ir} />}
      {sec === 'hoy' && <Enlace testID="fuente" url={FUENTE} style={s.pie}><T style={s.pieT}>{t.manejo} {t.fuente} <T style={[s.pieT, { textDecorationLine: 'underline' }]}>{t.verFuente}</T></T></Enlace>}
    </ScrollView>
    <Barra t={t} activa={sec} ir={ir} />
    {hoja === 'lugar' && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setHoja('')} />}
    {hoja === 'ajustes' && <Ajustes p={p} t={t} cambiar={cambiar} cerrar={() => setHoja('')} />}
  </SafeAreaView></SafeAreaProvider>;
}
const s = StyleSheet.create({
  cuerpo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: M },
  lugar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48 },
  mun: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 25, flexShrink: 1 },
  idioma: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'flex-end' },
  idiomaT: { fontSize: 17, lineHeight: 22, textDecorationLine: 'underline' },
  pie: { minHeight: 44, justifyContent: 'center', paddingHorizontal: M, paddingVertical: 10, borderTopWidth: 1, borderColor: C.linea },
  pieT: { fontSize: 15, lineHeight: 20, color: C.gris },
});
