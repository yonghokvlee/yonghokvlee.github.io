import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Flecha, T } from './base';
import { dias, frescura, noticia, q, semana, serie, type Datos } from './logica';
import type { Prefs } from './datos';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Los últimos informes de punta a punta del tablero, para ver de un vistazo si viene bajando o subiendo. */
export function Trazo({ d, p }: { d: Datos; p: Prefs }) {
  const an = Math.min(520, useWindowDimensions().width), al = 64, v = serie(d, p.dep, p.comb).slice(-10).map((x) => x.v);
  if (v.length < 4) return null;
  const min = Math.min(...v), alto = Math.max(1, Math.max(...v) - min), en = (x: number, i: number): [number, number] => [(i * (an - M)) / (v.length - 1), al - 12 - ((x - min) / alto) * (al - 22)];
  const l = v.map((x, i) => `${i ? 'L' : 'M'}${en(x, i).map((k) => k.toFixed(1)).join(' ')}`).join(' '), [cx, cy] = en(v.at(-1)!, v.length - 1);
  return <View testID="trazo" pointerEvents="none" aria-hidden style={s.trazo}><Svg width={an} height={al}>
    <Path d={`${l} L${cx} ${al} L0 ${al} Z`} fill={C.sombra} /><Path d={l} stroke={C.ambar} strokeWidth={2.5} fill="none" strokeLinejoin="round" /><Circle cx={cx} cy={cy} r={5} fill={C.ambar} />
  </Svg></View>;
}
/** Cuánto más o menos cuesta llenar el tanque de la persona, y desde cuándo. */
export function Semana({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const w = semana(d, p.dep, p.comb), fr = frescura(d, Date.now()), viejo = fr.estado === 'viejo', m = noticia(w, p.tanque), x = viejo ? 0 : m.monto, color = !x ? C.blanco : x > 0 ? C.altoClaro : C.bajoClaro;
  return <View testID="semana">
    <View style={s.fila}>
      {!!x && <Flecha sube={x > 0} color={color} />}
      <T testID="semana-cambio" maxFontSizeMultiplier={1} style={[s.cambio, { color }]}>{viejo ? t.sinNuevo : !x ? t.sigue : t.monto(q(x), x > 0)}</T>
    </View>
    <T testID="semana-tanque" style={s.linea}>{fr.ley ? t.ley : viejo ? t.viejoAviso(dias(w.fecha, Date.now())) : !x ? t.sinCambio(p.tanque) : m.de === 'mes' ? t.contraMes(p.tanque, q(w.cambio), w.cambio) : t.contraSemana(p.tanque, q(w.cambio), x > 0)}</T>
  </View>;
}
const s = StyleSheet.create({
  trazo: { marginHorizontal: -M, marginTop: 6 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cambio: { fontFamily: F.fuerte, fontSize: 30, lineHeight: 35 },
  linea: { fontSize: 17, lineHeight: 22, color: C.blanco },
});
