import { useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { Chepe } from '../Chepe';
import { PREGUNTAS } from '../data/trivia';
import { esFacil, type Cambiar, type Datos } from '../guardado';
import { conRisa, conSemilla, cuadros, numeroDe, POR_DIA } from '../logic/reto';
import { armar } from '../logic/trivia';
import { Avance } from '../Avance';
import { pregunta, tr } from '../idioma';
import { marcar } from '../logic/mazo';
import type { Juego } from '../logic/juego';
import { diarioHecho } from '../logic/hoy';
import type { Destino } from './Inicio';
import { sonar } from '../sonido';
import { C, F, TIENDA } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import { Pregunta } from './Trivia';

export function Reto({ datos, cambiar, salir, terminada, festejar, ir }: { ir: (d: Destino) => void; datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego) => void; festejar: (luego: () => void) => void }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const turnos = useMemo(() => {
    const r = conSemilla(hoy * 31 + 5);
    return conRisa(PREGUNTAS, hoy).map((q) => armar(pregunta(q), r, esFacil(datos)));
  }, [hoy]);
  const [aviso, setAviso] = useState('');
  // Cada respuesta se guarda: si salís a medias, seguís donde ibas y nadie repite el intento.
  const res = datos.retoDia === hoy ? datos.retoRes : '';

  if (res.length < POR_DIA) return <Pregunta key={res.length} n={res.length} total={POR_DIA} sinReloj={esFacil(datos)} t={turnos[res.length]} salir={salir} seguir={(ok) => {
    const r = res + (ok ? '1' : '0');
    if (r.length < POR_DIA) return cambiar({ retoDia: hoy, retoRes: r });
    cambiar({ retoDia: hoy, retoRes: r, retos: datos.retos + 1, vistasTrivia: marcar(datos.vistasTrivia, conRisa(PREGUNTAS, hoy)) });
    sonar('fin'); terminada('reto');
  }} />;

  const bien = [...res].filter((c) => c === '1').length;
  const racha = datos.racha === 1 ? tr('Racha de 1 día') : tr('Racha de {n} días', { n: datos.racha });
  const texto = `${tr('¡Púchica! Reto {n}: {a} de {b}', { n: hoy, a: bien, b: POR_DIA })}\n${cuadros(res)}\n${datos.racha > 1 ? `${racha}\n` : ''}${tr('¿Y vos cuántas sacás?')}\n${TIENDA}`;
  const compartir = async () => {
    try {
      if (Platform.OS === 'web') { await navigator.clipboard.writeText(texto); setAviso(tr('Copiado. Pegalo en el grupo de la familia.')); } else await Share.share({ message: texto });
    } catch { setAviso(tr('No se pudo compartir. Probá con una captura de pantalla.')); }
  };
  return <Pantalla color={C.vino} titulo={tr('Reto {n}', { n: hoy })} salir={() => festejar(salir)} centrado cielo={<Chepe cara={bien >= 3 ? 'grita' : bien ? 'feliz' : 'ay'} lado={150} />} pie={diarioHecho(datos, hoy) ? <><Boton texto={tr('Seguir en ¡Suban, suban!')} testID="a-subir" onPress={() => festejar(() => ir('subir'))} /><Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>
    : <><Boton texto={tr('Falta el rompecabezas de hoy')} testID="a-diario" onPress={() => festejar(() => ir('diario'))} /><Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>}>
    <T testID="reto-total" style={{ fontFamily: F.grande, color: C.sol, fontSize: 56, lineHeight: 78, textAlign: 'center' }}>{tr('{a} de {b}', { a: bien, b: POR_DIA })}</T>
    <View accessible accessibilityLabel={tr('{a} correctas de {b}', { a: bien, b: POR_DIA })} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 16 }}>
      {[...res].map((c, i) => <View key={i} testID="cuadro" style={{ width: 46, height: 46, borderRadius: 9, backgroundColor: c === '1' ? C.sol : C.hondo }} />)}
    </View>
    <T testID="racha" style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 24, lineHeight: 33, textAlign: 'center' }}>{racha}</T>
    <T style={{ color: C.blanco, fontSize: 19, lineHeight: 27, textAlign: 'center', marginTop: 8 }}>{tr('Mañana hay otro, igual para todos.')}</T>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} />
  </Pantalla>;
}
