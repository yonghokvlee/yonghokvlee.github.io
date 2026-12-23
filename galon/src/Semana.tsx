import { StyleSheet, View } from 'react-native';
import { T } from './base';
import { dias, fecha, frescura, noticia, q, semana, type Datos } from './logica';
import type { Prefs } from './datos';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Lo primero que se ve: si subió o bajó, y qué significa para el tanque de la persona. */
export function Semana({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const w = semana(d, p.dep, p.comb), n = dias(w.fecha, Date.now()), viejo = frescura(d, Date.now()).estado === 'viejo', x = viejo ? 0 : w.cambio, m = noticia(w, p.tanque);
  return <View testID="semana" style={[s.caja, { backgroundColor: viejo ? C.gris : !x ? C.azul : x > 0 ? C.rojo : C.verde }]}>
    <View style={s.fila}>
      <T testID="semana-cambio" style={s.cambio}>{viejo ? t.sinNuevo : !x ? t.sigue : `${x > 0 ? '▲' : '▼'} ${x > 0 ? t.sube : t.baja} ${q(x)}`}</T>
      <T testID="semana-precio" style={s.precio}>{q(w.precio)}</T>
    </View>
    <T testID="semana-tanque" style={s.linea}>{viejo ? t.viejoAviso(n) : m.de === 'nada' ? t.llenoIgual : t[m.de === 'mes' ? 'mes' : 'lleno'](q(m.monto), m.monto > 0)}</T>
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
