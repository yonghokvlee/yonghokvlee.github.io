import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { MATERIAS } from '../data/materias.ts';
import type { Datos, EnCurso } from '../guardado.ts';
import { miles, tr } from '../idioma.ts';
import { altura } from '../logic/repaso.ts';
import { TOPE_PASO } from '../logic/ritmo.ts';
import { abrir, Hoja } from '../Pregunta.tsx';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, e, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';

/** Todas las preguntas y, al final, otra vez las que se fallaron hasta acertarlas. Se guarda en cada paso: si entra una llamada, se sigue donde iba. */
export function Subida({ curso, guardar, responde, salir, terminar }: { curso: NonNullable<EnCurso>; guardar: (c: NonNullable<EnCurso>) => void; responde: (id: string, bien: boolean) => void; salir: () => void; terminar: (c: NonNullable<EnCurso>) => void }) {
  const [elegida, setE] = useState(-1), repaso = curso.i >= curso.ids.length, id = repaso ? curso.fallas[0] : curso.ids[curso.i];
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
  return <Pantalla salir={salir} cabeza={<View accessible accessibilityLabel={tr('{a} de {b}', { a: Math.min(curso.i + 1, curso.ids.length), b: curso.ids.length })}><Barra v={curso.i / total} alto={14} /></View>}
    pie={elegida >= 0 ? <><View testID="explica" accessibilityLiveRegion="polite" style={{ flexDirection: 'row', gap: 10 }}><Icono d={bien ? I.si : I.x} color={bien ? C.bien : C.mal} /><View style={{ flex: 1 }}><T style={{ fontFamily: F.g, color: bien ? C.bien : C.mal }}>{tr(bien ? (repaso ? '¡Ahora sí!' : '¡Cabal!') : 'Todavía no. Vuelve al final.')}</T><T style={{ fontSize: 17, lineHeight: 23 }}>{p.x}</T></View></View><Boton testID="seguir" texto={tr('Seguir')} onPress={seguir} /></> : null}>
    <Hoja key={`${id}-${curso.i}-${vuelta.current}`} p={p} elegida={elegida} onElegir={elegir} sello={repaso ? tr('Otra oportunidad') : undefined} />
  </Pantalla>;
}

export function Resumen({ curso, datos, gano, racha, manana, aviso, compartir, listo, reto }: { curso: NonNullable<EnCurso> & { rescatadas: string[] }; datos: Datos; gano: boolean; racha: number; manana: number; aviso: (() => void) | null; compartir: () => void; listo: () => void; reto: (() => void) | null }) {
  const [n, setN] = useState(0); useAtras(listo);
  useEffect(() => { sonar('fin'); let k = 0; const t = setInterval(() => { k++; setN(Math.min(1, k / 18)); if (k >= 18) clearInterval(t); }, 45); return () => clearInterval(t); }, []);
  const filas = datos.mats.map((m) => ({ m, antes: curso.antes[m] ?? 0, ahora: altura(datos.mem, m) })), sube = filas.reduce((a, f) => a + Math.max(0, f.ahora - f.antes), 0), r = curso.rescatadas[0] ? abrir(curso.rescatadas[0], curso.semilla) : null;
  return <Pantalla fondo={C.cielo} pie={reto ? <><Boton testID="al-reto" texto={tr('Ahora el reto de hoy')} detalle={tr('5 preguntas, 1 minuto')} onPress={reto} /><View style={{ flexDirection: 'row' }}><Boton testID="compartir" tono="texto" style={{ flex: 1 }} texto={tr('Compartir')} onPress={compartir} /><Boton testID="listo" tono="texto" style={{ flex: 1 }} texto={tr('Listo')} onPress={listo} /></View></>
    : <><Boton testID="listo" texto={tr('Listo')} onPress={listo} /><Boton testID="compartir" tono="texto" texto={tr('Compartir')} onPress={compartir} /></>}>
    <T testID="subio" style={{ fontFamily: F.g, fontSize: 52, lineHeight: 60, marginTop: 6 }}>{sube > 0 ? `+${miles(sube * n)} m` : `${curso.bien}/${curso.ids.length}`}</T>
    <T>{tr('Acertaste {a} de {b} a la primera. Días seguidos: {n}.', { a: curso.bien, b: curso.ids.length, n: racha })}{gano ? ` ${tr('Ganaste una carpa: cubre un día que no podás subir.')}` : ''}</T>
    {curso.rescatadas.length && r ? <View testID="aja" style={[e.caja, { marginTop: 16 }]}>
      <H style={{ fontSize: 21, lineHeight: 27 }}>{curso.rescatadas.length === 1 ? tr('Hace un rato no sabías esto. Ahora sí:') : tr('Hace un rato no sabías {n} cosas. Ahora sí:', { n: curso.rescatadas.length })}</H>
      {curso.rescatadas.slice(0, 3).map((x, i) => { const q = abrir(x, curso.semilla); return <View key={x} style={{ marginTop: i ? 12 : 10 }}><T style={{ fontSize: 17, lineHeight: 23, color: C.gris }}>{q.l ? `${q.q}` : q.q}</T><T style={{ fontFamily: F.m }}>{q.ok}</T><T style={{ fontSize: 17, lineHeight: 23 }}>{q.x}</T></View>; })}
    </View> : null}
    <View style={{ marginTop: 18, gap: 12 }}>{filas.map(({ m, antes, ahora }) => <View key={m}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><T style={{ fontFamily: F.m, fontSize: 17 }}>{MATERIAS[m].nombre}</T><T style={{ fontSize: 17 }}>{miles(antes + (ahora - antes) * n)} m</T></View><Barra v={(antes + (ahora - antes) * n) / MATERIAS[m].metros} color={MATERIAS[m].color} /></View>)}</View>
    <T testID="manana" style={{ marginTop: 18 }}>{tr(manana ? 'Mañana te tocan {n} repasos: justo antes de que se te olviden.' : 'Mañana hay preguntas nuevas.', { n: manana })}</T>
    {aviso ? <Boton testID="avisar" tono="claro" style={{ marginTop: 14 }} texto={tr('Recordarme mañana a las 7 p. m.')} onPress={aviso} /> : null}
  </Pantalla>;
}
