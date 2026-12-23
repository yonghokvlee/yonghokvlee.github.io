import { StyleSheet, View } from 'react-native';
import { Flecha, T } from './base';
import { dias, fecha, frescura, noticia, q, semana, type Datos } from './logica';
import type { Prefs } from './datos';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Lo primero que se ve: cuánto más o menos cuesta llenar el tanque de la persona, y desde cuándo. */
export function Semana({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const w = semana(d, p.dep, p.comb), n = dias(w.fecha, Date.now()), fr = frescura(d, Date.now()), viejo = fr.estado === 'viejo', m = noticia(w, p.tanque), x = viejo ? 0 : m.monto;
  const color = !x ? C.tinta : x > 0 ? C.alto : C.bajo;
  return <View testID="semana" style={s.caja}>
    <View style={s.fila}>
      {!!x && <Flecha sube={x > 0} color={color} />}
      <T testID="semana-cambio" maxFontSizeMultiplier={1} style={[s.cambio, { color }]}>{viejo ? t.sinNuevo : !x ? t.sigue : t.monto(q(x), x > 0)}</T>
    </View>
    <T testID="semana-tanque" style={s.linea}>{fr.ley ? t.ley : viejo ? t.viejoAviso(n) : !x ? t.sinCambio(p.tanque) : m.de === 'mes' ? t.contraMes(p.tanque, q(w.cambio), w.cambio) : t.contraSemana(p.tanque, q(w.cambio), x > 0)}</T>
    <T testID="semana-fecha" style={[s.linea, { color: C.gris }]}>{t.promedio(p.dep)} <T testID="semana-precio" style={[s.linea, { fontFamily: F.fuerte }]}>{q(w.precio)}</T>, {fecha(w.fecha, p.idioma)}</T>
  </View>;
}
const s = StyleSheet.create({
  caja: { paddingHorizontal: M, paddingTop: 6, paddingBottom: 14 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cambio: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 48 },
  linea: { fontSize: 17, lineHeight: 22 },
});
