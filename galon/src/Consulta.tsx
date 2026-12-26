import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import type { Seccion } from './Barra';
import { Bomba, Boton, Icono, Opciones, T } from './base';
import type { Cargas, Prefs } from './datos';
import { fecha, frescura, movida, q, raro, veredicto, type Comb, type Datos, type Servicio } from './logica';
import { Medidor } from './Medidor';
import { C, F, M, NIVEL } from './tema';
import type { Textos } from './textos';

/** Las marcas que más se ven en carretera; las demás se escriben. */
const MARCAS = ['Shell', 'Puma', 'Uno', 'Texaco'], OTRA = '+';
const TECLAS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['<', '0', 'ok']];
/** Cuatro toques y sale la respuesta: el punto decimal se pone solo. Con dos o tres cifras, el botón de listo completa con ceros. */
export function Consulta({ d, p, t, cambiar, cargas, ir }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cargas: Cargas; ir: (x: Seccion) => void }) {
  const [n, setN] = useState(''), [paso, setPaso] = useState<'nada' | 'cuanto' | 'guardado'>('nada'), [monto, setMonto] = useState(''), [marca, setMarca] = useState(''), [sitio, setSitio] = useState(''), alto = useWindowDimensions().height, chico = alto < 660, holgado = alto >= 700;
  const listo = n.length === 4, precio = Number(n) / 100, v = veredicto(d, p, p.comb, p.servicio, precio), mal = raro(v, precio), fr = frescura(d, Date.now()), tono = NIVEL[v.nivel].texto;
  // La respuesta sale sola al cuarto dígito y «Ver otro precio» queda donde estaba el ✓: un toque de costumbre borraba lo marcado
  const asentada = useRef(false);
  useEffect(() => { asentada.current = false; if (!listo) return; const x = setTimeout(() => { asentada.current = true; }, 700); return () => clearTimeout(x); }, [listo]);
  const tecla = (k: string) => setN((x) => (k === '<' ? x.slice(0, -1) : k === 'ok' ? (x.length > 1 ? x.padEnd(4, '0') : x) : x.length < 4 && (x || k !== '0') ? x + k : x));
  const conocidas = [...new Set(cargas.lista.flatMap((x) => (x.est ? [x.est] : [])))].slice(0, 3), est = conocidas.includes(marca) ? marca : [marca === OTRA ? '' : marca, sitio.trim()].filter(Boolean).join(', ');
  // En la capital «Tus gasolineras» queda debajo de la lista oficial; lo recién guardado se ve antes en las notas
  const aHoy = !!est && p.dep !== 'Guatemala';
  const limpiar = () => { setN(''); setPaso('nada'); setMarca(''); setSitio(''); }, visto = `${n.slice(0, 2).padEnd(2, '-')}.${n.slice(2).padEnd(2, '-')}`;
  const echar = (x: { gal: number } | { monto: number }) => { cargas.anotar({ comb: p.comb, mun: p.mun, precio, justo: fr.estado === 'viejo' ? 0 : v.techo, serv: p.servicio, ...(est && { est }), ...x }); setPaso('guardado'); setMonto(''); };
  const anotar = paso === 'cuanto' ? <View testID="cuanto" style={{ gap: 12 }}>
    <T accessibilityRole="header" style={s.titulo}>{t.enCual}</T>
    <View style={s.marcas}>{[...conocidas, ...MARCAS, OTRA].map((m) => <Pressable key={m} testID={`en-${m}`} accessibilityRole="button" accessibilityState={{ selected: m === marca }} aria-pressed={m === marca} onPress={() => setMarca(m === marca ? '' : m)} style={[s.marca, m === marca && { backgroundColor: C.ambar }]}><T>{m === OTRA ? t.otraMarca : m}</T></Pressable>)}</View>
    {!!marca && !conocidas.includes(marca) && <View style={{ flexDirection: 'row' }}><View style={s.caja}><TextInput testID="en-sitio" value={sitio} onChangeText={(x) => setSitio(x.slice(0, 40))} placeholder={marca === OTRA ? t.cualNombre : t.porDonde} placeholderTextColor={C.gris} accessibilityLabel={marca === OTRA ? t.cualNombre : t.porDonde} maxFontSizeMultiplier={1.2} style={s.entrada} /></View></View>}
    {!!est && <View style={s.fila}><Boton testID="echo-visto" texto={t.soloVi} onPress={() => echar({ gal: 0 })} /></View>}
    <T accessibilityRole="header" style={s.titulo}>{t.cuanto}</T>
    <View style={s.fila}><Boton testID="echo-lleno" fuerte texto={`${t.lleno}, ${t.tanqueDe(p.tanque)}`} onPress={() => echar({ gal: p.tanque })} /></View>
    <View style={s.fila}>{[50, 100, 200, 300].map((monto) => <Boton key={monto} testID={`echo-${monto}`} texto={`Q${monto}`} onPress={() => echar({ monto })} />)}</View>
    <View style={s.fila}><View style={s.caja}><T style={s.titulo}>Q</T><TextInput testID="echo-otro" value={monto} onChangeText={(x) => setMonto(x.replace(/[^\d.]/g, '').slice(0, 7))} keyboardType="decimal-pad" placeholder={t.otraCantidad} placeholderTextColor={C.gris} accessibilityLabel={t.otraCantidad} maxFontSizeMultiplier={1.2} style={s.entrada} /></View>{Number(monto) > 0 && <Boton testID="echo-guardar" fuerte texto={t.guardarlo} onPress={() => echar({ monto: Number(monto) })} />}</View>
    <Pressable testID="dejarlo" accessibilityRole="button" onPress={() => setPaso('nada')} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><T style={s.enlace}>{t.dejarlo}</T></Pressable>
  </View> : <View style={s.fila}>
    {paso === 'guardado' ? <Boton testID="ver-cargas" texto={`${t.guardado}. ${aHoy ? t.verMias : t.verCargas}`} onPress={() => ir(aHoy ? 'hoy' : 'cargas')} /> : <Boton testID="anotar" texto={t.guardar} onPress={() => setPaso('cuanto')} />}
    <Boton testID="otro" fuerte texto={t.otro} onPress={() => { if (asentada.current) limpiar(); }} />
  </View>;
  return <View testID="consulta" style={{ flexGrow: 1 }}>
    <View style={s.tablero}>
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => { cambiar({ comb }); setPaso('nada'); }} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      <Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => { cambiar({ servicio }); setPaso('nada'); }} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} />
      {!listo && <T accessibilityRole="header" style={s.pregunta}>{t.marca}</T>}
      <View style={s.renglon}><Bomba bajo={chico} id="visor" texto={visto} lee={`Q${visto}`} /><T style={s.rotulo}>{listo ? `${t.tuyo}, ${(p.servicio === 'a' ? t.auto : t.completo).toLowerCase()}` : fr.estado === 'viejo' ? '' : t.hasta(q(v.limite))}</T></View>
    </View>
    {!listo ? <View style={s.teclado}>{TECLAS.map((f, i) => <View key={i} style={[s.filaT, i > 0 && { borderTopWidth: 1 }]}>{f.map((k, j) =>
      <Pressable key={k} testID={`t-${k === '<' ? 'borrar' : k}`} accessibilityRole="button" accessibilityLabel={k === '<' ? t.borrar : k === 'ok' ? t.ok : k} onPress={() => tecla(k)} style={({ pressed }) => [s.tecla, chico && { minHeight: 45 }, j > 0 && { borderLeftWidth: 1 }, ((k === 'ok' && n.length > 1) || pressed) && { backgroundColor: C.ambar }]}>
        {k === '<' ? <Icono de="borrar" tam={26} color={n ? C.tinta : C.gris} /> : k === 'ok' ? <Icono de="listo" tam={26} color={n.length > 1 ? C.tinta : C.gris} /> : <T maxFontSizeMultiplier={1} style={s.teclaT}>{k}</T>}
      </Pressable>)}</View>)}</View>
      : mal ? <View testID="raro" style={s.cuerpo}><T style={s.titulo}>{t.raro}</T><View style={s.fila}><Boton testID="corregir" fuerte texto={t.corregir} onPress={limpiar} /></View></View>
      : fr.estado === 'viejo' ? <View testID="sin-datos" accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL.normal.fondo }]}><T style={s.nivel}>{t.noSe}</T><T>{fr.ley ? t.ley : t.viejoAviso(fecha(v.fecha, p.idioma), fr.dias)}</T>{!fr.ley && <T testID="contra-ultimo" style={{ fontFamily: F.fuerte }}>{t.contraUltimo(q(v.dif), v.dif, q(v.techo))}</T>}</View>
        <View style={s.cuerpo}>{anotar}</View>
      </View>
      : <View testID={`nivel-${v.nivel}`} accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL[v.nivel].fondo }]}>
          <View style={holgado ? { alignItems: 'center', gap: 8, paddingTop: 8 } : s.renglon}>{holgado && <Medidor k={2} dif={v.dif} nivel={v.nivel} color={tono} />}<T testID="respuesta" maxFontSizeMultiplier={1.1} style={[s.nivel, { color: tono }, holgado ? s.nivelGrande : { flex: 1 }]}>{t.nivel[v.nivel]}</T>{!holgado && <Medidor dif={v.dif} nivel={v.nivel} color={tono} />}</View>
          <T testID="tanque" style={{ color: tono, fontSize: 20, lineHeight: 26, fontFamily: F.fuerte }}>{v.nivel === 'normal' || Math.abs(v.dif) < 0.1 ? t.igual : v.dif > 0 ? t.mas(q(v.dif * p.tanque)) : t.menos(q(v.dif * p.tanque))}</T>
        </View>
        <View style={s.cuerpo}>
          {paso !== 'cuanto' && <T testID="nota" style={s.nota}>{t.nota(p.mun, q(v.techo), fecha(v.fecha, p.idioma), v.estimado)}{fr.estado === 'espera' || movida(d, p.comb) ? <T testID="aviso" style={s.nota}> {fr.estado === 'espera' ? t.esperaNuevo : t.espera}</T> : null}</T>}
          {anotar}
        </View>
      </View>}
  </View>;
}
const s = StyleSheet.create({
  tablero: { backgroundColor: C.noche, paddingHorizontal: M, overflow: 'hidden' },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pregunta: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 31, color: C.blanco, marginTop: 6 },
  rotulo: { flex: 1, fontSize: 18, lineHeight: 22, color: C.blanco },
  teclado: { flexGrow: 1 },
  filaT: { flexDirection: 'row', flexGrow: 1, borderColor: C.linea },
  tecla: { flex: 1, minHeight: 54, justifyContent: 'center', alignItems: 'center', borderColor: C.linea },
  teclaT: { fontSize: 32, lineHeight: 38 },
  cuerpo: { paddingHorizontal: M, paddingVertical: 14, gap: 12 },
  titulo: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 26 },
  fila: { flexDirection: 'row', gap: 10 },
  enlace: { fontFamily: F.fuerte, textDecorationLine: 'underline' },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  marca: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 14, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3 },
  caja: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 12, backgroundColor: C.blanco },
  entrada: { flex: 1, minWidth: 0, minHeight: 46, backgroundColor: 'transparent', outlineStyle: 'solid', outlineWidth: 0, fontFamily: F.medio, fontSize: 20, color: C.tinta, padding: 0 },
  veredicto: { paddingHorizontal: M, paddingVertical: 14, gap: 2 },
  nivel: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 46 },
  nivelGrande: { fontSize: 58, lineHeight: 62, alignSelf: 'flex-start' },
  nota: { fontSize: 17, lineHeight: 22, color: C.gris },
});
