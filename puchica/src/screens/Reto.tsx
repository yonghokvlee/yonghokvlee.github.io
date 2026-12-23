import { useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { PREGUNTAS } from '../data/trivia';
import type { Cambiar, Datos } from '../guardado';
import { conSemilla, cuadros, delDia, numeroDe, POR_DIA } from '../logic/reto';
import { armar } from '../logic/trivia';
import { Avance } from '../Avance';
import { pedirAvisos } from '../avisos';
import { pregunta, tr } from '../idioma';
import { marcar } from '../logic/mazo';
import type { Juego } from '../logic/ruta';
import { cargaHecha } from '../logic/hoy';
import type { Destino } from './Inicio';
import { sonar } from '../sonido';
import { C, F, TIENDA } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import { Pregunta } from './Trivia';

export function Reto({ datos, cambiar, salir, terminada, festejar, ir }: { ir: (d: Destino) => void; datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego) => void; festejar: (luego: () => void) => void }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const turnos = useMemo(() => {
    const r = conSemilla(hoy * 31 + 5);
    return delDia(PREGUNTAS.map((p) => p.q), hoy).map((q) => armar(pregunta(q), r));
  }, [hoy]);
  const [aviso, setAviso] = useState('');
  const [va, setVa] = useState(false);
  // Cada respuesta se guarda: si salís a medias, seguís donde ibas y nadie repite el intento.
  const res = datos.retoDia === hoy ? datos.retoRes : '';

  // El reloj no arranca hasta que la persona dice que sí.
  if (!va && res.length < POR_DIA) return <Pantalla color={C.letrero} titulo={tr('Reto {n}', { n: hoy })} salir={salir} centrado pie={<Boton texto={tr('¡Dale, dale!')} testID="arrancar" onPress={() => setVa(true)} />}>
    <T style={{ color: C.sol, fontFamily: F.grande, fontSize: 30, lineHeight: 42, textAlign: 'center' }}>{tr('5 preguntas')}</T>
    <T style={{ color: C.blanco, fontSize: 21, lineHeight: 30, textAlign: 'center', marginTop: 12 }}>{tr('Hoy a todos les salen las mismas. Tenés 20 segundos para cada una.')}</T>
  </Pantalla>;
  if (res.length < POR_DIA) return <Pregunta key={res.length} n={res.length} total={POR_DIA} t={turnos[res.length]} salir={salir} seguir={(ok) => {
    const r = res + (ok ? '1' : '0');
    if (r.length < POR_DIA) return cambiar({ retoDia: hoy, retoRes: r });
    cambiar({ retoDia: hoy, retoRes: r, retos: datos.retos + 1, vistasTrivia: marcar(datos.vistasTrivia, delDia(PREGUNTAS.map((p) => p.q), hoy)) });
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
  return <Pantalla color={C.letrero} titulo={tr('Reto {n}', { n: hoy })} salir={() => festejar(salir)} centrado pie={cargaHecha(datos, hoy) ? <><Boton texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /><Boton tono="borde" texto={tr('Jugar otra cosa')} testID="otra-cosa" onPress={() => festejar(salir)} /></>
    : <><Boton texto={tr('Falta la carga de hoy')} testID="a-carga" onPress={() => festejar(() => ir('carga'))} /><Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>}>
    <T testID="reto-total" style={{ fontFamily: F.grande, color: C.sol, fontSize: 56, lineHeight: 78, textAlign: 'center' }}>{tr('{a} de {b}', { a: bien, b: POR_DIA })}</T>
    <View accessible accessibilityLabel={tr('{a} correctas de {b}', { a: bien, b: POR_DIA })} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 16 }}>
      {[...res].map((c, i) => <View key={i} testID="cuadro" style={{ width: 46, height: 46, borderRadius: 9, backgroundColor: c === '1' ? C.sol : C.rojo }} />)}
    </View>
    <T testID="racha" style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 24, lineHeight: 33, textAlign: 'center' }}>{racha}</T>
    <T style={{ color: C.blanco, fontSize: 19, lineHeight: 27, textAlign: 'center', marginTop: 8 }}>{tr('Mañana hay otro reto, igual para todos. Si un día no podés, te guardamos el asiento.')}</T>
    {datos.avisos ? null : <View style={{ marginTop: 14 }}><Boton tono="borde" texto={tr('Chepe, avisame mañana')} testID="avisar" onPress={async () => {
      if (await pedirAvisos()) { cambiar({ avisos: true }); setAviso(tr('¡Hecho! Un aviso al día, y si no jugás en una semana me callo.')); } else setAviso(tr('El teléfono no dio permiso. Podés activarlo en los ajustes.'));
    }} /></View>}
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} juego="reto" />
  </Pantalla>;
}
