import { memo, useMemo, useState } from 'react';
import { Pressable, SectionList, View } from 'react-native';
import type { Bloque, Idioma, Item } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { bloquesDe, itemsDe, nivel, type Nivel } from '../motor.ts';
import { C } from '../tema.ts';
import { fuente, nomTema, tx } from '../textos.ts';
import { Barra, Boton, Elige, Icono, Tx } from '../ui/Base.tsx';
import { CalleViva } from '../ui/Calle.tsx';
import { CruceVivo } from '../ui/Cruce.tsx';
import { TINTE } from '../ui/Marcador.tsx';
import { correcta, enunciado, porque } from '../ui/Pregunta.tsx';
import { Raya } from '../ui/Raya.tsx';
import { Otro, Senal } from '../ui/Senal.tsx';
const NADA = () => {};
/** Una pregunta para leer: qué preguntan, la respuesta y de dónde sale. */
const Renglon = memo(function Renglon({ it, i, w, n, tapada }: { it: Item; i: Idioma; w: number; n: Nivel; tapada: boolean }) {
  const [ve, setVe] = useState(false), tapa = tapada && !ve, ex = i === 'es' ? undefined : i, an = w - 40 - 21, respuesta = correcta(it, 'es'), dibujo = Math.min(230, an);
  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 15, marginHorizontal: 20, borderBottomWidth: 1, borderBottomColor: C.linea }}>
      <View accessibilityLabel={tx(i, `ley_${n}`)} style={{ width: 9, borderRadius: 3, backgroundColor: TINTE[n] }} />
      <View style={{ flex: 1 }}>
        {it.f === 'senal' ? <View style={{ marginBottom: 8 }}><Senal id={it.senal} s={84} /></View> : <><Tx t={16.5}>{it.f === 'velo' ? `${it.v.es[0]}. ${tx('es', 'limite')}` : enunciado(it, 'es')}</Tx>{ex && <Tx t={14.5} c={C.gris}>{it.f === 'velo' ? `${it.v[ex][0]}. ${tx(ex, 'limite')}` : enunciado(it, ex)}</Tx>}</>}
        {it.f === 'texto' && it.raya && <View style={{ marginTop: 9 }}><Raya k={it.raya} w={dibujo} h={92} /></View>}
        {it.f === 'texto' && it.img && <View style={{ marginTop: 9, alignItems: 'flex-start' }}><Otro id={it.img} s={92} prende /></View>}
        {it.f === 'cruce' && <View pointerEvents="none" style={{ marginTop: 9, borderRadius: 10, overflow: 'hidden', width: dibujo }}><CruceVivo e={it.c.escena} orden={it.c.orden} lado={dibujo} idioma={i} prende estado="espera" toque={null} alTocar={NADA} /></View>}
        {it.f === 'calle' && <View pointerEvents="none" style={{ marginTop: 9, borderRadius: 10, overflow: 'hidden', width: an }}><CalleViva lugares={it.k.lugares} ancho={an} elegido={null} alTocar={NADA} /></View>}
        {tapa ? <Pressable testID="destapar" accessibilityRole="button" onPress={() => setVe(true)} style={{ marginTop: 9, minHeight: 44, borderRadius: 8, backgroundColor: C.verdeClaro, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icono n="eye" s={20} c={C.verde} /><Tx t={15.5} p="m" c={C.verde}>{tx(i, 'destapar')}</Tx></Pressable>
          : <><Tx t={17} p="g" c={C.verde} style={{ marginTop: it.f === 'senal' ? 0 : 7 }}>{respuesta}</Tx>{ex && correcta(it, ex) !== respuesta && <Tx t={15} p="m" c={C.verde}>{correcta(it, ex)}</Tx>}<Tx t={15} style={{ marginTop: 3 }}>{porque(it, i)}</Tx><Tx t={13} c={C.gris} style={{ marginTop: 3 }}>{fuente(i, it.a)}</Tx></>}
      </View>
    </View>
  );
});
/** Todas las preguntas con su respuesta, para leerlas de corrido. Se pueden tapar las respuestas y dejar solo las que faltan. */
export function Lista({ e, tema, w, hoy, alSalir, practicar, verSenales }: { e: Estado; tema?: Bloque; w: number; hoy: number; alSalir: () => void; practicar: (t: Bloque) => void; verSenales: () => void }) {
  const i = e.idioma, [cual, setCual] = useState<'todas' | 'faltan'>('todas'), [tapada, setTapada] = useState(false);
  const partes = useMemo(() => (tema ? [tema] : bloquesDe(e.lic)).map((t) => ({ t, data: itemsDe(e.lic, t).filter((x) => cual === 'todas' || nivel(e.mem, x.id, hoy) !== 'sabida') })).filter((s) => s.data.length), [tema, cual, e.lic, e.mem, hoy]);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={tema ? nomTema(i, tema) : tx(i, 'listaT')} alSalir={alSalir} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.linea }}>
        <Elige<'todas' | 'faltan'> id="ver" v={cual} ops={[['todas', tx(i, 'verTodas')], ['faltan', tx(i, 'verFaltan')]]} alElegir={setCual} />
        <Pressable testID="tapar" accessibilityRole="switch" accessibilityState={{ checked: tapada }} onPress={() => setTapada(!tapada)} style={{ minHeight: 46, marginTop: 8, borderRadius: 8, borderWidth: 1.5, borderColor: tapada ? C.verde : '#B9C4BD', backgroundColor: tapada ? C.verde : '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }}><Icono n="eye-off" s={21} c={tapada ? '#fff' : C.tinta} /><Tx t={15.5} p="m" c={tapada ? '#fff' : C.tinta}>{tx(i, 'tapar')}</Tx></Pressable>
      </View>
      <SectionList sections={partes} keyExtractor={(x) => x.id} extraData={tapada} initialNumToRender={8} windowSize={7} stickySectionHeadersEnabled={!tema}
        renderSectionHeader={({ section }) => (tema ? null : <View style={{ backgroundColor: C.verde, paddingHorizontal: 20, paddingTop: 9, paddingBottom: 7 }}><Tx t={16.5} p="g" c="#fff">{nomTema(i, section.t)}</Tx></View>)}
        renderItem={({ item }) => <Renglon key={`${item.id}${tapada}`} it={item} i={i} w={w} n={nivel(e.mem, item.id, hoy)} tapada={tapada} />}
        ListEmptyComponent={<Tx t={17} c={C.gris} style={{ padding: 24 }}>{tx(i, 'nadaFalta')}</Tx>} contentContainerStyle={{ paddingBottom: 24 }} />
      {tema && <View style={{ paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.linea, gap: 6 }}><Boton id="practicar" t={tx(i, 'practicarTema')} alTocar={() => practicar(tema)} />{tema === 'vertical' && <Pressable testID="ir-senales" accessibilityRole="button" onPress={verSenales} style={{ minHeight: 44, justifyContent: 'center' }}><Tx t={16} p="m" c={C.verde} centro>{tx(i, 'verLamina')}</Tx></Pressable>}</View>}
    </View>
  );
}
