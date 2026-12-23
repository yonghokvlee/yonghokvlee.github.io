import { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { miles, tr } from '../idioma.ts';
import { verRacha } from '../logic/dias.ts';
import { altura } from '../logic/repaso.ts';
import { proximo } from '../logic/hallazgos.ts';
import { metasDe } from '../logic/metas.ts';
import { cuantasCaben, EXTRA_SEG, minutos } from '../logic/ritmo.ts';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';
import { Volcan } from '../Volcan.tsx';

export type Ir = 'subida' | 'extra' | 'rafaga' | 'reto' | 'simulacro' | 'avance' | 'ajustes';
export const semanasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d <= 0 ? null : Math.ceil(d / 7); };
export function Inicio({ datos, dia, ir, premio }: { datos: Datos; dia: number; ir: (x: Ir) => void; premio: boolean }) {
  const { width, height } = useWindowDimensions(), marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia);
  // Al abrir se ve el volcán donde va más abajo: es el que más conviene subir.
  const [m, setM] = useState<Materia>(() => [...datos.mats].sort((a, b) => altura(datos.mem, a) / MATERIAS[a].metros - altura(datos.mem, b) / MATERIAS[b].metros)[0]);
  const [juegos, setJuegos] = useState(false), hoy = metasDe(datos, dia), lista = { reto: hoy.reto, rafaga: hoy.rafaga, simulacro: false, extra: false }, caben = cuantasCaben(datos.ritmo, r.hoyHecho ? EXTRA_SEG : datos.largo), mat = MATERIAS[m], h = altura(datos.mem, m), alto = Math.max(200, Math.min(400, (height - 400) * 0.85)), espera = proximo(datos.morral, m), sem = semanasPara(datos.prueba, new Date()), reto = datos.reto.dia === dia && datos.reto.res.length === 5;
  // Un solo renglón, y solo cuando dice algo útil.
  const aviso = r.usadas ? tr('Una carpa te salvó la racha.') : hoy.n === 3 ? tr('¡Ya hiciste todo lo de hoy!') : '';
  // El botón grande siempre es lo siguiente de hoy: subida, reto, ráfaga y, al final, otra subida corta (ronda 23). Lo demás queda abajo.
  const sigue = !r.hoyHecho ? 'subida' : !hoy.reto ? 'reto' : !hoy.rafaga ? 'rafaga' : 'extra';
  const grande = { subida: [tr(datos.curso?.dia === dia ? 'Seguir la subida' : 'Subida de hoy'), tr('{n} preguntas, unos {m} minutos', { n: caben, m: minutos(datos.largo) })], reto: [tr('Seguir con el reto de hoy'), tr('5 preguntas, 1 minuto')], rafaga: [tr('Seguir con la ráfaga'), tr('60 segundos')], extra: [tr('Subir otro poco'), premio ? tr('Mirá un anuncio y seguí con {n} preguntas más', { n: caben }) : tr('{n} preguntas, unos {m} minutos', { n: caben, m: EXTRA_SEG / 60 })] }[sigue];
  const chicos = ([['reto', I.gente, 'Reto', reto ? `${datos.reto.res.filter(Boolean).length}/5` : tr('con amigos')], ['rafaga', I.rayo, 'Ráfaga', datos.rafaga ? tr('récord {n}', { n: datos.rafaga }) : tr('60 segundos')], ['simulacro', I.hoja, 'Simulacro', datos.notas.length ? `${datos.notas[datos.notas.length - 1].n}/100` : tr('con nota')], ['extra', I.carpa, 'Subir más', tr('{n} minutos', { n: EXTRA_SEG / 60 })]] as const).filter(([k]) => k !== sigue && (k !== 'extra' || r.hoyHecho));
  return <View style={{ flex: 1, backgroundColor: C.noche }}>
    <View style={{ paddingTop: marco.top + 6, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center' }}>
      <View testID="racha" accessible accessibilityLabel={tr('Días seguidos: {n}', { n: r.viva })} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, flex: 1 }}>
        <Icono d={I.llama} color={r.viva ? C.maiz : C.alba} /><T style={{ fontFamily: F.g, fontSize: 24, color: C.nube }}>{r.viva}</T>
      </View>
      <Redondo d={I.lista} nombre={tr('Mi avance')} testID="avance" color={C.nube} onPress={() => ir('avance')} /><Redondo d={I.ajustes} nombre={tr('Ajustes')} testID="ajustes" color={C.nube} onPress={() => ir('ajustes')} />
    </View>
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
        {datos.mats.length > 1 ? <View accessibilityRole="tablist" style={[e.filas, { marginTop: 4, gap: 0, marginHorizontal: -6 }]}>{datos.mats.map((x) => <Pressable key={x} testID={`volcan-${x}`} accessibilityRole="button" accessibilityState={{ selected: x === m }} accessibilityLabel={tr(MATERIAS[x].nombre)} onPress={() => setM(x)} style={{ minHeight: 44, minWidth: 52, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderBottomWidth: 3, borderColor: x === m ? C.maiz : 'transparent' }}><T style={{ fontFamily: F.m, fontSize: 15, color: x === m ? C.nube : '#C3D6D5' }}>{tr(MATERIAS[x].nombre)}</T></Pressable>)}</View> : null}
        <T testID="altura" style={{ fontFamily: F.g, fontSize: 64, lineHeight: 68, marginTop: 10, color: C.nube }}>{miles(h)} m</T>
        <T style={{ fontSize: 17, lineHeight: 23, color: '#DCE8E6' }}>{tr('de {n} m · {v}', { n: miles(mat.metros), v: tr(mat.volcan) })}{espera ? `\n${espera <= h ? tr('Algo te espera en la próxima subida') : tr('Algo te espera a los {n} m', { n: miles(espera) })}` : ''}{sem ? `\n${tr('Faltan unas {n} semanas para tu prueba', { n: sem })}` : ''}</T>
      </View></View>
      <View style={{ flex: 1, minHeight: alto, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: C.noche, overflow: 'hidden' }}><Volcan mat={m} v={h / mat.metros} ancho={Math.max(width, 360)} alto={alto} /></View>
      <View style={{ backgroundColor: C.pino, paddingHorizontal: 20, paddingTop: 4, paddingBottom: Math.max(marco.bottom, 14) + 4, alignItems: 'center' }}><View style={[e.ancho, { gap: 10 }]}>
        {aviso ? <T testID="hecho" style={{ color: C.nube, textAlign: 'center' }}>{aviso}</T> : null}
        <Boton testID={sigue} texto={grande[0]} detalle={grande[1]} onPress={() => ir(sigue)} />
        {!r.hoyHecho && !juegos ? <Boton testID="mas" tono="texto" texto={tr('Más juegos')} color={C.nube} onPress={() => setJuegos(true)} /> : <View style={{ flexDirection: 'row', marginHorizontal: -6 }}>{chicos.map(([k, d, t, s], i) => <Pressable key={k} testID={k} accessibilityRole="button" accessibilityLabel={`${tr(t)}. ${s}`} onPress={() => ir(k)} style={({ pressed }) => ({ flex: 1, minHeight: 84, opacity: pressed ? 0.6 : 1, borderLeftWidth: i ? 1 : 0, borderColor: '#2F5652', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 8 })}>
          <Icono d={lista[k] ? I.si : d} color={lista[k] ? C.maiz : C.nube} tam={22} /><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, marginTop: 3, color: C.nube }}>{tr(t)}</T><T style={{ fontSize: 15, lineHeight: 19, color: '#C3D6D5', textAlign: 'center' }}>{s}</T></Pressable>)}</View>}
      </View></View>
    </ScrollView>
  </View>;
}
