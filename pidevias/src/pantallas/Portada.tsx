import { useContext, useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, View } from 'react-native';
import type { Idioma, Licencia } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { AlInicio, Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { item } from '../motor.ts';
import { Carnet } from '../ui/Carnet.tsx';
import { Camino } from '../ui/Camino.tsx';
import { CruceVivo } from '../ui/Cruce.tsx';
/** Un cruce que se contesta solo, para ver cómo se juega antes de jugar. */
function Muestra({ lado, w, idioma, prende }: { lado: number; w: number; idioma: Idioma; prende: boolean }) {
  const [ya, setYa] = useState(false), x = item('x1');
  useEffect(() => { const s = setTimeout(() => setYa(true), 1300); return () => clearTimeout(s); }, []);
  if (x.f !== 'cruce') return null;
  return <View pointerEvents="none" style={{ height: lado, overflow: 'hidden', justifyContent: 'center' }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden><CruceVivo e={x.c.escena} orden={x.c.orden} lado={w} ancho={w} idioma={idioma} prende={prende} llama={!ya} estado={ya ? 'bien' : 'espera'} toque={ya ? x.c.orden[0] : null} alTocar={() => {}} /></View>;
}
const PASOS = ['saludo', 'muestra', 'licencia'] as const;
/** Solo la primera vez: qué es la app, cómo se contesta y qué licencia se va a sacar. */
export function Portada({ e, w, h, arriba, prende, otra, alEscoger }: { e: Estado; w: number; h: number; arriba: number; prende: boolean; otra?: boolean; alEscoger: (lic: Licencia) => void }) {
  const [n, setN] = useState(0), [sale, setSale] = useState(false), casa = useContext(AlInicio), paso = PASOS[n], alto = Math.max(230, h - 372), t = (k: Parameters<typeof tx>[1]) => tx(e.idioma, k);
  useEffect(() => { if (!n) return; const s = BackHandler.addEventListener('hardwareBackPress', () => { setN(n - 1); return true; }); return () => s.remove(); }, [n]);
  const escoger = (lic: Licencia) => { if (sale) return; setSale(true); setTimeout(() => alEscoger(lic), 480); };
  return (
    <View style={{ flex: 1 }}><ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
      {paso === 'muestra' ? <View style={{ paddingTop: arriba, backgroundColor: C.acera }}><Muestra lado={Math.min(w, alto - arriba)} w={w} idioma={e.idioma} prende={prende} /></View>
        : <Camino portada w={w} h={alto} nota={null} meta={h < 700 ? 66 : 74} idioma={e.idioma} prende={prende} arranca={sale} rotulo={t('queEs')} />}
      {paso === 'saludo' && <Carnet w={Math.min(230, w * 0.6)} style={{ position: 'absolute', left: (w - Math.min(230, w * 0.6)) / 2 - w * 0.06, top: Math.max(arriba + 40, alto - Math.min(230, w * 0.6) * 0.63 - 26) }} />}
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 10 }}>
        {paso === 'licencia' ? <>
          <Tx t={25} p="g" style={{ letterSpacing: -0.3 }}>{t('licTitulo')}</Tx>
          <Tx t={16} c={C.gris} style={{ marginTop: 4, marginBottom: 8 }}>{t('licPortada')}</Tx>
          {(['C', 'M', 'B'] as const).map((l, k) => <Fila key={l} id={`lic-${l}`} t={t(`lic${l}`)} alTocar={() => escoger(l)} ultima={k === 2} />)}
          <Tx t={14} c={C.gris} style={{ marginTop: 14 }}>{t('noOficial')}</Tx>
        </> : <>
          <Tx testID="titular" t={paso === 'saludo' ? 33 : 28} p="g" style={{ letterSpacing: -0.5 }}>{t(paso === 'saludo' ? 'titular' : 'comoT')}</Tx>
          <Tx t={17} c={C.gris} style={{ marginTop: 9, marginBottom: 16 }}>{t(paso === 'saludo' ? 'titularSub' : 'comoSub')}</Tx>
          <View style={{ flex: 1 }} />
          <Boton grande id={paso === 'saludo' ? 'empezar' : 'siguiente'} t={t(paso === 'saludo' ? 'empezar' : 'siguiente')} icono="arrow-right" alTocar={() => setN(n + 1)} />
          <Pressable testID="saltar" accessibilityRole="button" onPress={() => setN(2)} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={16} p="m" c={C.gris} centro>{t('saltar')}</Tx></Pressable>
        </>}
      </View>
    </ScrollView>
      {(n > 0 || otra) && <Pressable testID="volver" accessibilityRole="button" accessibilityLabel={t(n ? 'volver' : 'aInicio')} onPress={() => (n ? setN(n - 1) : casa.ir())} style={{ position: 'absolute', left: 12, top: arriba + 10, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icono n={n ? 'arrow-left' : 'home'} s={24} /></Pressable>}
    </View>
  );
}
