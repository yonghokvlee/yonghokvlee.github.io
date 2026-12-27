import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { SUBTEMAS } from '../data/alcance.ts';
import { pasosDe } from '../data/pasos.ts';
import { LECCIONES } from '../data/lecciones.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Datos, EnCurso } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { porque } from '../logic/porque.ts';
import { TOPE_PASO } from '../logic/ritmo.ts';
import { DE_SUBTEMA, SUBTEMA } from '../logic/alcance.ts';
import { alaVista, avance, clave, CUANTAS, previos, primeroDe, type Paso, type Sugerido } from '../logic/camino.ts';
import { POR_ID } from '../data/banco.ts';
import { Cuadro, Fila, porQue } from './Inicio.tsx';
import { Figura } from '../Figura.tsx';
import { abrir, Hoja } from '../Pregunta.tsx';
import { Entra, Sendero } from '../movimiento.tsx';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { junta } from '../texto.ts';
import { Barra, Boton, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';

/** Lo que se guarda en vez de una opción al tocar «No sé»: cuenta como fallada, sin adivinar. */
const NO_SE = 4;
/** Menos de esto entre dos toques es un toque doble, no una respuesta. */
export const DOBLE = 450;
/** Todas las preguntas y, al final, una vuelta más a las que se fallaron. Solo una: repetirlas hasta atinarle enseñaba la respuesta y no el tema. Se guarda en cada paso: si entra una llamada, se sigue donde iba. */
export function Subida({ curso, otra, ya, guardar, responde, salir, terminar }: { curso: NonNullable<EnCurso>; /** La siguiente de la ubicación, según lo contestado. */ otra: () => string | undefined; /** Si ya la había fallado otro día. */ ya: (id: string) => boolean; guardar: (c: NonNullable<EnCurso>) => void; responde: (id: string, bien: boolean) => void; salir: () => void; terminar: (c: NonNullable<EnCurso>) => void }) {
  // Lo contestado se guarda al tocar: si sale antes de «Seguir», al volver ve su respuesta y no la pregunta otra vez.
  const elegida = curso.puso ?? -1, repaso = curso.i >= curso.ids.length, [pide, setPide] = useState(false), detalle = pide || !!curso.ayuda, id = repaso ? curso.fallas[0] : curso.ids[curso.i];
  const total = curso.diag ? CUANTAS : curso.ids.length, vuelta = repaso ? curso.fallas.length : 0, p = useMemo(() => abrir(id, curso.semilla + curso.i + (repaso ? 500 + vuelta : 0)), [id, curso.i, curso.semilla, repaso, vuelta]);
  // Tiempo de cada paso, con tope: si dejó el teléfono en la mesa no cuenta como lentitud.
  const inicio = useRef(Date.now()); useEffect(() => { inicio.current = Date.now(); }, [id, curso.i, vuelta]);
  // «Seguir» y «No sé» quedan en el mismo lugar: el segundo toque de un toque doble contestaba una pregunta que nadie había visto.
  const cambio = useRef(0), pronto = () => Date.now() - cambio.current < DOBLE;
  useAtras(salir);
  const nose = elegida === NO_SE, bien = elegida >= 0 && p.op[elegida] === p.ok, pasos = elegida >= 0 && !bien ? pasosDe(id, p.v) : [], mia = elegida >= 0 && !bien && !nose ? porque(p, p.op[elegida]) : '', van = bien && !repaso ? (curso.van ?? 0) + 1 : 0, arriba = (curso.bien + (curso.luego ?? 0) + (bien ? 1 : 0)) / curso.ids.length;
  // A la segunda, si no es de cuentas, la misma frase no alcanza: se le recuerda la idea del tema.
  const conPasos = detalle && pasos.length > 1, sub = SUBTEMA.get(id)?.split('-'), idea = sub ? LECCIONES[sub[0] as Paso['m']][+sub[1]][+sub[2]][0] : '';
  // Si solo falló la última, repetirla enseguida no sirve: la respuesta todavía está a la vista.
  const sola = !curso.fallas.length && curso.i === curso.ids.length - 1;
  const elegir = (i: number) => { if (pronto()) return; cambio.current = Date.now(); const b = p.op[i] === p.ok; /* A la segunda que no sale, la misma frase no ayuda: los pasos se abren solos. */ const ayuda = !b && !curso.diag && (repaso || ya(id)); sonar(b ? 'cabal' : 'paso'); if (!repaso) responde(id, b); guardar({ ...curso, puso: i, ayuda, seg: (curso.seg || 0) + Math.min(TOPE_PASO, (Date.now() - inicio.current) / 1000), malas: b || repaso ? curso.malas : [...(curso.malas ?? []), id] }); inicio.current = Date.now(); };
  const seguir = () => {
    if (pronto()) return; cambio.current = Date.now();
    const seg = (curso.seg || 0) + Math.min(TOPE_PASO, (Date.now() - inicio.current) / 1000); let c = curso;
    if (repaso) c = { ...curso, seg, puso: undefined, ayuda: undefined, fallas: curso.fallas.slice(1), luego: (curso.luego ?? 0) + (bien && (!curso.tema || curso.ids.indexOf(id) < curso.propias) ? 1 : 0) };
    else c = { ...curso, seg, puso: undefined, ayuda: undefined, i: curso.i + 1, bien: curso.bien + (bien ? 1 : 0), suyas: (curso.suyas ?? 0) + (bien && curso.i < curso.propias ? 1 : 0), fallas: bien || curso.diag || sola ? curso.fallas : [...curso.fallas, id], van };
    if (curso.diag) { const x = otra(); if (x) c = { ...c, ids: [...curso.ids, x] }; }
    setPide(false); guardar(c); if (c.i >= c.ids.length && !c.fallas.length) terminar(c);
  };
  return <Pantalla salir={salir} tinte={elegida < 0 ? undefined : bien ? C.bienF : nose ? '#EEF3F3' : C.malF} vista={elegida >= 0 ? 'fin' : `${curso.i}-${vuelta}`} cabeza={<View accessible accessibilityLabel={tr('{a} de {b}', { a: Math.min(curso.i + 1, total), b: total })}>{curso.diag ? <><T testID="diag" style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris, marginBottom: 6 }}>{`${tr(MATERIAS[curso.diag].nombre)}: ${tr('{a} de {b}', { a: Math.min(curso.i + 1, total), b: total })}`}</T><Barra v={(curso.i + (elegida >= 0 ? 1 : 0)) / total} alto={6} /></> : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Sendero v={arriba} /></View><T testID="cuantas-van" style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris }}>{repaso ? tr(vuelta === 1 ? 'Falta 1' : 'Faltan {n}', { n: vuelta }) : `${curso.i + 1}/${total}`}</T></View>}</View>}
    pie={({ fin, bajar }) => elegida >= 0 ? <><Entra ms={180}><View testID="explica" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10 }}>{nose ? null : <Icono d={bien ? I.si : I.x} color={bien ? C.bien : C.mal} />}<View style={{ flex: 1 }}>{conPasos ? <T style={{ fontSize: 16, lineHeight: 21, color: C.gris, marginBottom: 4 }}>{p.q}</T> : null}<T style={{ fontFamily: F.g, fontSize: 22, color: bien ? C.bien : nose ? C.tinta : C.mal }}>{tr(nose ? 'Es esta' : bien ? (repaso ? '¡Ahora sí!' : '¡Cabal!') : 'Esta no era')}{van >= 3 ? ` ${tr('¡{n} seguidas!', { n: van })}` : ''}</T>{conPasos ? pasos.map((x, k) => <View key={k} testID={`paso-${k}`} style={{ paddingVertical: 5 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{x.e}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{x.t}</T></View>) : <>{!bien && !nose && p.ok.length < 46 ? <T testID="era" style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{tr('La correcta: {x}', { x: p.ok })}</T> : null}<T style={{ fontSize: 18, lineHeight: 24 }}>{p.x}</T>{detalle && idea ? <T testID="idea-otra-vez" style={{ fontSize: 17, lineHeight: 23, marginTop: 6 }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 23 }}>{`${tr('La idea del tema')}: `}</T>{junta(idea)}</T> : mia ? <T testID="porque" style={{ fontSize: 17, lineHeight: 23, marginTop: 5 }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 23, color: C.mal }}>{`${tr('La que tocaste')}. `}</T>{mia}</T> : null}</>}{!bien && !curso.diag && !repaso && !detalle && !sola ? <T style={{ fontSize: 16, lineHeight: 21, color: C.gris, marginTop: 4 }}>{tr('Al final te vuelve a salir.')}</T> : null}</View></View></Entra>{pasos.length > 1 && !detalle ? <Boton testID="paso-a-paso" tono="claro" texto={tr('Ver paso a paso')} onPress={() => setPide(true)} /> : null}<Boton testID="seguir" texto={tr('Seguir')} onPress={seguir} /></> : fin ? <Boton testID="no-se" tono="claro" texto={tr('No sé')} onPress={() => elegir(NO_SE)} /> : <Boton testID="bajar" tono="claro" texto={tr('Bajar a las respuestas')} onPress={() => { cambio.current = Date.now(); bajar(); }} />}>
    <Hoja soloTema={!!curso.diag} key={`${id}-${curso.i}-${vuelta}`} p={p} elegida={elegida} onElegir={elegir} sello={repaso ? tr('Otra oportunidad')  : curso.tema && curso.i >= curso.propias ? tr('Repaso') : undefined} />
  </Pantalla>;
}

