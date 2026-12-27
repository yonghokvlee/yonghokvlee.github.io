import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CARRERAS, MATERIAS, ORDEN } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { IDIOMAS, idiomaActual, tr, type Idioma } from '../idioma.ts';
import { CUANTAS } from '../logic/camino.ts';
import { minutos } from '../logic/ritmo.ts';
import { andar } from '../movimiento.tsx';
import { sonar } from '../sonido.ts';
import { abrirSun, C, F } from '../tema.ts';
import { Boton, e, Ficha, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';
import { Volcan } from '../Volcan.tsx';

const Renglon = ({ id, texto, tocar }: { id: string; texto: string; tocar: () => void }) => <Pressable testID={id} accessibilityRole="button" accessibilityLabel={texto} onPress={tocar} style={({ pressed }) => [e.renglon, { minHeight: 56, paddingVertical: 8 }, pressed && { backgroundColor: '#EEF3F3' }]}><T style={{ flex: 1, fontFamily: F.m, fontSize: 20, lineHeight: 25 }}>{texto}</T><Icono d={I.sigue} color={C.gris} tam={18} /></Pressable>;
export function Escoger({ carrera, mats, agregadas, onCambio, otra, setOtra }: { agregadas: Materia[]; /** «Mi carrera no está aquí»: escoge las pruebas a mano. */ otra: boolean; setOtra: (x: boolean) => void; carrera: string; mats: Materia[]; onCambio: (c: string, m: Materia[], agregadas: Materia[]) => void }) {
  // Primero una sola pregunta: la carrera. Las pruebas aparecen cuando ya hay algo que mostrar.
  // Las que agregó a mano se quedan al cambiar de carrera.
  const escoge = (n: string, m: Materia[]) => onCambio(n, ORDEN.filter((x) => m.includes(x) || agregadas.includes(x)), agregadas), suelta = () => onCambio('', [], agregadas);
  const pruebas = otra || !!carrera || mats.length > 0, pide = CARRERAS.find(([n]) => n === carrera)?.[1], tal = !!pide && pide.length === mats.length && pide.every((m) => mats.includes(m));
  const marca = (m: Materia) => (mats.includes(m) ? onCambio(carrera, mats.filter((x) => x !== m), agregadas.filter((x) => x !== m)) : onCambio(carrera, ORDEN.filter((x) => x === m || mats.includes(x)), pide?.includes(m) ? agregadas : [...agregadas, m])), suyas = pide ? mats.filter((m) => !pide.includes(m)) : [];
  return <View>
    {otra ? null : <View style={{ borderTopWidth: 1, borderColor: C.linea }}>{CARRERAS.filter(([n]) => !carrera || n === carrera).sort((a, b) => tr(a[0]).localeCompare(tr(b[0]))).map(([n, m]) => <Pressable key={n} testID={`carrera-${n}`} accessibilityRole="button" accessibilityLabel={tr(n)} accessibilityState={{ selected: carrera === n }} onPress={() => (carrera === n ? suelta() : escoge(n, m))} style={({ pressed }) => [e.renglon, { minHeight: 52, paddingVertical: 8 }, pressed && { backgroundColor: '#EEF3F3' }]}>
      <T style={{ flex: 1, fontFamily: F.m, fontSize: 18, lineHeight: 23 }}>{tr(n)}</T><Icono d={carrera === n ? I.si : I.sigue} color={C.gris} tam={18} /></Pressable>)}</View>}
    {pruebas ? <><T style={{ marginTop: otra ? 0 : 18, marginBottom: 8 }}>{tr(otra ? 'Marcamos Lenguaje y Matemática, que son las que más carreras piden. Cambialas si te piden otras.' : 'Tus pruebas:')}</T>
      <View style={e.filas}>{ORDEN.map((m) => <Ficha key={m} testID={`mat-${m}`} texto={tr(MATERIAS[m].nombre)} activa={mats.includes(m)} onPress={() => marca(m)} />)}</View>
      {carrera === 'Ingeniería' || carrera === 'Medicina' ? <T testID="nota-carrera" style={{ fontSize: 17, lineHeight: 23, fontFamily: F.m, marginTop: 12 }}>{tr(carrera === 'Medicina' ? 'Medicina no pide Biología en las básicas: entra en su prueba específica.' : mats.includes('mat') ? 'En Ingeniería, Matemática no va en las básicas, sino en la prueba específica.' : 'Matemática no va en las básicas de Ingeniería, sino en su prueba específica. Si la querés practicar, tocala.')}</T> : null}
      {suyas.length ? <T testID="agregadas" style={{ fontSize: 17, lineHeight: 23, marginTop: 12 }}>{tr('Tu carrera no la pide, la agregaste vos: {x}.', { x: suyas.map((m) => tr(MATERIAS[m].nombre)).join(', ') })}</T> : null}
      <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 12 }}>{tal ? `${tr(mats.length < 5 ? 'Son las que pide tu carrera. Si te piden otra, tocala.' : 'Son las que pide tu carrera.')} ` : ''}{tr('Datos del ciclo 2027, Campus Central. Confirmalos en sun.usac.edu.gt.')}</T>{otra ? <Boton testID="sun-carreras" tono="texto" style={{ marginTop: 6 }} texto={tr('Ver qué pide cada carrera en la página del SUN')} onPress={abrirSun} /> : null}</> : null}
    <Boton testID="otra-carrera" tono="texto" style={{ marginTop: 10 }} texto={tr(otra ? 'Ver las carreras' : carrera ? 'Cambiar de carrera' : 'No está mi carrera o todavía no sé')} onPress={() => { if (carrera) suelta(); else { setOtra(!otra); if (!otra) onCambio('', ['len', 'mat'], []); } }} />
  </View>;
}
const Idiomas = ({ idioma, poner }: { idioma: Idioma; poner: (i: Idioma) => void }) => <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center' }}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Pressable key={i} testID={`idioma-${i}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[i]} accessibilityState={{ selected: i === idioma }} onPress={() => poner(i)} style={{ minHeight: 44, minWidth: 84, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderColor: i === idioma ? C.maiz : 'transparent' }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, color: C.nube }}>{IDIOMAS[i]}</T></Pressable>)}</View>;
/** Siete en números mayas: dos puntos sobre una barra. */
const Siete = () => <View accessible accessibilityRole="image" accessibilityLabel={tr('Dos puntos sobre una barra')} style={{ alignItems: 'center', gap: 7 }}><View style={{ flexDirection: 'row', gap: 16 }}>{[0, 1].map((k) => <View key={k} style={{ width: 17, height: 17, borderRadius: 9, backgroundColor: C.nube }} />)}</View><View style={{ width: 88, height: 15, borderRadius: 5, backgroundColor: C.nube }} /></View>;
/** Presentación en dos vistas, solo la primera vez (ronda 36). 0: qué es la app. 1: cómo se usa, jugando una pregunta. Un número maya se entiende sin leer, viene en la prueba y es de aquí. */
function Portada({ idioma, ponerIdioma, vista, seguir, saltar }: { idioma: Idioma; ponerIdioma: (i: Idioma) => void; vista: 0 | 1; seguir: () => void; saltar: () => void }) {
  const { width, height } = useWindowDimensions(), m = useSafeAreaInsets(), [v, setV] = useState(0), [r, setR] = useState(-1), bien = vista === 1 && r === 7, desde = useRef(0);
  // Canche entra caminando y, con el acierto, sube.
  const meta = bien ? 0.62 : 0.14; useEffect(() => andar(desde.current, meta, bien ? 1300 : 900, (x) => { desde.current = x; setV(x); }), [meta]);
  const alto = Math.max(190, height * (height > 760 ? 0.52 : vista ? 0.45 : 0.34)), titulo = { color: C.nube, fontSize: width < 390 ? 36 : 40, lineHeight: width < 390 ? 40 : 44, marginTop: 16 }, elegir = (n: number) => { setR(n); sonar(n === 7 ? 'cabal' : 'paso'); };
  return <View style={{ flex: 1, backgroundColor: C.noche }}><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
    <View style={{ paddingTop: m.top + 6, paddingHorizontal: 20, alignItems: 'center' }}>{vista ? null : <Idiomas idioma={idioma} poner={ponerIdioma} />}<View style={e.ancho}>{vista ? <H style={[titulo, { fontSize: width < 390 ? 30 : 34, lineHeight: width < 390 ? 35 : 39 }]}>{tr('Contestás unas preguntas\ny te decimos por dónde empezar.')}</H> : <><H style={titulo}>{tr('Practicá para la prueba\nde la USAC,\nen ratos de 5 minutos')}</H><T style={{ marginTop: 6, fontSize: 16, lineHeight: 22, color: '#DCE8E6' }}>{tr('App independiente, no oficial')}{idiomaActual() === 'es' ? '' : `. ${tr('Lecciones y preguntas en español, como la prueba.')}`}</T></>}</View></View>
    <View style={{ flex: 1, minHeight: alto * 0.72, justifyContent: 'flex-end', alignItems: 'center', overflow: 'hidden' }}><Volcan mat="len" v={v} ancho={Math.max(width, 360)} alto={alto} /></View>
    <View style={{ backgroundColor: C.pino, marginTop: -1, paddingHorizontal: 20, paddingTop: 2, paddingBottom: Math.max(m.bottom, 8), alignItems: 'center' }}><View style={[e.ancho, { gap: 14 }]}>
      {vista ? <><View style={{ flexDirection: 'row', alignItems: 'center', gap: 20, minHeight: 81 }}><Siete /><T testID="pregunta-maya" accessibilityRole="header" style={{ flex: 1, fontFamily: F.m, fontSize: 21, lineHeight: 27, minHeight: 81, color: C.nube }}>{tr(bien ? '¡Cabal! La barra vale 5 y cada punto, 1.' : r >= 0 ? 'La barra vale 5 y cada punto, 1. Probá otra vez.' : 'Probá: ¿qué número maya es?')}</T></View>
      {bien ? <Boton testID="a-carrera" texto={tr('Escoger mi carrera')} onPress={seguir} /> : <View style={{ flexDirection: 'row', gap: 10 }}>{[3, 7, 11].map((n) => <Boton key={n} testID={`maya-${n}`} style={{ flex: 1, opacity: r === n ? 0.45 : 1 }} texto={String(n)} onPress={() => elegir(n)} />)}</View>}</> : <><T style={{ fontFamily: F.m, fontSize: 21, lineHeight: 27, minHeight: 56, color: C.nube }}>{tr('Un tema a la vez, explicado y con preguntas. Gratis y sin internet.')}</T><Boton testID="ver-como" texto={tr('Empezar')} onPress={seguir} /></>}
      <Pressable testID="saltar" accessibilityRole="button" disabled={bien} onPress={saltar} style={{ minHeight: 44, marginTop: -8, alignItems: 'center', justifyContent: 'center', opacity: bien ? 0 : 1 }}><T style={{ fontSize: 17, lineHeight: 22, color: '#DCE8E6' }}>{tr('Ir directo a escoger carrera')}</T></Pressable>
    </View></View>
  </ScrollView></View>;
}
/** Al escoger la carrera se ven sus pruebas y para qué son las primeras preguntas, antes de empezar. */
export function Bienvenida({ guardada, escoger, empezar, idioma, ponerIdioma, vista, verla }: { /** Lo que ya había marcado, si cerró antes de empezar. */ guardada: { carrera: string; mats: Materia[]; agregadas: Materia[] }; escoger: (carrera: string, mats: Materia[], agregadas: Materia[]) => void; /** Ya se le presentó la app: abre en las carreras. */ vista: boolean; verla: () => void; idioma: Idioma; ponerIdioma: (i: Idioma) => void; /** `m`: la prueba con la que empieza. */ empezar: (carrera: string, mats: Materia[], m: Materia) => void }) {
  const { carrera: c, mats: m } = guardada, [paso, setPaso] = useState<0 | 1 | 2>(vista ? 2 : 0), [cual, setCual] = useState(false), [otra, setOtra] = useState(!c && m.length > 0), [maya, setMaya] = useState(false), ir = (x: 1 | 2) => { verla(); setPaso(x); };
  // La flecha de la pantalla y el botón del teléfono hacen lo mismo: un paso atrás.
  const atras = paso === 1 ? () => setPaso(0) : paso === 0 ? undefined : cual ? () => setCual(false) : c ? () => escoger('', [], guardada.agregadas) : otra ? () => { setOtra(false); escoger('', [], []); } : () => setPaso(maya ? 1 : 0); useAtras(atras);
  if (paso < 2) return <Portada idioma={idioma} ponerIdioma={ponerIdioma} vista={paso ? 1 : 0} seguir={() => { setMaya(paso === 1); ir(paso ? 2 : 1); }} saltar={() => { setMaya(paso === 1); ir(2); }} />;
  const cuanto = tr('{n} preguntas, unos {m} minutos', { n: CUANTAS, m: minutos(CUANTAS) });
  // Una prueba a la vez: con 12 preguntas repartidas entre cuatro no se encuentra nada.
  if (cual) return <Pantalla vista="cual" salir={atras} titulo=" " banda={<H style={{ color: C.nube, fontSize: 36, lineHeight: 40 }}>{tr('¿Cuál se te hace más difícil?')}</H>}>
    <T style={{ marginTop: 6, marginBottom: 14 }}>{tr('Empezamos por esa. Las otras las podés ver cuando querás.')} {cuanto}. {tr('Si no sabés una, tocá «No sé».')}{idiomaActual() === 'es' ? '' : ` ${tr('Las lecciones y las preguntas siempre salen en español, como la prueba.')}`}</T>
    <View style={{ borderTopWidth: 1, borderColor: C.linea }}>{m.map((x) => <Renglon key={x} id={`dificil-${x}`} texto={tr(MATERIAS[x].nombre)} tocar={() => empezar(c, m, x)} />)}<Renglon id="dificil-no-se" texto={tr('No sé: empezar por {x}', { x: tr(MATERIAS[m.includes('mat') ? 'mat' : m[0]].nombre) })} tocar={() => empezar(c, m, m.includes('mat') ? 'mat' : m[0])} /></View>
  </Pantalla>;
  const una = m.length === 1;
  return <Pantalla vista={c || `${otra}-${m.length > 0}`} salir={atras} titulo=" " banda={<H style={{ color: C.nube, fontSize: 36, lineHeight: 40 }}>{c ? tr('Tus pruebas básicas') : tr(otra ? '¿Qué pruebas te piden?' : '¿Qué querés estudiar en la USAC?')}</H>} pie={c || m.length ? <><T testID="que-sigue" style={{ fontSize: 17, lineHeight: 23 }}>{tr(!m.length ? 'Escogé al menos una prueba.' : una ? 'Primero, {n} preguntas para saber por dónde empezar. Si no sabés una, tocá «No sé».' : 'Vamos de una en una, para no enredarnos.', { n: CUANTAS })}</T>{m.length ? <Boton testID="empezar" texto={tr(una ? 'Empezar' : 'Seguir')} detalle={una ? cuanto : undefined} onPress={() => (una ? empezar(c, m, m[0]) : setCual(true))} /> : null}</> : null}>
    <Escoger otra={otra} setOtra={(x) => { setOtra(x); if (!x) escoger('', [], []); }} agregadas={guardada.agregadas} carrera={c} mats={m} onCambio={escoger} />
  </Pantalla>;
}
