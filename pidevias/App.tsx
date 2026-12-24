import { useCallback, useEffect, useState } from 'react';
import { BackHandler, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import Overpass_400Regular from './assets/letras/Overpass_400Regular.ttf';
import Overpass_600SemiBold from './assets/letras/Overpass_600SemiBold.ttf';
import Overpass_800ExtraBold from './assets/letras/Overpass_800ExtraBold.ttf';
import { programar } from './src/avisos';
import type { Bloque, Item } from './src/data/tipos.ts';
import { guardar, leer, type Estado } from './src/guardado.ts';
import { armarExamen, armarVuelta, azar, numDia } from './src/motor.ts';
import { diasPara } from './src/plan.ts';
import { activarSonido } from './src/sonido.ts';
import { ANCHO, C } from './src/tema.ts';
import { Ajustes } from './src/pantallas/Ajustes.tsx';
import { AlInicio } from './src/ui/Base.tsx';
import { tx } from './src/textos.ts';
import { Examen } from './src/pantallas/Examen.tsx';
import { Guantera, type Hoja } from './src/pantallas/Guantera.tsx';
import { Inicio } from './src/pantallas/Inicio.tsx';
import { Licencias } from './src/pantallas/Licencias.tsx';
import { Lista } from './src/pantallas/Lista.tsx';
import { PideLicencia, Portada } from './src/pantallas/Portada.tsx';
import { Privacidad } from './src/pantallas/Privacidad.tsx';
import { Senales } from './src/pantallas/Senales.tsx';
import { Vuelta } from './src/pantallas/Vuelta.tsx';
SplashScreen.preventAutoHideAsync().catch(() => {});
type Donde = { p: 'inicio' | 'examen' | 'licencia' | 'ajustes' | 'privacidad' | 'licencias' | 'portada' } | { p: 'vuelta'; items: Item[]; tema?: Bloque; k: number } | { p: 'lista' | 'senales'; tema?: Bloque } | { p: 'guantera'; hoja: Hoja; directo?: boolean };

function Adentro() {
  const v = useWindowDimensions(), m = useSafeAreaInsets(), w = Math.min(ANCHO, v.width), h = v.height - m.bottom;
  const [e, setE] = useState<Estado | null>(null), [d, setD] = useState<Donde>({ p: 'inicio' }), [prende, setPrende] = useState(true), [hoy, setHoy] = useState(() => numDia(new Date()));
  const [cargadas, falla] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_800ExtraBold });
  // Si la letra no carga, la app abre igual con la del teléfono.
  const letras = cargadas || !!falla;
  useEffect(() => { leer().then(setE); const id = setInterval(() => { setPrende((x) => !x); setHoy(numDia(new Date())); }, 430); return () => clearInterval(id); }, []);
  useEffect(() => { if (e && letras) SplashScreen.hideAsync().catch(() => {}); }, [e, letras]);
  useEffect(() => { if (e) { activarSonido(e.sonido); guardar(e); } }, [e]);
  const inicio = useCallback(() => setD({ p: 'inicio' }), []), cambiar = useCallback((f: (x: Estado) => Estado) => setE((x) => (x ? f(x) : x)), []);
  // Los avisos se vuelven a programar cuando cambia algo que los mueve.
  const ultimo = e?.racha.ultimo;
  useEffect(() => { if (e) programar(e, ultimo === hoy); }, [e?.avisos, e?.vence, e?.examen, e?.idioma, ultimo, hoy]);
  const atras = useCallback(() => { if (d.p === 'guantera' && d.hoja !== 'guantera' && !d.directo) setD({ p: 'guantera', hoja: 'guantera' }); else if (d.p === 'privacidad' || d.p === 'licencias' || d.p === 'portada') setD({ p: 'ajustes' }); else if (d.p === 'senales') setD({ p: 'lista', tema: 'vertical' }); else inicio(); }, [d, inicio]);
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { if (d.p === 'inicio') return false; atras(); return true; }); return () => s.remove(); }, [d, atras]);
  if (!e || !letras) return <View style={{ flex: 1, backgroundColor: C.verde }} />;
  const vuelta = (tema?: Bloque) => setD({ p: 'vuelta', items: armarVuelta(e.mem, e.lic, hoy, azar(Date.now()), tema, diasPara(e.examen, hoy)), tema, k: Date.now() });
  const nuevo = !e.eligioLic && !Object.keys(e.mem).length, alto = h - m.top, lleno = d.p === 'inicio' || d.p === 'portada' || d.p === 'licencia';
  return (
    <AlInicio.Provider value={{ ir: inicio, nombre: tx(e.idioma, 'aInicio') }}><View style={{ flex: 1, backgroundColor: lleno ? C.verde : '#fff', alignItems: 'center' }}>
      <StatusBar style={lleno ? 'light' : 'dark'} />
      <View style={{ width: w, flex: 1, paddingTop: lleno ? 0 : m.top, paddingBottom: m.bottom }}>
        {d.p === 'inicio' && (nuevo ? <Portada e={e} w={w} h={h} arriba={m.top} prende={prende} alEmpezar={() => setD({ p: 'licencia' })} ajustes={() => setD({ p: 'ajustes' })} />
          : <Inicio e={e} w={w} arriba={m.top} prende={prende} hoy={hoy} memorizar={() => vuelta()} verTema={(tema) => setD({ p: 'lista', tema })} ir={(a) => (a === 'guantera' || a === 'dia' ? setD({ p: 'guantera', hoja: a, directo: a === 'dia' }) : setD({ p: a }))} />)}
        {d.p === 'vuelta' && <Vuelta key={d.k} e={e} items={d.items} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} otra={() => vuelta(d.tema)} examen={() => setD({ p: 'examen' })} />}
        {d.p === 'examen' && <Examen e={e} armar={() => armarExamen(e.lic, azar(Date.now()))} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} repasar={(items) => setD({ p: 'vuelta', items, k: Date.now() })} />}
        {d.p === 'lista' && <Lista key={d.tema} e={e} tema={d.tema} w={w} hoy={hoy} alSalir={inicio} practicar={vuelta} verSenales={() => setD({ p: 'senales' })} />}
        {d.p === 'senales' && <Senales i={e.idioma} w={w} alSalir={atras} practicar={() => vuelta('vertical')} />}
        {d.p === 'guantera' && <Guantera e={e} hoja={d.hoja} ir={(hoja) => setD({ p: 'guantera', hoja })} hoy={hoy} cambiar={cambiar} alSalir={atras} />}
        {d.p === 'ajustes' && <Ajustes e={e} cambiar={cambiar} alSalir={inicio} verPrivacidad={() => setD({ p: 'privacidad' })} verPortada={() => setD({ p: 'portada' })} verLicencias={() => setD({ p: 'licencias' })} />}
        {d.p === 'portada' && <Portada e={e} w={w} h={h} arriba={m.top} prende={prende} alSalir={atras} alEmpezar={inicio} />}
        {d.p === 'licencia' && <PideLicencia e={e} w={w} h={h} arriba={m.top} prende={prende} alSalir={inicio} alEscoger={(lic) => { cambiar((x) => ({ ...x, lic, eligioLic: true })); inicio(); }} />}
        {d.p === 'licencias' && <Licencias idioma={e.idioma} alSalir={atras} />}
        {d.p === 'privacidad' && <Privacidad idioma={e.idioma} alSalir={atras} />}
      </View>
    </View></AlInicio.Provider>
  );
}
export default function App() { return <SafeAreaProvider><Adentro /></SafeAreaProvider>; }
