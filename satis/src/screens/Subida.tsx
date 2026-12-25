import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { SUBTEMAS } from '../data/alcance.ts';
import { pasosDe } from '../data/pasos.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Datos, EnCurso } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { TOPE_PASO } from '../logic/ritmo.ts';
import { DE_SUBTEMA, estado } from '../logic/alcance.ts';
import { aLaPrimera, type Paso } from '../logic/camino.ts';
import { Cuadro } from './Inicio.tsx';
import { abrir, Hoja } from '../Pregunta.tsx';
import { Sendero } from '../movimiento.tsx';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';

/** Lo que se guarda en vez de una opción al tocar «No sé»: cuenta como fallada, sin adivinar. */
const NO_SE = 4;
/** Todas las preguntas y, al final, una vuelta más a las que se fallaron. Solo una: repetirlas hasta atinarle enseñaba la respuesta y no el tema. Se guarda en cada paso: si entra una llamada, se sigue donde iba. */
export function Subida({ curso, guardar, responde, salir, terminar }: { curso: NonNullable<EnCurso>; guardar: (c: NonNullable<EnCurso>) => void; responde: (id: string, bien: boolean) => void; salir: () => void; terminar: (c: NonNullable<EnCurso>) => void }) {
  const [elegida, setE] = useState(-1), [detalle, setDetalle] = useState(false), repaso = curso.i >= curso.ids.length, id = repaso ? curso.fallas[0] : curso.ids[curso.i];
  const vuelta = useRef(0), p = useMemo(() => abrir(id, curso.semilla + curso.i + (repaso ? 500 + vuelta.current : 0)), [id, curso.i, curso.semilla, repaso, vuelta.current]);
  // Tiempo de cada paso, con tope: si dejó el teléfono en la mesa no cuenta como lentitud.
  const inicio = useRef(Date.now()); useEffect(() => { inicio.current = Date.now(); }, [id, curso.i, vuelta.current]);
  useAtras(salir);
  const nose = elegida === NO_SE, bien = elegida >= 0 && p.op[elegida] === p.ok, pasos = elegida >= 0 && !bien ? pasosDe(id, p.v) : [], van = bien && !repaso ? (curso.van ?? 0) + 1 : 0, arriba = (curso.i - (repaso ? curso.fallas.length : 0) + (bien ? 1 : 0) - (repaso ? 0 : curso.fallas.length)) / curso.ids.length;
  const elegir = (i: number) => { setE(i); const b = p.op[i] === p.ok; sonar(b ? 'cabal' : 'paso'); if (!repaso) responde(id, b); };
  const seguir = () => {
    const seg = (curso.seg || 0) + Math.min(TOPE_PASO, (Date.now() - inicio.current) / 1000); let c = curso;
    if (repaso) { vuelta.current++; c = { ...curso, seg, fallas: curso.fallas.slice(1) }; }
    else c = { ...curso, seg, i: curso.i + 1, bien: curso.bien + (bien ? 1 : 0), suyas: (curso.suyas ?? 0) + (bien && curso.i < curso.propias ? 1 : 0), fallas: bien || curso.diag ? curso.fallas : [...curso.fallas, id], van };
    setE(-1); setDetalle(false); guardar(c); if (c.i >= c.ids.length && !c.fallas.length) terminar(c);
  };
  return <Pantalla salir={salir} vista={elegida >= 0 ? 'fin' : `${curso.i}-${vuelta.current}`} cabeza={<View accessible accessibilityLabel={tr('{a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}>{curso.diag ? <><T testID="diag" style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris, marginBottom: 6 }}>{tr('Para escoger tu primer tema: {a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}</T><Barra v={(curso.i + (elegida >= 0 ? 1 : 0)) / curso.ids.length} alto={6} /></> : <Sendero v={arriba} />}</View>}
    pie={elegida >= 0 ? <><View testID="explica" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10 }}><Icono d={bien || nose ? I.si : I.x} color={bien || nose ? C.bien : C.mal} /><View style={{ flex: 1 }}>{detalle ? <T style={{ fontSize: 16, lineHeight: 21, color: C.gris, marginBottom: 4 }}>{p.q}</T> : null}<T style={{ fontFamily: F.g, fontSize: 22, color: bien || nose ? C.bien : C.mal }}>{tr(nose ? 'Es esta' : bien ? (repaso ? '¡Ahora sí!' : '¡Cabal!') : curso.diag || repaso ? 'Esta no era' : 'Esta no era. Al final te vuelve a salir.')}{van >= 3 ? ` ${tr('¡{n} seguidas!', { n: van })}` : ''}</T>{detalle ? pasos.map((x, k) => <View key={k} testID={`paso-${k}`} style={{ paddingVertical: 5 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{x.e}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{x.t}</T></View>) : <T style={{ fontSize: 17, lineHeight: 23 }}>{p.x}</T>}</View></View>{pasos.length > 1 && !detalle ? <Boton testID="paso-a-paso" tono="claro" texto={tr('Ver paso a paso')} onPress={() => setDetalle(true)} /> : null}<Boton testID="seguir" texto={tr('Seguir')} onPress={seguir} /></> : <Boton testID="no-se" tono="claro" texto={tr('No sé')} onPress={() => elegir(NO_SE)} />}>
    <Hoja key={`${id}-${curso.i}-${vuelta.current}`} p={p} elegida={elegida} onElegir={elegir} sello={repaso ? tr('Otra oportunidad') : curso.tema && curso.i >= curso.propias ? tr('Repaso') : undefined} />
  </Pantalla>;
}

/** Las que no salieron, con su respuesta. */
export function Falladas({ l, titulo }: { l: { id: string; s: number; puso?: string }[]; titulo: string }) {
  return l.length ? <View testID="falladas" style={{ marginTop: 20 }}><H style={{ fontSize: 24, lineHeight: 29 }}>{titulo}</H>{l.map(({ id, s, puso }, i) => { const p = abrir(id, s); return <View key={i} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea, gap: 3 }}>{p.l ? <T style={{ fontSize: 16, lineHeight: 22, color: C.gris }}>{p.l}</T> : null}<T style={{ fontSize: 18, lineHeight: 24 }}>{p.q}</T>{puso ? <T style={{ fontSize: 17, lineHeight: 23, color: C.mal }}>{tr('Pusiste: {x}', { x: puso })}</T> : null}<T style={{ fontFamily: F.m, color: C.bien }}>{p.ok}</T><T style={{ fontSize: 16, lineHeight: 22, color: C.gris }}>{p.x}</T></View>; })}</View> : null;
}
/** El final dice lo que pasó y nada más: cuántas, cómo quedó el tema y cuáles repasar. */
export function Resumen({ curso, mal, datos, sigue, aviso, compartir, listo, empezar, otra }: { otra: (x: Paso) => void; curso: NonNullable<EnCurso>; mal: { id: string; s: number }[]; datos: Datos; sigue: Paso | undefined; aviso: (() => void) | null; compartir: () => void; listo: () => void; empezar: (x: Paso) => void }) {
  useAtras(listo); useEffect(() => { sonar('fin'); }, []);
  const x = curso.tema, v = x ? estado(datos.mem, DE_SUBTEMA[x.m][x.t][x.s]) : 0, pr = aLaPrimera(datos.mem, datos.mats), nombre = (y: Paso) => SUBTEMAS[y.m][y.t][y.s];
  const n = x ? curso.propias : curso.ids.length, b = x ? curso.suyas ?? 0 : curso.bien, extra = curso.ids.length - n, mismoDia = !!x && b === n && v < 2 && curso.ids.slice(0, n).some((id) => datos.mem[id]?.f === curso.dia), flojo = !!x && b < n / 2, nada = !!x && !DE_SUBTEMA[x.m][x.t][x.s].some((id) => datos.mem[id] && !datos.mem[id].e);
  return <Pantalla pie={<>{flojo ? <Boton testID="de-nuevo" texto={tr('Leer la idea y probar otra vez')} onPress={() => otra(x)} /> : null}{sigue ? <Boton testID="siguiente-tema" tono={flojo ? 'claro' : undefined} texto={curso.diag ? tr('Empezar') : tr('Seguir con otro tema')} detalle={nombre(sigue)} onPress={() => empezar(sigue)} /> : null}<View style={{ flexDirection: 'row' }}>{curso.diag ? null : <Boton testID="compartir" tono="texto" style={{ flex: 1 }} texto={tr('Compartir')} onPress={compartir} />}<Boton testID="listo" tono="texto" style={{ flex: 1 }} texto={tr(curso.diag ? 'Ver todos los temas' : 'Listo')} onPress={listo} /></View></>}
    banda={curso.diag && sigue ? <><T testID="subio" style={{ color: C.nube, marginTop: 6 }}>{tr('Tu primer tema:')}</T><T testID="primer-tema" accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 44, lineHeight: 48, color: C.nube }}>{nombre(sigue)}</T><T style={{ color: C.nube }}>{tr(MATERIAS[sigue.m].nombre)}</T></>
      : <>{x ? <T style={{ fontFamily: F.m, color: C.nube, marginTop: 6 }}>{nombre(x)}</T> : null}<T testID="subio" style={{ fontFamily: F.g, fontSize: 72, lineHeight: 78, color: C.nube }}>{tr('{a} de {b}', { a: b, b: n })}</T><T style={{ color: C.nube }}>{tr(mismoDia ? 'esta vez' : 'a la primera')}{x && extra ? `. ${tr('Repasos: {a} de {b}', { a: curso.bien - b, b: extra })}` : ''}</T></>}>
    {curso.diag ? <><T style={{ marginTop: 12, marginBottom: 12 }}>{tr('Lo escogimos por lo que fallaste y por lo que más pesa en las guías. Así te fue:')}</T>
      {datos.mats.map((m) => <View key={m} style={{ flexDirection: 'row', minHeight: 44, alignItems: 'center', borderTopWidth: 1, borderColor: C.linea }}><T style={{ flex: 1 }}>{tr(MATERIAS[m].nombre)}</T><T style={{ fontFamily: F.m }}>{tr('{a} de {b}', { a: pr[m].bien, b: pr[m].n })}</T></View>)}
      <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 10 }}>{tr('Son pocas para saber tu nota. Para eso está el simulacro.')}</T></> : null}
    {x ? <View testID="como-quedo" style={{ marginTop: 16, flexDirection: 'row', gap: 14, alignItems: 'center' }}><Cuadro v={v} nuevo tam={34} /><View style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 24, lineHeight: 28 }}>{tr(mismoDia ? 'Hoy ya te salieron' : v === 2 ? 'Tema practicado' : nada ? 'Este tema todavía no sale' : 'Tema empezado')}</T><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{tr(mismoDia ? 'Otro día te las preguntamos de nuevo. Si las acertás, queda como practicado.' : v === 2 ? 'Ya te salieron 3 preguntas distintas. Vuelven de repaso otro día.' : b === n ? 'Queda como practicado cuando te salgan 3 preguntas distintas y casi todas las que viste.' : 'Lo que fallaste te lo preguntamos otro día.')}</T></View></View> : null}
    {curso.diag ? null : <Falladas l={mal} titulo={tr('Volvé a leer estas')} />}
    {aviso ? <Boton testID="avisar" tono="claro" style={{ marginTop: 18 }} texto={tr('Recordame mañana a las 7 p. m.')} onPress={aviso} /> : null}
  </Pantalla>;
}
