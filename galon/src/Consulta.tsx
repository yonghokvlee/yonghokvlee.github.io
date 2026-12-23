import { useState } from 'react';
import { Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Boton, Icono, Opciones, T } from './base';
import { anual, conOtroServicio, fecha, frescura, movida, q, raro, semana, veredicto, type Comb, type Datos, type Servicio } from './logica';
import type { Seccion } from './Barra';
import { AUTOS, type Cargas, type Prefs } from './datos';
import { Medidor } from './Medidor';
import { useCorrido } from './movimiento';
import { Semana, Trazo } from './Semana';
import { C, F, M, NIVEL } from './tema';
import type { Textos } from './textos';

const TECLAS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['<', '0', 'ok']];
/** Cuatro toques y sale la respuesta: el punto decimal se pone solo. Con dos o tres cifras, el botón de listo completa con ceros. */
export function Consulta({ d, p, t, cambiar, elegirLugar, cargas, ir }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; elegirLugar: () => void; cargas: Cargas; ir: (x: Seccion) => void }) {
  const [n, setN] = useState(''), [anotado, setAnotado] = useState(''), alto = useWindowDimensions().height, chico = alto < 660, holgado = alto >= 700;
  const listo = n.length === 4, precio = Number(n) / 100;
  const v = listo ? veredicto(d, p, p.comb, p.servicio, precio) : null, mal = v && raro(v, precio), fr = frescura(d, Date.now()), otro = v && conOtroServicio(d, p, p.comb, p.servicio, precio);
  const tecla = (k: string) => setN((x) => (k === '<' ? x.slice(0, -1) : k === 'ok' ? (x.length > 1 ? x.padEnd(4, '0') : x) : x.length < 4 ? x + k : x));
  const clave = `${n}${p.comb}${p.servicio}${p.mun}`;
  const visto = n.slice(0, 2).padEnd(2, '-') + '.' + n.slice(2).padEnd(2, '-'), w = semana(d, p.dep, p.comb), corrido = useCorrido(w.precio).toFixed(2).padStart(5, '0'), tono = v && NIVEL[v.nivel].texto;
  return <View testID="consulta" style={{ flexGrow: 1 }}>
    <View style={[s.pantalla, listo && !p.elegido && { paddingBottom: 12 }]}>
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      {!listo && <T accessibilityRole="header" style={[s.pregunta, alto < 660 && s.preguntaChica]}>{t.pregunta}</T>}
      <View style={s.renglon}>
        <Numero bajo={alto < 600} id={n ? 'visor' : 'semana-precio'} texto={n ? visto : corrido} lee={q(w.precio)} />
        <T testID={n ? undefined : 'semana-fecha'} style={[s.rotulo, !!n && { color: C.ambar, fontFamily: F.fuerte }]}>{n ? t.tuyo : `${t.promedio(p.dep)}, ${w.est ? t.estimadoAl(fecha(w.fecha, p.idioma)) : fecha(w.fecha, p.idioma)}`}</T>
      </View>
      {!listo && <><Semana d={d} p={p} t={t} />{alto >= 700 && <Pressable testID="ver-precios" accessibilityRole="button" accessibilityLabel={t.tabs[1]} onPress={() => ir('precios')}><Trazo d={d} p={p} /></Pressable>}{alto >= 600 ? <T testID="ayuda" style={s.ayuda}>{t.ayuda}</T> : <View style={{ height: 8 }} />}</>}
      {listo && p.elegido && <Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => cambiar({ servicio })} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} />}
    </View>
    {!v ? <View style={s.teclado}>{TECLAS.map((f, i) => <View key={i} style={[s.filaT, i > 0 && { borderTopWidth: 1 }]}>{f.map((k, j) =>
      <Pressable key={k} testID={`t-${k === '<' ? 'borrar' : k}`} accessibilityRole="button" accessibilityLabel={k === '<' ? t.borrar : k === 'ok' ? t.ok : k} onPress={() => tecla(k)} style={({ pressed }) => [s.tecla, chico && { minHeight: 45 }, j > 0 && { borderLeftWidth: 1 }, ((k === 'ok' && n.length > 1) || pressed) && { backgroundColor: C.ambar }]}>
        {k === '<' ? <Icono de="borrar" tam={26} color={n ? C.tinta : C.gris} /> : k === 'ok' ? <Icono de="listo" tam={26} color={n.length > 1 ? C.tinta : C.gris} /> : <T maxFontSizeMultiplier={1} style={s.teclaT}>{k}</T>}
      </Pressable>)}</View>)}</View>
      : mal ? <View testID="raro" style={s.cuerpo}><T style={s.titulo}>{t.raro}</T><View style={s.fila}><Boton testID="corregir" fuerte texto={t.corregir} onPress={() => { setN(''); setAnotado(''); }} /></View></View>
      : !p.elegido ? <View testID="primera" style={s.cuerpo}>
        <T style={s.titulo}>{t.primera}</T>
        <Pressable testID="confirmar-lugar" accessibilityRole="button" onPress={elegirLugar} style={s.lugar}><T style={s.lugarT}>{p.mun}</T><T style={s.enlace}>{t.otroLugar}</T></Pressable>
        <Opciones activa={p.tanque} elegir={(tanque) => cambiar({ tanque })} lista={AUTOS.map(([k, gal]) => ({ k: gal, id: `auto-${k}`, texto: t.autos[k] }))} />
        <View style={s.fila}>
          <Boton testID="primera-a" fuerte texto={t.auto} onPress={() => cambiar({ servicio: 'a', elegido: true })} />
          <Boton testID="primera-c" fuerte texto={t.completo} onPress={() => cambiar({ servicio: 'c', elegido: true })} />
        </View>
      </View>
      : fr.estado === 'viejo' ? <View testID="sin-datos" accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL.normal.fondo }]}><T style={s.nivel}>{t.noSe}</T><T>{fr.ley ? t.ley : t.viejoAviso(fr.dias)}</T></View>
        <View style={s.cuerpo}><View style={s.fila}><Boton testID="otro" fuerte texto={t.otro} onPress={() => { setN(''); setAnotado(''); }} /></View></View>
      </View>
      : <View testID={`nivel-${v.nivel}`} accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL[v.nivel].fondo }]}>
          <View style={holgado ? { alignItems: 'center', gap: 8, paddingTop: 8 } : s.renglon}>{holgado && <Medidor k={2} dif={v.dif} nivel={v.nivel} color={tono!} />}<T testID="respuesta" maxFontSizeMultiplier={1.1} style={[s.nivel, { color: tono! }, holgado ? s.nivelGrande : { flex: 1 }]}>{t.nivel[v.nivel]}</T>{!holgado && <Medidor dif={v.dif} nivel={v.nivel} color={tono!} />}</View>
          <T testID="tanque" style={{ color: tono!, fontSize: 20, lineHeight: 26, fontFamily: F.fuerte }}>{v.nivel === 'normal' ? t.parecido : v.dif > 0.1 ? t.mas(q(v.dif * p.tanque)) : v.dif > -0.1 ? t.igual : t.menos(q(v.dif * p.tanque))}</T>
          {v.nivel !== 'normal' && Math.abs(v.dif) > 0.1 && <T testID="anual" style={{ fontSize: 17, lineHeight: 22, color: tono! }}>{t.anual(anual(v.dif * p.tanque))}</T>}
        </View>
        <View style={s.cuerpo}>
          {(fr.estado === 'espera' || movida(d, p.comb)) && <T testID="aviso" style={s.aviso}>{t.espera}</T>}
          {otro && <Pressable testID="otra-forma" accessibilityRole="button" onPress={() => cambiar({ servicio: p.servicio === 'a' ? 'c' : 'a' })} style={{ minHeight: 44, justifyContent: 'center' }}><T style={s.enlace}>{p.servicio === 'a' ? t.siAtienden(t.nivel[otro]) : t.siSolo(t.nivel[otro])}</T></Pressable>}
          <View style={s.fila}>
            {anotado === clave ? <Boton testID="ver-cargas" texto={`${t.guardado}. ${t.verCargas}`} onPress={() => ir('cargas')} />
              : <Boton testID="anotar" texto={t.guardar} onPress={() => { cargas.anotar({ comb: p.comb, mun: p.mun, precio, gal: p.tanque, justo: v.justo }); setAnotado(clave); }} />}
            <Boton testID="otro" fuerte texto={t.otro} onPress={() => { setN(''); setAnotado(''); }} />
          </View>
          <T style={s.nota}>{v.estimado ? t.justoEst : t.justo} <T testID="justo" style={[s.nota, { fontFamily: F.fuerte, color: C.tinta }]}>{q(v.justo)}</T>, {v.estimado ? t.estimado(fecha(v.fecha, p.idioma)) : t.ref(fecha(v.fecha, p.idioma))}</T>
          <Pressable testID="a-adivinar" accessibilityRole="button" onPress={() => ir('precios')} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T style={s.enlace}>{t.adivinaCorta}</T></Pressable>
          <Pressable testID="compartir" accessibilityRole="button" onPress={() => { Share.share({ message: t.mensaje(t.comb[p.comb], q(precio), p.mun, t.nivel[v.nivel].toLowerCase(), q(v.justo)) }).catch(() => {}); }} style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T style={s.enlace}>{t.compartir}</T></Pressable>
        </View>
      </View>}
  </View>;
}
/** El precio con los segmentos apagados detrás, como en la bomba. */
const Numero = ({ id, texto, lee, bajo }: { id: string; texto: string; lee: string; bajo: boolean }) => <View>
  <T accessible={false} aria-hidden maxFontSizeMultiplier={1} style={[s.numero, s.fantasma, bajo && s.bajo]}>88.88</T>
  <T testID={id} accessibilityLabel={id === 'visor' ? `Q${texto}` : lee} maxFontSizeMultiplier={1} style={[s.moneda, bajo && s.bajo]}>Q<T maxFontSizeMultiplier={1} style={[s.numero, bajo && s.bajo]}>{texto}</T></T>
