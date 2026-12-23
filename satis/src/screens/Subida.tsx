import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { MATERIAS } from '../data/materias.ts';
import type { Datos, EnCurso } from '../guardado.ts';
import { miles, tr } from '../idioma.ts';
import { altura, CADA } from '../logic/repaso.ts';
import { cuantasCaben, EXTRA_SEG, TOPE_PASO } from '../logic/ritmo.ts';
import { abrir, Hoja } from '../Pregunta.tsx';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';

/** Todas las preguntas. Cada cuatro, y al final, vuelven las que se fallaron, hasta acertarlas: así el primer «ya lo sé» llega a los dos minutos (ronda 18). Se guarda en cada paso: si entra una llamada, se sigue donde iba. */
export function Subida({ curso, guardar, responde, salir, terminar }: { curso: NonNullable<EnCurso>; guardar: (c: NonNullable<EnCurso>) => void; responde: (id: string, bien: boolean) => void; salir: () => void; terminar: (c: NonNullable<EnCurso>) => void }) {
  const [elegida, setE] = useState(-1), repaso = curso.fallas.length > 0 && (curso.i % CADA === 0 || curso.i >= curso.ids.length), id = repaso ? curso.fallas[0] : curso.ids[curso.i];
  const vuelta = useRef(0), p = useMemo(() => abrir(id, curso.semilla + curso.i + (repaso ? 500 + vuelta.current : 0)), [id, curso.i, curso.semilla, repaso, vuelta.current]);
  // Tiempo de cada paso, con tope: si dejó el teléfono en la mesa no cuenta como lentitud.
  const inicio = useRef(Date.now()); useEffect(() => { inicio.current = Date.now(); }, [id, curso.i, vuelta.current]);
  useAtras(salir);
  const bien = elegida >= 0 && p.op[elegida] === p.ok, total = curso.ids.length + curso.fallas.length;
  const elegir = (i: number) => { setE(i); const b = p.op[i] === p.ok; sonar(b ? 'cabal' : 'paso'); if (!repaso) responde(id, b); };
  const seguir = () => {
    const seg = (curso.seg || 0) + Math.min(TOPE_PASO, (Date.now() - inicio.current) / 1000); let c = curso;
    if (repaso) { vuelta.current++; c = { ...curso, seg, fallas: bien ? curso.fallas.slice(1) : [...curso.fallas.slice(1), id] }; }
    else c = { ...curso, seg, i: curso.i + 1, bien: curso.bien + (bien ? 1 : 0), fallas: bien ? curso.fallas : [...curso.fallas, id] };
    setE(-1); guardar(c); if (c.i >= c.ids.length && !c.fallas.length) terminar(c);
  };
  return <Pantalla salir={salir} vista={elegida >= 0 ? 'fin' : `${curso.i}-${vuelta.current}`} cabeza={<View accessible accessibilityLabel={tr('{a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}><Barra v={curso.i / total} alto={8} /></View>}
    pie={elegida >= 0 ? <><View testID="explica" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10 }}><Icono d={bien ? I.si : I.x} color={bien ? C.bien : C.mal} /><View style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 22, color: bien ? C.bien : C.mal }}>{tr(bien ? (repaso ? '¡Ahora sí!' : '¡Cabal!') : 'Todavía no. Te vuelve a salir.')}</T><T style={{ fontSize: 17, lineHeight: 23 }}>{p.x}</T></View></View><Boton testID="seguir" texto={tr('Seguir')} onPress={seguir} /></> : null}>
    <Hoja key={`${id}-${curso.i}-${vuelta.current}`} p={p} elegida={elegida} onElegir={elegir} sello={repaso ? tr('Otra oportunidad') : undefined} />
  </Pantalla>;
}

