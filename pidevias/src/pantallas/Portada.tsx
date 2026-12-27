import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import type { Idioma, Licencia } from '../data/tipos.ts';
import { calmar } from '../calma.ts';
import type { Estado } from '../guardado.ts';
import { C, NATIVO } from '../tema.ts';
import { nomLic, tx } from '../textos.ts';
import { MIO, Vehiculo } from '../ui/Autos.tsx';
import { Boton, Icono, Tx } from '../ui/Base.tsx';
import { Raya } from '../ui/Raya.tsx';
import { Senal } from '../ui/Senal.tsx';
type Comun = { e: Estado; w: number; h: number; arriba: number; alSalir?: () => void };
const Redondo = ({ n, id, alTocar, icono }: { n: string; id: string; alTocar: () => void; icono: 'home' | 'settings' }) => <Pressable testID={id} accessibilityRole="button" accessibilityLabel={n} onPress={alTocar} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icono n={icono} s={26} c="#fff" /></Pressable>;
/** Tres hojas de verdad, repartidas sobre la mesa como apuntes. */
function Apuntes({ w, h, i }: { w: number; h: number; i: Idioma }) {
  const an = Math.min(196, w * 0.46), al = Math.min(h - 46, an * 1.36), entra = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => { Animated.stagger(170, entra.map((x) => Animated.timing(x, { toValue: 1, duration: 520, easing: Easing.out(Easing.back(1.1)), useNativeDriver: NATIVO }))).start(); }, [entra]);
  const hoja = (k: number, x: number, y: number, g: string, cuerpo: React.ReactNode) => <Animated.View key={k} style={{ position: 'absolute', left: x, top: y, width: an, height: al, borderRadius: 7, backgroundColor: '#fff', padding: 13, overflow: 'hidden', boxShadow: '0px 5px 16px rgba(5,25,15,.34)', opacity: entra[k], transform: [{ translateY: entra[k].interpolate({ inputRange: [0, 1], outputRange: [h, 0] }) }, { rotate: g }] }}>{cuerpo}</Animated.View>;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: w, height: h, overflow: 'hidden' }}>
      {hoja(0, -an * 0.16, 26, '-7deg', <View style={{ gap: 9 }}>{(['amarilla', 'blancaD', 'cebra'] as const).map((k) => <Raya key={k} k={k} w={an - 26} h={Math.max(44, (al - 48) / 3)} />)}</View>)}
      {hoja(1, w - an * 0.84, 22, '6deg', <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>{['ganado', 'alto', 'curvas', 'ceda', 'derrumbes', 'hospital'].map((k) => <Senal key={k} id={k} s={(an - 38) / 2} />)}</View>)}
      {hoja(2, (w - an) / 2, 6, '-1.5deg', <View><Tx t={an * 0.075} p="m" c={C.gris} maxFontSizeMultiplier={1} style={{ lineHeight: an * 0.09, marginTop: -4 }}>km/h</Tx>{{ es: [['30', 'Zona escolar'], ['40', 'Vía local'], ['60', al < 170 ? 'Arteria ppal.' : 'Arteria principal'], ['80', 'Vía rápida'], ['90', 'Autopista']], en: [['30', 'School zone'], ['40', 'Local street'], ['60', 'Main arterial'], ['80', 'Expressway'], ['90', 'Freeway']], ko: [['30', '학교 구역'], ['40', '동네 길'], ['60', '주 간선도로'], ['80', '고속화도로'], ['90', '고속도로']] }[i].map(([v, x], k) => <View key={v} style={{ flexDirection: 'row', alignItems: 'center', height: (al - 24 - an * 0.09) / 5, borderTopWidth: k ? 1 : 0, borderTopColor: C.linea, gap: 9 }}><Tx t={Math.min(an * 0.155, (al - 26) / 5 * 0.8)} p="g" c={C.verde} maxFontSizeMultiplier={1} style={{ width: an * 0.29, letterSpacing: -1 }}>{v}</Tx><Tx t={an * 0.075} p="m" maxFontSizeMultiplier={1} style={{ flex: 1, lineHeight: an * 0.095 }}>{x}</Tx></View>)}</View>)}
    </View>
  );
}
/** Solo la primera vez: qué es la app. De aquí se pasa a escoger la licencia. */
export function Portada({ e, w, h, arriba, alSalir, alEmpezar, alIdioma }: Comun & { alEmpezar: () => void; alIdioma?: (i: Idioma) => void }) {
  const t = (k: Parameters<typeof tx>[1], v?: Record<string, number>) => tx(e.idioma, k, v);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.verde }} contentContainerStyle={{ flexGrow: 1, paddingTop: arriba }} bounces={false} showsVerticalScrollIndicator={false}>
      <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', paddingLeft: alSalir ? 4 : 20, paddingRight: 4 }}>{alSalir && <Redondo id="volver" n={t('aInicio')} icono="home" alTocar={alSalir} />}<Tx t={15.5} p="m" c="#fff" style={{ flex: 1, lineHeight: 19 }} numberOfLines={2}>{t('queEs')}</Tx>{alIdioma && <View accessibilityRole="radiogroup" style={{ flexDirection: 'row' }}>{([['es', 'ES', 'Español'], ['en', 'EN', 'English'], ['ko', '한국어', '한국어']] as const).map(([k, n, largo]) => <Pressable key={k} testID={`idioma-${k}`} accessibilityRole="radio" accessibilityLabel={largo} accessibilityState={{ checked: e.idioma === k }} onPress={() => alIdioma(k)} style={{ minWidth: 46, height: 48, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' }}><Tx t={15.5} p="g" c={e.idioma === k ? C.ambar : '#fff'} maxFontSizeMultiplier={1.1}>{n}</Tx></Pressable>)}</View>}</View>
      <View style={{ flex: 1, justifyContent: 'center' }}><Apuntes i={e.idioma} w={w} h={Math.max(150, Math.min(310, h - arriba - 470))} /></View>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14 }}>
        <Tx testID="titular" t={h < 700 ? 31 : 36} p="g" c="#fff" style={{ letterSpacing: -0.6 }}>{t('titular')}</Tx>
        <View style={{ marginTop: 14, marginBottom: 20, gap: 10 }}>{(['paso1', 'paso2', 'paso3'] as const).map((k, n) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: n === 2 ? C.ambar : '#fff', alignItems: 'center', justifyContent: 'center' }}><Tx t={17} p="g" maxFontSizeMultiplier={1} style={{ lineHeight: 21, paddingTop: 3 }}>{n + 1}</Tx></View><Tx t={17} p="m" c="#fff" style={{ flex: 1 }}>{t(k)}</Tx></View>)}</View>
        <Boton grande tono="claro" id="empezar" t={t('empezar')} icono="arrow-right" alTocar={alEmpezar} />
        <Tx t={15} p="m" c="#fff" centro style={{ marginTop: 13 }}>{t('gratis')}</Tx>
        <Tx t={14} c="#B7D6C6" centro style={{ marginTop: 3 }}>{t('noOficial')}</Tx>
      </View>
    </ScrollView>
  );
}
/** Qué licencia se va a sacar. De eso dependen las hojas. */
export function PideLicencia({ e, w, h, arriba, prende, alSalir, alEscoger }: Comun & { prende: boolean; alEscoger: (lic: Licencia) => void }) {
  const [duda, setDuda] = useState<Licencia | null>(null), t = (k: Parameters<typeof tx>[1]) => tx(e.idioma, k), an = (w - 40 - 12) / 2, al = Math.max(84, Math.min(138, (h - arriba - 416) / 2));
  // La B y la A piden edad y experiencia. Con «tocá otra vez» un menor la abría igual: se pregunta, y lo más fácil es volver a la de carro.
  if (duda) return (
    <ScrollView style={{ flex: 1, backgroundColor: C.verde }} contentContainerStyle={{ flexGrow: 1, paddingTop: arriba, paddingHorizontal: 20, paddingBottom: 16 }} bounces={false}>
      <View style={{ height: 52, marginLeft: -16 }}>{alSalir && <Redondo id="volver" n={t('aInicio')} icono="home" alTocar={alSalir} />}</View>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 24 }}>
        <Tx t={17} p="m" c={C.ambar}>{nomLic(e.idioma, duda)}</Tx><Tx testID="confirma" t={34} p="g" c="#fff" style={{ marginTop: 6, letterSpacing: -0.5 }}>{t('dudaTit')}</Tx><Tx t={19} c="#fff" style={{ marginTop: 14, lineHeight: 26 }}>{t(duda === 'A' ? 'dudaA' : 'dudaB')}</Tx>
      </View>
      <View style={{ gap: 12 }}><Boton grande tono="claro" id="confirma-no" t={t('dudaNo')} alTocar={() => alEscoger('C')} />
        <Pressable testID="confirma-si" accessibilityRole="button" onPress={() => alEscoger(duda)} style={({ pressed }) => ({ minHeight: 60, borderRadius: 11, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Tx t={18} p="g" c="#fff">{t('dudaSi')}</Tx></Pressable>
        <Pressable testID="confirma-ver" accessibilityRole="button" onPress={() => { calmar(400); setDuda(null); }} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><Tx t={16.5} p="m" c="#fff">{t('dudaVer')}</Tx></Pressable></View>
    </ScrollView>
  );
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.verde }} contentContainerStyle={{ flexGrow: 1, paddingTop: arriba, paddingBottom: 20 }} bounces={false} showsVerticalScrollIndicator={false}>
      <View style={{ height: 52, paddingLeft: 4 }}>{alSalir && <Redondo id="volver" n={t('aInicio')} icono="home" alTocar={alSalir} />}</View>
      <View style={{ paddingHorizontal: 20, paddingTop: 14 }}>
        <Tx t={33} p="g" c="#fff" style={{ letterSpacing: -0.5 }}>{t('licTitulo')}</Tx><Tx t={16.5} c="#DCEBE3" style={{ marginTop: 6, marginBottom: 22 }}>{t('licPortada')}</Tx>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{(['C', 'M', 'B', 'A'] as const).map((l) => <Pressable key={l} testID={`lic-${l}`} accessibilityRole="button" accessibilityLabel={nomLic(e.idioma, l)} onPress={() => { /* la B y la A piden edad y experiencia: se confirma antes de empezar */ if ((l === 'B' || l === 'A') ) { calmar(400); setDuda(l); } else alEscoger(l); }} style={({ pressed }) => ({ width: an, borderRadius: 12, backgroundColor: '#fff', padding: 5, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <View style={{ height: al - 5, borderRadius: 8, backgroundColor: C.asfalto, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute', left: 0, right: 0, bottom: 14, flexDirection: 'row', gap: 12, paddingHorizontal: 6 }}>{[0, 1, 2, 3].map((x) => <View key={x} style={{ flex: 1, height: 3, backgroundColor: 'rgba(255,255,255,.75)' }} />)}</View><View style={{ width: 130, height: 130, marginTop: -16, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '90deg' }] }}><Vehiculo k={MIO[l].k} color={MIO[l].color} escala={l === 'A' ? 1.5 : 2} prende={prende} pide={l === 'M' ? undefined : 'der'} /></View></View>
          <View style={{ paddingHorizontal: 8, paddingTop: 8, paddingBottom: 6, minHeight: 58 }}><Tx t={16.5} p="g" style={{ lineHeight: 21 }}>{nomLic(e.idioma, l).split(', ')[0]}</Tx><Tx t={14.5} c={C.gris} style={{ lineHeight: 19 }}>{nomLic(e.idioma, l).split(', ')[1]}</Tx><Tx t={13.5} c={C.gris} style={{ lineHeight: 17, marginTop: 2 }}>{tx(e.idioma, l === 'B' || l === 'A' ? `pide${l}` : 'pideC')}</Tx></View>
        </Pressable>)}</View>
      </View>
    </ScrollView>
  );
}
