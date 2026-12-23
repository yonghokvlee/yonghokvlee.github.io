import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Calco } from '../Calco';
import { FACILES } from '../data/faciles';
import type { Cambiar, Datos } from '../guardado';
import { IDIOMAS, pregunta, tr, type Idioma } from '../idioma';
import { marcar } from '../logic/mazo';
import { numeroDe, seguirRacha } from '../logic/reto';
import { armar } from '../logic/trivia';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import type { Destino } from './Inicio';
import { Pregunta } from './Trivia';

/** Primera vez que se abre la app: una pregunta fácil sin reloj, una calcomanía, y a jugar. Nada que leer antes. */
export function Prueba({ datos, cambiar, ir }: { datos: Datos; cambiar: Cambiar; ir: (d: Destino | 'inicio') => void }) {
  const turnos = useMemo(() => FACILES.map((q) => armar(pregunta(q))), [datos.idioma]);
  const [i, setI] = useState(0);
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
  if (i < FACILES.length) return <Pregunta key={`${i}${datos.idioma}`} pie={idiomas} n={i} total={FACILES.length} t={turnos[i]} sinReloj titulo="¡Púchica!" parte={i / FACILES.length} dice={tr('Soy Chepe, el brocha de esta camioneta. Va una fácil: me estás viendo.')} salir={() => a('inicio')} seguir={seguir} />;
  return <Pantalla color={C.vino} salir={() => a('inicio')} centrado
    pie={<><Boton texto={tr('Estoy solo')} testID="a-solas" onPress={() => a('parrilla')} /><Boton tono="borde" texto={tr('Estoy con gente')} testID="con-gente" onPress={() => a('impostor')} /></>}>
    <View testID="bienvenida" style={{ alignItems: 'center' }}>
      <Calco id="llanta" lado={150} ganada />
      <T style={{ color: C.blanco, fontSize: 20, marginTop: 14 }}>{tr('Tu primera calcomanía')}</T>
      <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 32, lineHeight: 44, textAlign: 'center' }}>{tr('Primer viaje')}</T>
      <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 8 }}>{tr('Y tu primer día de racha. ¿Seguimos?')}</T>
    </View>
  </Pantalla>;
}
