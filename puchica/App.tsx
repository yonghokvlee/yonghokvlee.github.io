import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as StoreReview from 'expo-store-review';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { entreJuegos, iniciarAnuncios } from './src/anuncios';
import { programarAvisos } from './src/avisos';
import { useDatos } from './src/guardado';
import { ponerIdioma } from './src/idioma';
import { redondear } from './src/logic/hoy';
import { numeroDe, rescatable, seguirRacha } from './src/logic/reto';
import { KM_META, nivel, sumarKm, type Juego } from './src/logic/ruta';
import { ganadas } from './src/logic/calcomanias';
import { Ayuda } from './src/screens/Ayuda';
import { Calcomanias } from './src/screens/Calcomanias';
import { Fiesta, type Festejo } from './src/screens/Fiesta';
import { Frente } from './src/screens/Frente';
import { Idiomas } from './src/screens/Idiomas';
import { Impostor } from './src/screens/Impostor';
import { Inicio, type Destino } from './src/screens/Inicio';
import { Parrilla } from './src/screens/Parrilla';
import { Prueba } from './src/screens/Prueba';
import { Reto } from './src/screens/Reto';
import { Solo } from './src/screens/Vuelta';
import { activarSonido } from './src/sonido';
import { C } from './src/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [letras, error] = useFonts({
    BowlbyOne: require('@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf'),
    Barlow: require('@expo-google-fonts/barlow-semi-condensed/500Medium/BarlowSemiCondensed_500Medium.ttf'),
    BarlowSemi: require('@expo-google-fonts/barlow-semi-condensed/600SemiBold/BarlowSemiCondensed_600SemiBold.ttf'),
    BarlowBold: require('@expo-google-fonts/barlow-semi-condensed/800ExtraBold/BarlowSemiCondensed_800ExtraBold.ttf'),
    CoreanoGrande: require('./assets/fuentes/BlackHanSans.ttf'),
    CoreanoTexto: require('./assets/fuentes/NotoSansKR-Medium.ttf'),
    CoreanoFuerte: require('./assets/fuentes/NotoSansKR-Bold.ttf'),
  });
  const { datos, cambiar } = useDatos();
  if (datos) ponerIdioma(datos.idioma);
  const [donde, setDonde] = useState<Destino | 'inicio'>('inicio');
  // Logros por enseñar, y lo que sigue cuando se terminen de ver.
  const logros = useRef<Festejo[]>([]);
  const [fiesta, setFiesta] = useState<{ cola: Festejo[]; luego: () => void } | null>(null);
  // Hay un resultado sin despedir: al salir de él puede ir un anuncio.
  const corte = useRef(false);
  const listo = (letras || !!error) && !!datos;
  const inicio = () => setDonde('inicio');

  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  useEffect(() => { activarSonido(datos?.sonido ?? true); }, [datos?.sonido]);
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { if (donde === 'inicio') return false; inicio(); return true; });
    return () => s.remove();
  }, [donde]);

  useEffect(() => { if (listo) iniciarAnuncios(); }, [listo]);

  // Al abrir la app y después de jugar se rehacen los avisos de los próximos siete días.
  const hoyN = numeroDe(new Date()), sinJugar = datos && datos.rachaUltimo >= 0 ? hoyN - datos.rachaUltimo : 9;
  useEffect(() => { if (datos) programarAvisos(datos.avisos, sinJugar <= 2 ? datos.racha : 0, sinJugar); }, [!datos, datos?.avisos, datos?.idioma, datos?.rachaUltimo, hoyN]);

  if (!listo || !datos) return <View style={{ flex: 1, backgroundColor: C.sol }} />;
  // Después de la segunda partida de verdad (la prueba cuenta como una) se pide reseña una vez, con el diálogo oficial del sistema. Los anuncios empiezan después.
  const terminada = (juego: Juego, mas: Festejo[] = [], aMedias = false) => {
    logros.current.push(...mas); if (!aMedias) corte.current = true;
    const partidas = datos.partidas + (aMedias ? 0 : 1), hoy = numeroDe(new Date()), ruta = sumarKm(datos, juego, hoy), racha = seguirRacha(datos.racha, datos.rachaUltimo, hoy);
    if (hoy > datos.rachaUltimo) logros.current.push('racha');
    if (ruta.kmHoy >= KM_META && (datos.kmDia !== hoy || datos.kmHoy < KM_META)) logros.current.push('ruta');
    if (nivel(ruta.km) > nivel(datos.km)) logros.current.push('nivel');
    cambiar({ partidas, sabe: [...new Set([...datos.sabe, juego])], ...ruta, racha, rachaPerdida: hoy > datos.rachaUltimo ? rescatable(datos.racha, datos.rachaUltimo, hoy) : datos.rachaPerdida, rachaUltimo: Math.max(hoy, datos.rachaUltimo), rachaMax: Math.max(racha, datos.rachaMax) });
    if (!aMedias && partidas === 3 && Platform.OS !== 'web') setTimeout(() => { StoreReview.requestReview().catch(() => {}); }, 1500);
  };
  /** Al salir de un resultado: primero los logros, dos como mucho, luego el anuncio si toca, y lo que se pidió. Los demás esperan a la próxima. */
  const festejar = (seguir: () => void) => {
    const luego = () => { if (!corte.current) return seguir(); corte.current = false; entreJuegos(datos.partidas, seguir); };
    const redondo = redondear(datos, numeroDe(new Date()));
    if (redondo) { logros.current.unshift('redondo'); cambiar(redondo); }
    const cola = [...logros.current, ...ganadas(datos).filter((c) => !datos.calcomanias.includes(c.id)).map((c): Festejo => `calco-${c.id}`)].slice(0, 2);
    if (!cola.length) return luego();
    logros.current = logros.current.filter((l) => !cola.includes(l));
    cambiar({ calcomanias: [...datos.calcomanias, ...cola.filter((l) => l.startsWith('calco-')).map((l) => l.slice(6))] });
    setFiesta({ cola, luego });
  };
  const siguiente = () => {
    if (!fiesta) return;
    if (fiesta.cola.length > 1) return setFiesta({ ...fiesta, cola: fiesta.cola.slice(1) });
    setFiesta(null); fiesta.luego();
  };
  const p = { festejar, datos, cambiar, salir: inicio, terminada, ir: setDonde };
  const probando = !datos.probado;
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}>
    <StatusBar style={donde === 'inicio' && !probando ? 'dark' : 'light'} />
    {probando ? <Prueba datos={datos} cambiar={cambiar} ir={setDonde} />
      : donde === 'inicio' ? <Inicio ir={setDonde} datos={datos} cambiarSonido={() => cambiar({ sonido: !datos.sonido })} />
      : donde === 'ayuda' ? <Ayuda salir={inicio} avisos={datos.avisos} quitarAvisos={() => cambiar({ avisos: false })} />
      : donde === 'idioma' ? <Idiomas idioma={datos.idioma} elegir={(idioma) => { cambiar({ idioma }); inicio(); }} salir={inicio} />
      : donde === 'reto' ? <Reto {...p} />
      : donde === 'calcomanias' ? <Calcomanias datos={datos} salir={inicio} />
      : donde === 'parrilla' || donde === 'carga' ? <Parrilla key={donde} {...p} directo={donde === 'carga'} />
      : donde === 'impostor' ? <Impostor {...p} />
      : donde === 'frente' ? <Frente {...p} /> : <Solo {...p} />}
    {fiesta ? <Fiesta key={fiesta.cola[0]} que={fiesta.cola[0]} datos={datos} cambiar={cambiar} seguir={siguiente} /> : null}
  </SafeAreaProvider>;
}
