import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUBTEMAS } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { contar, estados, subieron, tira, type Estado } from '../logic/alcance.ts';
import { conSemilla } from '../logic/azar.ts';
import { CUANTAS, practica, siguientes, type Paso } from '../logic/camino.ts';
import { diasPara, verRacha } from '../logic/dias.ts';
import { minutos } from '../logic/ritmo.ts';
import { mover } from '../movimiento.tsx';
import { C, F } from '../tema.ts';
import { Boton, e, I, Icono, Redondo, T } from '../ui.tsx';

export type Ir = 'subida' | 'ajustes';
const SABE = '#0F7A74', FALTA = '#8FA3A6', SUAVE = '#C3D6D5';
/** Un cuadro por subtema de la guía: vacío, a medias o lleno. */
export function Cuadro({ v, nuevo, tam = 17 }: { v: Estado; nuevo?: boolean; tam?: number }) {
  const [z] = useState(() => new Animated.Value(nuevo ? 0 : 1)); useEffect(() => { if (nuevo) mover(z, 1, 700); }, []);
  return <Animated.View style={{ width: tam, height: tam, borderWidth: 2, borderColor: v ? SABE : FALTA, transform: [{ scale: z.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.5, 1] }) }] }}>{v ? <View style={{ flex: 1, width: v === 2 ? '100%' : '50%', backgroundColor: SABE }} /> : null}</Animated.View>;
}
export const ESTADO = ['Sin ver', 'Empezado', 'Practicado'] as const;
const Titulo = ({ children }: { children: string }) => <T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33 }}>{children}</T>;
export const Fila = ({ id, t, s, tocar }: { id: string; t: string; s: string; tocar: () => void }) => <Pressable testID={id} accessibilityRole="button" onPress={tocar} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{t}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{s}</T></View><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>;

