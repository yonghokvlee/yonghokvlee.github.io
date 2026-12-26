import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Opciones, T } from './base';
import { AUTOS, type Prefs } from './datos';
import { COMUNES, IDIOMAS, Lugar } from './Lugar';
import { fecha, frescura, q, veredicto, type Comb, type Datos, type Servicio } from './logica';
import { useCorrido } from './movimiento';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Solo la primera vez: qué hace la app, con los límites de hoy, y cuatro preguntas ya contestadas con lo más común. */
export function Intro({ d, p, t, cambiar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void }) {
  const [i, setI] = useState(0), [lugar, setLugar] = useState(false), bajo = useWindowDimensions().height < 660, [titulo, texto] = t.intro[i], terminar = () => cambiar({ visto: true, elegido: i === 1 });
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { if (!i) return false; setI(0); return true; }); return () => s.remove(); }, [i]);
  const sitios = COMUNES.slice(0, 4), aqui = sitios.findIndex((x) => x.dep === p.dep && x.mun === p.mun);
  return <SafeAreaView testID="intro" style={{ flex: 1, backgroundColor: C.noche }}>
    <StatusBar style="light" />
    <ScrollView contentContainerStyle={s.todo}>
      {i === 0 ? <>
        <View style={s.cabeza}><Opciones oscuro lista={IDIOMAS} activa={p.idioma} elegir={(idioma) => cambiar({ idioma })} /></View>
        <Rotulo t={t} d={d} p={p} bajo={bajo} />
        <T accessibilityRole="header" style={[s.titulo, bajo && { fontSize: 30, lineHeight: 34 }]}>{titulo}</T><T style={[s.texto, bajo && { marginBottom: 4, marginTop: 2 }]}>{texto}</T>
      </> : <>
        <T accessibilityRole="header" style={[s.titulo, bajo ? { marginTop: 8, fontSize: 28, lineHeight: 33 } : { marginTop: 20, marginBottom: 6 }]}>{titulo}</T>
        <Pregunta rotulo={t.donde}><Opciones oscuro activa={aqui < 0 ? 9 : aqui} elegir={(k) => (k === 9 ? setLugar(true) : cambiar(sitios[k]))} lista={[...sitios.map((x, k) => ({ k, id: `sitio-${k}`, texto: x.mun === 'Quetzaltenango' ? 'Xela' : x.mun === 'Guatemala' ? t.capital : x.mun })), { k: 9, id: 'sitio-otro', texto: aqui < 0 ? p.mun : t.otroMun }]} /></Pregunta>
        <Pregunta rotulo={t.tuCarro}><Opciones oscuro activa={p.tanque} elegir={(tanque) => cambiar({ tanque })} lista={AUTOS.map(([k, gal]) => ({ k: gal, id: `auto-${k}`, texto: t.autos[k] }))} /></Pregunta>
        <Pregunta rotulo={t.combustible}><Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} /></Pregunta>
        <Pregunta rotulo={t.tuServicio}><Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => cambiar({ servicio })} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} /></Pregunta>
      </>}
    </ScrollView>
    <View style={s.pie}>
      <Pressable testID="intro-sigue" accessibilityRole="button" onPress={() => (i ? terminar() : setI(1))} style={({ pressed }) => [s.boton, pressed && { opacity: 0.8 }]}><T style={s.botonT}>{i ? t.empezar : t.siguiente}</T></Pressable>
      {i === 0 ? <Pressable testID="intro-saltar" accessibilityRole="button" onPress={terminar} style={s.saltar}><T style={{ color: C.tenue }}>{t.saltar}</T></Pressable> : <View style={{ height: 16 }} />}
    </View>
    {lugar && <Lugar d={d} p={p} t={t} cambiar={cambiar} cerrar={() => setLugar(false)} />}
  </SafeAreaView>;
}
const Pregunta = ({ rotulo, children }: { rotulo: string; children: React.ReactNode }) => <View style={[s.pregunta, useWindowDimensions().height < 660 && { paddingTop: 2, paddingBottom: 6 }]}><T style={{ color: C.tenue, fontSize: 17, lineHeight: 21 }}>{rotulo}</T>{children}</View>;
/** El rótulo de la calle con los límites de esta semana en la capital. */
const Rotulo = ({ t, d, p, bajo }: { t: Textos; d: Datos; p: Prefs; bajo: boolean }) => <View style={[s.dibujo, bajo && { paddingVertical: 4 }]}>
  <View style={s.rotulo}>{([0, 1, 2] as Comb[]).map((c) => <View key={c} style={[s.renglon, bajo && { paddingVertical: 4 }, c > 0 && { borderTopWidth: 2 }]}>
    <T maxFontSizeMultiplier={1} style={s.comb}>{t.comb[c]}</T><Cifra bajo={bajo} valor={veredicto(d, { dep: 'Guatemala', mun: 'Guatemala' }, c, 'a', 30).limite} />
  </View>)}</View>
  <View style={{ flexDirection: 'row', gap: 120 }}><View style={[s.poste, bajo && { height: 8 }]} /><View style={[s.poste, bajo && { height: 8 }]} /></View>
  <T style={s.ejemplo}>{(frescura(d, Date.now()).estado === 'viejo' ? (f: string) => `${t.capital}, ${f}` : t.hoyEn)(fecha(veredicto(d, { dep: 'Guatemala', mun: 'Guatemala' }, 0, 'a', 30).fecha, p.idioma))}</T>
  <T testID="intro-fuente" style={[s.ejemplo, { marginTop: 2 }]}>{t.fuente}</T>
</View>;
const Cifra = ({ valor, bajo }: { valor: number; bajo: boolean }) => <View style={[s.vidrio, bajo && { paddingVertical: 2 }]}><T accessibilityLabel={q(valor)} maxFontSizeMultiplier={1} style={s.cifra}>{useCorrido(valor).toFixed(2).padStart(5, '0')}</T></View>;
const s = StyleSheet.create({
  todo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: M },
  pie: { paddingTop: 10, width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: M },
  cabeza: { minHeight: 48, justifyContent: 'center' },
  dibujo: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 12 },
  ejemplo: { fontSize: 16, lineHeight: 21, color: C.tenue, marginTop: 8, textAlign: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 39, color: C.blanco },
  texto: { fontSize: 20, lineHeight: 26, color: C.blanco, marginTop: 6, marginBottom: 18 },
  pregunta: { paddingTop: 10, paddingBottom: 12 },
  boton: { minHeight: 56, borderRadius: 3, backgroundColor: C.ambar, justifyContent: 'center', alignItems: 'center' },
  botonT: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
  saltar: { minHeight: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  rotulo: { width: 280, backgroundColor: C.papel, borderRadius: 3, paddingHorizontal: 14 },
  renglon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderColor: C.linea },
  comb: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
  vidrio: { backgroundColor: C.noche, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 8 },
  cifra: { fontFamily: F.bomba, fontSize: 30, lineHeight: 36, color: C.ambar },
  poste: { width: 12, height: 44, backgroundColor: C.tenue },
});
