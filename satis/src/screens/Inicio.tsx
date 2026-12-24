import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUBTEMAS } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { verRacha } from '../logic/dias.ts';
import { contar, estados, subieron, tira, type Estado } from '../logic/alcance.ts';
import { metasDe } from '../logic/metas.ts';
import { cuantasCaben, EXTRA_SEG, minutos } from '../logic/ritmo.ts';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';
import { mover } from '../movimiento.tsx';

export type Ir = 'subida' | 'extra' | 'rafaga' | 'reto' | 'simulacro' | 'avance' | 'ajustes';
export const semanasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d <= 0 ? null : Math.ceil(d / 7); };
const SABE = '#0F7A74', FALTA = '#8FA3A6';
/** Un cuadro por subtema de la guía: vacío, a medias o lleno. */
function Cuadro({ v, nuevo, tam = 17 }: { v: Estado; nuevo?: boolean; tam?: number }) {
  const [z] = useState(() => new Animated.Value(nuevo ? 0 : 1)); useEffect(() => { if (nuevo) mover(z, 1, 700); }, []);
  return <Animated.View style={{ width: tam, height: tam, borderWidth: 2, borderColor: v ? SABE : FALTA, transform: [{ scale: z.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.5, 1] }) }] }}>{v ? <View style={{ flex: 1, width: v === 2 ? '100%' : '50%', backgroundColor: SABE }} /> : null}</Animated.View>;
}
/** Lo que entra en la prueba y lo que falta, de un vistazo. */
export function Inicio({ datos, dia, ir, premio, practicar, antes }: { datos: Datos; dia: number; ir: (x: Ir) => void; premio: boolean; practicar: (x: { m: Materia; t: number; s: number }) => void; /** Estado de los subtemas antes de la última subida: lo que cambió entra con un brinco. */ antes?: string }) {
  const marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia), [abierta, setAbierta] = useState<Materia | null>(null);
  const ahora = tira(datos.mem, datos.mats), van = contar(ahora), brinca = new Set(subieron(antes, ahora)), faltan = van.total - van.sabe;
  const [juegos, setJuegos] = useState(false), hoy = metasDe(datos, dia), lista = { reto: hoy.reto, rafaga: hoy.rafaga, simulacro: false, extra: false }, caben = cuantasCaben(datos.ritmo, r.hoyHecho ? EXTRA_SEG : datos.largo), sem = semanasPara(datos.prueba, new Date()), reto = datos.reto.dia === dia && datos.reto.res.length === 5;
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
    <ScrollView style={{ flex: 1, backgroundColor: C.hoja }} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={{ backgroundColor: C.noche, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20, alignItems: 'center' }}><View style={e.ancho}>
        <T testID="alcance" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 34, lineHeight: 38, color: C.nube }}>{tr(van.sabe ? 'Ya sabés {a} de los {b} temas de tu prueba' : 'Estos son los {b} temas de tu prueba', { a: van.sabe, b: van.total })}</T>
        <T style={{ fontSize: 17, lineHeight: 23, marginTop: 6, color: '#DCE8E6' }}>{faltan ? tr('Te faltan {n}.', { n: faltan }) : tr('Ya te los sabés todos. Seguí repasando.')}{van.sigue ? ` ${tr('Estás practicando {n}.', { n: van.sigue })}` : ''}{sem && faltan ? ` ${tr('Para llegar a tu prueba: {n} por semana.', { n: Math.ceil(faltan / sem) })}` : ''}</T>
      </View></View>
      <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, paddingTop: 14, paddingBottom: 12 }}>{([[2, 'Lo sé'], [1, 'Practicando'], [0, 'Me falta']] as const).map(([v, t]) => <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Cuadro v={v} tam={15} /><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(t)}</T></View>)}</View>
        {datos.mats.map((m) => { const es = estados(datos.mem, m), todos = es.flat(), va = abierta === m, desde = datos.mats.slice(0, datos.mats.indexOf(m)).reduce((a, x) => a + SUBTEMAS[x].flat().length, 0), sabe = todos.filter((v) => v === 2).length;
          return <View key={m} style={{ borderTopWidth: 1, borderColor: C.linea }}>
            <Pressable testID={`materia-${m}`} accessibilityRole="button" accessibilityState={{ expanded: va }} accessibilityLabel={`${tr(MATERIAS[m].nombre)}: ${tr('{a} de {b}', { a: sabe, b: todos.length })}`} onPress={() => setAbierta(va ? null : m)} style={({ pressed }) => ({ paddingTop: 12, paddingBottom: 14, opacity: pressed ? 0.6 : 1 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 20, lineHeight: 26 }}>{tr(MATERIAS[m].nombre)}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{`${sabe} / ${todos.length}`}</T><View style={{ transform: [{ rotate: va ? '-90deg' : '90deg' }] }}><Icono d={I.sigue} color={C.gris} tam={16} /></View></View>
              {va ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>{todos.map((v, k) => <Cuadro key={k} v={v} nuevo={brinca.has(desde + k)} />)}</View>}
            </Pressable>
            {va ? <View style={{ paddingBottom: 14 }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr('Tocá un tema para practicarlo.')}</T>{es.map((l, t) => <View key={t} style={{ marginTop: 14 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr(MATERIAS[m].temas[t])}</T>
              {l.map((v, s) => <Pressable key={s} testID={`sub-${m}-${t}-${s}`} accessibilityRole="button" accessibilityLabel={`${SUBTEMAS[m][t][s]}. ${tr(v === 2 ? 'Lo sé' : v ? 'Practicando' : 'Me falta')}`} onPress={() => practicar({ m, t, s })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: pressed ? 0.6 : 1, borderBottomWidth: 1, borderColor: C.linea })}><Cuadro v={v} /><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{SUBTEMAS[m][t][s]}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>)}</View>)}</View> : null}
          </View>; })}
        <T style={{ borderTopWidth: 1, borderColor: C.linea, paddingTop: 14, fontSize: 16, lineHeight: 22, color: C.gris }}>{tr('La lista sale de las guías del SUN; la división en temas es nuestra. La USAC no publica las preguntas reales, así que saberlos todos ayuda, pero no garantiza que ganés.')}</T>
      </View></View>
    </ScrollView>
    <View style={{ backgroundColor: C.pino, paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(marco.bottom, 10), alignItems: 'center' }}><View style={[e.ancho, { gap: 6 }]}>
        {aviso ? <T testID="hecho" style={{ color: C.nube, textAlign: 'center' }}>{aviso}</T> : null}
        <Boton testID={sigue} texto={grande[0]} detalle={grande[1]} onPress={() => ir(sigue)} />
        {!r.hoyHecho && !juegos ? <Boton testID="mas" tono="texto" texto={tr('Más juegos')} color={C.nube} onPress={() => setJuegos(true)} /> : <View style={{ flexDirection: 'row', marginHorizontal: -6 }}>{chicos.map(([k, d, t, s], i) => <Pressable key={k} testID={k} accessibilityRole="button" accessibilityLabel={`${tr(t)}. ${s}`} onPress={() => ir(k)} style={({ pressed }) => ({ flex: 1, minHeight: 84, opacity: pressed ? 0.6 : 1, borderLeftWidth: i ? 1 : 0, borderColor: '#2F5652', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 8 })}>
          <Icono d={lista[k] ? I.si : d} color={lista[k] ? C.maiz : C.nube} tam={22} /><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, marginTop: 3, color: C.nube }}>{tr(t)}</T><T style={{ fontSize: 15, lineHeight: 19, color: '#C3D6D5', textAlign: 'center' }}>{s}</T></Pressable>)}</View>}
    </View></View>
  </View>;
}
