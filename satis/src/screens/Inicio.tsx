import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUBTEMAS } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { contar, estados, subieron, tira, type Estado } from '../logic/alcance.ts';
import { verRacha } from '../logic/dias.ts';
import { PASA, primeros, puntos, type Primero, type Punto } from '../logic/punto.ts';
import { cuantasCaben, EXTRA_SEG, minutos } from '../logic/ritmo.ts';
import { mover } from '../movimiento.tsx';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';

export type Ir = 'subida' | 'extra' | 'rafaga' | 'reto' | 'simulacro' | 'morral' | 'ajustes';
export const semanasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d <= 0 ? null : Math.ceil(d / 7); };
const SABE = '#0F7A74', FALTA = '#8FA3A6', SUAVE = '#C3D6D5';
/** Un cuadro por subtema de la guía: vacío, a medias o lleno. */
function Cuadro({ v, nuevo, tam = 17 }: { v: Estado; nuevo?: boolean; tam?: number }) {
  const [z] = useState(() => new Animated.Value(nuevo ? 0 : 1)); useEffect(() => { if (nuevo) mover(z, 1, 700); }, []);
  return <Animated.View style={{ width: tam, height: tam, borderWidth: 2, borderColor: v ? SABE : FALTA, transform: [{ scale: z.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.5, 1] }) }] }}>{v ? <View style={{ flex: 1, width: v === 2 ? '100%' : '50%', backgroundColor: SABE }} /> : null}</Animated.View>;
}
const DONDE = { arriba: 'Arriba de 61', cerca: 'Cerca de 61', abajo: 'Abajo de 61' } as const;
/** Una prueba en la regla de 0 a 100: la franja donde está hoy y la raya de 61. */
function Regla({ p }: { p: Punto }) {
  const [z] = useState(() => new Animated.Value(0)); useEffect(() => { mover(z, 1, 900); }, []);
  const nombre = tr(MATERIAS[p.m].nombre), donde = tr(DONDE[p.donde]);
  return <View testID={`punto-${p.m}`} accessible accessibilityLabel={`${nombre}: ${donde}. ${tr('Entre {a} y {b} de 100', { a: p.de, b: p.a })}`} style={{ marginTop: 13 }}>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 18, lineHeight: 23, color: C.nube }}>{nombre}</T><T style={{ fontSize: 16, lineHeight: 21, color: p.donde === 'arriba' ? C.maiz : SUAVE }}>{donde}</T></View>
    <View style={{ height: 22, justifyContent: 'center' }}>
      <View style={{ height: 4, backgroundColor: '#2F5F69' }} />
      <Animated.View style={{ position: 'absolute', left: `${p.de}%`, width: `${Math.max(3, p.a - p.de)}%`, height: 12, backgroundColor: p.donde === 'arriba' ? C.maiz : '#8FC1BF', transform: [{ scaleX: z }] }} />
      <View style={{ position: 'absolute', left: `${PASA}%`, width: 2, height: 22, backgroundColor: C.nube }} />
    </View>
  </View>;
}
/** Por qué ese tema va primero, en una frase. */
const porque = (x: Primero) => (x.mal ? tr(x.mal === 1 ? 'Fallaste 1 pregunta' : 'Fallaste {n} preguntas', { n: x.mal }) : tr(x.vio ? 'Te falta afirmarlo' : 'Todavía no lo viste')) + (x.peso && x.peso >= 12 ? `. ${tr('Su unidad pesa {n} % en la guía', { n: x.peso })}` : '');

