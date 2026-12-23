import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Barrilete, Vuelo } from './Barrilete';
import { Boton, T } from './base';
import { Idiomas } from './Idiomas';
import type { Idioma } from './logica';
import { C, F } from './tema';
import type { Textos } from './textos';
/** Solo la primera vez: qué es (paso -2) y cómo se usa (paso -1). Después no vuelve a salir. */
export function Intro({ paso, ir, fondo, i, alIdioma, t }: { paso: number; ir: (paso: number) => void; fondo: string; i: Idioma; alIdioma: (i: Idioma) => void; t: Textos }) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions(), uno = paso === -2, grande = Math.min(width - 48, height * 0.46, 380);
  useEffect(() => {
    if (uno) return;
    const a = BackHandler.addEventListener('hardwareBackPress', () => { ir(-2); return true; });
    return () => a.remove();
  }, [uno]);
  return <View testID="intro" style={[s.todo, { backgroundColor: fondo, paddingTop: m.top, paddingBottom: m.bottom + 16 }]}>
    <View style={s.arriba}><T numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T><Idiomas i={i} alElegir={alIdioma} /></View>
    <ScrollView key={paso} style={s.ancho} contentContainerStyle={s.centro}>
      {uno ? <>
        <Pressable accessible={false} tabIndex={-1} onPress={() => ir(-1)} style={{ alignItems: 'center' }}><Vuelo clave="intro"><Barrilete semilla="intro" cual="juegos" lado={grande} evitar={fondo} /></Vuelo></Pressable>
        <T role="heading" style={[s.titulo, { marginTop: 24 }]}>{t.lema}</T>
        <T style={s.texto}>{t.introQue}</T>
      </> : <>
        <T role="heading" style={[s.titulo, { marginBottom: 12 }]}>{t.introComo}</T>
        {t.introPasos.map((x, n) => <View key={x} style={s.paso}>
          <Pressable accessible={false} tabIndex={-1} aria-hidden onPress={() => ir(0)} style={s.muestra}>{n === 0 ? [2, 3, 4].map((k) => <View key={k} style={[s.edad, k === 3 && s.edadSi]}><T maxFontSizeMultiplier={1} style={[s.numero, k !== 3 && { color: C.blanco }]}>{k}</T></View>)
            : n === 1 ? (['pintura', 'arbol', 'museo'] as const).map((d) => <Barrilete key={d} semilla={d} cual={d} lado={60} evitar={fondo} />)
              : <View style={s.boton}><T maxFontSizeMultiplier={1} style={{ fontFamily: F.medio }}>{t.enInstagram}</T></View>}</Pressable>
          <T style={s.texto}>{x}</T>
        </View>)}
      </>}
    </ScrollView>
    <View style={[s.ancho, s.abajo]}>
      {uno ? <Boton testID="intro-saltar" texto={t.saltar} blanco onPress={() => ir(0)} /> : null}
      <View style={{ flex: 1 }}><Boton testID="intro-sigue" claro fuerte texto={uno ? t.siguiente : t.empezar} onPress={() => ir(paso + 1)} /></View>
    </View>
  </View>;
}
const s = StyleSheet.create({
  todo: { flex: 1, alignItems: 'center' },
  ancho: { width: '100%', maxWidth: 560 },
  arriba: { width: '100%', maxWidth: 560, paddingHorizontal: 24, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  marca: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 44, letterSpacing: -0.4, color: C.blanco },
  centro: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12 },
  titulo: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 37, letterSpacing: -0.8, color: C.blanco },
  texto: { fontSize: 18, lineHeight: 26, color: C.blanco, marginTop: 8 },
  paso: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#FFFFFF59' },
  muestra: { flexDirection: 'row', gap: 10, minHeight: 60, alignItems: 'center' },
  edad: { width: 52, height: 52, borderRadius: 4, borderWidth: 1, borderColor: '#FFFFFF8C', alignItems: 'center', justifyContent: 'center' },
  edadSi: { backgroundColor: C.amarillo, borderColor: C.amarillo },
  numero: { fontFamily: F.fuerte, fontSize: 22 },
  boton: { backgroundColor: C.blanco, borderRadius: 4, minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
  abajo: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 24, paddingTop: 8 },
});
