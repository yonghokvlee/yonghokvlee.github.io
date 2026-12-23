import { useState } from 'react';
import { Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Boton, Ficha, T } from './base';
import { anual, conOtroServicio, fecha, frescura, movida, q, raro, veredicto, type Datos } from './logica';
import { AUTOS, type Prefs } from './datos';
import { C, F, NIVEL } from './tema';
import type { Textos } from './textos';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'ok'];
/** Cuatro toques y sale la respuesta: el punto decimal se pone solo. Con dos o tres cifras, el botón de listo completa con ceros. */
export function Consulta({ d, p, t, cambiar, elegirLugar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; elegirLugar: () => void }) {
  const [n, setN] = useState(''), chico = useWindowDimensions().height < 660;
  const listo = n.length === 4, precio = Number(n) / 100;
  const v = listo ? veredicto(d, p, p.comb, p.servicio, precio) : null, mal = v && raro(v, precio), fr = frescura(d, Date.now()), otro = v && conOtroServicio(d, p, p.comb, p.servicio, precio);
  const tecla = (k: string) => setN((x) => (k === '<' ? x.slice(0, -1) : k === 'ok' ? (x.length > 1 ? x.padEnd(4, '0') : x) : x.length < 4 ? x + k : x));
  const visto = (n.slice(0, 2).padEnd(2, '-') + '.' + n.slice(2).padEnd(2, '-'));
  return <View testID="consulta" style={[s.caja, chico && { padding: 8, gap: 6 }]}>
    <View style={[s.rotulo, chico && { paddingVertical: 2 }]}>
      <View style={{ flex: 1 }}>
        <T accessibilityRole="header" style={s.pregunta}>{listo ? t.tuyo : t.pregunta}</T>
        {!listo && !chico && <T style={s.ayuda}>{t.ayuda}</T>}
      </View>
      <T testID="visor" maxFontSizeMultiplier={1} style={s.visor}>Q{visto}</T>
    </View>
    {p.elegido && <View style={s.fila}>
      <Ficha testID="serv-a" texto={t.auto} activa={p.servicio === 'a'} onPress={() => cambiar({ servicio: 'a' })} />
      <Ficha testID="serv-c" texto={t.completo} activa={p.servicio === 'c'} onPress={() => cambiar({ servicio: 'c' })} />
    </View>}
    {!v ? <View style={s.teclado}>{TECLAS.map((k) =>
      <Pressable key={k} testID={`t-${k === '<' ? 'borrar' : k}`} accessibilityRole="button" accessibilityLabel={k === '<' ? t.borrar : k === 'ok' ? t.ok : k} onPress={() => tecla(k)} style={({ pressed }) => [s.tecla, chico && { height: 44 }, s.teclaV, k === 'ok' && n.length > 1 && { backgroundColor: C.ambar, borderColor: C.tinta }, pressed && { backgroundColor: C.ambar }]}>
        <T maxFontSizeMultiplier={1} style={s.teclaT}>{k === '<' ? '⌫' : k === 'ok' ? '✓' : k}</T>
      </Pressable>)}</View>
      : mal ? <View testID="raro" style={{ gap: 10 }}><T style={{ fontFamily: F.fuerte }}>{t.raro}</T><View style={s.fila}><Boton testID="corregir" fuerte texto={t.corregir} onPress={() => setN('')} /></View></View>
      : !p.elegido ? <View testID="primera" style={{ gap: 10 }}>
        <T style={{ fontFamily: F.fuerte }}>{t.primera}</T>
        <Pressable testID="confirmar-lugar" accessibilityRole="button" onPress={elegirLugar} style={s.lugar}><T style={s.lugarT}>{p.mun}</T><T style={{ color: C.verde, fontFamily: F.fuerte, textDecorationLine: 'underline' }}>{t.otroLugar}</T></Pressable>
        <View style={s.fila}>{AUTOS.map(([k, gal]) => <Ficha key={k} testID={`auto-${k}`} texto={t.autos[k]} activa={p.tanque === gal} onPress={() => cambiar({ tanque: gal })} />)}</View>
        <View style={s.fila}>
          <Boton testID="primera-a" fuerte texto={t.auto} onPress={() => cambiar({ servicio: 'a', elegido: true })} />
          <Boton testID="primera-c" fuerte texto={t.completo} onPress={() => cambiar({ servicio: 'c', elegido: true })} />
        </View>
      </View>
      : fr.estado === 'viejo' ? <View testID="sin-datos" accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        <View style={[s.veredicto, { backgroundColor: C.gris }]}><View style={{ flex: 1 }}><T style={[s.nivel, { color: C.blanco }]}>{t.noSe}</T><T style={{ color: C.blanco }}>{fr.ley ? t.ley : t.viejoAviso(fr.dias)}</T></View></View>
        <View style={s.fila}><Boton testID="otro" fuerte texto={t.otro} onPress={() => setN('')} /></View>
      </View>
      : <View testID={`nivel-${v.nivel}`} accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        <View style={[s.veredicto, { backgroundColor: NIVEL[v.nivel].fondo }]}>
          <Svg width={52} height={52} viewBox="0 0 24 24"><Circle cx={12} cy={12} r={10} fill="none" stroke={NIVEL[v.nivel].texto} strokeWidth={1.8} /><Circle cx={8.7} cy={9.5} r={1.4} fill={NIVEL[v.nivel].texto} /><Circle cx={15.3} cy={9.5} r={1.4} fill={NIVEL[v.nivel].texto} /><Path d={NIVEL[v.nivel].cara} stroke={NIVEL[v.nivel].texto} strokeWidth={1.8} fill="none" strokeLinecap="round" /></Svg>
          <View style={{ flex: 1 }}>
            <T testID="respuesta" style={[s.nivel, { color: NIVEL[v.nivel].texto }]}>{t.nivel[v.nivel]}</T>
            <T testID="tanque" style={{ color: NIVEL[v.nivel].texto }}>{v.nivel === 'normal' ? t.parecido : v.dif > 0.1 ? t.mas(q(v.dif * p.tanque)) : v.dif > -0.1 ? t.igual : t.menos(q(v.dif * p.tanque))}</T>
            {v.nivel !== 'normal' && Math.abs(v.dif) > 0.1 && <T testID="anual" style={{ fontSize: 16, lineHeight: 20, color: NIVEL[v.nivel].texto }}>{t.anual(anual(v.dif * p.tanque))}</T>}
          </View>
        </View>
        {otro && <Pressable testID="otra-forma" accessibilityRole="button" onPress={() => cambiar({ servicio: p.servicio === 'a' ? 'c' : 'a' })} style={s.otra}><T style={s.otraT}>{p.servicio === 'a' ? t.siAtienden(t.nivel[otro]) : t.siSolo(t.nivel[otro])}</T></Pressable>}
        {(fr.estado === 'espera' || movida(d, p.comb)) && <T testID="aviso" style={s.aviso}>{t.espera}</T>}
        <View style={s.fila}>
          <Boton testID="compartir" texto={t.compartir} onPress={() => { Share.share({ message: t.mensaje(t.comb[p.comb], q(precio), p.mun, t.nivel[v.nivel].toLowerCase(), q(v.justo)) }).catch(() => {}); }} />
          <Boton testID="otro" fuerte texto={t.otro} onPress={() => setN('')} />
        </View>
        <View style={s.dato}>
          <View style={{ flex: 1 }}><T>{v.estimado ? t.justoEst : t.justo}, {p.mun}</T><T style={s.nota}>{v.estimado ? t.estimado(fecha(v.fecha, p.idioma)) : t.ref(fecha(v.fecha, p.idioma))}</T></View>
          <T testID="justo" style={s.num}>{q(v.justo)}</T>
        </View>
      </View>}
  </View>;
}
const s = StyleSheet.create({
  caja: { backgroundColor: C.blanco, borderRadius: 16, borderWidth: 1.5, borderColor: C.linea, padding: 10, gap: 8 },
  rotulo: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.noche, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  pregunta: { fontFamily: F.fuerte, fontSize: 19, lineHeight: 22, color: C.blanco },
  ayuda: { fontSize: 15, lineHeight: 18, color: '#C9DAD3' },
  visor: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 48, color: C.ambar },
  fila: { flexDirection: 'row', gap: 8 },
  teclado: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 5 },
  tecla: { width: '32%', height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  teclaV: { backgroundColor: C.crema, borderWidth: 1.5, borderColor: C.linea },
  teclaT: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 32 },
  lugar: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1.5, borderColor: C.tinta, backgroundColor: C.crema },
  lugarT: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26, flexShrink: 1 },
  otra: { minHeight: 44, justifyContent: 'center', borderRadius: 10, borderWidth: 1.5, borderColor: C.linea, paddingHorizontal: 10 },
  otraT: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 21, color: C.verde, textDecorationLine: 'underline' },
  aviso: { fontFamily: F.fuerte, fontSize: 16, lineHeight: 20, backgroundColor: C.ambar, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, overflow: 'hidden' },
  veredicto: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12 },
  nivel: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 36 },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  num: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 28 },
  nota: { fontSize: 15, lineHeight: 19, color: C.gris },
});
