import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUBTEMAS } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { contar, DE_SUBTEMA, estados, subieron, tira, type Estado } from '../logic/alcance.ts';
import { siguientes, type Paso } from '../logic/camino.ts';
import { verRacha } from '../logic/dias.ts';
import { minutos } from '../logic/ritmo.ts';
import { POR_TEMA } from '../logic/repaso.ts';
import { mover } from '../movimiento.tsx';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';

export type Ir = 'subida' | 'rafaga' | 'reto' | 'simulacro' | 'ajustes';
export const semanasPara = (prueba: string, hoy: Date) => { if (!/^\d{4}-\d{2}$/.test(prueba)) return null; const [a, m] = prueba.split('-').map(Number), d = (new Date(a, m - 1, 1).getTime() - hoy.getTime()) / 86400000; return d <= 0 ? null : Math.ceil(d / 7); };
const SABE = '#0F7A74', FALTA = '#8FA3A6', SUAVE = '#C3D6D5';
/** Un cuadro por subtema de la guía: vacío, a medias o lleno. */
export function Cuadro({ v, nuevo, tam = 17 }: { v: Estado; nuevo?: boolean; tam?: number }) {
  const [z] = useState(() => new Animated.Value(nuevo ? 0 : 1)); useEffect(() => { if (nuevo) mover(z, 1, 700); }, []);
  return <Animated.View style={{ width: tam, height: tam, borderWidth: 2, borderColor: v ? SABE : FALTA, transform: [{ scale: z.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.5, 1] }) }] }}>{v ? <View style={{ flex: 1, width: v === 2 ? '100%' : '50%', backgroundColor: SABE }} /> : null}</Animated.View>;
}
export const ESTADO = ['Sin ver', 'A medias', 'Bien'] as const;
const Titulo = ({ children }: { children: string }) => <T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33 }}>{children}</T>;
const Fila = ({ id, t, s, tocar }: { id: string; t: string; s: string; tocar: () => void }) => <Pressable testID={id} accessibilityRole="button" onPress={tocar} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{t}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{s}</T></View><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>;

