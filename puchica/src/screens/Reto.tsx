import { useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { PREGUNTAS } from '../data/trivia';
import type { Cambiar, Datos } from '../guardado';
import { conSemilla, cuadros, delDia, numeroDe, POR_DIA, seguirRacha } from '../logic/reto';
import { armar } from '../logic/trivia';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import { Pregunta } from './Trivia';

export function Reto({ datos, cambiar, salir, terminada }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: () => void }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const turnos = useMemo(() => {
    const r = conSemilla(hoy * 31 + 5);
    return delDia(PREGUNTAS.map((p) => p.q), hoy).map((q) => armar(PREGUNTAS.find((p) => p.q === q)!, r));
  }, [hoy]);
  const [aviso, setAviso] = useState('');
  // Cada respuesta se guarda: si salís a medias, seguís donde ibas y nadie repite el intento.
  const res = datos.retoDia === hoy ? datos.retoRes : '';

  if (res.length < POR_DIA) return <Pregunta key={res.length} n={res.length} total={POR_DIA} t={turnos[res.length]} salir={salir} seguir={(ok) => {
    const r = res + (ok ? '1' : '0');
    if (r.length < POR_DIA) return cambiar({ retoDia: hoy, retoRes: r });
    const racha = seguirRacha(datos.racha, datos.rachaUltimo, hoy);
    cambiar({ retoDia: hoy, retoRes: r, retos: datos.retos + 1, racha, rachaUltimo: hoy, rachaMax: Math.max(racha, datos.rachaMax) });
    sonar('fin'); terminada();
  }} />;

  const bien = [...res].filter((c) => c === '1').length;
  const texto = `¡Púchica! Reto ${hoy}: ${bien} de ${POR_DIA}\n${cuadros(res)}\n${datos.racha > 1 ? `Racha de ${datos.racha} días\n` : ''}¿Y vos cuántas sacás?`;
  const compartir = async () => {
    try {
      if (Platform.OS === 'web') { await navigator.clipboard.writeText(texto); setAviso('Copiado. Pegalo en el grupo de la familia.'); } else await Share.share({ message: texto });
    } catch { setAviso('No se pudo compartir. Probá con una captura de pantalla.'); }
  };
  return <Pantalla color={C.letrero} titulo={`Reto ${hoy}`} salir={salir} centrado pie={<><Boton texto="Retar al grupo" testID="compartir" onPress={compartir} /><Boton tono="borde" texto="Jugar otra cosa" testID="otra-cosa" onPress={salir} /></>}>
    <T testID="reto-total" style={{ fontFamily: F.grande, color: C.sol, fontSize: 56, lineHeight: 78, textAlign: 'center' }}>{`${bien} de ${POR_DIA}`}</T>
    <View accessible accessibilityLabel={`${bien} correctas de ${POR_DIA}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 16 }}>
      {[...res].map((c, i) => <View key={i} testID="cuadro" style={{ width: 46, height: 46, borderRadius: 9, backgroundColor: c === '1' ? C.sol : C.rojo }} />)}
    </View>
    <T testID="racha" style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 24, lineHeight: 33, textAlign: 'center' }}>{datos.racha === 1 ? 'Racha de 1 día' : `Racha de ${datos.racha} días`}</T>
    <T style={{ color: C.blanco, fontSize: 19, lineHeight: 27, textAlign: 'center', marginTop: 8 }}>Mañana hay otro reto, igual para todos. Si un día no podés, te guardamos el asiento.</T>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
  </Pantalla>;
}
