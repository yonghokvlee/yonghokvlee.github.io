import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { pasosDe } from '../data/pasos.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Datos, EnCurso } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { contar, subieron, tira } from '../logic/alcance.ts';
import { CADA } from '../logic/repaso.ts';
import { cuantasCaben, EXTRA_SEG, TOPE_PASO } from '../logic/ritmo.ts';
import { abrir, Hoja } from '../Pregunta.tsx';
import { DIBUJOS } from '../iconos.ts';
import { idiomaActual } from '../idioma.ts';
import { Sendero } from '../movimiento.tsx';
import type { Hallazgo } from '../data/hallazgos.ts';
import type { Materia } from '../data/tipos.ts';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';

/** Todas las preguntas. Cada cuatro, y al final, vuelven las que se fallaron, hasta acertarlas: así el primer «ya lo sé» llega a los dos minutos (ronda 18). Se guarda en cada paso: si entra una llamada, se sigue donde iba. */
export function Subida({ curso, guardar, responde, salir, terminar }: { curso: NonNullable<EnCurso>; guardar: (c: NonNullable<EnCurso>) => void; responde: (id: string, bien: boolean) => void; salir: () => void; terminar: (c: NonNullable<EnCurso>) => void }) {
  const [elegida, setE] = useState(-1), [detalle, setDetalle] = useState(false), repaso = curso.fallas.length > 0 && (curso.i % CADA === 0 || curso.i >= curso.ids.length), id = repaso ? curso.fallas[0] : curso.ids[curso.i];
  const vuelta = useRef(0), p = useMemo(() => abrir(id, curso.semilla + curso.i + (repaso ? 500 + vuelta.current : 0)), [id, curso.i, curso.semilla, repaso, vuelta.current]);
  // Tiempo de cada paso, con tope: si dejó el teléfono en la mesa no cuenta como lentitud.
  const inicio = useRef(Date.now()); useEffect(() => { inicio.current = Date.now(); }, [id, curso.i, vuelta.current]);
  useAtras(salir);
  const bien = elegida >= 0 && p.op[elegida] === p.ok, pasos = elegida >= 0 && !bien ? pasosDe(id, p.v) : [], van = bien && !repaso ? (curso.van ?? 0) + 1 : 0, arriba = (curso.i - curso.fallas.length + (bien ? 1 : 0)) / curso.ids.length;
  const elegir = (i: number) => { setE(i); const b = p.op[i] === p.ok; sonar(b ? 'cabal' : 'paso'); if (!repaso) responde(id, b); };
  const seguir = () => {
    const seg = (curso.seg || 0) + Math.min(TOPE_PASO, (Date.now() - inicio.current) / 1000); let c = curso;
    if (repaso) { vuelta.current++; c = { ...curso, seg, fallas: bien ? curso.fallas.slice(1) : [...curso.fallas.slice(1), id] }; }
    else c = { ...curso, seg, i: curso.i + 1, bien: curso.bien + (bien ? 1 : 0), fallas: bien || curso.diag ? curso.fallas : [...curso.fallas, id], van };
    setE(-1); setDetalle(false); guardar(c); if (c.i >= c.ids.length && !c.fallas.length) terminar(c);
  };
  return <Pantalla salir={salir} vista={elegida >= 0 ? 'fin' : `${curso.i}-${vuelta.current}`} cabeza={<View accessible accessibilityLabel={tr('{a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}>{curso.diag ? <><T testID="diag" style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris, marginBottom: 6 }}>{tr('Para saber por dónde empezar: {a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}</T><Barra v={(curso.i + (elegida >= 0 ? 1 : 0)) / curso.ids.length} alto={6} /></> : <Sendero v={arriba} />}</View>}
    pie={elegida >= 0 ? <><View testID="explica" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10 }}><Icono d={bien ? I.si : I.x} color={bien ? C.bien : C.mal} /><View style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 22, color: bien ? C.bien : C.mal }}>{tr(bien ? (repaso ? '¡Ahora sí!' : '¡Cabal!') : curso.diag ? 'Esta no era' : 'Todavía no. Al rato te vuelve a salir.')}{van >= 3 ? ` ${tr('¡{n} seguidas!', { n: van })}` : ''}</T>{detalle ? pasos.map((x, k) => <View key={k} testID={`paso-${k}`} style={{ paddingVertical: 5 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 25 }}>{x.e}</T><T style={{ fontSize: 16, lineHeight: 21, color: C.gris }}>{x.t}</T></View>) : <T style={{ fontSize: 17, lineHeight: 23 }}>{p.x}</T>}</View></View>{pasos.length > 1 && !detalle ? <Boton testID="paso-a-paso" tono="claro" texto={tr('Ver paso a paso')} onPress={() => setDetalle(true)} /> : null}<Boton testID="seguir" texto={tr('Seguir')} onPress={seguir} /></> : null}>
    <Hoja key={`${id}-${curso.i}-${vuelta.current}`} p={p} elegida={elegida} onElegir={elegir} sello={repaso ? tr('Otra oportunidad') : undefined} />
  </Pantalla>;
}