export function Resumen({ curso, datos, gano, racha, manana, aviso, compartir, listo, reto, otra }: { curso: NonNullable<EnCurso> & { rescatadas: string[] }; datos: Datos; gano: boolean; racha: number; manana: number; aviso: (() => void) | null; compartir: () => void; listo: () => void; reto: (() => void) | null; otra: () => void }) {
  const [n, setN] = useState(0); useAtras(listo);
  useEffect(() => { sonar('fin'); let k = 0; const t = setInterval(() => { k++; setN(Math.min(1, k / 18)); if (k >= 18) clearInterval(t); }, 45); return () => clearInterval(t); }, []);
  const filas = datos.mats.map((m) => ({ m, antes: curso.antes[m] ?? 0, ahora: altura(datos.mem, m) })), sube = filas.reduce((a, f) => a + Math.max(0, f.ahora - f.antes), 0), r = curso.rescatadas[0] ? abrir(curso.rescatadas[0], curso.semilla) : null;
  return <Pantalla pie={<>{reto ? <Boton testID="al-reto" texto={tr('Ahora el reto de hoy')} detalle={tr('5 preguntas, 1 minuto')} onPress={reto} /> : <Boton testID="otra-subida" texto={tr('Subir otro poco')} detalle={tr('{n} preguntas, unos {m} minutos', { n: cuantasCaben(datos.ritmo, EXTRA_SEG), m: EXTRA_SEG / 60 })} onPress={otra} />}<View style={{ flexDirection: 'row' }}><Boton testID="compartir" tono="texto" style={{ flex: 1 }} texto={tr('Compartir')} onPress={compartir} /><Boton testID="listo" tono="texto" style={{ flex: 1 }} texto={tr('Listo')} onPress={listo} /></View></>}
    banda={<><T testID="subio" style={{ fontFamily: F.g, fontSize: 88, lineHeight: 92, color: C.nube }}>{sube > 0 ? `+${miles(sube * n)} m` : `${curso.bien}/${curso.ids.length}`}</T>
      <T style={{ color: C.nube }}>{tr('{a} de {b} a la primera. Días seguidos: {n}.', { a: curso.bien, b: curso.ids.length, n: racha })}{gano ? ` ${tr('Ganaste una carpa: cubre un día que no podás subir.')}` : ''}</T></>}>
    {curso.ganadas?.length ? <View testID="conquista" style={{ marginTop: 14 }}>
      <H style={{ fontSize: 26, lineHeight: 30 }}>{tr('Antes la fallaste. Hoy te salió sin ayuda:')}</H>
      {curso.ganadas.slice(0, 2).map((x, i) => { const q = abrir(x, curso.semilla); return <View key={x} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{q.q}</T><T style={{ fontFamily: F.m }}>{q.ok}</T></View>; })}
    </View> : curso.rescatadas.length && r ? <View testID="aja" style={{ marginTop: 14 }}>
      <H style={{ fontSize: 26, lineHeight: 30 }}>{curso.rescatadas.length === 1 ? tr('Hace un rato no sabías esto. Ahora sí:') : tr('Hace un rato no sabías {n} cosas. Ahora sí:', { n: curso.rescatadas.length })}</H>
      {curso.rescatadas.slice(0, 2).map((x, i) => { const q = abrir(x, curso.semilla); return <View key={x} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{q.q}</T><T style={{ fontFamily: F.m }}>{q.ok}</T></View>; })}
    </View> : null}
    <T testID="manana" style={{ marginTop: 18 }}>{tr(manana ? 'Repasos para mañana: {n}' : 'Mañana hay preguntas nuevas.', { n: manana })}</T>
    {datos.racha.hechos === 1 && !curso.extra ? <T testID="confirmar" style={{ marginTop: 10, fontSize: 17, lineHeight: 24, color: C.gris }}>{tr('Tus pruebas: {x}. Confirmalas en sun.usac.edu.gt.', { x: datos.mats.map((m) => tr(MATERIAS[m].nombre)).join(', ') })}</T> : null}
    {aviso ? <Boton testID="avisar" tono="claro" style={{ marginTop: 14 }} texto={tr('Recordarme mañana a las 7 p. m.')} onPress={aviso} /> : null}
  </Pantalla>;
}
