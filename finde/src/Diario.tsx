import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Boton, T } from './base';
import type { Evento, Idioma } from './logica';
import { racha, retoDe } from './retos';
import { C, CAT, F } from './tema';
import type { Textos } from './textos';

/** Un juego corto por día para cuando no salen, con la racha de la familia. */
export function Reto({ hoy, edad, hechos, alHacer, i, t }: { hoy: string; edad: number | null; hechos: string[]; alHacer: () => void; i: Idioma; t: Textos }) {
  const r = retoDe(hoy, edad), n = racha(hechos, hoy), ya = hechos.includes(hoy);
  return <View style={[s.caja, { backgroundColor: C.sol }]} testID="reto">
    <View style={s.fila}><T style={s.sobre}>{t.reto}</T>{n ? <T testID="racha" style={s.racha}>{t.racha}: {n} {n === 1 ? t.dia1 : t.dias}</T> : null}</View>
    <T role="heading" style={s.h}>{r.titulo[i]}</T>
    <T style={{ fontSize: 15, lineHeight: 21 }}>{r.como[i]}</T>
    <View style={{ flexDirection: 'row', marginTop: 8 }}>{ya ? <T testID="reto-hecho" style={s.ya}>✓ {t.hechoYa}</T> : <Boton testID="hacer-reto" fuerte texto={t.hecho} onPress={alHacer} />}</View>
  </View>;
}
/** Sellos de los lugares visitados. Se ve junto a los guardados. */
export function Album({ eventos, sellos, i, t }: { eventos: Evento[]; sellos: string[]; i: Idioma; t: Textos }) {
  const v = eventos.filter((e) => sellos.includes(e.id));
  return <View style={[s.caja, { backgroundColor: C.blanco }]} testID="album">
    <T role="heading" style={s.h}>{t.album}{v.length ? `: ${v.length}` : ''}</T>
    {v.length ? <View style={s.sellos}>{v.map((e) => <View key={e.id} style={s.sello}>
      <View style={[s.circulo, { borderColor: CAT[e.categoria].color }]}><Svg width={30} height={30} viewBox="0 0 24 24"><Path d={CAT[e.categoria].d} stroke={CAT[e.categoria].color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg></View>
      <T numberOfLines={2} style={s.nombre}>{e.titulo[i]}</T>
    </View>)}</View> : <T style={{ fontSize: 15, lineHeight: 21, color: C.gris }}>{t.albumVacio}</T>}
  </View>;
}
const s = StyleSheet.create({
  caja: { borderRadius: 18, padding: 12, marginTop: 4, marginBottom: 8 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  sobre: { fontFamily: F.medio, fontSize: 14, lineHeight: 20 },
  racha: { fontFamily: F.fuerte, fontSize: 14, lineHeight: 20, backgroundColor: C.blanco, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8 },
  h: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, marginBottom: 2 },
  ya: { fontFamily: F.fuerte, minHeight: 44, lineHeight: 44, color: '#0B6B43' },
  sellos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  sello: { width: 92, alignItems: 'center' },
  circulo: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  nombre: { fontSize: 13, lineHeight: 17, textAlign: 'center', marginTop: 3 },
});