/** Qué toca ahora, con un solo botón; luego lo que sigue y todo lo que entra. */
export function Inicio({ datos, dia, ir, abrirTema, antes }: { datos: Datos; dia: number; ir: (x: Ir) => void; abrirTema: (x: Paso) => void; /** Estado de los subtemas antes de la última práctica: lo que cambió entra con un brinco. */ antes?: string }) {
  const marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia), [abierta, setAbierta] = useState<Materia | null>(null), c = datos.curso;
  const ubica = !!c?.diag, medias = !!c && (ubica || (c.dia === dia && c.i > 0)), [x, ...sigue] = siguientes(datos.mem, datos.mats, dia), faltaDiag = ubica ? c.ids.length - c.i : 0;
  const ahora = tira(datos.mem, datos.mats), van = contar(ahora), brinca = new Set(subieron(antes, ahora)), faltan = van.total - van.bien, sem = semanasPara(datos.prueba, new Date());
  const cuantas = x ? Math.min(POR_TEMA, DE_SUBTEMA[x.m][x.t][x.s].length) : 0, porque = (y: NonNullable<typeof x>) => `${tr(MATERIAS[y.m].nombre)}. ${y.mal ? tr('Fallaste {a} de {b}', { a: y.mal, b: y.vio }) : tr(y.vio ? 'Lo dejaste a medias' : 'Todavía no lo viste')}`;
  const nota = (m: Materia) => datos.notas.filter((y) => y.m === m).slice(-1)[0]?.n, saludo = r.usadas ? tr('Faltaste, pero no perdiste tu racha.') : datos.racha.hechos && !r.viva ? tr('Qué bueno verte de nuevo.') : '';
  const [kicker, titulo, bajo] = ubica ? [tr('Para escoger tu primer tema'), tr(faltaDiag === 1 ? 'Te falta 1 pregunta' : 'Te faltan {n} preguntas', { n: faltaDiag }), ''] : medias && c ? [tr('Lo dejaste a medias'), c.tema ? SUBTEMAS[c.tema.m][c.tema.t][c.tema.s] : tr('Repaso'), tr('Vas en la {a} de {b}', { a: Math.min(c.i + 1, c.ids.length), b: c.ids.length })] : x ? [tr(r.hoyHecho ? 'Tu siguiente tema' : 'Tu tema de hoy'), SUBTEMAS[x.m][x.t][x.s], porque(x)] : [tr('Hoy ya no hay temas pendientes'), tr('Repaso'), tr('Lo que toca volver a ver')];
  return <ScrollView style={{ flex: 1, backgroundColor: C.hoja }} contentContainerStyle={{ paddingBottom: Math.max(marco.bottom, 12) + 16 }}>
    <View style={{ backgroundColor: C.noche, paddingTop: marco.top + 4, paddingHorizontal: 20, paddingBottom: 22, alignItems: 'center' }}><View style={e.ancho}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 46 }}>
        <View testID="racha" accessible accessibilityLabel={tr('Días seguidos: {n}', { n: r.viva })} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}><Icono d={I.llama} color={r.viva ? C.maiz : C.alba} /><T style={{ fontFamily: F.g, fontSize: 24, color: C.nube }}>{r.viva}</T></View>
        <View style={{ marginRight: -11 }}><Redondo d={I.ajustes} nombre={tr('Ajustes')} testID="ajustes" color={C.nube} onPress={() => ir('ajustes')} /></View>
      </View>
      {saludo ? <T testID="saludo" style={{ fontSize: 17, lineHeight: 23, color: SUAVE, marginBottom: 4 }}>{saludo}</T> : null}
      <T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24, marginTop: 6, color: SUAVE }}>{kicker}</T>
      <T testID="titular" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 40, lineHeight: 44, color: C.nube }}>{titulo}</T>
      {bajo ? <T style={{ fontSize: 18, lineHeight: 24, marginTop: 2, color: C.nube }}>{bajo}</T> : null}
      <Boton testID="subida" style={{ marginTop: 16 }} texto={tr(medias ? 'Seguir donde ibas' : x ? 'Empezar' : 'Repasar')} detalle={medias || !x ? undefined : tr('Una idea y {n} preguntas, unos {m} minutos', { n: cuantas, m: minutos(cuantas, datos.ritmo) + 1 })} onPress={() => (medias || !x ? ir('subida') : abrirTema(x))} />
    </View></View>
    <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
      {sigue.length && !ubica ? <View style={{ paddingTop: 18 }}><Titulo>{tr('Después')}</Titulo>{sigue.map((y, k) => <Fila key={`${y.m}${y.t}${y.s}`} id={`despues-${k}`} t={SUBTEMAS[y.m][y.t][y.s]} s={porque(y)} tocar={() => abrirTema(y)} />)}</View> : null}
      <View style={{ paddingTop: 22 }}><Titulo>{tr('¿Llegás a 61?')}</Titulo><T style={{ fontSize: 17, lineHeight: 23, marginTop: 2, marginBottom: 6, color: C.gris }}>{tr('Es lo que pide la USAC en cada prueba. Un simulacro te dice cómo andás.')}</T>
        {datos.mats.map((m) => { const n = nota(m); return <Pressable key={m} testID={`nota-${m}`} accessibilityRole="button" onPress={() => ir('simulacro')} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}><T style={{ flex: 1, fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{tr(MATERIAS[m].nombre)}</T><T style={n === undefined ? { fontSize: 17, lineHeight: 23, color: C.gris } : { fontFamily: F.g, fontSize: 24, lineHeight: 29, color: n >= 61 ? C.bien : C.tinta }}>{n === undefined ? tr('Hacer simulacro') : String(n)}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>; })}</View>
      <View style={{ paddingTop: 26 }}><View testID="alcance"><Titulo>{tr('Todo lo que entra: {b} temas', { b: van.total })}</Titulo></View>
        <T style={{ fontSize: 17, lineHeight: 23, marginTop: 2, color: C.gris }}>{faltan ? tr('{a} bien y {n} a medias.', { a: van.bien, n: van.medias }) : tr('Los llevás todos bien. Seguí repasando.')}{sem && faltan ? ` ${tr('Para verlos todos antes de tu prueba: {n} por semana.', { n: Math.ceil(faltan / sem) })}` : ''}</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, paddingTop: 10, paddingBottom: 12 }}>{([2, 1, 0] as const).map((v) => <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Cuadro v={v} tam={15} /><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(ESTADO[v])}</T></View>)}</View></View>
      {datos.mats.map((m, k) => { const es = estados(datos.mem, m), todos = es.flat(), va = abierta === m, desde = datos.mats.slice(0, k).reduce((a, y) => a + SUBTEMAS[y].flat().length, 0), bien = todos.filter((v) => v === 2).length;
        return <View key={m} style={{ borderTopWidth: 1, borderColor: C.linea }}>
          <Pressable testID={`materia-${m}`} accessibilityRole="button" accessibilityState={{ expanded: va }} accessibilityLabel={`${tr(MATERIAS[m].nombre)}: ${tr('{a} de {b}', { a: bien, b: todos.length })}`} onPress={() => setAbierta(va ? null : m)} style={({ pressed }) => ({ paddingTop: 12, paddingBottom: 14, opacity: pressed ? 0.6 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 20, lineHeight: 26 }}>{tr(MATERIAS[m].nombre)}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{`${bien} / ${todos.length}`}</T><View style={{ transform: [{ rotate: va ? '-90deg' : '90deg' }] }}><Icono d={I.sigue} color={C.gris} tam={16} /></View></View>
            {va ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>{todos.map((v, j) => <Cuadro key={j} v={v} nuevo={brinca.has(desde + j)} />)}</View>}
          </Pressable>
          {va ? <View style={{ paddingBottom: 14 }}>{es.map((l, t) => <View key={t} style={{ marginBottom: 14 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr(MATERIAS[m].temas[t])}</T>
            {l.map((v, s) => <Pressable key={s} testID={`sub-${m}-${t}-${s}`} accessibilityRole="button" accessibilityLabel={`${SUBTEMAS[m][t][s]}. ${tr(ESTADO[v])}`} onPress={() => abrirTema({ m, t, s })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: pressed ? 0.6 : 1, borderBottomWidth: 1, borderColor: C.linea })}><Cuadro v={v} /><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{SUBTEMAS[m][t][s]}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>)}</View>)}</View> : null}
        </View>; })}
      <View style={{ borderTopWidth: 1, borderColor: C.linea, paddingTop: 20 }}><Titulo>{tr('Para variar')}</Titulo>
        <Fila id="rafaga" t={tr('Ráfaga de 60 segundos')} s={datos.rafaga ? tr('Tu récord es {n}', { n: datos.rafaga }) : tr('Solo preguntas cortas')} tocar={() => ir('rafaga')} />
        <Fila id="reto" t={tr('Reto con amigos')} s={datos.reto.dia === dia && datos.reto.res.length === 5 ? tr('Hoy acertaste {n} de 5', { n: datos.reto.res.filter(Boolean).length }) : tr('Las mismas cinco para todos')} tocar={() => ir('reto')} /></View>
      <T style={{ paddingTop: 16, fontSize: 16, lineHeight: 22, color: C.gris }}>{tr('La lista sale de las guías del SUN; la división en temas es nuestra. La USAC no publica las preguntas reales, así que saberlos todos ayuda, pero no garantiza que ganés.')}</T>
    </View></View>
  </ScrollView>;
}
