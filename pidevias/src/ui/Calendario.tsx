import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Idioma } from '../data/tipos.ts';
import { aFecha } from '../fechas.ts';
import { C } from '../tema.ts';
import { Icono, Tx } from './Base.tsx';
const LOCAL: Record<Idioma, string> = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }, MESES: Record<Idioma, string[]> = { es: 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' '), en: 'January February March April May June July August September October November December'.split(' '), ko: Array.from({ length: 12 }, (_, k) => `${k + 1}월`) };
const DIAS: Record<Idioma, string[]> = { es: ['D', 'L', 'M', 'M', 'J', 'V', 'S'], en: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], ko: ['일', '월', '화', '수', '목', '금', '토'] };
export const aIso = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
/** Un mes para tocar el día. Los días que ya pasaron no se pueden escoger. */
export function Calendario({ v, i, alElegir }: { v: string | null; i: Idioma; alElegir: (iso: string) => void }) {
  const hoy = new Date(), [mes, setMes] = useState(() => { const f = v ? aFecha(v) : hoy; return new Date(f.getFullYear(), f.getMonth(), 1); }), a = mes.getFullYear(), m = mes.getMonth(), primero = a === hoy.getFullYear() && m === hoy.getMonth(), vacios = mes.getDay(), total = new Date(a, m + 1, 0).getDate();
  const flecha = (d: 1 | -1, no: boolean) => <Pressable testID={d > 0 ? 'mes-sig' : 'mes-ant'} accessibilityRole="button" disabled={no} onPress={() => setMes(new Date(a, m + d, 1))} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', opacity: no ? 0.2 : 1 }}><Icono n={d > 0 ? 'chevron-right' : 'chevron-left'} s={24} /></Pressable>;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>{flecha(-1, primero)}<Tx t={18} p="g">{i === 'ko' ? `${a}년 ${MESES.ko[m]}` : `${MESES[i][m]} ${a}`}</Tx>{flecha(1, false)}</View>
      <View style={{ flexDirection: 'row' }}>{DIAS[i].map((d, k) => <View key={k} style={{ width: `${100 / 7}%`, height: 28, alignItems: 'center' }}><Tx t={14} p="m" c={C.gris}>{d}</Tx></View>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{Array.from({ length: vacios }, (_, k) => <View key={`v${k}`} style={{ width: `${100 / 7}%`, height: 46 }} />)}{Array.from({ length: total }, (_, k) => { const f = new Date(a, m, k + 1), iso = aIso(f), pasado = primero && k + 1 < hoy.getDate(), si = iso === v, es = primero && k + 1 === hoy.getDate(); return <Pressable key={k} testID={`dia-${iso}`} accessibilityRole="button" accessibilityState={{ selected: si, disabled: pasado }} accessibilityLabel={f.toLocaleDateString(LOCAL[i])} disabled={pasado} onPress={() => alElegir(iso)} style={{ width: `${100 / 7}%`, height: 46, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: si ? C.verde : 'transparent', borderWidth: es && !si ? 2 : 0, borderColor: C.verde }}><Tx t={17} p="m" c={si ? '#fff' : pasado ? '#8C9791' : C.tinta} maxFontSizeMultiplier={1.1} style={{ paddingTop: 2 }}>{k + 1}</Tx></View></Pressable>; })}</View>
    </View>
  );
}
