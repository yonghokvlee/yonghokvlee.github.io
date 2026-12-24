import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { Licencia } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Camino } from '../ui/Camino.tsx';
import { Carnet } from '../ui/Carnet.tsx';
type Comun = { e: Estado; w: number; h: number; arriba: number; prende: boolean; alSalir?: () => void };
const Volver = ({ arriba, n, id, alTocar, icono }: { arriba: number; n: string; id: string; alTocar: () => void; icono: 'home' | 'arrow-left' }) => <Pressable testID={id} accessibilityRole="button" accessibilityLabel={n} onPress={alTocar} style={{ position: 'absolute', left: 12, top: arriba + 10, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icono n={icono} s={24} /></Pressable>;
/** Solo la primera vez: qué es la app. De aquí se pasa a escoger la licencia. */
export function Portada({ e, w, h, arriba, prende, alSalir, alEmpezar, ajustes }: Comun & { alEmpezar: () => void; ajustes?: () => void }) {
  const alto = Math.max(230, h - 372), t = (k: Parameters<typeof tx>[1]) => tx(e.idioma, k), cw = Math.min(230, w * 0.6), [sale, setSale] = useState(false);
  return (
    <View style={{ flex: 1 }}><ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
      <Camino w={w} h={alto} sube={h < 700 ? 53 : 64} prende={prende} arranca={sale} rotulo={t('queEs')} />
      <Carnet w={cw} style={{ position: 'absolute', left: (w - cw) / 2 - w * 0.1, top: Math.max(arriba + 40, alto - cw * 0.63 - 26) }} />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 14 }}>
        <Tx testID="titular" t={33} p="g" style={{ letterSpacing: -0.5 }}>{t('titular')}</Tx>
        <Tx t={17} c={C.gris} style={{ marginTop: 9, marginBottom: 16 }}>{t('titularSub')}</Tx>
        <View style={{ flex: 1 }} />
        <Boton grande id="empezar" t={t('empezar')} icono="arrow-right" alTocar={() => { if (sale) return; setSale(true); setTimeout(alEmpezar, 480); }} />
        <Tx t={14} c={C.gris} centro style={{ marginTop: 12 }}>{t('noOficial')}</Tx>
      </View>
    </ScrollView>
      {ajustes && <Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={ajustes} style={{ position: 'absolute', right: 12, top: arriba + 10, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={24} /></Pressable>}
      {alSalir && <Volver id="volver" arriba={arriba} n={t('aInicio')} icono="home" alTocar={alSalir} />}
    </View>
  );
}
/** Qué licencia se va a sacar. De eso depende qué preguntas hay que memorizar. */
export function PideLicencia({ e, w, h, arriba, prende, alSalir, alEscoger }: Comun & { alEscoger: (lic: Licencia) => void }) {
  const [sale, setSale] = useState(false), t = (k: Parameters<typeof tx>[1]) => tx(e.idioma, k), escoger = (lic: Licencia) => { if (sale) return; setSale(true); setTimeout(() => alEscoger(lic), 480); };
  return (
    <View style={{ flex: 1 }}><ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
      <Camino w={w} h={Math.max(170, h - 490)} sube={53} prende={prende} arranca={sale} rotulo={t('queEs')} />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 14 }}>
        <Tx t={25} p="g" style={{ letterSpacing: -0.3 }}>{t('licTitulo')}</Tx>
        <Tx t={16} c={C.gris} style={{ marginTop: 4, marginBottom: 8 }}>{t('licPortada')}</Tx>
        {(['C', 'M', 'B', 'A'] as const).map((l, k) => <Fila key={l} id={`lic-${l}`} t={t(`lic${l}`)} alTocar={() => escoger(l)} ultima={k === 3} />)}
      </View>
    </ScrollView>
      {alSalir && <Volver id="volver" arriba={arriba} n={t('aInicio')} icono="home" alTocar={alSalir} />}
    </View>
  );
}
