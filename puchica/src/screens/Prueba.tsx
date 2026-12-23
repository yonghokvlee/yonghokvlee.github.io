import { useMemo, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calco } from '../Calco';
import { Camioneta } from '../Camioneta';
import { FACILES } from '../data/faciles';
import type { Cambiar, Datos } from '../guardado';
import { IDIOMAS, pregunta, tr, type Idioma } from '../idioma';
import { marcar } from '../logic/mazo';
import { numeroDe, seguirRacha } from '../logic/reto';
import { armar } from '../logic/trivia';
import { Paisaje } from '../Paisaje';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import type { Destino } from './Inicio';
import { Pregunta } from './Trivia';

/** Lo que hay en la app, en dos renglones: qué se hace a solas y qué se hace con gente. */
const MODOS = [
  { id: 'solas', rutas: ['trivia', 'parrilla'], t: 'A solas', d: 'Trivia y rompecabezas nuevos cada día.' },
  { id: 'gente', rutas: ['impostor', 'frente'], t: 'Con la mara', d: 'Con un solo teléfono: descubran quién miente o adivinen con mímica.' },
] as const;

/** Primera vez que se abre la app: la portada, qué hay adentro, unas preguntas fáciles sin reloj, una calcomanía, y a jugar. */
export function Prueba({ datos, cambiar, ir }: { datos: Datos; cambiar: Cambiar; ir: (d: Destino | 'inicio') => void }) {
  const turnos = useMemo(() => FACILES.map((q) => armar(pregunta(q))), [datos.idioma]);
  const [i, setI] = useState(0), [arriba, setArriba] = useState<'no' | 'sale' | 'si'>('no'), [sabe, setSabe] = useState(false);
  const { width, height } = useWindowDimensions(), m = useSafeAreaInsets();
  const seguir = () => {
    const hoy = numeroDe(new Date());
    setI(i + 1);
    if (i + 1 < FACILES.length) return;
    sonar('fin');
    cambiar({ partidas: datos.partidas + 1, calcomanias: [...datos.calcomanias, 'llanta'], vistasTrivia: marcar(datos.vistasTrivia, FACILES), racha: seguirRacha(datos.racha, datos.rachaUltimo, hoy), rachaUltimo: hoy, rachaMax: Math.max(1, datos.rachaMax) });
  };
  const a = (d: Destino | 'inicio') => { cambiar({ probado: true }); ir(d); };
  // El idioma del teléfono ya viene puesto; quien quiera otro lo cambia aquí mismo.
  const idiomas = <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{(Object.keys(IDIOMAS) as Idioma[]).map((k) => <Pressable key={k} testID={`idioma-${k}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[k]} accessibilityState={{ selected: k === datos.idioma }} onPress={() => cambiar({ idioma: k })}
    style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 }}><T style={{ fontFamily: F.medio, color: k === datos.idioma ? C.sol : C.crema }}>{IDIOMAS[k]}</T></Pressable>)}</View>;
  // La portada: qué es, y un solo botón. La camioneta arranca y ya estás jugando.
  if (arriba !== 'si') return <View testID="portada" style={{ flex: 1, backgroundColor: C.vino }}>
    <View style={{ flex: 1, backgroundColor: C.sol, paddingTop: m.top + height * 0.05, alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ alignItems: 'center', paddingHorizontal: 20 }}>
        <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: Math.min(76, width * 0.165), lineHeight: Math.min(98, width * 0.215), color: C.vino }}>¡Púchica!</T>
        <T style={{ fontFamily: F.fuerte, fontSize: 20, lineHeight: 28, textAlign: 'center' }}>{tr('Trivia y juegos chapines')}</T>
      </View>
      <Paisaje ancho={width} alto={Math.min(height * 0.56, 560)} grande dice={tr('Subite, que ya nos vamos')} seVa={arriba === 'sale' ? () => setArriba('si') : undefined} />
    </View>
    <View style={{ alignSelf: 'center', width: Math.min(width - 40, 460), paddingTop: 14, paddingBottom: Math.max(m.bottom, 8) + 4, gap: 4 }}>
      <Boton texto={tr('Jugar')} testID="subirse" onPress={() => { sonar('bocina'); setArriba('sale'); }} />
      {idiomas}
    </View>
  </View>;
  if (!sabe) return <Pantalla color={C.vino} titulo={tr('Así se juega')} centrado
    pie={<><Boton texto={tr('Empezar')} testID="empezar" onPress={() => setSabe(true)} /><Boton tono="borde" texto={tr('Saltar')} testID="saltar" onPress={() => a('inicio')} /></>}>
    <View testID="presentacion" style={{ gap: height < 700 ? 28 : 48 }}>{MODOS.map((x) => <View key={x.id} style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>{x.rutas.map((r) => <Camioneta key={r} color={RUTAS[r].color} ancho={Math.min(150, width * 0.38)} />)}</View>
      <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 28, lineHeight: 38, textAlign: 'center', marginTop: 10 }}>{tr(x.t)}</T>
      <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', maxWidth: 320 }}>{tr(x.d)}</T>
    </View>)}</View>
  </Pantalla>;
  if (i < FACILES.length) return <Pregunta key={`${i}${datos.idioma}`} n={i} total={FACILES.length} t={turnos[i]} sinReloj titulo="¡Púchica!" parte={i / FACILES.length} dice={tr('Soy Chepe, el brocha de esta camioneta. Va una fácil: me estás viendo.')} salir={() => a('inicio')} seguir={seguir} />;
  return <Pantalla color={C.vino} salir={() => a('inicio')} centrado cielo={<Calco id="llanta" lado={150} ganada />}
    pie={<><Boton texto={tr('Solo yo')} testID="a-solas" onPress={() => a('parrilla')} /><Boton tono="borde" texto={tr('Con más gente')} testID="con-gente" onPress={() => a('impostor')} /></>}>
    <View testID="bienvenida" style={{ alignItems: 'center' }}>
      <T style={{ color: C.blanco, fontSize: 20, marginTop: 14 }}>{tr('Tu primera calcomanía')}</T>
      <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 32, lineHeight: 44, textAlign: 'center' }}>{tr('Primer viaje')}</T>
      <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 8 }}>{tr('Y tu primer día de racha. ¿Seguimos?')}</T>
    </View>
  </Pantalla>;
}
