import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, type ScrollViewInstance, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUBTEMAS } from '../data/alcance.ts';
import { RESUELTOS } from '../data/resueltos.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos } from '../guardado.ts';
import { tr } from '../idioma.ts';
import type { Estado } from '../logic/alcance.ts';
import { conSemilla } from '../logic/azar.ts';
import { alcanza, avance, clave, CUANTAS, practica, siguientes, type Paso } from '../logic/camino.ts';
import { diasPara, verRacha } from '../logic/dias.ts';
import { minutos } from '../logic/ritmo.ts';
import { mover } from '../movimiento.tsx';
import { C, F } from '../tema.ts';
import { Barra, Boton, e, Ficha, I, Icono, Redondo, T } from '../ui.tsx';

export type Ir = 'subida' | 'ajustes';
const SABE = '#0F7A74', FALTA = '#8FA3A6', SUAVE = '#C3D6D5';
/** Un cuadro por subtema de la guía: vacío, a medias o lleno. */
export function Cuadro({ v, nuevo, tam = 17 }: { v: Estado; nuevo?: boolean; tam?: number }) {
  const [z] = useState(() => new Animated.Value(nuevo ? 0 : 1)); useEffect(() => { if (nuevo) mover(z, 1, 700); }, []);
  return <Animated.View style={{ width: tam, height: tam, borderWidth: 2, borderColor: v ? SABE : FALTA, transform: [{ scale: z.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.5, 1] }) }] }}>{v ? <View style={{ flex: 1, width: v === 2 ? '100%' : '50%', backgroundColor: SABE }} /> : null}</Animated.View>;
}
export const ESTADO = ['Sin ver', 'Visto', 'Practicado'] as const;
const enlace = { fontFamily: F.m, fontSize: 17, lineHeight: 22 }, chico = { borderWidth: 1.5, borderColor: '#8FA3A6', borderRadius: 6, paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' as const };
export function meses(hoy: Date): { k: string; t: Date }[] { return Array.from({ length: 12 }, (_, i) => { const t = new Date(hoy.getFullYear(), hoy.getMonth() + i, 1); return { k: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`, t }; }); }
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** El día exacto, cuando ya lo sabe: con solo el mes la cuenta podía quedar corta por tres semanas. */
const Dias = ({ valor, poner }: { valor: string; poner: (k: string) => void }) => {
  const mes = valor.slice(0, 7), [a, m] = mes.split('-').map(Number), hoy = new Date(), desde = a === hoy.getFullYear() && m === hoy.getMonth() + 1 ? hoy.getDate() : 1, hasta = new Date(a, m, 0).getDate();
  return <View testID="dias" style={{ width: '100%', marginTop: 6 }}><T style={{ fontSize: 17, lineHeight: 23, marginBottom: 6 }}>{tr('¿Qué día? Si no lo sabés, dejalo así.')}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{Array.from({ length: hasta - desde + 1 }, (_, i) => { const d = desde + i, k = `${mes}-${String(d).padStart(2, '0')}`, va = valor === k; return <Pressable key={d} testID={`dia-${d}`} accessibilityRole="button" accessibilityState={{ selected: va }} onPress={() => poner(va ? mes : k)} style={{ width: `${100 / 7}%`, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 6, backgroundColor: va ? C.tinta : undefined }}><T style={{ fontFamily: va ? F.m : F.t, color: va ? C.nube : C.tinta }}>{String(d)}</T></Pressable>; })}</View></View>;
};
export const Meses = ({ valor, poner }: { valor: string; poner: (k: string) => void }) => <View style={e.filas}><Ficha testID="mes-no" texto={tr('Todavía no sé')} activa={!valor} onPress={() => poner('')} />{meses(new Date()).map(({ k, t }) => <Ficha key={k} testID={`mes-${k}`} texto={tr(MES[t.getMonth()])} activa={valor.slice(0, 7) === k} onPress={() => poner(k)} />)}{valor ? <Dias valor={valor} poner={poner} /> : null}</View>;
const Titulo = ({ children }: { children: string }) => <T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 28, lineHeight: 33 }}>{children}</T>;
export const Fila = ({ id, t, s, tocar }: { id: string; t: string; s: string; tocar: () => void }) => <Pressable testID={id} accessibilityRole="button" onPress={tocar} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea, opacity: pressed ? 0.6 : 1 })}><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{t}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{s}</T></View><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>;

/** Qué lista está abierta y hasta dónde bajó: al volver de un tema se sigue en el mismo lugar. */
export type Lista = { abierta: Materia | null; y: number };
/** Qué toca ahora, con un solo botón; luego lo que sigue y todo lo que entra. */
export function Inicio({ datos, dia, ir, abrirTema, ubicar, simulacro, lista, ponerMes }: { ubicar: (m: Materia) => void; simulacro: (m: Materia) => void; datos: Datos; dia: number; ir: (x: Ir) => void; abrirTema: (x: Paso) => void; lista: Lista; ponerMes: (k: string) => void }) {
  const marco = useSafeAreaInsets(), r = verRacha(datos.racha, dia), [abierta, setAbierta] = useState<Materia | null>(lista.abierta), [mes, setMes] = useState(false), c = datos.curso, rollo = useRef<ScrollViewInstance>(null), vuelve = useRef(lista.abierta ? lista.y : 0);
  // El botón grande siempre enseña. Ubicar otra prueba es una opción junto a ella: ofrecerla aquí dejaba a medias lo que se acababa de encontrar.
  const ubica = !!c?.diag, medias = !!c && (ubica || (c.dia === dia && c.i > 0)), dias = diasPara(datos.prueba, new Date()), pausa = medias && c?.tema ? clave(c.tema) : '',
    // Lo que está en pausa ya es el botón grande: abajo no se repite.
    todas = siguientes(datos.mem, datos.mats, dia, 4, datos.hechos, datos.foco, dias), [x, ...resto] = todas, sigue = todas.length ? (pausa ? todas.filter((y) => clave(y) !== pausa) : resto).slice(0, 2) : [], porUbicar = datos.foco.n ? undefined : datos.mats.find((m) => !datos.ubicadas.includes(m) && c?.diag !== m), hoyVio = Object.values(datos.hechos).filter((y) => y === dia).length, faltaDiag = ubica ? CUANTAS - c.i : 0;
  const { faltan, caben, prisa } = alcanza(datos.mem, datos.mats, datos.hechos, dias);
  const [cuantas, deRepaso] = x ? (({ ids, propias }) => [propias, ids.length - propias])(practica(datos.mem, x, datos.mats, dia, conSemilla(1), datos.hechos)) : [0, 0], porque = (y: typeof x) => `${tr(MATERIAS[y.m].nombre)}. ${y.antes ? tr('Va antes de «{x}», que no te salió', { x: SUBTEMAS[y.antes.m][y.antes.t][y.antes.s] }) : y.mal ? tr(y.mal === 1 ? 'No te salió una pregunta' : 'No te salieron {a} preguntas', { a: y.mal }) : tr(datos.hechos[clave(y)] !== undefined ? 'Lo dejaste a medias' : 'Todavía no lo has visto')}`;
  const nota = (m: Materia) => { const l = datos.notas.filter((y) => y.m === m).slice(-3); return l.length ? Math.round(l.reduce((a, y) => a + y.n, 0) / l.length) : undefined; }, saludo = r.falto && r.viva ? tr('Ayer no practicaste, pero tu racha sigue: solo se corta si faltás dos días seguidos.') : datos.racha.hechos && !r.viva ? tr('Qué bueno verte de nuevo. La racha empieza otra vez hoy; lo que aprendiste sigue aquí.') : '';
  const [kicker, titulo, bajo] = ubica ? [`${tr('Para saber por dónde empezar')}: ${tr(MATERIAS[c.diag!].nombre)}`, tr(faltaDiag === 1 ? 'Te falta 1 pregunta' : 'Te faltan {n} preguntas', { n: faltaDiag }), ''] : medias && c ? [tr('Lo dejaste a medias'), c.tema ? SUBTEMAS[c.tema.m][c.tema.t][c.tema.s] : tr('Repaso'), tr('Vas en la {a} de {b}', { a: Math.min(c.i + 1, c.ids.length), b: c.ids.length })] : x ? [tr(r.hoyHecho ? 'Tu siguiente tema' : 'Tu tema de hoy'), SUBTEMAS[x.m][x.t][x.s], porque(x)] : [tr('Hoy ya no hay temas pendientes'), tr('Repaso'), tr('Lo que toca volver a ver')];
  const abrirLista = (m: Materia | null) => { lista.abierta = m; setAbierta(m); };
  return <ScrollView ref={rollo} scrollEventThrottle={64} onScroll={(z) => { if (!vuelve.current) lista.y = z.nativeEvent.contentOffset.y; }} onContentSizeChange={(_, todo) => { if (vuelve.current && todo > vuelve.current) { rollo.current?.scrollTo({ y: vuelve.current, animated: false }); vuelve.current = 0; } }} style={{ flex: 1, backgroundColor: C.hoja }} contentContainerStyle={{ paddingBottom: Math.max(marco.bottom, 12) + 16 }}>
    <View style={{ backgroundColor: C.noche, paddingTop: marco.top + 4, paddingHorizontal: 20, paddingBottom: 22, alignItems: 'center' }}><View style={e.ancho}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 46 }}>
        <View testID="racha" accessible accessibilityLabel={tr('Días seguidos: {n}', { n: r.viva })} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 }}><Icono d={I.llama} color={r.viva ? C.maiz : C.alba} /><T style={{ fontFamily: F.g, fontSize: 24, color: C.nube }}>{r.viva}</T>{hoyVio ? <T testID="hoy-vio" style={{ fontSize: 17, lineHeight: 23, color: SUAVE, marginLeft: 8 }}>{tr(hoyVio === 1 ? 'Hoy viste 1 tema' : 'Hoy viste {n} temas', { n: hoyVio })}</T> : null}</View>
        <View style={{ marginRight: -11 }}><Redondo d={I.ajustes} nombre={tr('Ajustes')} testID="ajustes" color={C.nube} onPress={() => ir('ajustes')} /></View>
      </View>
      {saludo ? <T testID="saludo" style={{ fontSize: 17, lineHeight: 23, color: SUAVE, marginBottom: 4 }}>{saludo}</T> : null}
      <T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24, marginTop: 6, color: SUAVE }}>{kicker}</T>
      <T testID="titular" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 40, lineHeight: 44, color: C.nube }}>{titulo}</T>
      {bajo ? <T style={{ fontSize: 18, lineHeight: 24, marginTop: 2, color: C.nube }}>{bajo}</T> : null}
      <Boton testID="subida" style={{ marginTop: 16 }} texto={tr(medias ? 'Seguir donde ibas' : x ? 'Empezar' : 'Repasar')} detalle={medias || !x ? undefined : tr('Lección y {n} preguntas, unos {m} minutos', { n: cuantas + deRepaso, m: minutos(cuantas + deRepaso, datos.ritmo) + (RESUELTOS[clave(x!)] ? 2 : 1) })} onPress={() => (medias || !x ? ir('subida') : abrirTema(x))} />
    </View></View>
    <View style={{ paddingHorizontal: 20, alignItems: 'center' }}><View style={e.ancho}>
      {sigue.length && !ubica ? <View style={{ paddingTop: 18 }}><Titulo>{tr('Después')}</Titulo>{datos.mats.length > 1 && datos.foco.m && datos.foco.n > 1 ? <T testID="foco" style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 4 }}>{tr('Estos días va casi todo de {m}, para que se te quede.', { m: tr(MATERIAS[datos.foco.m].nombre) })}</T> : null}{sigue.map((y, k) => <Fila key={clave(y)} id={`despues-${k}`} t={SUBTEMAS[y.m][y.t][y.s]} s={porque(y)} tocar={() => abrirTema(y)} />)}{porUbicar ? <Fila id="despues-ubicar" t={`${tr('Ver qué me falta')}: ${tr(MATERIAS[porUbicar].nombre)}`} s={tr('{n} preguntas para saber por dónde empezar esta prueba', { n: CUANTAS })} tocar={() => ubicar(porUbicar)} /> : null}</View> : null}
      <View style={{ paddingTop: 24, paddingBottom: 6 }}><View testID="alcance"><Titulo>{tr('Tus pruebas')}</Titulo></View>
        {faltan ? <Pressable testID="mes" accessibilityRole="button" accessibilityState={{ expanded: mes }} onPress={() => setMes(!mes)} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ fontSize: 17, lineHeight: 23, textDecorationLine: dias === null ? 'underline' : 'none' }}>{dias === null ? tr('¿Cuándo es tu prueba?') : !dias ? tr('Tu prueba es este mes. Seguí con el tema de arriba, que es lo que más te sirve, y hacé un simulacro de cada una.') : tr(prisa ? 'Faltan {d} días y {t} temas: para verlos todos serían {k} al día. Con 2 al día alcanzás a ver {c}, y van primero los que más pesan.' : faltan > dias ? 'Con 2 temas al día los ves todos antes de tu prueba.' : 'Con 1 tema al día los ves todos antes de tu prueba.', { d: dias, c: caben, t: faltan, k: Math.ceil(faltan / dias) })}</T></Pressable> : null}
        {mes ? <Meses valor={datos.prueba} poner={(k) => { ponerMes(k); if (!k || k.length > 7) setMes(false); }} /> : null}</View>
      {datos.mats.map((m) => { const es = avance(datos.mem, datos.hechos, m), todos = es.flat(), va = abierta === m, n = nota(m), vistos = todos.filter(Boolean).length, bien = todos.filter((v) => v === 2).length, sinUbicar = !datos.ubicadas.includes(m) && c?.diag !== m;
        return <View key={m} style={{ borderTopWidth: 1, borderColor: C.linea, paddingVertical: 6 }}>
          <Pressable testID={`materia-${m}`} accessibilityRole="button" accessibilityState={{ expanded: va }} accessibilityLabel={`${tr(MATERIAS[m].nombre)}: ${tr('{a} de {b}', { a: vistos, b: todos.length })}`} onPress={() => abrirLista(va ? null : m)} style={({ pressed }) => ({ minHeight: 60, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 }}><T style={{ flex: 1, fontFamily: F.m, fontSize: 21, lineHeight: 27 }}>{tr(MATERIAS[m].nombre)}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr('{a} de {b} temas vistos', { a: vistos, b: todos.length })}</T><View style={{ transform: [{ rotate: va ? '-90deg' : '90deg' }] }}><Icono d={I.sigue} color={C.gris} tam={16} /></View></View>
            <Barra v={bien / todos.length} casi={vistos / todos.length} color={SABE} alto={7} />
          </Pressable>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4, paddingBottom: 8 }}>
            <Pressable testID={`nota-${m}`} accessibilityRole="button" accessibilityLabel={`${tr('Simulacro')}: ${tr(MATERIAS[m].nombre)}${n === undefined ? '' : `. ${n}`}`} onPress={() => simulacro(m)} style={({ pressed }) => ({ ...chico, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}><T style={enlace}>{tr(datos.simu?.m === m ? 'Seguir simulacro' : n === undefined ? 'Hacer simulacro' : 'Hacer otro simulacro')}</T>{n === undefined || datos.simu?.m === m ? null : <T style={{ fontSize: 17, lineHeight: 23, color: C.gris, marginLeft: 12 }}>{tr('Tu nota')}</T>}{n === undefined || datos.simu?.m === m ? null : <T style={{ fontFamily: F.g, fontSize: 24, lineHeight: 29, color: n >= 61 ? C.bien : C.tinta }}>{n}</T>}</Pressable>
            {sinUbicar ? <Pressable testID={`ubicar-${m}`} accessibilityRole="button" accessibilityLabel={`${tr('Ver qué me falta')}: ${tr(MATERIAS[m].nombre)}`} onPress={() => ubicar(m)} style={({ pressed }) => ({ ...chico, opacity: pressed ? 0.6 : 1 })}><T style={enlace}>{tr('Ver qué me falta')}</T></Pressable> : null}
          </View>
          {va ? <View style={{ paddingTop: 6, paddingBottom: 14 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 4, paddingBottom: 6 }}>{([2, 1, 0] as const).map((v) => <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Cuadro v={v} tam={15} /><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{tr(ESTADO[v])}</T></View>)}</View><T style={{ fontSize: 16, lineHeight: 21, color: C.gris, paddingBottom: 14 }}>{tr('Practicado: ya acertaste sus preguntas en días distintos y no te queda ninguna fallada.')}</T>
            {es.map((l, t) => <View key={t} style={{ marginBottom: 14 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr(MATERIAS[m].temas[t])}</T>
            {l.map((v, s) => <Pressable key={s} testID={`sub-${m}-${t}-${s}`} accessibilityRole="button" accessibilityLabel={`${SUBTEMAS[m][t][s]}. ${tr(ESTADO[v])}`} onPress={() => abrirTema({ m, t, s })} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, opacity: pressed ? 0.6 : 1, borderBottomWidth: 1, borderColor: C.linea })}><Cuadro v={v} /><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{SUBTEMAS[m][t][s]}</T><Icono d={I.sigue} color={C.gris} tam={16} /></Pressable>)}</View>)}</View> : null}
        </View>; })}
      <T style={{ paddingTop: 16, fontSize: 16, lineHeight: 22, color: C.gris }}>{tr('En cada prueba necesitás 61 o más. Los temas salen de las guías del SUN; la USAC no publica las preguntas reales, así que saberlos ayuda, pero no garantiza que ganés.')}</T>
    </View></View>
  </ScrollView>;
}
