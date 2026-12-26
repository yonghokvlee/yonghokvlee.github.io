import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import Overpass_400Regular from './assets/letras/Overpass_400Regular.ttf';
import Overpass_600SemiBold from './assets/letras/Overpass_600SemiBold.ttf';
import Overpass_800ExtraBold from './assets/letras/Overpass_800ExtraBold.ttf';
import { programar } from './src/avisos';
import type { Item } from './src/data/tipos.ts';
import { guardar, leer, type Estado } from './src/guardado.ts';
import { armarExamen, azar, numDia, siguientePaso, tanda, vistas, type HojaLista } from './src/motor.ts';
import { diasPara } from './src/plan.ts';
import { activarSonido } from './src/sonido.ts';
import { ANCHO, C } from './src/tema.ts';
import { Ajustes, Fuentes } from './src/pantallas/Ajustes.tsx';
import { AlInicio } from './src/ui/Base.tsx';
import { tx } from './src/textos.ts';
import { Examen } from './src/pantallas/Examen.tsx';
import { Guantera, type Parte } from './src/pantallas/Guantera.tsx';
import { Inicio, Mas, Temas, type Ir } from './src/pantallas/Inicio.tsx';
import { Licencias } from './src/pantallas/Licencias.tsx';
import { Leer } from './src/pantallas/Leer.tsx';
import { PideLicencia, Portada } from './src/pantallas/Portada.tsx';
import { Privacidad } from './src/pantallas/Privacidad.tsx';
import { Vuelta } from './src/pantallas/Vuelta.tsx';
SplashScreen.preventAutoHideAsync().catch(() => {});
type Donde = { p: 'inicio' | 'temas' | 'mas' | 'examen' | 'licencia' | 'ajustes' | 'privacidad' | 'licencias' | 'portada' } | { p: 'fuentes'; de: 'mas' | 'ajustes' } | { p: 'vuelta'; items: Item[]; hoja?: HojaLista; k: number } | { p: 'leer'; h: HojaLista; de: 'inicio' | 'temas' } | { p: 'guantera'; hoja: Parte; de: 'inicio' | 'mas' };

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
  const atras = useCallback(() => { if (d.p === 'guantera') { if (d.hoja === 'guantera' || d.hoja === 'fecha' || d.hoja === 'pasos') setD({ p: d.de }); else setD({ p: 'guantera', hoja: 'guantera', de: 'mas' }); } else if (d.p === 'leer' || d.p === 'fuentes') setD({ p: d.de }); else if (d.p === 'privacidad' || d.p === 'licencias' || d.p === 'portada') setD({ p: 'ajustes' }); else inicio(); }, [d, inicio]);
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { if (d.p === 'inicio') return false; atras(); return true; }); return () => s.remove(); }, [d, atras]);
  // En el navegador, el botón de atrás hace lo mismo que en el teléfono.
  const vuelve = useRef(atras); vuelve.current = atras; const adentro = d.p !== 'inicio';
  useEffect(() => { if (Platform.OS !== 'web') return; const f = () => vuelve.current(); window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, []);
  useEffect(() => { if (Platform.OS === 'web' && adentro) try { window.history.pushState(null, ''); } catch { /* marco sin historial */ } }, [adentro, d]);
  const paso = useMemo(() => (e ? siguientePaso(e.mem, e.lic, hoy, azar(Date.now()), diasPara(e.examen, hoy), e.notas.at(-1)?.d === hoy) : null), [e?.mem, e?.lic, e?.examen, e?.notas, hoy]);
  if (!e || !letras || !paso) return <View style={{ flex: 1, backgroundColor: C.verde }} />;
  const ir = (a: Ir) => { const de = d.p === 'mas' ? 'mas' : 'inicio'; setD(a === 'guantera' || a === 'fecha' || a === 'pasos' ? { p: 'guantera', hoja: a, de } : a === 'fuentes' ? { p: a, de: 'mas' } : { p: a }); };
  const seguir = () => setD(paso.k === 'hoja' ? (vistas(e.mem, paso.h) ? { p: 'vuelta', items: tanda(paso.h.preguntas.filter((x) => !e.mem[x.id])), hoja: paso.h, k: Date.now() } : { p: 'leer', h: paso.h, de: 'inicio' }) : paso.k === 'repaso' ? { p: 'vuelta', items: paso.items, k: Date.now() } : { p: 'examen' });
  const nuevo = !e.eligioLic && !Object.keys(e.mem).length, alto = h - m.top, lleno = d.p === 'inicio' || d.p === 'portada' || d.p === 'licencia';
  return (
    <AlInicio.Provider value={{ ir: inicio, nombre: tx(e.idioma, 'aInicio') }}><View style={{ flex: 1, backgroundColor: lleno ? C.verde : '#fff', alignItems: 'center' }}>
      <StatusBar style={lleno ? 'light' : 'dark'} />
      <View style={{ width: w, flex: 1, paddingTop: lleno ? 0 : m.top, paddingBottom: m.bottom }}>
        {d.p === 'inicio' && (nuevo ? <Portada e={e} w={w} h={h} arriba={m.top} alEmpezar={() => setD({ p: 'licencia' })} ajustes={() => setD({ p: 'ajustes' })} />
          : <Inicio e={e} w={w} h={h} arriba={m.top} prende={prende} hoy={hoy} paso={paso} seguir={seguir} repasar={(items) => setD({ p: 'vuelta', items, k: Date.now() })} ir={ir} />)}
        {d.p === 'temas' && <Temas e={e} hoy={hoy} paso={paso} abrir={(x) => setD({ p: 'leer', h: x, de: 'temas' })} ir={ir} alSalir={inicio} />}
        {d.p === 'mas' && <Mas e={e} hoy={hoy} ir={ir} alSalir={inicio} />}
        {d.p === 'fuentes' && <Fuentes i={e.idioma} alSalir={atras} />}
        {d.p === 'leer' && <Leer key={d.h.id} e={e} h={d.h} w={w} alto={alto} alSalir={atras} contestar={(items) => setD({ p: 'vuelta', items, hoja: d.h, k: Date.now() })} />}
        {d.p === 'vuelta' && <Vuelta key={d.k} e={e} items={d.items} hoja={d.hoja} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} paso={paso} seguir={seguir} />}
        {d.p === 'examen' && <Examen e={e} armar={() => armarExamen(e.lic, azar(Date.now()))} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} repasar={(items) => setD({ p: 'vuelta', items, k: Date.now() })} />}
        {d.p === 'guantera' && <Guantera e={e} hoja={d.hoja} ir={(hoja) => setD({ p: 'guantera', hoja, de: 'mas' })} hoy={hoy} cambiar={cambiar} alSalir={atras} />}
        {d.p === 'ajustes' && <Ajustes e={e} cambiar={cambiar} alSalir={inicio} verPrivacidad={() => setD({ p: 'privacidad' })} verPortada={() => setD({ p: 'portada' })} verLicencias={() => setD({ p: 'licencias' })} verFuentes={() => setD({ p: 'fuentes', de: 'ajustes' })} />}
        {d.p === 'portada' && <Portada e={e} w={w} h={h} arriba={m.top} alSalir={atras} alEmpezar={inicio} />}
        {d.p === 'licencia' && <PideLicencia e={e} w={w} h={h} arriba={m.top} prende={prende} alSalir={inicio} alEscoger={(lic) => { cambiar((x) => ({ ...x, lic, eligioLic: true })); inicio(); }} />}
        {d.p === 'licencias' && <Licencias idioma={e.idioma} alSalir={atras} />}
        {d.p === 'privacidad' && <Privacidad idioma={e.idioma} alSalir={atras} />}
      </View>
    </View></AlInicio.Provider>
  );
}
export default function App() { return <SafeAreaProvider><Adentro /></SafeAreaProvider>; }
