import { Pressable, StyleSheet, View } from 'react-native';
import { Boton, T } from './base';
import type { Plan } from './elegir';
import { Foto } from './Foto';
import type { Idioma } from './logica';
import { C, F, fotoDe } from './tema';
import { horario, nombreDia, precioDe, type Textos } from './textos';

/** Plan de siete días, listo para mandar. */
export function Semana({ dias, alElegir, i, t }: { dias: { fecha: string; plan: Plan }[]; alElegir: (f: string) => void; i: Idioma; t: Textos }) {
  const lineas = dias.map(({ fecha, plan: { evento: e, periodo: p } }) => `${nombreDia(fecha, i)} ${+fecha.slice(8)}: ${e.titulo[i]}, ${horario(p, e, t)}, ${precioDe(e, t)}, ${e.lugar} (${e.zona})\n${e.fuente.url}`);
  return <View style={s.caja} testID="semana">
    <T role="heading" style={s.h}>{t.semana}</T>
    {dias.map(({ fecha, plan: { evento: e, periodo: p } }) => <Pressable key={fecha} testID={`semana-${fecha}`} accessibilityRole="button" onPress={() => alElegir(fecha)} style={s.fila}>
      <T style={s.dia}>{nombreDia(fecha, i)}</T>
      <View style={{ flex: 1 }}><T numberOfLines={2} style={{ fontFamily: F.medio }}>{e.titulo[i]}</T><T style={s.chico}>{horario(p, e, t)} · {precioDe(e, t)} · {e.zona}</T></View>
      <Foto cual={fotoDe(e)} imagen={e.imagen} style={{ width: 52, height: 52, borderRadius: 8 }} />
    </Pressable>)}
    <View style={{ flexDirection: 'row', marginTop: 8 }}><Boton fuerte testID="compartir-semana" texto={t.compartir} url={`https://wa.me/?text=${encodeURIComponent(`${t.semana}\n\n${lineas.join('\n\n')}\n\n${t.visto}`)}`} /></View>
  </View>;
}
const s = StyleSheet.create({
  caja: { marginTop: 20, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, marginBottom: 6 },
  fila: { flexDirection: 'row', gap: 10, minHeight: 48, alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 8 },
  dia: { width: 92, fontFamily: F.fuerte, color: C.tinta, fontSize: 16 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
});
