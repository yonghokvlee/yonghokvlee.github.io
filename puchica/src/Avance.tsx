import { View } from 'react-native';
import type { Datos } from './guardado';
import { tr } from './idioma';
import { proxima } from './logic/calcomanias';
import { KM, KM_META, nivel, NIVELES, type Juego } from './logic/ruta';
import { C, F } from './tema';
import { e, T } from './ui';

export function Barra({ parte, fondo = C.arena, tinta = C.rojo, alto = 10 }: { parte: number; fondo?: string; tinta?: string; alto?: number }) {
  return <View style={{ height: alto, borderRadius: alto / 2, backgroundColor: fondo, overflow: 'hidden' }}><View style={{ height: alto, borderRadius: alto / 2, backgroundColor: tinta, width: `${Math.min(1, parte) * 100}%` }} /></View>;
}
/** Lo que dejó la partida: kilómetros del día y qué falta para la próxima calcomanía. */
export function Avance({ datos, juego }: { datos: Datos; juego: Juego }) {
  const n = nivel(datos.km), subio = n > nivel(datos.km - KM[juego]), c = proxima(datos);
  const linea = { fontFamily: F.medio, fontSize: 17, lineHeight: 23 } as const;
  return <View testID="avance" style={[e.tarjeta, { marginTop: 16, padding: 16, gap: 6 }]}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <T testID="avance-km" style={[linea, { flex: 1 }]}>{datos.kmHoy >= KM_META ? tr('¡Ruta de hoy cumplida!') : tr('Ruta de hoy: {a} de {b} km', { a: datos.kmHoy, b: KM_META })}</T>
      <T style={{ ...linea, fontFamily: F.fuerte, color: C.verde }}>{tr('+{n} km', { n: KM[juego] })}</T>
    </View>
    <Barra parte={datos.kmHoy / KM_META} />
    <T style={{ ...linea, color: subio ? C.rojo : C.cafe }}>{`${subio ? `${tr('¡Subiste de nivel!')} ` : ''}${tr('Nivel {n}: {t}', { n: n + 1, t: tr(NIVELES[n].t) })}`}</T>
    {c ? <View testID="proxima" style={{ borderTopWidth: 1, borderColor: C.arena, paddingTop: 8, marginTop: 2, gap: 4 }}>
      <T style={{ ...linea, fontFamily: F.fuerte }}>{tr('Próxima calcomanía: {t}', { t: tr(c.nombre) })}</T>
      <T style={linea}>{`${tr(c.como, { n: c.meta })}. ${tr('{a} de {b}', { a: c.va(datos), b: c.meta })}`}</T>
      <Barra parte={c.va(datos) / c.meta} tinta={C.verde} />
    </View> : null}
  </View>;
}