/** Qué toca ahora, con un solo botón; luego lo que sigue y todo lo que entra. */
export function Inicio({ datos, dia, ir, abrirTema, ubicar, simulacro, antes }: { ubicar: (m: Materia) => void; simulacro: (m: Materia) => void; datos: Datos; dia: number; ir: (x: Ir) => void; abrirTema: (x: Paso) => void; /** Estado de los subtemas antes de la última práctica: lo que cambió entra con un brinco. */ antes?: string }) {
  const marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia), [abierta, setAbierta] = useState<Materia | null>(null), c = datos.curso;
  const ubica = !!c?.diag, medias = !!c && (ubica || (c.dia === dia && c.i > 0)), listas = datos.mats.filter((m) => datos.ubicadas.includes(m)), temas = siguientes(datos.mem, listas, dia), sinUbicar = datos.mats.filter((m) => !listas.includes(m) && c?.diag !== m), faltaDiag = ubica ? CUANTAS - c.i : 0;
  // Las otras pruebas se ubican un día sí y otro no: entre una y otra hay por lo menos un día de aprender.
  const nueva = !medias && sinUbicar.length && (!temas.length || datos.racha.hechos > listas.length) ? sinUbicar[0] : undefined, x = nueva ? undefined : temas[0], sigue = nueva ? temas.slice(0, 2) : temas.slice(1);
  const ahora = tira(datos.mem, datos.mats), van = contar(ahora), brinca = new Set(subieron(antes, ahora)), faltan = van.total - van.bien, dias = diasPara(datos.prueba, new Date());
  const [cuantas, deRepaso] = x ? (({ ids, propias }) => [propias, ids.length - propias])(practica(datos.mem, x, datos.mats, dia, conSemilla(1))) : [0, 0], porque = (y: (typeof temas)[number]) => `${tr(MATERIAS[y.m].nombre)}. ${y.mal ? tr(y.mal === 1 ? 'Fallaste una pregunta' : 'Fallaste {a} preguntas', { a: y.mal }) : tr(y.vio ? 'Lo dejaste a medias' : 'Todavía no lo viste')}`;
  const nota = (m: Materia) => { const l = datos.notas.filter((y) => y.m === m).slice(-3); return l.length ? Math.round(l.reduce((a, y) => a + y.n, 0) / l.length) : undefined; }, saludo = r.usadas ? tr('Faltaste, pero no perdiste tu racha.') : datos.racha.hechos && !r.viva ? tr('Qué bueno verte de nuevo.') : '';
  const [kicker, titulo, bajo] = ubica ? [`${tr('Para saber por dónde empezar')}: ${tr(MATERIAS[c.diag!].nombre)}`, tr(faltaDiag === 1 ? 'Te falta 1 pregunta' : 'Te faltan {n} preguntas', { n: faltaDiag }), ''] : medias && c ? [tr('Lo dejaste a medias'), c.tema ? SUBTEMAS[c.tema.m][c.tema.t][c.tema.s] : tr('Repaso'), tr('Vas en la {a} de {b}', { a: Math.min(c.i + 1, c.ids.length), b: c.ids.length })] : nueva ? [tr('Te falta empezar esta prueba'), tr(MATERIAS[nueva].nombre), tr('Unas preguntas para saber por dónde empezar')] : x ? [tr(r.hoyHecho ? 'Tu siguiente tema' : 'Tu tema de hoy'), SUBTEMAS[x.m][x.t][x.s], porque(x)] : [tr('Hoy ya no hay temas pendientes'), tr('Repaso'), tr('Lo que toca volver a ver')];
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
      <Boton testID="subida" style={{ marginTop: 16 }} texto={tr(medias ? 'Seguir donde ibas' : x || nueva ? 'Empezar' : 'Repasar')} detalle={nueva ? tr('{n} preguntas, unos {m} minutos', { n: CUANTAS, m: minutos(CUANTAS, datos.ritmo) }) : medias || !x ? undefined : tr(deRepaso ? 'Una idea, {n} preguntas y {r} de repaso: unos {m} minutos' : 'Una idea y {n} preguntas, unos {m} minutos', { n: cuantas, r: deRepaso, m: minutos(cuantas + deRepaso, datos.ritmo) + 1 })} onPress={() => (nueva ? ubicar(nueva) : medias || !x ? ir('subida') : abrirTema(x))} />
    </View></View>
    <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
      {(sigue.length || sinUbicar.length) && !ubica ? <View style={{ paddingTop: 18 }}><Titulo>{tr('Después')}</Titulo>{sigue.map((y, k) => <Fila key={`${y.m}${y.t}${y.s}`} id={`despues-${k}`} t={SUBTEMAS[y.m][y.t][y.s]} s={porque(y)} tocar={() => abrirTema(y)} />)}{sinUbicar.filter((m) => m !== nueva).map((m) => <Fila key={m} id={`ubicar-${m}`} t={tr(MATERIAS[m].nombre)} s={tr('{n} preguntas para saber por dónde empezar', { n: CUANTAS })} tocar={() => ubicar(m)} />)}</View> : null}
      <View style={{ paddingTop: 24 }}><View testID="alcance"><Titulo>{tr('Tus pruebas: {b} temas', { b: van.total })}</Titulo></View>
        <T testID="cuenta" style={{ fontSize: 17, lineHeight: 23, marginTop: 2 }}>{tr('Practicados: {a}. Empezados: {b}.', { a: van.bien, b: van.medias })}</T>
        <T style={{ fontSize: 17, lineHeight: 23, marginTop: 6, color: C.gris }}>{tr('La USAC pide 61 en cada una. Tu nota sale del simulacro.')}</T>
        {faltan ? <Pressable testID="mes" accessibilityRole="button" onPress={() => ir('ajustes')} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ fontSize: 17, lineHeight: 23, textDecorationLine: dias === null ? 'underline' : 'none' }}>{dias === null ? tr('Poné el mes de tu prueba') : !dias ? tr('Tu prueba es este mes. Seguí con el tema de arriba, que es lo que más te sirve, y hacé un simulacro de cada una.') : tr(faltan > dias * 2 ? 'Para verlos todos antes de tu prueba: {a} temas al día. Si hacés 2, llegás a {b}: van primero los que más pesan.' : faltan > dias ? 'Con 2 temas al día los ves todos antes de tu prueba.' : 'Con 1 tema al día los ves todos antes de tu prueba.', { a: Math.ceil(faltan / dias), b: dias * 2 })}</T></Pressable> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, paddingTop: 6, paddingBottom: 12 }}>{([2, 1, 0] as const).map((v) => <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Cuadro v={v} tam={15} /><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(ESTADO[v])}</T></View>)}</View><T style={{ fontSize: 16, lineHeight: 21, color: C.gris, paddingBottom: 12 }}>{tr('Practicado: te salieron 3 preguntas distintas y casi todas las que viste.')}</T></View>
      {datos.mats.map((m, k) => { const es = estados(datos.mem, m), todos = es.flat(), va = abierta === m, n = nota(m), desde = datos.mats.slice(0, k).reduce((a, y) => a + SUBTEMAS[y].flat().length, 0), bien = todos.filter((v) => v === 2).length;
        return <View key={m} style={{ borderTopWidth: 1, borderColor: C.linea }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 21, lineHeight: 27 }}>{tr(MATERIAS[m].nombre)}</T>
            <Pressable testID={`nota-${m}`} accessibilityRole="button" accessibilityLabel={`${tr('Simulacro')}: ${tr(MATERIAS[m].nombre)}${n === undefined ? '' : `. ${n}`}`} onPress={() => simulacro(m)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 50, paddingLeft: 12, opacity: pressed ? 0.6 : 1 })}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr(datos.simu?.m === m ? 'Seguir simulacro' : n === undefined ? 'Hacer simulacro' : 'Tu nota')}</T>{n === undefined || datos.simu?.m === m ? null : <T style={{ fontFamily: F.g, fontSize: 26, lineHeight: 31, color: n >= 61 ? C.bien : C.tinta }}>{n}</T>}<Icono d={I.sigue} color={C.gris} tam={16} /></Pressable></View>
          <Pressable testID={`materia-${m}`} accessibilityRole="button" accessibilityState={{ expanded: va }} accessibilityLabel={`${tr(MATERIAS[m].nombre)}: ${tr('{a} de {b}', { a: bien, b: todos.length })}`} onPress={() => setAbierta(va ? null : m)} style={({ pressed }) => ({ paddingBottom: 14, minHeight: 44, opacity: pressed ? 0.6 : 1 })}>
            {va ? null : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>{todos.map((v, j) => <Cuadro key={j} v={v} nuevo={brinca.has(desde + j)} />)}</View>}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: va ? 8 : 9 }}><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(va ? 'Cerrar la lista' : 'Ver los {n} temas', { n: todos.length })}</T><View style={{ transform: [{ rotate: va ? '-90deg' : '90deg' }] }}><Icono d={I.sigue} color={C.gris} tam={14} /></View></View>
          </Pressable>
          {va ? <View style={{ paddingBottom: 14 }}>{es.map((l, t) => <View key={t} style={{ marginBottom: 14 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr(MATERIAS[m].temas[t])}</T>
            {l.map((v, s) => <Pressable key={s} testID={`sub-${m}-${t}-${s}`} accessibilityRole="button" accessibilityLabel={`${SUBTEMAS[m][t][s]}. ${tr(ESTADO[v])}`} onPress={() => abrirTema({ m, t, s })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: pressed ? 0.6 : 1, borderBottomWidth: 1, borderColor: C.linea })}><Cuadro v={v} /><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{SUBTEMAS[m][t][s]}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>)}</View>)}</View> : null}
        </View>; })}
      <T style={{ paddingTop: 16, fontSize: 16, lineHeight: 22, color: C.gris }}>{tr('La lista sale de las guías del SUN; la división en temas es nuestra. La USAC no publica las preguntas reales, así que saberlos todos ayuda, pero no garantiza que ganés.')}</T>
    </View></View>
  </ScrollView>;
}