const LENGUA = { es: 0, en: 1, ko: 2 } as const;
/** Lo que Canche encontró hoy. */
export function Encontro({ h }: { h: Hallazgo }) {
  const k = LENGUA[idiomaActual()];
  return <View style={{ flexDirection: 'row', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderColor: C.linea }}><View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.noche, alignItems: 'center', justifyContent: 'center' }}><Icono d={DIBUJOS[h.d]} color={C.maiz} tam={28} /></View><View style={{ flex: 1 }}><T style={{ fontFamily: F.m, fontSize: 19, lineHeight: 24 }}>{h.t[k]}</T><T style={{ fontSize: 17, lineHeight: 24 }}>{h.x[k]}</T></View></View>;
}
export function Resumen({ curso, hallazgo, tema, datos, gano, racha, manana, aviso, compartir, listo, reto, otra }: { curso: NonNullable<EnCurso> & { rescatadas: string[] }; hallazgo: Hallazgo | null; tema: { m: Materia; t: number } | null; datos: Datos; gano: boolean; racha: number; manana: number; aviso: (() => void) | null; compartir: () => void; listo: () => void; reto: (() => void) | null; otra: () => void }) {
  const [n, setN] = useState(0); useAtras(listo);
  useEffect(() => { sonar('fin'); let k = 0; const t = setInterval(() => { k++; setN(Math.min(1, k / 18)); if (k >= 18) clearInterval(t); }, 45); return () => clearInterval(t); }, []);
  const sube = subieron(curso.tira, tira(datos.mem, datos.mats)).length, van = contar(tira(datos.mem, datos.mats)), r = curso.rescatadas[0] ? abrir(curso.rescatadas[0], curso.semilla) : null;
  return <Pantalla pie={<>{reto ? <Boton testID="al-reto" texto={tr('Seguir con el reto de hoy')} detalle={tr('5 preguntas, 1 minuto')} onPress={reto} /> : <Boton testID="otra-subida" texto={tr('Subir otro poco')} detalle={tr('{n} preguntas, unos {m} minutos', { n: cuantasCaben(datos.ritmo, EXTRA_SEG), m: EXTRA_SEG / 60 })} onPress={otra} />}<View style={{ flexDirection: 'row' }}><Boton testID="compartir" tono="texto" style={{ flex: 1 }} texto={tr('Compartir')} onPress={compartir} /><Boton testID="listo" tono="texto" style={{ flex: 1 }} texto={tr('Listo')} onPress={listo} /></View></>}
    banda={<><T testID="subio" style={{ fontFamily: F.g, fontSize: 88, lineHeight: 92, color: C.nube }}>{sube > 0 ? `+${Math.round(sube * n)}` : `${curso.bien}/${curso.ids.length}`}</T>
      {sube > 0 ? <T style={{ fontFamily: F.m, fontSize: 22, lineHeight: 28, color: C.nube, marginBottom: 6 }}>{tr(sube === 1 ? 'tema avanzó hoy. Ya empezaste {a} de {b}.' : 'temas avanzaron hoy. Ya empezaste {a} de {b}.', { a: van.sabe + van.sigue, b: van.total })}</T> : null}
      <T style={{ color: C.nube }}>{tr('{a} de {b} a la primera. Días seguidos: {n}.', { a: curso.bien, b: curso.ids.length, n: racha })}{gano ? ` ${tr('Ganaste una carpa: te cubre un día que no podás subir.')}` : ''}</T></>}>
    {tema ? <T testID="dominado" style={{ fontFamily: F.g, fontSize: 24, lineHeight: 29, marginTop: 14 }}>{tr('Ya dominás: {t}', { t: tr(MATERIAS[tema.m].temas[tema.t]) })}</T> : null}
    {hallazgo ? <View testID="hallazgo" style={{ marginTop: 14 }}><H style={{ fontSize: 26, lineHeight: 30 }}>{tr('Lo que encontraste en el camino:')}</H><Encontro h={hallazgo} /></View> : null}
    {curso.ganadas?.length ? <View testID="conquista" style={{ marginTop: 14 }}>
      <H style={{ fontSize: 26, lineHeight: 30 }}>{tr('Antes la fallaste. Hoy te salió solita:')}</H>
      {curso.ganadas.slice(0, 2).map((x, i) => { const q = abrir(x, curso.semilla); return <View key={x} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{q.q}</T><T style={{ fontFamily: F.m }}>{q.ok}</T></View>; })}
    </View> : curso.rescatadas.length && r ? <View testID="aja" style={{ marginTop: 14 }}>
      <H style={{ fontSize: 26, lineHeight: 30 }}>{curso.rescatadas.length === 1 ? tr('Hace un rato no sabías esto. Ahora sí:') : tr('Hace un rato no sabías {n} cosas. Ahora sí:', { n: curso.rescatadas.length })}</H>
      {curso.rescatadas.slice(0, 2).map((x, i) => { const q = abrir(x, curso.semilla); return <View key={x} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{q.q}</T><T style={{ fontFamily: F.m }}>{q.ok}</T></View>; })}
    </View> : null}
    <T testID="manana" style={{ marginTop: 18 }}>{tr(manana ? 'Repasos para mañana: {n}' : 'Mañana te esperan preguntas nuevas.', { n: manana })}</T>
    {datos.racha.hechos === 1 ? <T testID="confirmar" style={{ marginTop: 10, fontSize: 17, lineHeight: 24, color: C.gris }}>{tr('Tus pruebas: {x}. Confirmalas en sun.usac.edu.gt.', { x: datos.mats.map((m) => tr(MATERIAS[m].nombre)).join(', ') })}</T> : null}
    {aviso ? <Boton testID="avisar" tono="claro" style={{ marginTop: 14 }} texto={tr('Recordame mañana a las 7 p. m.')} onPress={aviso} /> : null}
  </Pantalla>;
}
