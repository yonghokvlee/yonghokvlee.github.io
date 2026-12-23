import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Flecha, T } from './base';
import { dias, fecha, frescura, noticia, q, semana, serie, type Datos } from './logica';
import type { Prefs } from './datos';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Los últimos informes como el trazo de un registrador; dice de un vistazo si viene bajando o subiendo. */
function Trazo({ d, p, color }: { d: Datos; p: Prefs; color: string }) {
  const v = serie(d, p.dep, p.comb).slice(-9).map((x) => x.v), min = Math.min(...v), alto = Math.max(1, Math.max(...v) - min), en = (x: number, i: number) => [3 + (i * 64) / (v.length - 1), 33 - ((x - min) / alto) * 28];
  if (v.length < 4) return null;
  const [cx, cy] = en(v.at(-1)!, v.length - 1);
  return <Svg testID="trazo" width={72} height={38}><Path d={v.map((x, i) => `${i ? 'L' : 'M'}${en(x, i).map((k) => k.toFixed(1)).join(' ')}`).join('')} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" /><Circle cx={cx} cy={cy} r={3.5} fill={color} /></Svg>;
}
/** Lo primero que se ve: cuánto más o menos cuesta llenar el tanque de la persona, y desde cuándo. */
export function Semana({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const w = semana(d, p.dep, p.comb), n = dias(w.fecha, Date.now()), fr = frescura(d, Date.now()), viejo = fr.estado === 'viejo', m = noticia(w, p.tanque), x = viejo ? 0 : m.monto;
  const ancho = useWindowDimensions().width, color = !x ? C.tinta : x > 0 ? C.alto : C.bajo;
  return <View testID="semana" style={s.caja}>
    <View style={s.fila}>
      {!!x && <Flecha sube={x > 0} color={color} />}
      <T testID="semana-cambio" maxFontSizeMultiplier={1} style={[s.cambio, { color }]}>{viejo ? t.sinNuevo : !x ? t.sigue : t.monto(q(x), x > 0)}</T>
      {!viejo && ancho >= 350 && Math.abs(x) < 100 && <Trazo d={d} p={p} color={color} />}
    </View>
    <T testID="semana-tanque" style={s.linea}>{fr.ley ? t.ley : viejo ? t.viejoAviso(n) : !x ? t.sinCambio(p.tanque) : m.de === 'mes' ? t.contraMes(p.tanque, q(w.cambio), w.cambio) : t.contraSemana(p.tanque, q(w.cambio), x > 0)}</T>
    <T testID="semana-fecha" style={[s.linea, { color: C.gris }]}>{t.promedio(p.dep)} <T testID="semana-precio" style={[s.linea, { fontFamily: F.fuerte }]}>{q(w.precio)}</T>, {fecha(w.fecha, p.idioma)}</T>
  </View>;
}
const s = StyleSheet.create({
  caja: { paddingHorizontal: M, paddingTop: 6, paddingBottom: 14 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cambio: { flexGrow: 1, flexShrink: 1, fontFamily: F.fuerte, fontSize: 42, lineHeight: 48 },
  linea: { fontSize: 17, lineHeight: 22 },
});