/** Dónde está hoy, por dónde empezar y todo lo que entra, en ese orden. */
export function Inicio({ datos, dia, ir, premio, abrirTema, antes }: { datos: Datos; dia: number; ir: (x: Ir) => void; premio: boolean; abrirTema: (x: { m: Materia; t: number; s: number }) => void; /** Estado de los subtemas antes de la última práctica: lo que cambió entra con un brinco. */ antes?: string }) {
  const marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia), [abierta, setAbierta] = useState<Materia | null>(null);
  const [{ ps, tres }] = useState(() => { const ps = puntos(datos.mem, datos.mats); return { ps, tres: primeros(datos.mem, ps) }; });
  const ahora = tira(datos.mem, datos.mats), van = contar(ahora), brinca = new Set(subieron(antes, ahora)), faltan = van.total - van.sabe, sem = semanasPara(datos.prueba, new Date());
  const floja = [...ps].sort((a, b) => a.medio - b.medio)[0], cerca = floja.donde === 'cerca', arriba = ps.filter((p) => p.donde === 'arriba').length, n = ps.reduce((a, p) => a + p.n, 0);
  const caben = cuantasCaben(datos.ritmo, r.hoyHecho ? EXTRA_SEG : datos.largo), medias = datos.curso?.dia === dia && datos.curso.i > 0;
  const mas = [['simulacro', 'Simulacro con nota', datos.notas.length ? tr('Última nota: {n}', { n: datos.notas[datos.notas.length - 1].n }) : tr('20 preguntas de una prueba')], ['rafaga', 'Ráfaga de 60 segundos', datos.rafaga ? tr('récord {n}', { n: datos.rafaga }) : tr('Solo preguntas cortas')], ['reto', 'Reto con amigos', datos.reto.dia === dia && datos.reto.res.length === 5 ? `${datos.reto.res.filter(Boolean).length}/5` : tr('Las mismas cinco para todos')]] as const;
  return <View style={{ flex: 1, backgroundColor: C.noche }}>
    <ScrollView style={{ flex: 1, backgroundColor: C.hoja }} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={{ backgroundColor: C.noche, paddingTop: marco.top + 4, paddingHorizontal: 20, paddingBottom: 20, alignItems: 'center' }}><View style={e.ancho}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 46 }}>
          <View testID="racha" accessible accessibilityLabel={tr('Días seguidos: {n}', { n: r.viva })} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}><Icono d={I.llama} color={r.viva ? C.maiz : C.alba} /><T style={{ fontFamily: F.g, fontSize: 24, color: C.nube }}>{r.viva}</T></View>
          <View style={{ marginRight: -11 }}><Redondo d={I.ajustes} nombre={tr('Ajustes')} testID="ajustes" color={C.nube} onPress={() => ir('ajustes')} /></View>
        </View>
        <T testID="titular" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 34, lineHeight: 38, color: C.nube }}>{arriba === ps.length ? tr('Hoy estás arriba de 61') : ps.length === 1 ? (cerca ? tr('Hoy estás cerca de 61') : tr('Hoy te falta para llegar a 61')) : tr('Lo que más te falta: {x}', { x: tr(MATERIAS[floja.m].nombre) })}</T>
        <View style={{ marginTop: 2 }}>{ps.map((p) => <Regla key={p.m} p={p} />)}</View>
        <T testID="cuenta" style={{ fontSize: 16, lineHeight: 22, marginTop: 12, color: SUAVE }}>{tr('La raya blanca es 61, lo que pide la USAC. La franja es nuestro cálculo con {n} respuestas tuyas: se angosta mientras más contestás.', { n })}</T>
      </View></View>
      <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
        {tres.length ? <View style={{ paddingTop: 18, paddingBottom: 18 }}><T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33 }}>{tr('Empezá por aquí')}</T>
          {tres.map((x, k) => <Pressable key={`${x.m}${x.t}${x.s}`} testID={`primero-${k}`} accessibilityRole="button" onPress={() => abrirTema(x)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 66, paddingVertical: 9, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}>
            <T style={{ fontFamily: F.g, fontSize: 30, lineHeight: 34, width: 18 }}>{k + 1}</T><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{SUBTEMAS[x.m][x.t][x.s]}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{`${tr(MATERIAS[x.m].nombre)}. ${porque(x)}`}</T></View><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>)}</View> : null}
        <T testID="alcance" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33, marginTop: 6 }}>{tr('Todo lo que entra: {b} temas', { b: van.total })}</T>
        <T style={{ fontSize: 17, lineHeight: 23, marginTop: 2, color: C.gris }}>{faltan ? tr('Ya sabés {a}. Practicando, {n}.', { a: van.sabe, n: van.sigue }) : tr('Ya te los sabés todos. Seguí repasando.')}{sem && faltan ? ` ${tr('Para llegar a tu prueba: {n} por semana.', { n: Math.ceil(faltan / sem) })}` : ''}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, paddingTop: 10, paddingBottom: 12 }}>{([[2, 'Lo sé'], [1, 'Practicando'], [0, 'Me falta']] as const).map(([v, t]) => <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Cuadro v={v} tam={15} /><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(t)}</T></View>)}</View>
        {datos.mats.map((m, x) => { const es = estados(datos.mem, m), todos = es.flat(), va = abierta === m, desde = datos.mats.slice(0, x).reduce((a, y) => a + SUBTEMAS[y].flat().length, 0), sabe = todos.filter((v) => v === 2).length;
          return <View key={m} style={{ borderTopWidth: 1, borderColor: C.linea }}>
            <Pressable testID={`materia-${m}`} accessibilityRole="button" accessibilityState={{ expanded: va }} accessibilityLabel={`${tr(MATERIAS[m].nombre)}: ${tr('{a} de {b}', { a: sabe, b: todos.length })}`} onPress={() => setAbierta(va ? null : m)} style={({ pressed }) => ({ paddingTop: 12, paddingBottom: 14, opacity: pressed ? 0.6 : 1 })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 20, lineHeight: 26 }}>{tr(MATERIAS[m].nombre)}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{`${sabe} / ${todos.length}`}</T><View style={{ transform: [{ rotate: va ? '-90deg' : '90deg' }] }}><Icono d={I.sigue} color={C.gris} tam={16} /></View></View>
              {va ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>{todos.map((v, k) => <Cuadro key={k} v={v} nuevo={brinca.has(desde + k)} />)}</View>}
            </Pressable>
            {va ? <View style={{ paddingBottom: 14 }}>{es.map((l, t) => <View key={t} style={{ marginBottom: 14 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr(MATERIAS[m].temas[t])}</T>
              {l.map((v, s) => <Pressable key={s} testID={`sub-${m}-${t}-${s}`} accessibilityRole="button" accessibilityLabel={`${SUBTEMAS[m][t][s]}. ${tr(v === 2 ? 'Lo sé' : v ? 'Practicando' : 'Me falta')}`} onPress={() => abrirTema({ m, t, s })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: pressed ? 0.6 : 1, borderBottomWidth: 1, borderColor: C.linea })}><Cuadro v={v} /><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{SUBTEMAS[m][t][s]}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>)}</View>)}</View> : null}
          </View>; })}
        <View style={{ borderTopWidth: 1, borderColor: C.linea, paddingTop: 18 }}><T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33 }}>{tr('Otras formas de practicar')}</T>
          {mas.map(([k, t, s]) => <Pressable key={k} testID={k} accessibilityRole="button" onPress={() => ir(k)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{tr(t)}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{s}</T></View><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>)}
          {datos.morral.ids.length ? <Boton testID="morral" tono="texto" style={{ marginTop: 8 }} texto={tr('Tus hallazgos')} onPress={() => ir('morral')} /> : null}</View>
        <T style={{ paddingTop: 14, fontSize: 16, lineHeight: 22, color: C.gris }}>{tr('La lista sale de las guías del SUN; la división en temas es nuestra. La USAC no publica las preguntas reales, así que saberlos todos ayuda, pero no garantiza que ganés.')}</T>
      </View></View>
    </ScrollView>
    <View style={{ backgroundColor: C.hoja, borderTopWidth: 1, borderColor: C.linea, paddingHorizontal: 20, paddingTop: 10, paddingBottom: Math.max(marco.bottom, 10), alignItems: 'center' }}><View style={e.ancho}>
      <Boton testID={r.hoyHecho ? 'extra' : 'subida'} texto={tr(medias ? 'Seguir donde ibas' : 'Practicar estos temas')} detalle={premio && r.hoyHecho ? tr('Mirá un anuncio y seguí con {n} preguntas más', { n: caben }) : tr('{n} preguntas, unos {m} minutos', { n: caben, m: r.hoyHecho ? EXTRA_SEG / 60 : minutos(datos.largo) })} onPress={() => ir(r.hoyHecho ? 'extra' : 'subida')} />
    </View></View>
  </View>;
}
