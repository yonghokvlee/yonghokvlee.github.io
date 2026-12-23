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
import { useAdivina, useCargas, useDatos, usePrefs } from './src/datos';
import { preguntarMovimiento } from './src/movimiento';
import { IDIOMAS, Lugar } from './src/Lugar';
import { C, F, M } from './src/tema';
import { TEXTOS } from './src/textos';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';

export default function App() {
  const [letra, error] = useFonts({ [F.medio]: BarlowCondensed_500Medium, [F.fuerte]: BarlowCondensed_700Bold, [F.bomba]: require('./assets/letra/DSEG7Classic-Bold.ttf') });
  const { datos: d, leidos } = useDatos(), { prefs: p, cambiar } = usePrefs(), [lugar, setLugar] = useState(false), [mira, setMira] = useState(false), [sec, setSec] = useState<Seccion>('revisar'), cargas = useCargas(), adivinas = useAdivina(d);
  const rollo = useRef<ScrollViewInstance>(null);
  useEffect(() => { preguntarMovimiento().then(() => setMira(true)); }, []);
  const listo = (letra || !!error) && !!p && mira && leidos;
  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  if (!listo) return null;
  const t = TEXTOS[p.idioma];
  if (!p.visto) return <SafeAreaProvider><Intro d={d} p={p} t={t} cambiar={cambiar} /></SafeAreaProvider>;
  return <SafeAreaProvider><SafeAreaView testID="listo" style={{ flex: 1, backgroundColor: C.papel }}>
    <StatusBar style="dark" />
    <ScrollView ref={rollo} keyboardShouldPersistTaps="handled" contentContainerStyle={s.cuerpo}>
      <View style={[s.cabeza, !p.elegido && { backgroundColor: C.ambar }]}>
        <Pressable testID="abrir-lugar" accessibilityRole="button" accessibilityLabel={`${p.mun}, ${t.tanque(p.tanque)}. ${t.cambiar}`} onPress={() => setLugar(true)} style={s.lugar}>
          {!p.elegido && <T testID="donde">{t.donde}</T>}<T style={s.mun}>{p.mun}</T><Icono de="abajo" tam={20} />
        </Pressable>
        <Pressable testID="abrir-idioma" accessibilityRole="button" accessibilityLabel="Español, English, 한국어" onPress={() => setLugar(true)} style={s.idioma}><T style={s.idiomaT}>{IDIOMAS.find((x) => x.k === p.idioma)!.texto}</T></Pressable>
      </View>
      {sec === 'revisar' ? <Consulta d={d} p={p} t={t} cambiar={cambiar} elegirLugar={() => setLugar(true)} cargas={cargas} ir={setSec} />
        : sec === 'precios' ? <Precios d={d} p={p} t={t} cambiar={cambiar} adivinas={adivinas} />
        : sec === 'calcular' ? <Calcular d={d} p={p} t={t} cambiar={cambiar} />
        : <MisCargas p={p} t={t} cargas={cargas} ir={setSec} />}
      <Enlace testID="fuente" url={FUENTE} style={s.pie}><T style={s.pieT}>{t.manejo} {t.fuente} <T style={[s.pieT, { textDecorationLine: 'underline' }]}>{t.verFuente}</T></T></Enlace>
    </ScrollView>
    <Barra t={t} nuevo={adivinas.lista.some((x) => x.fue && !x.vista)} activa={sec} ir={(x) => { setSec(x); rollo.current?.scrollTo({ y: 0, animated: false }); }} />
    {lugar && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setLugar(false)} />}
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
