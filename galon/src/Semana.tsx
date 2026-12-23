import { StyleSheet, View } from 'react-native';
import { T } from './base';
import { dias, fecha, frescura, noticia, q, semana, type Datos } from './logica';
import type { Prefs } from './datos';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Lo primero que se ve: cuánto más o menos cuesta llenar el tanque de la persona, y desde cuándo. */
export function Semana({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const w = semana(d, p.dep, p.comb), n = dias(w.fecha, Date.now()), fr = frescura(d, Date.now()), viejo = fr.estado === 'viejo', m = noticia(w, p.tanque), x = viejo ? 0 : m.monto;
  return <View testID="semana" style={[s.caja, { backgroundColor: viejo ? C.gris : !x ? C.azul : x > 0 ? C.rojo : C.verde }]}>
    <View style={s.fila}>
      <T testID="semana-cambio" maxFontSizeMultiplier={1} style={s.cambio}>{viejo ? t.sinNuevo : !x ? t.sigue : `${x > 0 ? '▲' : '▼'} ${t.monto(q(x), x > 0)}`}</T>
      <T testID="semana-precio" maxFontSizeMultiplier={1} style={s.precio}>{q(w.precio)}</T>
    </View>
    <T testID="semana-tanque" style={s.linea}>{fr.ley ? t.ley : viejo ? t.viejoAviso(n) : !x ? t.sinCambio(p.tanque) : m.de === 'mes' ? t.contraMes(p.tanque, q(w.cambio), w.cambio) : t.contraSemana(p.tanque, q(w.cambio), x > 0)}</T>
    <T testID="semana-fecha" style={s.linea}>{t.promedio(p.dep)}, {fecha(w.fecha, p.idioma)}</T>
  </View>;
}
const s = StyleSheet.create({
  caja: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: 10 },
  cambio: { fontFamily: F.fuerte, fontSize: 30, lineHeight: 34, color: C.blanco },
  precio: { fontFamily: F.fuerte, fontSize: 22, lineHeight: 28, color: C.blanco },
  linea: { fontSize: 16, lineHeight: 20, color: C.blanco },
});
