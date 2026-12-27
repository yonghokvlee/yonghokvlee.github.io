import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance, type ViewInstance } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Enlace, Icono, T, Tapa } from './src/base';
import { Barra, type Seccion } from './src/Barra';
import { useAtras } from './src/atras';
import { Calcular } from './src/Calcular';
import { MisCargas } from './src/Cargas';
import { Precios } from './src/Precios';
import { Intro } from './src/Intro';
import { Consulta } from './src/Consulta';
import { Hoy } from './src/Hoy';
import { FUENTE, useCargas, useDatos, usePrefs } from './src/datos';
import { nombreDe } from './src/logica';
import { preguntarMovimiento } from './src/movimiento';
import { Ajustes, Lugar } from './src/Lugar';
import { C, F, M } from './src/tema';
import { TEXTOS } from './src/textos';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [letra, error] = useFonts({ [F.medio]: BarlowCondensed_500Medium, [F.fuerte]: BarlowCondensed_700Bold, [F.bomba]: require('./assets/letra/DSEG7Classic-Bold.ttf') });
  const { datos: d, leidos, sinRed, bajar } = useDatos(), { prefs: p, cambiar } = usePrefs(), [hoja, setHoja] = useState<'' | 'lugar' | 'ajustes'>(''), [mira, setMira] = useState(false), [sec, setSec] = useState<Seccion>('hoy'), cargas = useCargas();
  const rollo = useRef<ScrollViewInstance>(null);
  useEffect(() => { preguntarMovimiento().then(() => setMira(true)); }, []);
  // Lo que se abre al final de la lista queda tapado por la barra de abajo: se sube lo justo para verlo entero
  const corrido = useRef(0), pie = useRef<ViewInstance>(null), asomar = (x: ViewInstance) => x.measureInWindow((_, y, __, alto) => pie.current?.measureInWindow((_x, fondo) => { const sobra = y < 110 ? y - 110 : Math.min(y + alto - fondo, y - 110); if (sobra) rollo.current?.scrollTo({ y: corrido.current + sobra, animated: true }); }));
  const [vez, setVez] = useState(0), [foco, setFoco] = useState(0), alRodar = useRef<(() => void) | null>(null), ir = (x: Seccion, nota = 0) => { setFoco(nota); if (x === sec) setVez(vez + 1); setSec(x); rollo.current?.scrollTo({ y: 0, animated: false }); };
  useAtras(sec !== 'hoy', () => ir('hoy'));
  const listo = (letra || !!error) && !!p && mira && leidos;
  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  if (!listo) return null;
  const t = TEXTOS[p.idioma];
  if (!p.visto) return <SafeAreaProvider><Intro d={d} p={p} t={t} cambiar={cambiar} /></SafeAreaProvider>;
  return <SafeAreaProvider><SafeAreaView testID="listo" style={{ flex: 1, backgroundColor: C.papel }}>
    <StatusBar style="dark" />
    <View style={{ flex: 1 }}><ScrollView ref={rollo} scrollEventThrottle={50} onScroll={(e) => { const y = e.nativeEvent.contentOffset.y; if (Math.abs(y - corrido.current) > 1) alRodar.current?.(); corrido.current = y; }} keyboardShouldPersistTaps="handled" contentContainerStyle={s.cuerpo}>
      <View style={[s.cabeza, !p.elegido && { backgroundColor: C.ambar }]}>
        <Pressable testID="abrir-lugar" accessibilityRole="button" accessibilityLabel={`${nombreDe(d, p, t.ciudad)}. ${t.cambiar}`} onPress={() => setHoja('lugar')} style={s.lugar}>
          {!p.elegido && <T testID="donde">{t.donde}</T>}<T style={s.mun}>{nombreDe(d, p, t.ciudad)}</T><Icono de="abajo" tam={20} />
        </Pressable>
        <Pressable testID="abrir-ajustes" accessibilityRole="button" onPress={() => setHoja('ajustes')} style={s.idioma}><T style={s.idiomaT}>{t.ajustesT}</T></Pressable>
      </View>
      {sec === 'hoy' ? <Hoy ajustar={() => setHoja('ajustes')} d={d} sinRed={sinRed} bajar={bajar} p={p} t={t} cambiar={cambiar} cargas={cargas} ir={ir} rodar={(y) => rollo.current?.scrollTo({ y: y + 48, animated: true })} />
        : sec === 'revisar' ? <Consulta key={vez} d={d} p={p} t={t} cambiar={cambiar} cargas={cargas} ir={ir} />
        : sec === 'precios' ? <Precios d={d} p={p} t={t} cambiar={cambiar} />
        : sec === 'calcular' ? <Calcular key={p.auto} d={d} p={p} t={t} cambiar={cambiar} />
        : <MisCargas d={d} p={p} t={t} cargas={cargas} asomar={asomar} foco={foco} alRodar={alRodar} />}
      {sec === 'hoy' && <Enlace testID="fuente" url={FUENTE} style={s.pie}><T style={s.pieT}>{t.manejo} {t.fuente} <T style={[s.pieT, { textDecorationLine: 'underline' }]}>{t.verFuente}</T></T></Enlace>}
    </ScrollView><Tapa de={`${sec}${vez}`} /></View>
    <View ref={pie} collapsable={false}><Barra t={t} activa={sec} ir={ir} /></View>
    {/* Al cambiar de sección la barra sigue libre: quien se equivoca de pestaña toca otra enseguida */}
    <Tapa de={`${hoja}/${cargas.lista.length}`} />
    {hoja === 'lugar' && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setHoja('')} />}
    {hoja === 'ajustes' && <Ajustes p={p} t={t} cambiar={cambiar} cerrar={() => setHoja('')} />}
  </SafeAreaView></SafeAreaProvider>;
}
const s = StyleSheet.create({
  cuerpo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: M },
  lugar: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48 },
  mun: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 25, flexShrink: 1, paddingVertical: 6 },
  idioma: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'flex-end' },
  idiomaT: { fontSize: 17, lineHeight: 22, textDecorationLine: 'underline' },
  pie: { minHeight: 44, justifyContent: 'center', paddingHorizontal: M, paddingVertical: 10, borderTopWidth: 1, borderColor: C.linea },
  pieT: { fontSize: 15, lineHeight: 20, color: C.gris },
});
