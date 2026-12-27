import { useContext, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { ITEMS } from '../data/banco.ts';
import { DETALLES } from '../data/detalles.ts';
import { LECCIONES } from '../data/lecciones.ts';
import { Dibujo } from '../Dibujo.tsx';
import { Formula } from '../Formula.tsx';
import { CLAVES } from '../data/claves.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { aMedias, INICIAL, sigueEspera, vale, type Cambiar, type Datos } from '../guardado.ts';
import { IDIOMAS, tr, type Idioma } from '../idioma.ts';
import { HAY_AVISOS } from '../avisos';
import { SUBTEMAS } from '../data/alcance.ts';
import { RESUELTOS, type Resuelto } from '../data/resueltos.ts';
import { Entra } from '../movimiento.tsx';
import { vigente } from '../logic/dias.ts';
import { partirCuenta } from '../logic/cuenta.ts';
import { sonar } from '../sonido.ts';
import { abrirSun, C, CORREO, F } from '../tema.ts';
import { junta } from '../texto.ts';
import { Barra, Boton, Correr, e, Ficha, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';
import { Escoger } from './Bienvenida.tsx';
import { Meses } from './Inicio.tsx';

export type Tema = { m: Materia; t: number; /** Un solo subtema. */ s?: number };
export function Renglon({ id, nombre, v, color, dato, tocar }: { id: string; nombre: string; v: number; color: string; dato?: string; tocar: () => void }) {
  return <Pressable testID={`tema-${id}`} accessibilityRole="button" accessibilityLabel={dato ? `${nombre}. ${dato}` : nombre} onPress={tocar} style={({ pressed }) => [{ minHeight: 52, justifyContent: 'center', paddingVertical: 6 }, pressed && { opacity: 0.6 }]}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}><T style={{ flex: 1, fontSize: 17, lineHeight: 23 }}>{nombre}</T>{dato ? <T style={{ fontFamily: F.m, fontSize: 17 }}>{dato}</T> : null}<Icono d={I.sigue} color={C.gris} tam={16} /></View><Barra v={v} color={color} /></Pressable>;
}
/** Un subtema: la idea, un ejemplo y sus preguntas. Desde el simulacro se abre la unidad completa. */
const partes = (x: string) => junta(x).split(/(?<=[.?!…]»?) (?=[A-ZÁÉÍÓÚÑ«¿∧∨¬→√|]|[a-z] [∧∨→↔])/);
/** Una frase por renglón y, si empieza diciendo de qué habla, esa parte en negrita: un párrafo corrido no se podía repasar de un vistazo. */
const Frases = ({ texto, id }: { texto: string; id?: string }) => <View testID={id} style={{ marginTop: 6, gap: 9 }}>{partes(texto).map((f, k) => { const m = /^([^:.?]{2,46}): (.+)$/s.exec(f), c = m && /«[^»]*$|\([^)]*$/.test(m[1]) ? null : m; /* Si los dos puntos van dentro de una cita o un paréntesis, no es un rótulo. */ return <T key={k} style={{ fontSize: 20, lineHeight: 27 }}>{c ? <><T style={{ fontSize: 20, lineHeight: 27, fontFamily: F.m }}>{`${c[1]}: `}</T>{c[2]}</> : f}</T>; })}</View>;
/** Qué quiere decir cada letra de la fórmula, antes de usarla. */
const Letras = ({ l }: { l?: [string, string][] }) => l?.length ? <View testID="letras" style={{ marginTop: 16, borderTopWidth: 1, borderColor: C.linea }}>{l.map(([k, v]) => <View key={k} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 26, minWidth: 34, maxWidth: 110 }}>{k}</T><T style={{ flex: 1, fontSize: 18, lineHeight: 26 }}>{junta(v)}</T></View>)}</View> : null;
/** Un problema que se va resolviendo a toques: da tiempo de pensar el paso antes de verlo. La última cuenta la hace la persona: con solo ver pasos se pasaba a la práctica sin haber calculado nada. */
function Resolver({ x }: { x: Resuelto }) {
  // La pantalla baja lo que mide cada paso nuevo: así el botón se queda bajo el dedo y no detrás del pie.
  const vistos = useRef(new Set<number>()), [n, setN] = useState(0), [puso, setPuso] = useState<string | null>(null), ult = x.pasos.length - 1, cuenta = useMemo(() => partirCuenta(x.pasos[ult].e), [x]), pide = n === ult && n > 0 && cuenta, correr = useContext(Correr);
  return <View testID="resuelto" style={{ marginTop: 24 }}><H style={{ fontSize: 21, lineHeight: 27 }}>{tr('Resolvamos uno')}</H><T style={{ fontSize: 20, lineHeight: 28, marginTop: 6 }}>{junta(x.q)}</T>
    {x.pasos.slice(0, n).map((p, k) => <Entra key={k}><View testID={`resuelto-${k}`} onLayout={k === n - 1 ? (z) => { const h = z.nativeEvent.layout.height; if (!vistos.current.has(k)) { vistos.current.add(k); correr(h + 12); } } : undefined} style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}><T style={{ fontFamily: F.g, fontSize: 22, lineHeight: 27, width: 18, color: C.gris }}>{String(k + 1)}</T><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 20, lineHeight: 27 }}>{junta(p.e)}</T>{k === ult && puso ? <T testID="resuelto-dice" style={{ fontSize: 17, lineHeight: 24, fontFamily: F.m, color: puso === cuenta?.ok ? C.bien : C.mal }}>{puso === cuenta?.ok ? tr('¡Cabal!') : cuenta?.de[puso] ? tr('{x} sale de {c}. Aquí va la de arriba.', { x: puso, c: junta(cuenta.de[puso]) }) : tr('No era {x}. Revisá la cuenta de arriba.', { x: puso })}</T> : null}<T style={{ fontSize: 17, lineHeight: 24, color: C.gris }}>{junta(p.t)}</T></View></View></Entra>)}
    {pide ? <Entra key="pide"><T testID="te-toca" style={{ fontFamily: F.m, fontSize: 20, lineHeight: 27, marginTop: 16 }}>{tr('Te toca: ¿cuánto da el paso que sigue?')}</T><View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>{pide.op.map((o, k) => <Boton key={o} testID={`da-${k}`} tono="claro" style={{ flex: 1, paddingHorizontal: 4 }} texto={o} onPress={() => { sonar(o === pide.ok ? 'cabal' : 'paso'); setPuso(o); setN(n + 1); }} />)}</View></Entra> : n < x.pasos.length ? <Boton testID="otro-paso" tono="claro" style={{ marginTop: 14 }} texto={tr(n ? 'Ver el paso que sigue' : 'Ver el primer paso')} onPress={() => setN(n + 1)} /> : null}</View>;
}
export function PantallaTema({ x: { m, t, s }, cuantas: [n, repasos], salir, practicar, leida, pausa: suya }: { /** Tiene una práctica de este tema a medias. */ pausa: boolean; /** Ya la practicó: no hace falta llevarlo hasta abajo. */ leida: boolean; x: Tema; /** Cuántas son del tema y cuántas, de otros días, vienen al final. */ cuantas: [number, number]; salir: () => void; practicar: () => void }) {
  // El botón cambia de «Seguir leyendo» a «Practicar» en el mismo lugar: un toque doble no debe empezar la práctica.
  const toco = useRef(Date.now()), ya = () => { if (Date.now() - toco.current > 500) practicar(); }; useAtras(salir);
  return <Pantalla titulo={s === undefined ? tr(MATERIAS[m].nombre) : `${tr(MATERIAS[m].nombre)}: ${tr(MATERIAS[m].temas[t])}`} salir={salir} pie={({ fin, bajar }) => !fin && !leida && !suya ? <View style={{ flexDirection: 'row', gap: 8 }}><Boton testID="a-preguntas" tono="texto" style={{ flex: 1, paddingHorizontal: 4 }} texto={tr('Ir a las preguntas')} onPress={ya} /><Boton testID="leer-mas" style={{ flex: 1, paddingHorizontal: 4 }} texto={tr('Seguir leyendo')} onPress={() => { toco.current = Date.now(); bajar(); }} /></View> : !fin && leida && !suya ? <View style={{ flexDirection: 'row', gap: 8 }}><Boton testID="leer-mas" tono="texto" style={{ flex: 1, paddingHorizontal: 4 }} texto={tr('Seguir leyendo')} onPress={() => { toco.current = Date.now(); bajar(); }} /><Boton testID="practicar" style={{ flex: 1, paddingHorizontal: 4 }} texto={tr('Practicar')} onPress={ya} /></View> : <Boton testID="practicar" texto={tr(suya ? 'Seguir donde ibas' : 'Practicar')} detalle={suya ? undefined : tr(repasos ? '{n} preguntas y {r} de repaso' : '{n} preguntas', { r: repasos, n })} onPress={ya} />} banda={<H style={{ color: C.nube, fontSize: 36, lineHeight: 40, marginTop: 8 }}>{s === undefined ? tr(MATERIAS[m].temas[t]) : SUBTEMAS[m][t][s]}</H>}>
    <H style={{ fontSize: 21, lineHeight: 27, marginTop: 6 }}>{tr('Lo básico')}</H>
    {s === undefined ? CLAVES[m][t].map((c) => <T key={c} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}>{c}</T>)
      : <><Frases id="idea" texto={LECCIONES[m][t][s][0]} /><Formula k={`${m}-${t}-${s}`} /><Dibujo m={m} t={t} s={s} /><Letras l={RESUELTOS[`${m}-${t}-${s}`]?.letras} /><View style={{ marginTop: 18, paddingLeft: 14, borderLeftWidth: 3, borderColor: C.tinta }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 23, color: C.gris }}>{tr('Por ejemplo')}</T><Frases texto={LECCIONES[m][t][s][1]} /></View>{RESUELTOS[`${m}-${t}-${s}`] ? <Resolver x={RESUELTOS[`${m}-${t}-${s}`]} /> : null}{DETALLES[m][`${t}.${s}`] ? <View testID="detalles" style={{ marginTop: 22 }}><H style={{ fontSize: 21, lineHeight: 27 }}>{tr('Más sobre el tema')}</H>{DETALLES[m][`${t}.${s}`].map((d) => <T key={d} style={{ fontSize: 19, lineHeight: 27, paddingVertical: 11, borderBottomWidth: 1, borderColor: C.linea }}>{junta(d)}</T>)}</View> : null}</>}
  </Pantalla>;
}
/** Pide confirmar en el mismo lugar y baja la pantalla para que se vean los dos botones. */
function Borrar({ hacer }: { hacer: () => void }) {
  const [borra, setBorra] = useState(0), correr = useContext(Correr);
  // Los botones suben justo a donde tocó: un segundo toque no debe borrar todo.
  return borra ? <View onLayout={(z) => correr(z.nativeEvent.layout.height)}><T testID="borrar-aviso" style={{ marginTop: 10, fontFamily: F.m }}>{tr('Se borra todo lo que contestaste, tus notas y tus días. No se puede recuperar.')}</T><Boton testID="si-borrar" tono="texto" style={{ marginTop: 6 }} color={C.mal} texto={tr('Sí, borrar todo')} onPress={() => { if (Date.now() - borra > 1000) hacer(); }} /><Boton testID="no-borrar" tono="claro" style={{ marginTop: 10 }} texto={tr('Mejor no')} onPress={() => setBorra(0)} /></View> : <Boton testID="borrar" tono="texto" style={{ marginTop: 6 }} texto={tr('Borrar mi avance y empezar de cero')} onPress={() => setBorra(Date.now())} />;
}
export function Ajustes({ datos, cambiar, idioma, salir, avisos }: { datos: Datos; cambiar: Cambiar; idioma: Idioma; salir: () => void; avisos: (v: boolean) => void }) {
  const [sel, setSel] = useState({ carrera: datos.carrera, mats: datos.mats }), [otra, setOtra] = useState(!datos.carrera && datos.mats.length > 0); const tenia = useRef(datos.mats), foco = useRef(datos.foco).current, /* Está viendo la lista de carreras: la flecha la cierra sin cambiar nada. */ eligiendo = !sel.carrera && !otra && !sel.mats.length, atras = eligiendo ? () => { setSel({ carrera: datos.carrera, mats: datos.mats }); setOtra(!datos.carrera); } : salir; useAtras(atras); const S = ({ children }: { children: string }) => <H style={{ fontSize: 21, lineHeight: 27, marginTop: 26, marginBottom: 10 }}>{children}</H>;
  return <Pantalla titulo={tr('Ajustes')} salir={atras}>
    <H style={{ fontSize: 21, lineHeight: 27, marginBottom: 10 }}>{tr('Idioma')}</H><View style={e.filas}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Ficha key={i} testID={`idioma-${i}`} texto={IDIOMAS[i]} activa={idioma === i} onPress={() => cambiar({ idioma: i })} />)}</View><T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 8 }}>{tr('Las lecciones y las preguntas siempre salen en español, como la prueba.')}</T>
    <S>{tr('Tu carrera')}</S><Escoger ninguna={tr('Escogé al menos una. Mientras tanto quedan las que tenías.')} otra={otra} setOtra={setOtra} carrera={sel.carrera} mats={sel.mats} agregadas={datos.agregadas} onCambio={(carrera, elige, agregadas) => { setSel({ carrera, mats: elige }); if (elige.length && carrera !== datos.carrera) tenia.current = elige; /* Si las quita todas, se quedan las que tenía y no solo la última que tocó. */ const mats = elige.length || carrera !== datos.carrera ? elige : tenia.current; cambiar({ agregadas }); if (mats.length) cambiar((d) => { const y = { ...d, carrera, mats }, c = d.curso; return { carrera, mats, /* Quitarla y volver a marcarla deja todo como estaba. */ foco: mats.includes(foco.m as Materia) ? foco : { m: '' as const, n: 0 }, /* Lo que iba a medias de una prueba que quita se guarda por si la vuelve a marcar. */ ...(!c || vale(c, mats) ? c || !d.espera.length ? {} : sigueEspera(y) : sigueEspera({ ...y, espera: aMedias(c) ? [...d.espera, c] : d.espera })) }; }); }} />
    <S>{tr('¿Cuándo es tu prueba?')}</S><Meses valor={vigente(datos.prueba, new Date())} poner={(prueba) => cambiar({ prueba })} />
    {HAY_AVISOS ? <><S>{tr('Recordatorio diario, 7 p. m.')}</S><View style={e.filas}><Ficha testID="aviso-si" texto={tr('Sí')} activa={datos.avisos} onPress={() => avisos(true)} /><Ficha testID="aviso-no" texto={tr('No')} activa={!datos.avisos} onPress={() => avisos(false)} /></View></> : null}
    <S>{tr('Sonido')}</S><View style={e.filas}><Ficha testID="sonido-si" texto={tr('Sí')} activa={datos.sonido} onPress={() => cambiar({ sonido: true })} /><Ficha testID="sonido-no" texto={tr('No')} activa={!datos.sonido} onPress={() => cambiar({ sonido: false })} /></View>
    <S>{tr('Sobre Satis')}</S>
    <T>{tr('Satis es una app independiente. No es de la USAC ni del SUN, y no garantiza ningún resultado. Las {n} preguntas son originales y siguen los temas de las guías que publica el SUN.', { n: ITEMS.length.toLocaleString('en-US') })}</T>
    <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 10 }}>{tr('Íconos: Phosphor Icons, © 2023, licencia MIT. Letra: Barlow, licencia OFL. Curvas de nivel: d3-contour, licencia ISC.')}</T>
    <Boton testID="sun" tono="claro" style={{ marginTop: 12 }} texto={tr('Ir a la página oficial del SUN')} onPress={abrirSun} />{CORREO ? <Boton testID="reportar" tono="texto" style={{ marginTop: 6 }} texto={tr('Reportar un error en una pregunta')} onPress={() => { Linking.openURL(`mailto:${CORREO}?subject=${encodeURIComponent('Satis: error en una pregunta')}`).catch(() => {}); }} /> : null}
    <S>{tr('Tu avance')}</S><T>{tr('Se guarda solo en este teléfono. Satis no pide cuenta ni tus datos.')}</T>
    <Borrar hacer={() => cambiar({ ...INICIAL, idioma: datos.idioma, sonido: datos.sonido })} />
  </Pantalla>;
}
