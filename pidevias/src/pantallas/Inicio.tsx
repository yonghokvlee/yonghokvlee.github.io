import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import { item, NOTA_MINIMA, notaEstimada, PRIMERA, rachaViva } from '../motor.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Camino } from '../ui/Camino.tsx';
import { CruceVivo } from '../ui/Cruce.tsx';
import { diasPara, vueltasPorDia } from '../plan.ts';
export type Ir = 'examen' | 'pico' | 'temas' | 'guantera' | 'ajustes' | 'dia';
export function Inicio({ e, w, h, arriba, prende, hoy, alArrancar, ir }: { e: Estado; w: number; h: number; arriba: number; prende: boolean; hoy: number; alArrancar: (primera?: string) => void; ir: (a: Ir) => void }) {
  const i = e.idioma, nuevo = !Object.keys(e.mem).length, [sale, setSale] = useState(false), t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const ajustes = <Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ position: 'absolute', right: 12, top: arriba + 10, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={24} /></Pressable>;
  if (nuevo) {
    // Quien abre por primera vez ya está jugando: la portada es la primera pregunta.
    const x = item(PRIMERA[0]); if (x.f !== 'cruce') return null;
    const lado = Math.min(w, h - arriba - 330);
    return (
      <View style={{ flex: 1, backgroundColor: C.verde }}>
        <View style={{ flex: 1, minHeight: 190, paddingTop: arriba + 14, paddingHorizontal: 20, paddingBottom: 18 }}>
          <Tx t={18} p="g" c="#fff">Pidevías</Tx><View style={{ flex: 1 }} />
          <Tx t={i === 'es' ? 39 : 37} p="g" c="#fff" style={{ marginTop: 8, letterSpacing: -0.6 }}>{t('gancho')}</Tx>
          <Tx t={17} c="#E3F1E9" style={{ marginTop: 6 }}>{t('ganchoSub')}</Tx>
        </View>
        <View style={{ alignItems: 'center', backgroundColor: C.acera }}><CruceVivo e={x.c.escena} orden={x.c.orden} lado={lado} ancho={w} idioma={i} prende={prende} llama estado="espera" toque={null} alTocar={(id) => alArrancar(id)} /></View>
        <View style={{ backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18, gap: 12 }}><Tx t={18} p="m" centro>{t('tocaCarro')}</Tx><Boton grande id="arrancar" t={t('arrancar')} sub={t('arrancarSub')} icono="arrow-right" alTocar={() => alArrancar()} /></View>
        {ajustes}
      </View>
    );
  }
  const nota = notaEstimada(e.mem, e.lic, hoy), meta = NOTA_MINIMA[e.lic], alto = Math.max(330, h * 0.56), racha = rachaViva(e.racha, hoy), d = diasPara(e.examen, hoy), n = vueltasPorDia(e, hoy);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <Camino w={w} h={alto} nota={nota} meta={meta} idioma={i} prende={prende} arranca={sale} rotulo={t('pasa', { n: meta })} />
        <View style={{ backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <View style={{ marginTop: -46 }}><Boton grande id="arrancar" t={t('arrancar')} sub={t('arrancarSub')} icono="arrow-right" alTocar={() => { if (sale) return; setSale(true); setTimeout(() => alArrancar(), 480); }} /></View>
          <Pressable testID="ir-dia" accessibilityRole="button" onPress={() => ir('dia')} style={{ minHeight: 48, justifyContent: 'center', paddingVertical: 6 }}><Tx t={15} c={C.gris} centro>{d === null || d < 0 ? `${racha > 1 ? `${t('diasSeg', { n: racha })}. ` : ''}${t('fecha')}` : d === 0 ? t('examenHoy') : `${t('examenEn', { n: d })}. ${n > 1 ? t('plan', { n: t('vueltas', { n }) }) : t('planSolo')}`}</Tx></Pressable>
          <Fila id="ir-examen" icono="steering-wheel" t={t('examen')} sub={e.notas.length ? `${t('tuNota')}: ${e.notas.at(-1)!.n}` : t('examenSub')} alTocar={() => ir('examen')} />
          <Fila id="ir-pico" icono="traffic-lights" t={t('pico')} sub={e.pico ? t('record', { n: e.pico }) : t('picoSub')} alTocar={() => ir('pico')} />
          <Fila id="ir-temas" icono="alert-triangle" t={t('temas')} sub={t('temasSub')} alTocar={() => ir('temas')} />
          <Fila id="ir-guantera" icono="receipt" t={t('guantera')} sub={`${t('multas').replace(/[¿?]/g, '')}, ${t('miLic').toLowerCase()}, ${t('choque').split(',')[0].replace('¿', '').toLowerCase()}`} alTocar={() => ir('guantera')} ultima />
        </View>
      </ScrollView>
      {ajustes}
    </View>
  );
}