type Mala = { id: string; s: number; puso?: string; /** La dejó sin contestar. */ blanco?: boolean };
/** Una pregunta que no salió: lo que puso y por qué no era, la correcta y, si es de cuentas, sus pasos. */
function Fallada({ id, s, puso, blanco }: Mala) {
  const p = useMemo(() => abrir(id, s), [id, s]), pasos = useMemo(() => pasosDe(id, p.v), [id, p]), [ve, setVe] = useState(false), mia = puso ? porque(p, puso) : '';
  return <View style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: C.linea, gap: 4 }}>{p.l ? <T style={{ fontSize: 16, lineHeight: 22, color: C.gris }}>{p.l}</T> : null}<T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{p.q}</T>{p.f ? <Figura f={p.f} /> : null}
    {puso ? <T style={{ fontSize: 17, lineHeight: 23, color: C.mal }}>{tr('Pusiste: {x}', { x: puso })}</T> : blanco ? <T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr('En blanco')}</T> : null}{mia ? <T style={{ fontSize: 16, lineHeight: 22 }}>{mia}</T> : null}
    <T style={{ fontFamily: F.m, color: C.bien }}>{tr('La correcta: {x}', { x: p.ok })}</T><T style={{ fontSize: 16, lineHeight: 22 }}>{p.x}</T>
    {pasos.length > 1 ? ve ? pasos.map((x, k) => <View key={k} testID="paso-fallada" style={{ paddingVertical: 4 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24 }}>{x.e}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{x.t}</T></View>) : <Pressable testID="ver-pasos" accessibilityRole="button" onPress={() => setVe(true)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, textDecorationLine: 'underline' }}>{tr('Ver paso a paso')}</T></Pressable> : null}
  </View>;
}
/** Cuántas de un simulacro se vuelven a probar de una vez. */
const OTRA_VEZ = 10;
/** Las que no salieron. En el simulacro se pueden volver a contestar: leer la respuesta no es lo mismo que poder darla. */
export function Falladas({ l, titulo, probar }: { l: Mala[]; titulo: string; probar?: (ids: string[]) => void }) {
  return l.length ? <View testID="falladas" style={{ marginTop: 20 }}><H style={{ fontSize: 24, lineHeight: 29 }}>{titulo}</H>{probar ? <Boton testID="probar-falladas" tono="claro" style={{ marginTop: 10, marginBottom: 4 }} texto={l.length === 1 ? tr('Volver a contestarla') : l.length > OTRA_VEZ ? tr('Volver a contestar las primeras {n}', { n: OTRA_VEZ }) : tr('Volver a contestarlas ({n})', { n: l.length })} onPress={() => probar(l.slice(0, OTRA_VEZ).map((x) => x.id))} /> : null}{l.map((x, i) => <Fallada key={`${x.id}-${i}`} {...x} />)}</View> : null;
}
/** El final dice lo que pasó y nada más: cuántas, cómo quedó el tema y cuáles repasar. */
export function Resumen({ curso, mal, datos, sigue: [sigue, ...luego], aviso, compartir, listo, empezar, otra }: { otra: (x: Paso) => void; curso: NonNullable<EnCurso>; mal: Mala[]; datos: Datos; sigue: Sugerido[]; aviso: (() => void) | null; compartir: () => void; listo: () => void; empezar: (x: Paso) => void }) {
  useAtras(listo); useEffect(() => { sonar('fin'); }, []);
  const x = curso.tema, v = x ? alaVista(datos.mem, DE_SUBTEMA[x.m][x.t][x.s]) : 0, u = curso.diag, nombre = (y: Paso) => SUBTEMAS[y.m][y.t][y.s];
  const n = x ? curso.propias : curso.ids.length, b = x ? curso.suyas ?? 0 : curso.bien, extra = curso.ids.length - n, mismoDia = !!x && b === n && v < 2 && curso.ids.slice(0, n).some((id) => datos.mem[id]?.f === curso.dia), flojo = !!x && b < n / 2, nada = !!x && !DE_SUBTEMA[x.m][x.t][x.s].some((id) => datos.mem[id] && !datos.mem[id].e);
  // Si el tema no salió, leerlo otra vez puede no bastar: se ofrece el que va antes.
  const base = flojo ? previos(clave(x)).map((k) => { const [m, t, s] = k.split('-'); return { m: m as Paso['m'], t: +t, s: +s }; }).find((y) => alaVista(datos.mem, DE_SUBTEMA[y.m][y.t][y.s]) < 2) : undefined;
  // Canche sube hasta donde llegó de verdad: a la bandera, solo si salieron todas.
  const [llega, setLlega] = useState(0.03); useEffect(() => { const z = setTimeout(() => setLlega(Math.max(0.06, Math.min(1, (b + (curso.luego ?? 0)) / n))), 350); return () => clearTimeout(z); }, []);
  const cuadros = x ? avance(datos.mem, datos.hechos, x.m).flat() : [], vistos = cuadros.filter(Boolean).length, unidad = u && sigue ? curso.ids.filter((id) => POR_ID.get(id)?.t === (sigue.antes ?? sigue).t) : [], malas = unidad.filter((id) => !datos.mem[id]?.p).length;
  return <Pantalla pie={<>{flojo ? <Boton testID="de-nuevo" texto={tr('Leer la idea y probar otra vez')} onPress={() => otra(x)} /> : null}{sigue && !flojo ? <Boton testID="siguiente-tema" texto={curso.diag ? tr('Empezar') : tr('Seguir con otro tema')} detalle={nombre(sigue)} onPress={() => empezar(sigue)} /> : null}<View style={{ flexDirection: 'row' }}>{flojo && sigue ? <Boton testID="siguiente-tema" tono="texto" style={{ flex: 1 }} texto={tr('Otro tema')} onPress={() => empezar(sigue)} /> : curso.diag || b < n ? null : <Boton testID="compartir" tono="texto" style={{ flex: 1 }} texto={tr('Compartir')} onPress={compartir} />}<Boton testID="listo" tono="texto" style={{ flex: 1 }} texto={tr(curso.diag ? 'Ver todos los temas' : 'Listo')} onPress={listo} /></View></>}
    banda={curso.diag && sigue ? <><T testID="subio" style={{ color: C.nube, marginTop: 6 }}>{tr(datos.racha.hechos > 1 ? 'Para empezar {m}:' : 'Tu primer tema:', { m: tr(MATERIAS[sigue.m].nombre) })}</T><T testID="primer-tema" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 44, lineHeight: 48, color: C.nube }}>{nombre(sigue)}</T><T style={{ color: C.nube }}>{tr(MATERIAS[sigue.m].nombre)}. {tr(MATERIAS[sigue.m].temas[sigue.t])}</T></>
      : <><View style={{ marginTop: 26, marginBottom: 6 }}><Sendero v={llega} oscuro /></View>{x ? <T style={{ fontFamily: F.m, color: C.nube, marginTop: 6 }}>{nombre(x)}</T> : null}<T testID="subio" style={{ fontFamily: F.g, fontSize: 72, lineHeight: 78, color: b === n && !u ? C.maiz : C.nube }}>{tr('{a} de {b}', { a: b, b: n })}</T><T style={{ color: C.nube }}>{`${x && !b && !curso.luego ? tr('Este costó. Leelo otra vez con calma: volver a fallar aquí no te quita nada.') : b === n && !u ? tr(x && extra ? 'Te salieron todas las del tema.' : 'Te salieron todas.') : tr(mismoDia ? 'esta vez' : 'a la primera')}${curso.luego ? `, ${tr(curso.luego === 1 ? 'y 1 más en la otra oportunidad' : 'y {n} más en la otra oportunidad', { n: curso.luego })}` : ''}${x && extra ? `. ${tr('Repasos: {a} de {b}', { a: curso.bien - b, b: extra })}` : ''}`.replace('.. ', '. ')}</T></>}>
    {u ? <><T style={{ marginTop: 12 }}>{tr(malas === 1 && unidad.length > 1 ? sigue?.antes ? 'En {u} no te salió 1 de {b}. Empezamos por la base: sin esto, lo demás cuesta más.' : 'En {u} no te salió 1 de {b}. Empezamos por ahí.' : malas === 1 ? sigue?.antes ? 'No te salió la pregunta de {u}. Empezamos por la base: sin esto, lo demás cuesta más.' : 'No te salió la pregunta de {u}. Empezamos por ahí.' : malas ? sigue?.antes ? 'En {u} no te salieron {a} de {b}. Empezamos por la base: sin esto, lo demás cuesta más.' : 'En {u} no te salieron {a} de {b}. Empezamos por ahí.' : b === n ? 'No fallaste ninguna. Empezamos por un tema que todavía no viste.' : 'Es un tema que todavía no viste.', { a: malas, b: unidad.length, u: sigue ? tr(MATERIAS[u].temas[(sigue.antes ?? sigue).t]) : '' })}</T>
      {datos.foco.m && datos.foco.m !== u ? <T testID="sigue-otra" style={{ marginTop: 10 }}>{tr('Ya estás con {m}: seguimos con eso y luego viene esta. Si querés empezar esta ya, tocá el botón.', { m: tr(MATERIAS[datos.foco.m].nombre) })}</T> : null}
      {luego.length ? <View style={{ marginTop: 18 }}><T style={{ fontFamily: F.m, paddingBottom: 6, borderBottomWidth: 1, borderColor: C.linea }}>{tr('Luego siguen estos:')}</T>{luego.map((y, k) => <Fila key={k} id={`otro-${k}`} t={nombre(y)} s={`${tr(MATERIAS[u].temas[y.t])}. ${porQue(datos, y)}`} tocar={() => empezar(y)} />)}{curso.ids.filter((id) => datos.mem[id]?.e).length > luego.length + 1 ? <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 8 }}>{tr('Lo demás que no te salió viene después.')}</T> : null}</View> : null}
      <H style={{ fontSize: 24, lineHeight: 29, marginTop: 22, marginBottom: 6 }}>{tr('Así te fue: {a} de {b}', { a: b, b: n })}</H>
      <T style={{ fontSize: 17, lineHeight: 23, color: C.gris, marginBottom: 10 }}>{tr('Con {n} preguntas no se ve todo. ¿Te cuesta otra cosa? Tocala y empezamos por ahí.', { n })}</T>
      <View style={{ borderTopWidth: 1, borderColor: C.linea }}>{MATERIAS[u].temas.map((t, k) => { const l = curso.ids.filter((id) => POR_ID.get(id)?.t === k); return <Pressable key={k} testID={`unidad-${k}`} accessibilityRole="button" onPress={() => empezar(primeroDe(datos.mem, u, k, datos.hechos))} style={({ pressed }) => ({ flexDirection: 'row', minHeight: 50, alignItems: 'center', borderBottomWidth: 1, borderColor: C.linea, gap: 6, opacity: pressed ? 0.6 : 1 })}><T style={{ flex: 1, fontSize: 18, lineHeight: 24 }}>{tr(t)}</T>{l.map((id) => { const f = !datos.mem[id]?.p; return <View key={id} accessible accessibilityLabel={tr(f ? 'no salió' : 'acertada')}><Icono d={f ? I.x : I.si} color={f ? C.mal : C.bien} tam={20} /></View>; })}<View style={{ width: 24, alignItems: 'flex-end' }}><Icono d={I.sigue} color={C.gris} tam={16} /></View></Pressable>; })}</View></> : null}
    {x ? <View testID="como-quedo" style={{ marginTop: 16, flexDirection: 'row', gap: 14, alignItems: 'center' }}><Cuadro v={v} nuevo tam={34} /><View style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 24, lineHeight: 28 }}>{tr(mismoDia ? 'Hoy ya te salieron' : v === 2 ? 'Tema practicado' : nada ? 'Este tema todavía cuesta' : 'Tema visto')}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr(mismoDia ? 'Otro día te las preguntamos de nuevo. Si las acertás, queda como practicado.' : v === 2 ? 'Ya te salieron las preguntas de este tema. Vuelven de repaso otro día.' : b === n ? 'Te lo preguntamos otro día. Si lo acertás, queda como practicado.' : 'En unos días te volvemos a preguntar lo que no te salió. Si lo acertás, el tema queda como practicado.')}</T></View></View> : null}
    {base ? <View style={{ marginTop: 16, borderTopWidth: 1, borderColor: C.linea }}><Fila id="base" t={nombre(base)} s={tr('Va antes de este tema. Si te falta, empezá por aquí.')} tocar={() => empezar(base)} /></View> : null}
    {x ? <View testID="avance" style={{ marginTop: 22 }}><T style={{ fontFamily: F.m, fontSize: 18, lineHeight: 24, marginBottom: 9 }}>{`${tr(MATERIAS[x.m].nombre)}: ${tr('{a} de {b} temas vistos', { a: vistos, b: cuadros.length })}`}</T><Barra v={cuadros.filter((k) => k === 2).length / cuadros.length} casi={vistos / cuadros.length} color="#0F7A74" /></View> : null}
    {curso.diag ? null : <Falladas l={mal} titulo={tr(x && b === n ? 'De los repasos, volvé a leer' : mal.length === 1 ? 'Volvé a leer esta' : 'Volvé a leer estas')} />}
    {aviso ? <Boton testID="avisar" tono="claro" style={{ marginTop: 18 }} texto={tr('Recordame mañana a las 7 p. m.')} onPress={aviso} /> : null}
  </Pantalla>;
}
