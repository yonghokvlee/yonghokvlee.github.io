import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Opciones, T } from './base';
import type { Prefs } from './datos';
import { IDIOMAS } from './Lugar';
import { q, semana, type Comb, type Datos } from './logica';
import { Medidor } from './Medidor';
import { useCorrido } from './movimiento';
import { C, F, M, NIVEL } from './tema';
import type { Textos } from './textos';

/** Lo que el ejemplo cobra de más por galón: alcanza para que la aguja quede en caro. */
const DE_MAS = 2.5;
/** Dos láminas y solo la primera vez: dónde mirar el precio y qué contesta la app. */
export function Intro({ d, p, t, cambiar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void }) {
  const [i, setI] = useState(0), bajo = useWindowDimensions().height < 660, [titulo, texto] = t.intro[i];
  const precio = (c: Comb) => semana(d, 'Guatemala', c).precio + DE_MAS, terminar = () => cambiar({ visto: true });
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { if (!i) return false; setI(0); return true; }); return () => s.remove(); }, [i]);
  return <SafeAreaView testID="intro" style={{ flex: 1, backgroundColor: C.noche }}>
    <StatusBar style="light" />
    <ScrollView contentContainerStyle={s.todo}>
      <View style={s.cabeza}><Opciones oscuro lista={IDIOMAS} activa={p.idioma} elegir={(idioma) => cambiar({ idioma })} /></View>
      <View style={s.dibujo} accessible accessibilityLabel={`${t.ejemplo}: ${t.comb[0]} ${q(precio(0))}${i ? `, ${t.nivel.caro}` : ''}`}>
        {i === 0 ? <Rotulo t={t} precio={precio} bajo={bajo} /> : <Respuesta t={t} precio={precio(0)} tanque={p.tanque} bajo={bajo} />}
        <T style={s.ejemplo}>{t.ejemplo}</T>
      </View>
      <T accessibilityRole="header" style={s.titulo}>{titulo}</T>
      <T style={s.texto}>{texto}</T>
    </ScrollView>
    <View style={s.pie}>
      <Pressable testID="intro-sigue" accessibilityRole="button" onPress={() => (i ? terminar() : setI(1))} style={({ pressed }) => [s.boton, pressed && { opacity: 0.8 }]}><T style={s.botonT}>{i ? t.empezar : t.siguiente}</T></Pressable>
      {i === 0 ? <Pressable testID="intro-saltar" accessibilityRole="button" onPress={terminar} style={s.saltar}><T style={{ color: C.tenue }}>{t.saltar}</T></Pressable> : <View style={s.saltar} />}
    </View>
  </SafeAreaView>;
}
/** El rótulo de precios que se ve desde la calle. */
const Rotulo = ({ t, precio, bajo }: { t: Textos; precio: (c: Comb) => number; bajo: boolean }) => <View style={{ alignItems: 'center' }}>
  <View style={s.rotulo}>{([0, 1, 2] as Comb[]).map((c) => <View key={c} style={[s.renglon, bajo && { paddingVertical: 4 }, c > 0 && { borderTopWidth: 2 }]}>
    <T maxFontSizeMultiplier={1} style={s.comb}>{t.comb[c]}</T><Cifra valor={precio(c)} color={c ? '#6B5A2A' : C.ambar} />
  </View>)}</View>
  <View style={{ flexDirection: 'row', gap: 120 }}><View style={[s.poste, bajo && { height: 16 }]} /><View style={[s.poste, bajo && { height: 16 }]} /></View>
</View>;
const Cifra = ({ valor, color }: { valor: number; color: string }) => <View style={s.vidrio}><T maxFontSizeMultiplier={1} style={[s.cifra, { color }]}>{useCorrido(valor).toFixed(2).padStart(5, '0')}</T></View>;
const Respuesta = ({ t, precio, tanque, bajo }: { t: Textos; precio: number; tanque: number; bajo: boolean }) => <View style={s.respuesta}>
  <View style={s.pantalla}><T maxFontSizeMultiplier={1} style={s.comb2}>{t.comb[0]}</T><T maxFontSizeMultiplier={1} style={[s.cifra, { color: C.ambar }]}>{precio.toFixed(2)}</T></View>
  <View style={[s.veredicto, bajo && { paddingVertical: 8 }]}>
    <Medidor k={bajo ? 1 : 1.7} dif={DE_MAS} nivel="caro" color={NIVEL.caro.texto} />
    <T maxFontSizeMultiplier={1} style={s.nivel}>{t.nivel.caro}</T>
    <T maxFontSizeMultiplier={1} style={{ color: NIVEL.caro.texto, textAlign: 'center' }}>{t.mas(q(DE_MAS * tanque))}</T>
  </View>
</View>;
const s = StyleSheet.create({
  todo: { flexGrow: 1, width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: M },
  pie: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: M },
  cabeza: { minHeight: 48, justifyContent: 'center' },
  dibujo: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 12 },
  ejemplo: { fontSize: 15, lineHeight: 20, color: C.tenue, marginTop: 8 },
  titulo: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 39, color: C.blanco },
  texto: { fontSize: 20, lineHeight: 26, color: C.blanco, marginTop: 6, marginBottom: 18 },
  boton: { minHeight: 56, borderRadius: 3, backgroundColor: C.ambar, justifyContent: 'center', alignItems: 'center' },
  botonT: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
  saltar: { minHeight: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  rotulo: { width: 280, backgroundColor: C.papel, borderRadius: 3, paddingHorizontal: 14 },
  renglon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderColor: C.linea },
  comb: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
  vidrio: { backgroundColor: C.noche, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 8 },
  cifra: { fontFamily: F.bomba, fontSize: 30, lineHeight: 36 },
  poste: { width: 12, height: 44, backgroundColor: C.tenue },
  respuesta: { width: 280, borderRadius: 3, overflow: 'hidden' },
  pantalla: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.sombra, paddingHorizontal: 14, paddingVertical: 12 },
  comb2: { color: C.blanco, fontSize: 20 },
  veredicto: { backgroundColor: C.alto, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 10, gap: 4 },
  nivel: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 46, color: C.blanco },
});
