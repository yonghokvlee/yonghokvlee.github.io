import { View } from 'react-native';
import type { Datos } from './guardado';
import { tr } from './idioma';
import { proxima } from './logic/calcomanias';
import { C, F } from './tema';
import { e, T } from './ui';

export function Barra({ parte, fondo = C.arena, tinta = C.verde, alto = 10 }: { parte: number; fondo?: string; tinta?: string; alto?: number }) {
  return <View style={{ height: alto, borderRadius: alto / 2, backgroundColor: fondo, overflow: 'hidden' }}><View style={{ height: alto, borderRadius: alto / 2, backgroundColor: tinta, width: `${Math.min(1, parte) * 100}%` }} /></View>;
}
/** Una sola meta a la vista después de cada partida: la calcomanía que está más cerca. */
export function Avance({ datos }: { datos: Datos }) {
  const c = proxima(datos), linea = { fontFamily: F.medio, fontSize: 17, lineHeight: 23 } as const;
  if (!c) return null;
  return <View testID="avance" style={[e.tarjeta, { marginTop: 16, padding: 16, gap: 6 }]}>
    <T style={{ ...linea, fontFamily: F.fuerte }}>{tr('Próxima calcomanía: {t}', { t: tr(c.nombre) })}</T>
    <T style={linea}>{`${tr(c.como, { n: c.meta })}. ${tr('{a} de {b}', { a: c.va(datos), b: c.meta })}`}</T>
    <Barra parte={c.va(datos) / c.meta} />
  </View>;
}
