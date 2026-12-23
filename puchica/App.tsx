import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as StoreReview from 'expo-store-review';
import { useEffect, useState } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { useDatos } from './src/guardado';
import { Ayuda } from './src/screens/Ayuda';
import { Frente } from './src/screens/Frente';
import { Impostor } from './src/screens/Impostor';
import { Inicio } from './src/screens/Inicio';
import { Trivia } from './src/screens/Trivia';
import { activarSonido } from './src/sonido';
import { C, type Ruta } from './src/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [letras, error] = useFonts({
    BowlbyOne: require('@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf'),
    Barlow: require('@expo-google-fonts/barlow-semi-condensed/500Medium/BarlowSemiCondensed_500Medium.ttf'),
    BarlowSemi: require('@expo-google-fonts/barlow-semi-condensed/600SemiBold/BarlowSemiCondensed_600SemiBold.ttf'),
    BarlowBold: require('@expo-google-fonts/barlow-semi-condensed/800ExtraBold/BarlowSemiCondensed_800ExtraBold.ttf'),
  });
  const { datos, cambiar } = useDatos();
  const [donde, setDonde] = useState<Ruta | 'ayuda' | 'inicio'>('inicio');
  const listo = (letras || !!error) && !!datos;
  const inicio = () => setDonde('inicio');

  useEffect(() => { if (listo) SplashScreen.hideAsync().catch(() => {}); }, [listo]);
  useEffect(() => { activarSonido(datos?.sonido ?? true); }, [datos?.sonido]);
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { if (donde === 'inicio') return false; inicio(); return true; });
    return () => s.remove();
  }, [donde]);

  if (!listo || !datos) return <View style={{ flex: 1, backgroundColor: C.sol }} />;
  // Después de la tercera partida terminada se pide reseña una vez, con el diálogo oficial del sistema.
  const terminada = () => {
    const partidas = datos.partidas + 1;
    cambiar({ partidas });
    if (partidas === 3 && Platform.OS !== 'web') setTimeout(() => { StoreReview.requestReview().catch(() => {}); }, 1500);
  };
  const p = { datos, cambiar, salir: inicio, terminada };
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}>
    <StatusBar style={donde === 'inicio' ? 'dark' : 'light'} />
    {donde === 'inicio' ? <Inicio ir={setDonde} sonido={datos.sonido} cambiarSonido={() => cambiar({ sonido: !datos.sonido })} />
      : donde === 'ayuda' ? <Ayuda salir={inicio} />
      : donde === 'impostor' ? <Impostor {...p} />
      : donde === 'frente' ? <Frente {...p} /> : <Trivia {...p} />}
  </SafeAreaProvider>;
}
