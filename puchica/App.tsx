import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as StoreReview from 'expo-store-review';
import { useEffect, useState } from 'react';
import { BackHandler, Platform, Pressable, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { programarAvisos } from './src/avisos';
import { useDatos } from './src/guardado';
import { ponerIdioma, tr } from './src/idioma';
import { numeroDe, POR_DIA } from './src/logic/reto';
import { sumarKm, type Juego } from './src/logic/ruta';
import { CALCOMANIAS, ganadas } from './src/logic/calcomanias';
import { Calco } from './src/Calco';
import { Ayuda } from './src/screens/Ayuda';
import { Calcomanias } from './src/screens/Calcomanias';
import { Frente } from './src/screens/Frente';
import { Impostor } from './src/screens/Impostor';
import { Inicio, type Destino } from './src/screens/Inicio';
import { Reto } from './src/screens/Reto';
import { Trivia } from './src/screens/Trivia';
import { activarSonido, sonar } from './src/sonido';
import { C, F } from './src/tema';
import { T } from './src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [letras, error] = useFonts({
    BowlbyOne: require('@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf'),
    Barlow: require('@expo-google-fonts/barlow-semi-condensed/500Medium/BarlowSemiCondensed_500Medium.ttf'),
    BarlowSemi: require('@expo-google-fonts/barlow-semi-condensed/600SemiBold/BarlowSemiCondensed_600SemiBold.ttf'),
    BarlowBold: require('@expo-google-fonts/barlow-semi-condensed/800ExtraBold/BarlowSemiCondensed_800ExtraBold.ttf'),
  });
  const { datos, cambiar } = useDatos();
  if (datos) ponerIdioma(datos.idioma);
  const [donde, setDonde] = useState<Destino | 'inicio'>('inicio');
  const [nueva, setNueva] = useState<string | null>(null);
  const listo = (letras || !!error) && !!datos;
  const inicio = () => setDonde('inicio');

  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  // Avisa una sola vez por calcomanía; si caen varias juntas, salen en fila.
  useEffect(() => {
    if (!datos || nueva) return;
    const c = ganadas(datos).find((x) => !datos.calcomanias.includes(x.id));
    if (!c) return;
    const t = setTimeout(() => { sonar('cabal'); setNueva(c.id); cambiar({ calcomanias: [...datos.calcomanias, c.id] }); }, 700);
    return () => clearTimeout(t);
  }, [datos, nueva]);
  useEffect(() => {
    if (!nueva) return;
    const t = setTimeout(() => setNueva(null), 3200);
    return () => clearTimeout(t);
  }, [nueva]);
  useEffect(() => { activarSonido(datos?.sonido ?? true); }, [datos?.sonido]);
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { if (donde === 'inicio') return false; inicio(); return true; });
    return () => s.remove();
  }, [donde]);

  // Cada vez que se abre o se cumple el reto se rehacen los avisos de los próximos días.
  const retoHecho = !!datos && datos.retoDia === numeroDe(new Date()) && datos.retoRes.length >= POR_DIA;
  useEffect(() => { if (datos) programarAvisos(datos.avisos, retoHecho); }, [!datos, datos?.avisos, datos?.idioma, retoHecho]);

  if (!listo || !datos) return <View style={{ flex: 1, backgroundColor: C.sol }} />;
  // Después de la tercera partida terminada se pide reseña una vez, con el diálogo oficial del sistema.
  const terminada = (juego: Juego) => {
    const partidas = datos.partidas + 1;
    cambiar({ partidas, ...sumarKm(datos, juego, numeroDe(new Date())) });
    if (partidas === 3 && Platform.OS !== 'web') setTimeout(() => { StoreReview.requestReview().catch(() => {}); }, 1500);
  };
  const p = { datos, cambiar, salir: inicio, terminada };
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}>
    <StatusBar style={donde === 'inicio' ? 'dark' : 'light'} />
    {donde === 'inicio' ? <Inicio ir={setDonde} datos={datos} cambiarSonido={() => cambiar({ sonido: !datos.sonido })} cambiarIdioma={() => cambiar({ idioma: datos.idioma === 'es' ? 'en' : 'es' })} />
      : donde === 'ayuda' ? <Ayuda salir={inicio} avisos={datos.avisos} quitarAvisos={() => cambiar({ avisos: false })} />
      : donde === 'reto' ? <Reto {...p} />
      : donde === 'calcomanias' ? <Calcomanias datos={datos} salir={inicio} />
      : donde === 'impostor' ? <Impostor {...p} />
      : donde === 'frente' ? <Frente {...p} /> : <Trivia {...p} />}
    {nueva ? <View pointerEvents="box-none" style={{ position: 'absolute', top: (initialWindowMetrics?.insets.top ?? 0) + 8, left: 12, right: 12, alignItems: 'center' }}>
      <Pressable testID="aviso-calco" accessibilityRole="button" accessibilityLabel={tr('Cerrar aviso de calcomanía nueva')} onPress={() => setNueva(null)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.crema, borderRadius: 18, borderWidth: 3, borderColor: C.letrero, paddingVertical: 8, paddingHorizontal: 14, maxWidth: 420 }}>
        <Calco id={nueva} lado={56} ganada />
        <View style={{ flexShrink: 1 }}><T style={{ fontSize: 16, lineHeight: 21 }}>{tr('¡Calcomanía nueva!')}</T><T style={{ fontFamily: F.grande, fontSize: 19, lineHeight: 27 }}>{tr(CALCOMANIAS.find((c) => c.id === nueva)?.nombre ?? '')}</T></View>
      </Pressable>
    </View> : null}
  </SafeAreaProvider>;
}
