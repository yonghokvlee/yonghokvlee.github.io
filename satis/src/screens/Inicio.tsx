import { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { miles, tr } from '../idioma.ts';
import { verRacha } from '../logic/dias.ts';
import { altura } from '../logic/repaso.ts';
import { metasDe } from '../logic/metas.ts';
import { cuantasCaben } from '../logic/ritmo.ts';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';
import { Volcan } from '../Volcan.tsx';

export type Ir = 'subida' | 'extra' | 'rafaga' | 'reto' | 'simulacro' | 'avance' | 'ajustes';
export const semanasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d <= 0 ? null : Math.ceil(d / 7); };
export function Inicio({ datos, dia, ir, manana, premio }: { datos: Datos; dia: number; ir: (x: Ir) => void; manana: number; premio: boolean }) {
  const { width, height } = useWindowDimensions(), marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia);
  // Al abrir se ve el volcán donde va más abajo: es el que más conviene subir.
  const [m, setM] = useState<Materia>(() => [...datos.mats].sort((a, b) => altura(datos.mem, a) / MATERIAS[a].metros - altura(datos.mem, b) / MATERIAS[b].metros)[0]);
  const hoy = metasDe(datos, dia), lista = { reto: hoy.reto, rafaga: hoy.rafaga, simulacro: false }, caben = cuantasCaben(datos.ritmo), mat = MATERIAS[m], h = altura(datos.mem, m), alto = Math.max(200, Math.min(400, (height - 400) * 0.85)), sem = semanasPara(datos.prueba, new Date()), reto = datos.reto.dia === dia && datos.reto.res.length === 5;
  return <View style={{ flex: 1, backgroundColor: C.cielo }}>
    <View style={{ paddingTop: marco.top + 6, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' }}>
      <View testID="racha" accessible accessibilityLabel={`${tr('Días seguidos: {n}', { n: r.viva })}. ${tr('{n} carpas', { n: r.carpas })}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, flex: 1 }}>
        <Icono d={I.llama} lleno color={r.viva ? '#C2410C' : '#6B7F92'} /><T style={{ fontFamily: F.g, fontSize: 21 }}>{r.viva}</T>
        <View style={{ width: 8 }} />{Array.from({ length: r.carpas }, (_, i) => <Icono key={i} d={I.carpa} lleno color={C.pino} tam={22} />)}
      </View>
      <Redondo d={I.lista} nombre={tr('Mi avance')} testID="avance" onPress={() => ir('avance')} /><Redondo d={I.ajustes} nombre={tr('Ajustes')} testID="ajustes" onPress={() => ir('ajustes')} />
    </View>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ paddingHorizontal: 18, alignItems: 'center' }}><View style={e.ancho}>
        {datos.mats.length > 1 ? <View accessibilityRole="tablist" style={[e.filas, { marginTop: 4, gap: 0, marginHorizontal: -6 }]}>{datos.mats.map((x) => <Pressable key={x} testID={`volcan-${x}`} accessibilityRole="button" accessibilityState={{ selected: x === m }} accessibilityLabel={MATERIAS[x].nombre} onPress={() => setM(x)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 5, borderBottomWidth: 4, borderColor: x === m ? C.tinta : 'transparent' }}><T style={{ fontFamily: F.m, fontSize: 16 }}>{MATERIAS[x].nombre}</T></Pressable>)}</View> : null}
        <T testID="altura" style={{ fontFamily: F.g, fontSize: 42, lineHeight: 48, marginTop: 6 }}>{miles(h)} m</T>
        <T style={{ fontSize: 17, lineHeight: 23 }}>{tr('de {n} m · {v}', { n: miles(mat.metros), v: mat.volcan })}{sem ? `\n${tr('Faltan unas {n} semanas para tu prueba', { n: sem })}` : ''}</T>
      </View></View>
      <View style={{ flex: 1, minHeight: alto, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: C.cielo, overflow: 'hidden' }}><Volcan color={mat.color} v={h / mat.metros} ancho={Math.max(width, 360)} alto={alto} /></View>
      <View style={{ backgroundColor: C.pino, paddingHorizontal: 18, paddingTop: 4, paddingBottom: Math.max(marco.bottom, 14) + 4, alignItems: 'center' }}><View style={[e.ancho, { gap: 10 }]}>
        {r.hoyHecho && hoy.n !== 1 && hoy.n !== 2 ? <T testID="hecho" style={{ color: C.nube, textAlign: 'center' }}>{tr(manana ? 'Ya subiste hoy. Repasos para mañana: {n}.' : 'Ya subiste hoy. Mañana hay preguntas nuevas.', { n: manana })}</T> : null}
        {hoy.n && hoy.n < 3 ? <T testID="metas" style={{ color: C.nube, textAlign: 'center', fontSize: 17, lineHeight: 23 }}>{tr(r.carpas < 2 ? 'Hoy llevás {n} de 3. Con subida, reto y ráfaga ganás una carpa.' : 'Hoy llevás {n} de 3: subida, reto y ráfaga.', { n: hoy.n })}</T> : hoy.n === 3 ? <T testID="metas" style={{ color: C.nube, textAlign: 'center', fontFamily: F.m }}>{tr('¡Las 3 de hoy, listas!')}</T> : null}
        {r.hoyHecho ? <Boton testID="extra" texto={tr('Subir otro poco')} detalle={tr(premio ? 'Mirás un anuncio y te da {n} preguntas más' : '{n} preguntas más', { n: caben })} onPress={() => ir('extra')} /> : <Boton testID="subida" texto={tr(datos.curso?.dia === dia ? 'Seguir la subida' : 'Subida de hoy')} detalle={tr('{n} preguntas, unos 5 minutos', { n: caben })} onPress={() => ir('subida')} />}
        <View style={{ flexDirection: 'row', gap: 8 }}>{([['reto', I.gente, 'Reto', reto ? `${datos.reto.res.filter(Boolean).length}/5` : tr('con amigos')], ['rafaga', I.rayo, 'Ráfaga', datos.rafaga ? tr('récord {n}', { n: datos.rafaga }) : tr('60 segundos')], ['simulacro', I.hoja, 'Simulacro', datos.notas.length ? `${datos.notas[datos.notas.length - 1].n}/100` : tr('con nota')]] as const).map(([k, d, t, s]) => <Pressable key={k} testID={k} accessibilityRole="button" accessibilityLabel={`${tr(t)}. ${s}`} onPress={() => ir(k)} style={({ pressed }) => ({ flex: 1, minHeight: 84, borderRadius: 14, backgroundColor: pressed ? C.cielo : C.nube, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 8 })}>
          <Icono d={lista[k] ? I.si : d} color={lista[k] ? C.bien : C.tinta} tam={22} /><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22 }}>{tr(t)}</T><T style={{ fontSize: 15, lineHeight: 19, color: C.gris, textAlign: 'center' }}>{s}</T></Pressable>)}</View>
      </View></View>
    </ScrollView>
  </View>;
}