</View>;
const s = StyleSheet.create({
  pantalla: { backgroundColor: C.noche, paddingHorizontal: M, overflow: 'hidden' },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pregunta: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 37, color: C.blanco, marginTop: 4 },
  preguntaChica: { fontSize: 26, lineHeight: 30 },
  rotulo: { flex: 1, fontSize: 17, lineHeight: 21, color: C.tenue },
  ayuda: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 25, color: C.ambar, marginTop: 8, marginBottom: 10 },
  moneda: { fontFamily: F.fuerte, fontSize: 40, lineHeight: 74, color: C.ambar, letterSpacing: 4 },
  numero: { fontFamily: F.bomba, fontSize: 50, lineHeight: 74, letterSpacing: 0, color: C.ambar },
  bajo: { lineHeight: 58 },
  fantasma: { position: 'absolute', right: 0, color: '#22312D' },
  teclado: { flexGrow: 1 },
  filaT: { flexDirection: 'row', flexGrow: 1, borderColor: C.linea },
  tecla: { flex: 1, minHeight: 54, justifyContent: 'center', alignItems: 'center', borderColor: C.linea },
  teclaT: { fontSize: 32, lineHeight: 38 },
  cuerpo: { paddingHorizontal: M, paddingVertical: 14, gap: 12 },
  titulo: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
  fila: { flexDirection: 'row', gap: 12 },
  lugar: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderColor: C.linea },
  lugarT: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 29, flexShrink: 1 },
  enlace: { fontFamily: F.fuerte, textDecorationLine: 'underline' },
  aviso: { fontSize: 17, lineHeight: 22 },
  veredicto: { paddingHorizontal: M, paddingVertical: 14, gap: 2 },
  nivel: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 46 },
  nivelGrande: { fontSize: 58, lineHeight: 62, alignSelf: 'flex-start' },
  nota: { fontSize: 17, lineHeight: 22, color: C.gris },
});
