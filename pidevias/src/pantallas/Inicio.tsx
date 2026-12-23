import { memo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import { NOTA_MINIMA, notaEstimada, rachaViva } from '../motor.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Fondo } from '../ui/Cruce.tsx';
import { Vehiculo } from '../ui/Autos.tsx';
import { Postal } from '../ui/Postal.tsx';
import { PARADAS, siguiente } from '../viaje.ts';
import { Camino } from '../ui/Camino.tsx';
import { diasPara, vueltasPorDia } from '../plan.ts';
import { Portada } from './Portada.tsx';
export type Ir = 'examen' | 'pico' | 'temas' | 'guantera' | 'ajustes' | 'dia' | 'viaje';
export function Inicio({ e, w, h, arriba, prende, hoy, alArrancar, practicar, ir }: { practicar: () => void; e: Estado; w: number; h: number; arriba: number; prende: boolean; hoy: number; alArrancar: () => void; ir: (a: Ir) => void }) {
  const i = e.idioma, nuevo = !e.vio && !e.eligioLic && !Object.keys(e.mem).length, [sale, setSale] = useState(false), t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const ajustes = <Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ position: 'absolute', right: 12, top: arriba + 10, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={24} /></Pressable>;
  if (nuevo) return <View style={{ flex: 1 }}><Portada e={e} w={w} h={h} arriba={arriba} prende={prende} alEmpezar={alArrancar} />{ajustes}</View>;
  const sig = siguiente(e.km), ficha = (w - 52) / 2;
  const nota = Object.keys(e.mem).length >= 8 ? notaEstimada(e.mem, e.lic, hoy) : null, meta = NOTA_MINIMA[e.lic], alto = Math.max(330, h * 0.56), racha = rachaViva(e.racha, hoy), d = diasPara(e.examen, hoy), n = vueltasPorDia(e, hoy);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <Camino w={w} h={alto} nota={nota} meta={meta} idioma={i} prende={prende} arranca={sale} rotulo={nota === null ? t('queEs') : t('pasa', { n: meta })} auto={e.auto} cifra={nota === null && e.metros ? { t: t('recCorto'), n: `${e.metros} m` } : undefined} />
        {nota !== null && <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: arriba + 12, height: 44, justifyContent: 'center', backgroundColor: C.verde, borderRadius: 8, padding: 3 }}><View style={{ flex: 1, justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff', borderRadius: 6, paddingHorizontal: 11 }}><Tx t={16} p="g" c="#fff" maxFontSizeMultiplier={1.1} style={{ paddingTop: 2, lineHeight: 21 }}>{t('queEs')}</Tx></View></View>}
        <View style={{ backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 }}>
          <View style={{ marginTop: -46 }}><Boton grande id="arrancar" t={t('manejar')} sub={e.metros ? t('manejarRec', { n: e.metros }) : t('manejarSub')} icono="arrow-right" alTocar={() => { if (sale) return; setSale(true); setTimeout(() => alArrancar(), 480); }} /></View>
          <Pressable testID="ir-dia" accessibilityRole="button" onPress={() => ir('dia')} style={{ minHeight: 48, justifyContent: 'center', paddingVertical: 6 }}><Tx t={15} c={C.gris} centro>{nota === null ? t('sinNota') : d === null || d < 0 ? `${racha > 1 ? `${t('diasSeg', { n: racha })}. ` : ''}${t('fecha')}` : d === 0 ? t('examenHoy') : `${t('examenEn', { n: d })}. ${n > 1 ? t('plan', { n: t('vueltas', { n }) }) : t('planSolo')}`}</Tx></Pressable>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 10, marginBottom: 6 }}>
            <Ficha id="practicar" t={t('preguntasT')} sub={nota === null ? t('arrancarSub') : t('hoyNota', { n: nota })} w={ficha} alTocar={practicar}><MiniCruce w={ficha - 4} h={96} /></Ficha>
            <Ficha id="ir-viaje" t={t('viaje')} sub={sig ? t('faltanKm', { n: sig.km - e.km, p: sig.n }) : t('viajeCompleto')} w={ficha} alTocar={() => ir('viaje')}><Postal id={(sig ?? PARADAS[PARADAS.length - 1]).id} w={ficha - 4} h={96} r={0} /></Ficha>
          </View>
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
const Ficha = ({ id, t, sub, w, alTocar, children }: { id: string; t: string; sub: string; w: number; alTocar: () => void; children: React.ReactNode }) => (
  <Pressable testID={id} accessibilityRole="button" accessibilityLabel={t} onPress={alTocar} style={({ pressed }) => ({ width: w, borderRadius: 12, borderWidth: 2, borderColor: C.verde, overflow: 'hidden', backgroundColor: '#fff', transform: [{ scale: pressed ? 0.975 : 1 }] })}>{children}<View style={{ paddingHorizontal: 11, paddingTop: 9, paddingBottom: 10 }}><Tx t={16.5} p="g" style={{ lineHeight: 21 }}>{t}</Tx><Tx t={14} c={C.gris} style={{ lineHeight: 19 }}>{sub}</Tx></View></Pressable>
);
const COLA = [['bus', '#C8322B', 206, 262, 0], ['carro', '#2468B0', 156, 96, 180], ['moto', '#2F7D5B', 262, 156, 270], ['pickup', '#E8E6DD', 96, 204, 90], ['tuctuc', '#C8322B', 310, 156, 270]] as const;
/** Un pedacito del cruce, para reconocer el juego de un vistazo. */
const MiniCruce = memo(({ w, h }: { w: number; h: number }) => { const k = w / 285, l = 360 * k; return <View style={{ width: w, height: h, overflow: 'hidden' }}><View style={{ position: 'absolute', left: (w - l) / 2, top: (h - l) / 2 }}><Fondo lado={l} ancho={l} />{COLA.map(([v, c, x, y, g]) => <View key={v} style={{ position: 'absolute', left: x * k - 40, top: y * k - 40, width: 80, height: 80, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${g}deg` }] }}><Vehiculo k={v} color={c} escala={k} /></View>)}</View></View>; });
