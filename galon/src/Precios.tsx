import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { activarAvisos, HAY_AVISOS } from './aviso';
import { Opciones, T } from './base';
import type { Prefs } from './datos';
import { fecha, frescura, q, serie, suele, veredicto, type Comb, type Datos } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

const ARRIBA = 14, ABAJO = 26;
/** Un precio grande y, al lado, de qué es. */
const Rotulo = ({ valor, texto, id }: { valor: number; texto: string; id: string }) => <View style={s.renglon}>
  <T testID={`${id}-precio`} accessibilityLabel={q(valor)} maxFontSizeMultiplier={1} style={s.moneda}>Q<T maxFontSizeMultiplier={1} style={s.numero}>{valor.toFixed(2)}</T></T>
  <T testID={`${id}-fecha`} style={s.rotulo}>{texto}</T>
</View>;
/** El promedio de cada semana. Con servicio completo solo se ve cuánto ha cambiado el autoservicio desde cada semana, sin sus precios: al lado del propio, se tomaban por el mismo precio. El dedo, o las flechas del lector de pantalla, pasan de una semana a otra. */
function Grafica({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const AL = Math.max(180, Math.min(330, useWindowDimensions().height - (p.servicio === 'c' ? 570 : 490))), [largo, setLargo] = useState(0), [sel, setSel] = useState<number | null>(null), an = Math.min(520, useWindowDimensions().width) - M * 2, der = an - 34;
  const todo = serie(d, p.dep, p.comb), fin = Date.parse(todo.at(-1)!.f), l = todo.filter((x) => fin - Date.parse(x.f) <= (largo ? 366 : 92) * 864e5);
  useEffect(() => setSel(null), [largo, p.comb, p.dep]);
  const vs = l.map((x) => x.v), min = Math.min(...vs), max = Math.max(...vs), solo = p.servicio === 'c', base = solo ? l.at(-1)!.v : 0, piso = base + Math.floor(min - base), techo = Math.max(piso + 2, base + Math.ceil(max - base)), t0 = Date.parse(l[0].f);
  const x = (f: string) => ((Date.parse(f) - t0) / Math.max(1, fin - t0)) * der, y = (v: number) => ARRIBA + (1 - (v - piso) / (techo - piso)) * (AL - ARRIBA - ABAJO);
  const i = Math.min(sel ?? l.length - 1, l.length - 1), a = l[i], hoy = l.at(-1)!, dif = Math.round((hoy.v - (i === l.length - 1 ? l[0] : a).v) * 100) / 100;
  const tocar = (px: number) => setSel(l.reduce((m, o, k) => (Math.abs(x(o.f) - px) < Math.abs(x(l[m].f) - px) ? k : m), 0));
  const tramo = (est: boolean) => l.slice(1).map((o, k) => (o.est === est ? `M${x(l[k].f).toFixed(1)} ${y(l[k].v).toFixed(1)} L${x(o.f).toFixed(1)} ${y(o.v).toFixed(1)}` : '')).join(' ');
  const lineas = [piso, (piso + techo) / 2, techo], eje = (v: number) => { const n = Math.round((v - base) * 10) / 10; return `${solo ? (n > 0 ? '+' : n < 0 ? '−' : '') : ''}Q${Number.isInteger(n) ? Math.abs(n) : Math.abs(n).toFixed(1)}`; }, corta = (f: string) => fecha(f, p.idioma, f.slice(0, 4) !== hoy.f.slice(0, 4));
  return <View testID="grafica">
    {p.servicio === 'c' ? <T style={s.linea}>{sel === null ? <T testID="grafica-fecha" style={s.linea}>{t.promedio(p.dep)}</T> : <T testID="grafica-fecha" style={s.linea}>{`${t.promedio(p.dep)}, ${a.est ? t.estimadoAl(corta(a.f)) : corta(a.f)}`}</T>}</T>
      : <Rotulo id="grafica" valor={a.v} texto={`${t.promedio(p.dep)}, ${a.est ? t.estimadoAl(corta(a.f)) : corta(a.f)}`} />}
    <View testID="grafica-toque" accessible accessibilityRole="adjustable" accessibilityLabel={t.tocaGrafica} accessibilityValue={{ text: solo ? t.hoyVs(q(dif), dif, corta((i === l.length - 1 ? l[0] : a).f), corta(hoy.f)) : `${corta(a.f)}, ${q(a.v)}` }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => setSel(Math.max(0, Math.min(l.length - 1, i + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => tocar(e.nativeEvent.locationX)} onResponderMove={(e) => tocar(e.nativeEvent.locationX)} style={{ width: an, height: AL }}>
      <View pointerEvents="none"><Svg width={an} height={AL}>
        {lineas.map((v) => <Line key={v} x1={0} x2={der} y1={y(v)} y2={y(v)} stroke="#33443F" strokeWidth={1} />)}
        <Path d={`${l.map((o, k) => `${k ? 'L' : 'M'}${x(o.f).toFixed(1)} ${y(o.v).toFixed(1)}`).join(' ')} L${der} ${AL - ABAJO} L0 ${AL - ABAJO} Z`} fill={C.sombra} />
        <Path d={tramo(true)} stroke={C.ambar} strokeWidth={2.5} strokeDasharray="2 4" fill="none" /><Path d={tramo(false)} stroke={C.ambar} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        <Line x1={x(a.f)} x2={x(a.f)} y1={ARRIBA} y2={AL - ABAJO} stroke={C.blanco} strokeWidth={1} /><Circle cx={x(a.f)} cy={y(a.v)} r={6} fill={C.ambar} stroke={C.noche} strokeWidth={2} />
      </Svg>
      {lineas.map((v) => <T key={v} maxFontSizeMultiplier={1} style={[s.eje, { position: 'absolute', right: 0, top: y(v) - 9 }]}>{eje(v)}</T>)}
      <View style={[s.meses, { width: der }]}>{[l[0], l[l.length >> 1], hoy].map((o, k) => <T key={k} maxFontSizeMultiplier={1} style={s.eje}>{corta(o.f)}</T>)}</View></View>
    </View>
    <Opciones oscuro activa={largo} elegir={setLargo} lista={t.periodo.map((texto, k) => ({ k, id: `periodo-${k}`, texto }))} />
    <T testID="grafica-cambio" style={s.fuerte}>{t.hoyVs(q(dif), dif, corta((i === l.length - 1 ? l[0] : a).f), corta(hoy.f))}</T>
    {p.servicio === 'a' && <T testID="grafica-rango" style={s.linea}>{t.entre(q(min), q(max))}</T>}
    <T style={s.linea}>{l.some((o) => o.est) ? t.trazoEst : t.tocaGrafica}</T>
  </View>;
}
export function Precios({ d, p, t, cambiar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void }) {
  const [no, setNo] = useState(false), h = frescura(d, Date.now()).estado === 'viejo' ? null : suele(d, p.comb), co = veredicto(d, p, p.comb, 'c', 30);
  const avisos = async (si: boolean) => { const bien = await activarAvisos(si, t.canal, d); setNo(si && !bien); cambiar({ avisos: si && bien }); };
  return <View testID="precios" style={{ flexGrow: 1 }}>
    <View style={s.pantalla}>
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      {p.servicio === 'c' && <View testID="en-completo" style={{ paddingTop: 10 }}><T accessibilityRole="header" style={s.fuerte}>{t.soloAuto}</T><T style={s.linea}>{t.enCompleto(q(co.techo), co.estimado ? t.estimadoAl(fecha(co.fecha, p.idioma)) : fecha(co.fecha, p.idioma))}</T></View>}
      <Grafica d={d} p={p} t={t} />
    </View>
    {h && <View style={[s.bloque, s.raya]}><T testID="suele">{t.suele(h.de10, h.veces, h.va === 'sube')}</T></View>}
    {HAY_AVISOS && <View style={[s.bloque, s.raya]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{t.avisar}</T><T style={s.gris}>{t.avisarSub}</T></View><Switch testID="avisos" accessibilityLabel={t.avisar} value={p.avisos} onValueChange={avisos} trackColor={{ true: C.bajo, false: C.gris }} thumbColor={C.blanco} style={{ minHeight: 44 }} /></View>
      {no && <Pressable testID="ajustes" accessibilityRole="button" onPress={() => { Linking.openSettings().catch(() => {}); }} style={{ minHeight: 44, justifyContent: 'center' }}><T>{t.avisarNo} <T style={{ fontFamily: F.fuerte, textDecorationLine: 'underline' }}>{t.ajustes}</T></T></Pressable>}
    </View>}
  </View>;
}
const s = StyleSheet.create({
  pantalla: { flexGrow: 1, backgroundColor: C.noche, paddingHorizontal: M, paddingBottom: 16 },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  moneda: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 60, color: C.ambar, letterSpacing: 4 },
  numero: { fontFamily: F.bomba, fontSize: 40, lineHeight: 60, letterSpacing: 0, color: C.ambar },
  rotulo: { flex: 1, fontSize: 17, lineHeight: 21, color: C.tenue },
  eje: { fontSize: 14, lineHeight: 18, color: C.tenue },
  meses: { position: 'absolute', bottom: 0, left: 0, flexDirection: 'row', justifyContent: 'space-between' },
  fuerte: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 27, color: C.blanco, marginTop: 4 },
  linea: { fontSize: 17, lineHeight: 22, color: C.tenue, marginTop: 2 },
  bloque: { paddingHorizontal: M, paddingVertical: 14 },
  raya: { borderBottomWidth: 1, borderColor: C.linea },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris },
});
