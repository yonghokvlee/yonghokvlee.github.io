import { Fragment } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { da, hecha, hojasDe, META, minutosHoja, minutosPara, nivel, primeras, puntos, REPASO, repasables, type HojaLista, type Paso } from '../motor.ts';
import { diasPara, minutosPorDia } from '../plan.ts';
import { C } from '../tema.ts';
import { deTres, nomLic, rato, tx } from '../textos.ts';
import { Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Marcador } from '../ui/Marcador.tsx';
import { Emblema } from '../ui/Piezas.tsx';
export type Ir = 'examen' | 'guantera' | 'ajustes' | 'licencia-pasos';
type T = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => string;
/** Cómo se llama lo que sigue y cuánto toma. Lo usan el inicio y el final de cada ronda. */
export function rotuloDe(p: Paso, e: Estado, t: T): [string, string] {
  if (p.k === 'examen') return [t('examen'), t('examenSub')];
  if (p.k === 'repaso') return [t('repasoN', { n: p.items.length }), t('repasoSub')];
  const v = p.h.preguntas.filter((x) => e.mem[x.id]).length;
  return [p.h.t[deTres(e.idioma)], v ? t('hojaSigue', { n: p.h.preguntas.length - v }) : t('hojaSub', { n: p.h.n, m: minutosHoja(p.h), p: da(p.h) })];
}
/** Cuánto falta. La meta es 75, pero antes hay paradas más cerca: 25 y 50. */
export function rumbo(e: Estado, hoy: number) {
  const p = puntos(e.mem, e.lic, hoy), a = [25, 50].find((x) => p < x), m = (n: number) => rato(e.idioma, minutosPara(e.mem, e.lic, hoy, n));
  return p >= META ? tx(e.idioma, 'yaLinea') : a ? tx(e.idioma, 'faltaParada', { n: a, a: m(a).toLowerCase(), b: m(META).toLowerCase() }) : tx(e.idioma, 'faltaTiempo', { m: m(META) });
}
/** Los puntos ganados, lo que sigue y todas las hojas. */
export function Inicio({ e, w, arriba, prende, hoy, paso, seguir, abrir, ir, repasar }: { repasar: (x: Item[]) => void; e: Estado; w: number; arriba: number; prende: boolean; hoy: number; paso: Paso; seguir: () => void; abrir: (h: HojaLista) => void; ir: (a: Ir) => void }) {
  const i = e.idioma, t: T = (k, v) => tx(i, k, v), d = diasPara(e.examen, hoy), p = Math.floor(puntos(e.mem, e.lic, hoy)), hojas = hojasDe(e.lic), listas = hojas.filter((h) => hecha(e.mem, h)).length, [titulo, sub] = rotuloDe(paso, e, t), dia = minutosPorDia(e, hoy), corto = primeras(e.lic), valen = da(...corto), rep = paso.k === 'repaso' ? [] : repasables(e.mem, e.lic, hoy);
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} showsVerticalScrollIndicator={false} bounces={false}>
      <View style={{ backgroundColor: C.verde, paddingTop: arriba + 6, paddingBottom: 20, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Tx t={16} p="m" c="#fff" style={{ flex: 1, paddingRight: 8 }} numberOfLines={1}>{nomLic(i, e.lic)}</Tx><Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ width: 48, height: 48, marginRight: -11, alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={25} c="#fff" /></Pressable></View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}><Tx testID="puntos" t={92} p="g" c="#fff" style={{ lineHeight: 98, letterSpacing: -3 }}>{p}</Tx><View style={{ marginLeft: 11, paddingBottom: 14, flexShrink: 1 }}><Tx t={20} p="g" c="#fff" style={{ lineHeight: 25 }}>{t('dePuntos')}</Tx><Tx t={16} p="m" c="#CFE6DA" style={{ lineHeight: 21 }}>{rumbo(e, hoy)}</Tx></View></View>
        <Marcador p={p} lic={e.lic} idioma={i} w={w - 40} prende={prende} />
        <View style={{ marginTop: 18 }}><Boton grande tono="claro" id="arrancar" t={titulo} sub={sub} icono="arrow-right" alTocar={seguir} /></View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 26 }}>
        <Pressable testID="ir-dia" accessibilityRole="button" onPress={() => ir('licencia-pasos')} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.linea, opacity: pressed ? 0.55 : 1 })}><Icono n="calendar" s={25} c={C.verde} /><View style={{ flex: 1 }}><Tx t={17} p="m">{d === null || d < 0 ? t('fecha') : d === 0 ? t('examenHoy') : d === 1 ? t('examenManana') : t('examenEn', { n: d })}</Tx><Tx t={14.5} c={C.gris}>{dia === null ? t('fechaSub') : d === 0 ? t('planHoy') : d === 1 ? t('planManana', { n: corto.length, p: valen }) : t('planDia', { n: rato(i, dia) })}</Tx></View><Icono n="chevron-right" s={20} c="#94A09A" /></Pressable>
        {rep.length >= 10 && <Fila id="ir-repaso" icono="refresh" t={t('repasoFila')} sub={t('repasoFilaSub', { n: rep.length })} alTocar={() => repasar(rep.slice(0, REPASO))} />}
        <Fila id="ir-examen" icono="clipboard-check" t={t('examen')} sub={e.prueba?.lic === e.lic ? t('examenMedias', { n: e.prueba.r.length }) : e.notas.length ? `${t('tuNota')}: ${e.notas.at(-1)!.n}` : t('examenSub')} alTocar={() => ir('examen')} />
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 24, marginBottom: 3 }}><Tx t={21} p="g" style={{ flex: 1 }}>{t('todoEn', { n: hojas.length })}</Tx><Tx t={16} p="g" c={C.verde}>{`${listas}/${hojas.length}`}</Tx></View>
        {Object.keys(e.mem).length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 4, marginBottom: 4 }}>{([['casi', C.ambar], ['sabida', C.verde]] as const).map(([x, c]) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><View style={{ width: 20, height: 7, borderRadius: 3.5, backgroundColor: c }} /><Tx t={14} c={C.gris}>{t(`ley_${x}`)}</Tx></View>)}</View> : <Tx t={15} c={C.gris} style={{ marginBottom: 4 }}>{t('todoEnSub')}</Tx>}
        {hojas.map((h) => { const n = h.preguntas.length, bien = h.preguntas.filter((x) => nivel(e.mem, x.id, hoy) === 'sabida').length, casi = h.preguntas.filter((x) => e.mem[x.id]).length - bien, toda = bien === n; return (<Fragment key={h.id}>
          {(h.n === 1 || h.n === corto.length + 1) && <Tx t={16.5} p="g" c={C.verde} style={{ marginTop: h.n === 1 ? 14 : 26, marginBottom: 2 }}>{h.n === 1 ? t('en30', { n: corto.length, p: valen }) : t('luego', { n: hojas.length - corto.length, p: META - valen })}</Tx>}
          <Pressable testID={`hoja-${h.id}`} accessibilityRole="button" onPress={() => abrir(h)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea, opacity: pressed ? 0.55 : 1 })}>
            <Emblema h={h} s={50} />
            <View style={{ flex: 1 }}><Tx t={17} p="m" style={{ lineHeight: 22 }}>{h.t[deTres(i)]}</Tx>{bien + casi ? <View accessibilityLabel={`${bien}/${n}`} style={{ flexDirection: 'row', height: 7, borderRadius: 3.5, overflow: 'hidden', backgroundColor: '#DDE4DF', marginTop: 7, marginBottom: 4 }}><View style={{ flex: bien, backgroundColor: C.verde }} /><View style={{ flex: casi, backgroundColor: C.ambar }} /><View style={{ flex: n - bien - casi }} /></View> : <Tx t={14.5} c={C.gris} style={{ lineHeight: 19 }}>{t('hojaFila', { n, p: da(h) })}</Tx>}</View>
            {toda ? <Icono n="check" s={24} c={C.verde} g={3} /> : <Icono n="chevron-right" s={20} c="#94A09A" />}
          </Pressable></Fragment>); })}
        <View style={{ marginTop: 22 }}>
          <Fila id="ir-pasos" icono="certificate" t={t('pasosT')} sub={t('pasosSub')} alTocar={() => ir('licencia-pasos')} />
          <Fila id="ir-guantera" icono="receipt" t={t('guantera')} sub={t('guanteraSub')} alTocar={() => ir('guantera')} ultima />
        </View>
        <Tx t={16} p="m" style={{ marginTop: 20 }}>{t('comoSale')}</Tx><Tx t={14.5} c={C.gris} style={{ marginTop: 4 }}>{`${t('comoSaleR')} ${t('noOficial')}`}</Tx>
      </View>
    </ScrollView>
  );
}
