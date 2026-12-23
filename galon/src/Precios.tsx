import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { activarAvisos, HAY_AVISOS } from './aviso';
import { Boton, Enlace, Opciones, T } from './base';
import type { Adivinas, Prefs } from './datos';
import { fecha, q, serie, type Comb, type Datos, type Estacion, type Servicio } from './logica';
import { Proxima, Resultados } from './Proxima';
import { C, F, M } from './tema';
import type { Textos } from './textos';

const AL = 190, ARRIBA = 14, ABAJO = 26;
/** El promedio de cada semana. El dedo, o las flechas del lector de pantalla, pasan de una semana a otra. */
function Grafica({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const [largo, setLargo] = useState(1), [sel, setSel] = useState<number | null>(null), an = Math.min(520, useWindowDimensions().width) - M * 2, der = an - 34;
  const todo = serie(d, p.dep, p.comb), fin = Date.parse(todo.at(-1)!.f), l = todo.filter((x) => fin - Date.parse(x.f) <= (largo ? 366 : 92) * 864e5);
  useEffect(() => setSel(null), [largo, p.comb, p.dep]);
  const vs = l.map((x) => x.v), min = Math.min(...vs), max = Math.max(...vs), piso = Math.floor(min), techo = Math.max(piso + 2, Math.ceil(max)), t0 = Date.parse(l[0].f);
  const x = (f: string) => ((Date.parse(f) - t0) / Math.max(1, fin - t0)) * der, y = (v: number) => ARRIBA + (1 - (v - piso) / (techo - piso)) * (AL - ARRIBA - ABAJO);
  const i = Math.min(sel ?? l.length - 1, l.length - 1), a = l[i], hoy = l.at(-1)!, dif = Math.round((hoy.v - (i === l.length - 1 ? l[0] : a).v) * 100) / 100;
  const tocar = (px: number) => setSel(l.reduce((m, o, k) => (Math.abs(x(o.f) - px) < Math.abs(x(l[m].f) - px) ? k : m), 0));
  const tramo = (est: boolean) => l.slice(1).map((o, k) => (o.est === est ? `M${x(l[k].f).toFixed(1)} ${y(l[k].v).toFixed(1)} L${x(o.f).toFixed(1)} ${y(o.v).toFixed(1)}` : '')).join(' ');
  const lineas = [piso, (piso + techo) / 2, techo], corta = (f: string) => fecha(f, p.idioma, f.slice(0, 4) !== hoy.f.slice(0, 4));
  return <View testID="grafica">
    <View style={s.renglon}>
      <T testID="grafica-precio" accessibilityLabel={q(a.v)} maxFontSizeMultiplier={1} style={s.moneda}>Q<T maxFontSizeMultiplier={1} style={s.numero}>{a.v.toFixed(2)}</T></T>
      <T testID="grafica-fecha" style={s.rotulo}>{t.promedio(p.dep)}, {a.est ? t.estimadoAl(corta(a.f)) : corta(a.f)}</T>
    </View>
    <View testID="grafica-toque" accessible accessibilityRole="adjustable" accessibilityLabel={t.tocaGrafica} accessibilityValue={{ text: `${corta(a.f)}, ${q(a.v)}` }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => setSel(Math.max(0, Math.min(l.length - 1, i + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={(e) => tocar(e.nativeEvent.locationX)} onResponderMove={(e) => tocar(e.nativeEvent.locationX)} style={{ width: an, height: AL }}>
      <View pointerEvents="none"><Svg width={an} height={AL}>
        {lineas.map((v) => <Line key={v} x1={0} x2={der} y1={y(v)} y2={y(v)} stroke="#33443F" strokeWidth={1} />)}
        <Path d={`${l.map((o, k) => `${k ? 'L' : 'M'}${x(o.f).toFixed(1)} ${y(o.v).toFixed(1)}`).join(' ')} L${der} ${AL - ABAJO} L0 ${AL - ABAJO} Z`} fill={C.sombra} />
        <Path d={tramo(true)} stroke={C.ambar} strokeWidth={2.5} strokeDasharray="2 4" fill="none" /><Path d={tramo(false)} stroke={C.ambar} strokeWidth={2.5} strokeLinecap="round" fill="none" />
        <Line x1={x(a.f)} x2={x(a.f)} y1={ARRIBA} y2={AL - ABAJO} stroke={C.blanco} strokeWidth={1} /><Circle cx={x(a.f)} cy={y(a.v)} r={6} fill={C.ambar} stroke={C.noche} strokeWidth={2} />
      </Svg>
      {lineas.map((v) => <T key={v} maxFontSizeMultiplier={1} style={[s.eje, { position: 'absolute', right: 0, top: y(v) - 9 }]}>{Number.isInteger(v) ? `Q${v}` : `Q${v.toFixed(1)}`}</T>)}
      <View style={[s.meses, { width: der }]}>{[l[0], l[l.length >> 1], hoy].map((o, k) => <T key={k} maxFontSizeMultiplier={1} style={s.eje}>{corta(o.f)}</T>)}</View></View>
    </View>
    <Opciones oscuro activa={largo} elegir={setLargo} lista={t.periodo.map((texto, k) => ({ k, id: `periodo-${k}`, texto }))} />
    <T testID="grafica-cambio" style={s.fuerte}>{t.hoyVs(q(dif), dif, corta((i === l.length - 1 ? l[0] : a).f))}</T>
    <T testID="grafica-rango" style={s.linea}>{t.entre(q(min), q(max))}</T>
    <T style={s.linea}>{l.some((o) => o.est) ? t.trazoEst : t.tocaGrafica}</T>
  </View>;
}
const mapa = (e: Estacion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolinera ${e[0]} ${e[1]}, ${e[2]}, ${e[3]}, Guatemala`)}`;
function Baratas({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const [serv, setServ] = useState<Servicio>(p.servicio), [todas, setTodas] = useState(false);
  if (!d.baratas) return null;
  const l = d.baratas[serv].filter((e) => e[4 + p.comb] !== null).sort((a, b) => (a[4 + p.comb] as number) - (b[4 + p.comb] as number));
  return <View testID="baratas" style={s.bloque}>
    <T accessibilityRole="header" style={s.titulo}>{t.baratas}</T>
    <T style={s.gris}>{t.baratasSub(fecha(d.baratas.fecha, p.idioma))}</T>
    <Opciones<Servicio> activa={serv} elegir={setServ} lista={[{ k: 'a', id: 'baratas-a', texto: t.auto }, { k: 'c', id: 'baratas-c', texto: t.completo }]} />
    {l.slice(0, todas ? 99 : 5).map((e, i) => <Enlace key={i} testID={`estacion-${i}`} url={mapa(e)} style={s.estacion}>
      <View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{e[1].replace(/^Estaci[oó]n (de Servicio )?/i, '').replace(/^./, (x) => x.toUpperCase())}</T><T style={s.gris}>{e[0]}, {e[2]}, {e[3]}</T></View><T style={s.precio}>{q(e[4 + p.comb] as number)}</T>
    </Enlace>)}
    <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="ver-todas" texto={todas ? t.verMenos : t.verTodas(l.length)} onPress={() => setTodas(!todas)} /></View>
  </View>;
}
export function Precios({ d, p, t, cambiar, adivinas }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; adivinas: Adivinas }) {
  const [no, setNo] = useState(false);
  const avisos = async (si: boolean) => { const bien = await activarAvisos(si, t.canal, d); setNo(si && !bien); cambiar({ avisos: si && bien }); };
  return <View testID="precios" style={{ flexGrow: 1 }}>
    <Resultados t={t} adivinas={adivinas} />
    <View style={s.pantalla}>
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      <Grafica d={d} p={p} t={t} />
    </View>
    <Proxima d={d} p={p} t={t} adivinas={adivinas} />
    {HAY_AVISOS && <View style={[s.bloque, s.raya]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{t.avisar}</T><T style={s.gris}>{t.avisarSub}</T></View><Switch testID="avisos" accessibilityLabel={t.avisar} value={p.avisos} onValueChange={avisos} trackColor={{ true: C.bajo, false: C.gris }} thumbColor={C.blanco} style={{ minHeight: 44 }} /></View>
      {no && <Pressable testID="ajustes" accessibilityRole="button" onPress={() => { Linking.openSettings().catch(() => {}); }} style={{ minHeight: 44, justifyContent: 'center' }}><T>{t.avisarNo} <T style={{ fontFamily: F.fuerte, textDecorationLine: 'underline' }}>{t.ajustes}</T></T></Pressable>}
    </View>}
    <Baratas d={d} p={p} t={t} />
  </View>;
}
const s = StyleSheet.create({
  pantalla: { backgroundColor: C.noche, paddingHorizontal: M, paddingBottom: 16 },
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
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris },
  estacion: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: C.linea },
  precio: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
});
