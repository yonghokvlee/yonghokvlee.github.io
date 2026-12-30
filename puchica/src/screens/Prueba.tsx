import { useState } from 'react';
import { View } from 'react-native';
import { Calco } from '../Calco';
import { FACILES } from '../data/faciles';
import type { Cambiar, Datos } from '../guardado';
import { pregunta, tr } from '../idioma';
import { marcar } from '../logic/mazo';
import { numeroDe, seguirRacha } from '../logic/reto';
import { KM_META, sumarKm } from '../logic/ruta';
import { armar } from '../logic/trivia';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import type { Destino } from './Inicio';
import { Pregunta } from './Trivia';

/** Primera vez que se abre la app: tres preguntas fáciles sin reloj, una calcomanía, y a jugar. Nada que leer antes. */
export function Prueba({ datos, cambiar, ir }: { datos: Datos; cambiar: Cambiar; ir: (d: Destino | 'inicio') => void }) {
  const [turnos] = useState(() => FACILES.map((q) => armar(pregunta(q))));
  const [i, setI] = useState(0);
  const seguir = () => {
    const hoy = numeroDe(new Date());
    setI(i + 1);
    if (i + 1 < FACILES.length) return;
    sonar('fin');
    cambiar({ partidas: datos.partidas + 1, calcomanias: [...datos.calcomanias, 'llanta'], vistasTrivia: marcar(datos.vistasTrivia, FACILES), ...sumarKm(datos, 'prueba', hoy), racha: seguirRacha(datos.racha, datos.rachaUltimo, hoy), rachaUltimo: hoy, rachaMax: Math.max(1, datos.rachaMax) });
  };
  const a = (d: Destino | 'inicio') => { cambiar({ probado: true }); ir(d); };
  if (i < FACILES.length) return <Pregunta key={i} n={i} total={FACILES.length} t={turnos[i]} sinReloj parte={i / FACILES.length} dice={i === 0 ? tr('Soy Chepe, el brocha de esta camioneta. Va una fácil: me estás viendo.') : i === 1 ? tr('Va la segunda. ¡Dale, dale!') : tr('Última y te subís.')} salir={() => a('inicio')} seguir={seguir} />;
  return <Pantalla color={RUTAS.trivia.color} salir={() => a('inicio')} centrado
    pie={<><Boton texto={tr('Estoy con gente')} testID="con-gente" onPress={() => a('impostor')} /><Boton tono="borde" texto={tr('Estoy solo')} testID="a-solas" onPress={() => a('trivia')} /></>}>
    <View testID="bienvenida" style={{ alignItems: 'center' }}>
      <Calco id="llanta" lado={150} ganada />
      <T style={{ color: C.blanco, fontSize: 20, marginTop: 14 }}>{tr('Tu primera calcomanía')}</T>
      <T style={{ color: C.sol, fontFamily: F.grande, fontSize: 32, lineHeight: 44, textAlign: 'center' }}>{tr('Primer viaje')}</T>
      <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 8 }}>{tr('Ya llevás {a} de los {b} km de hoy y tu primer día de racha. ¿Seguimos?', { a: datos.kmHoy, b: KM_META })}</T>
    </View>
  </Pantalla>;
}
