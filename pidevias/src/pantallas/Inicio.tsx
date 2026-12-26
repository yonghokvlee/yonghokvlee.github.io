import { Fragment, type ReactNode } from 'react';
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
/** El botón de lo que sigue: siempre dice qué hacer y, debajo, con qué. Lo usan el inicio y el final de cada ronda. */
export function rotuloDe(p: Paso, e: Estado, t: T): [string, string] {
  if (p.k === 'examen') return [t('examenHacer'), t('examenSub')];
  if (p.k === 'repaso') return [t('repasoN', { n: p.items.length }), t('repasoSub')];
  const v = p.h.preguntas.filter((x) => e.mem[x.id]).length, x = p.h.t[deTres(e.idioma)];
  return v ? [t('temaSeguir', { n: p.h.n }), t('hojaSigue', { x, n: p.h.preguntas.length - v })] : [t('temaIr', { n: p.h.n }), t('hojaSub', { x, m: minutosHoja(p.h) })];
}
/** Cuánto falta para la meta: un solo dato, el que importa. */
export function rumbo(e: Estado, hoy: number) {
  return puntos(e.mem, e.lic, hoy) >= META ? tx(e.idioma, 'yaLinea') : tx(e.idioma, 'faltaTiempo', { m: rato(e.idioma, minutosPara(e.mem, e.lic, hoy, META)).toLowerCase() });
}
/** Un tramo de la calle que une los temas. */
const Tramo = ({ k, children }: { k?: 'primero' | 'ultimo'; children?: ReactNode }) => (
  <View style={{ width: 46, alignSelf: 'stretch', backgroundColor: C.asfalto, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderTopLeftRadius: k === 'primero' ? 10 : 0, borderTopRightRadius: k === 'primero' ? 10 : 0, borderBottomLeftRadius: k === 'ultimo' ? 10 : 0, borderBottomRightRadius: k === 'ultimo' ? 10 : 0 }}>
    <View style={{ position: 'absolute', top: 5, bottom: 0, width: 3, gap: 9 }}>{Array.from({ length: 9 }, (_, i) => <View key={i} style={{ height: 11, backgroundColor: 'rgba(255,255,255,.55)' }} />)}</View>
    {children}
  </View>
);
const Placa = ({ t, claro }: { t: string; claro?: boolean }) => <View style={{ alignSelf: 'flex-start', borderRadius: 5, backgroundColor: claro ? C.ambar : C.verde, paddingHorizontal: 9, paddingTop: 4, paddingBottom: 2 }}><Tx t={14.5} p="g" c={claro ? C.tinta : '#fff'} style={{ lineHeight: 19 }}>{t}</Tx></View>;
/** Arriba, una sola cosa que hacer. Abajo, la ruta: todos los temas en orden sobre una calle, hasta los 75 puntos. */
export function Inicio({ e, w, arriba, prende, hoy, paso, seguir, abrir, ir, repasar }: { repasar: (x: Item[]) => void; e: Estado; w: number; arriba: number; prende: boolean; hoy: number; paso: Paso; seguir: () => void; abrir: (h: HojaLista) => void; ir: (a: Ir) => void }) {
  const i = e.idioma, t: T = (k, v) => tx(i, k, v), d = diasPara(e.examen, hoy), p = Math.floor(puntos(e.mem, e.lic, hoy)), hojas = hojasDe(e.lic), listas = hojas.filter((h) => hecha(e.mem, h)).length, dia = minutosPorDia(e, hoy), corto = primeras(e.lic), valen = da(...corto), rep = paso.k === 'repaso' ? [] : repasables(e.mem, e.lic, hoy);
  // Quien acaba de llegar solo ve por dónde empezar y la ruta; lo demás queda al final.
  const primera = !Object.keys(e.mem).length, toca = paso.k === 'hoja' ? paso.h : null, [boton] = rotuloDe(paso, e, t), lado = w < 380 ? 60 : 68;
  const titulo = toca ? toca.t[deTres(i)] : paso.k === 'repaso' ? t('repasoFila') : t('examen'), meta = toca ? t('temaMeta', { n: toca.n, de: hojas.length, m: minutosHoja(toca) }) : paso.k === 'repaso' ? t('repasoSub') : t('examenSub');
  const quedan = toca ? toca.preguntas.filter((x) => !e.mem[x.id]).length : 0, explica = toca ? (quedan < toca.preguntas.length ? t(quedan === 1 ? 'temaQueda' : 'temaQuedan', { n: quedan }) : t('temaExp', { n: toca.preguntas.length })) : paso.k === 'repaso' ? t('repasoExp') : t('examenExpCorta');
  const mas = <View>
    <Fila id="ir-dia" icono="calendar" t={d === null || d < 0 ? t('fecha') : d === 0 ? t('examenHoy') : d === 1 ? t('examenManana') : t('examenEn', { n: d })} sub={dia === null ? t('fechaSub') : d === 0 ? t('planHoy') : d === 1 ? t('planManana', { n: corto.length, p: valen }) : t('planDia', { n: rato(i, dia) })} alTocar={() => ir('licencia-pasos')} />
    {rep.length >= 10 && <Fila id="ir-repaso" icono="refresh" t={t('repasoFila')} sub={t('repasoFilaSub', { n: rep.length })} alTocar={() => repasar(rep.slice(0, REPASO))} />}
    <Fila id="ir-examen" icono="clipboard-check" t={t('examen')} sub={e.prueba?.lic === e.lic ? t('examenMedias', { n: e.prueba.r.length }) : e.notas.length ? `${t('tuNota')}: ${e.notas.at(-1)!.n}` : t('examenSub')} alTocar={() => ir('examen')} />
  </View>;
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} showsVerticalScrollIndicator={false} bounces={false}>
      <View style={{ backgroundColor: C.verde, paddingTop: arriba + 6, paddingBottom: 18, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}><Tx t={16} p="m" c="#fff" style={{ flex: 1, paddingRight: 8 }} numberOfLines={1}>{nomLic(i, e.lic)}</Tx><Pressable testID="ajustes" accessibilityRole="button" accessibilityLabel={t('ajustes')} onPress={() => ir('ajustes')} style={{ width: 48, height: 48, marginRight: -11, alignItems: 'center', justifyContent: 'center' }}><Icono n="settings" s={25} c="#fff" /></Pressable></View>
        <View style={{ marginTop: 4 }}><Placa claro t={t(primera ? 'empezaAqui' : 'seguiAqui')} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
          <View style={{ width: lado + 10, height: lado + 10, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>{toca ? <Emblema h={toca} s={lado} /> : <Icono n={paso.k === 'repaso' ? 'refresh' : 'clipboard-check'} s={lado * 0.62} c={C.verde} g={2.2} />}</View>
          <View style={{ flex: 1 }}><Tx t={w < 380 ? 25 : 28} p="g" c="#fff" style={{ lineHeight: w < 380 ? 29 : 32, letterSpacing: -0.4 }}>{titulo}</Tx><Tx t={15.5} p="m" c="#CFE6DA" style={{ marginTop: 2 }}>{meta}</Tx></View>
        </View>
        <Tx t={16.5} c="#fff" style={{ marginTop: 12, marginBottom: 14 }}>{explica}</Tx>
        <Boton grande tono="claro" id="arrancar" t={boton} icono="arrow-right" alTocar={seguir} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 20 }}><View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7 }}><Tx testID="puntos" t={primera ? 24 : 42} p="g" c="#fff" style={{ letterSpacing: -1 }}>{p}</Tx><Tx t={16} p="m" c="#fff">{t('dePuntos')}</Tx></View>{!primera && <Tx t={14.5} p="m" c="#CFE6DA" style={{ flexShrink: 1, lineHeight: 19, textAlign: 'right', paddingBottom: 5 }}>{rumbo(e, hoy)}</Tx>}</View>
        <Marcador p={p} lic={e.lic} idioma={i} w={w - 40} prende={prende} />
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 26 }}>
        {!primera && mas}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 22, marginBottom: 3 }}><Tx t={21} p="g" style={{ flex: 1 }}>{t('todoEn')}</Tx><Tx t={16} p="g" c={C.verde}>{`${listas}/${hojas.length}`}</Tx></View>
        <Tx t={15} c={C.gris} style={{ marginBottom: primera ? 14 : 6 }}>{t('todoEnSub', { n: hojas.length })}</Tx>
        {!primera && <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginBottom: 14 }}>{([['casi', C.ambar], ['sabida', C.verde]] as const).map(([x, c]) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><View style={{ width: 20, height: 7, borderRadius: 3.5, backgroundColor: c }} /><Tx t={14} c={C.gris}>{t(`ley_${x}`)}</Tx></View>)}</View>}
        {hojas.map((h) => { const n = h.preguntas.length, bien = h.preguntas.filter((x) => nivel(e.mem, x.id, hoy) === 'sabida').length, casi = h.preguntas.filter((x) => e.mem[x.id]).length - bien, ya = bien + casi === n, aqui = toca?.id === h.id; return (<Fragment key={h.id}>
          <Pressable testID={`hoja-${h.id}`} accessibilityRole="button" onPress={() => abrir(h)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.55 : 1 })}>
            <Tramo k={h.n === 1 ? 'primero' : undefined}><View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: ya ? C.verde : aqui ? C.ambar : '#fff', borderWidth: ya ? 2 : 0, borderColor: '#fff' }}>{ya ? <Icono n="check" s={18} c="#fff" g={3.4} /> : <Tx t={16} p="g" maxFontSizeMultiplier={1} style={{ lineHeight: 20, paddingTop: 3 }}>{h.n}</Tx>}</View></Tramo>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 74, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.linea }}>
              <View style={{ flex: 1 }}>{aqui && <View style={{ marginBottom: 5 }}><Placa claro t={t(primera ? 'empezaAqui' : 'seguiAqui')} /></View>}<Tx t={17} p="m" style={{ lineHeight: 22 }}>{h.t[deTres(i)]}</Tx>{bien + casi ? <View accessibilityLabel={`${bien}/${n}`} style={{ flexDirection: 'row', height: 7, borderRadius: 3.5, overflow: 'hidden', backgroundColor: '#DDE4DF', marginTop: 7, marginBottom: 4 }}><View style={{ flex: bien, backgroundColor: C.verde }} /><View style={{ flex: casi, backgroundColor: C.ambar }} /><View style={{ flex: n - bien - casi }} /></View> : <Tx t={14.5} c={C.gris} style={{ lineHeight: 19 }}>{t('hojaFila', { n, p: da(h) })}</Tx>}</View>
              <Emblema h={h} s={48} />
            </View>
          </Pressable>
          {h.n === corto.length && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Tramo /><View style={{ flex: 1, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea }}><Placa t={t('en30', { p: valen })} /></View></View>}
        </Fragment>); })}
        <Pressable testID="ruta-meta" accessibilityRole="button" onPress={() => ir('examen')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Tramo k="ultimo"><Icono n="clipboard-check" s={25} c="#fff" /></Tramo><View style={{ flex: 1, minHeight: 74, justifyContent: 'center', gap: 4 }}><Placa t={t('metaRuta')} /><Tx t={15} p="m">{t('examenHacer')}</Tx></View></Pressable>
        <View style={{ marginTop: 22 }}>
          {primera && mas}
          <Fila id="ir-pasos" icono="certificate" t={t('pasosT')} sub={t('pasosSub')} alTocar={() => ir('licencia-pasos')} />
          <Fila id="ir-guantera" icono="receipt" t={t('guantera')} sub={t('guanteraSub')} alTocar={() => ir('guantera')} ultima />
        </View>
        <Tx t={16} p="m" style={{ marginTop: 20 }}>{t('comoSale')}</Tx><Tx t={14.5} c={C.gris} style={{ marginTop: 4 }}>{`${t('comoSaleR')} ${t('noOficial')}`}</Tx>
      </View>
    </ScrollView>
  );
}
