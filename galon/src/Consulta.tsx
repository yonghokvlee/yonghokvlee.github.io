import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useAtras } from './atras';
import type { Seccion } from './Barra';
import { Bomba, Boton, Icono, Opciones, T, Tapa, todo } from './base';
import { galDe, limpio, montoDe, nombreGas, type Cargas, type Prefs } from './datos';
import { esDe, estaciones, fecha, frescura, hoyEs, movida, muyBajo, nombreDe, pagado, plata, porGal, q, raro, sinTilde, veredicto, type Comb, type Datos, type Servicio } from './logica';
import { Medidor } from './Medidor';
import { C, F, M, NIVEL } from './tema';
import type { Textos } from './textos';

/** Las marcas que más se ven en carretera; las demás se escriben. */
const MARCAS = ['Shell', 'Puma', 'Uno', 'Texaco'], OTRA = '+';
const TECLAS = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['<', '0', 'ok']];
/** Cuatro toques y sale la respuesta: el punto decimal se pone solo. Con dos o tres cifras, el botón de listo completa con ceros. */
export function Consulta({ deNotas, d, p, t, cambiar, cargas, ir }: { deNotas: boolean; d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cargas: Cargas; ir: (x: Seccion) => void }) {
  const [n, setN] = useState(''), [supuesto, setSupuesto] = useState(false), [nota, setNota] = useState<{ id: number; marca: string; ya: boolean } | null>(null), [echo, setEcho] = useState(''), [monto, setMonto] = useState(''), [sitio, setSitio] = useState(''), [puesto, setPuesto] = useState({ id: 0, x: '' }), [cierto, setCierto] = useState(false), [echado, setEchado] = useState(0), alto = useWindowDimensions().height, chico = alto < 660, holgado = alto >= 800 && !nota;
  const listo = n.length === 4, precio = Number(n) / 100, v = veredicto(d, p, p.comb, p.servicio, precio), fr = frescura(d, Date.now()), bajo = !cierto && fr.estado !== 'viejo' && !raro(v, precio) && muyBajo(v), mal = raro(v, precio) || bajo, tono = NIVEL[v.nivel].texto;
  // La respuesta sale sola al cuarto dígito y «Ver otro precio» queda donde estaba el ✓: un toque de costumbre borraba lo marcado
  const asentada = useRef(false);
  useEffect(() => { asentada.current = false; if (!listo) return; const x = setTimeout(() => { asentada.current = true; }, 700); return () => clearTimeout(x); }, [listo]);
  const tecla = (k: string) => { setSupuesto(false); setN((x) => (k === '<' ? x.slice(0, -1) : k === 'ok' ? (x.length > 1 ? x.padEnd(4, '0') : x) : x.length < 4 && (x || k !== '0') ? x + k : x)); };
  const conocidas = cargas.lista.flatMap((x) => (x.est && !MARCAS.includes(x.est) && esDe(d, p.dep, x) ? [x.est] : [])).filter((x, i, l) => l.findIndex((y) => sinTilde(y) === sinTilde(x)) === i).slice(0, 3).sort(), sabe = (m: string) => conocidas.some((x) => sinTilde(x) === sinTilde(m)), visto = `${n.slice(0, 2).padEnd(2, '-')}.${n.slice(2).padEnd(2, '-')}`;
  useAtras(listo, () => limpiar());
  // Quien anota seguido no marca otra vez el mismo precio; quien viene a apuntar un gasto y no vio el precio puede usar lo usual
  const previo = cargas.lista.find((x) => !x.supuesto && x.comb === p.comb && (x.serv ?? p.servicio) === p.servicio && esDe(d, p.dep, x) && Date.parse(hoyEs(Date.now())) - Date.parse(x.f) <= 7 * 864e5), atajo = previo ? previo.precio : deNotas && fr.estado !== 'viejo' ? v.techo : 0;
  // Las independientes que la app recomienda en la capital no están entre las marcas de siempre
  const sueltas = p.dep === 'Guatemala' ? estaciones(d, p.comb, p.servicio, Date.now()).filter((e) => e[0] === 'Independiente').slice(0, 2).map((e) => e[1].replace(/^Gasolinera /, '')).filter((x, i, l) => !sabe(x) && l.indexOf(x) === i) : [];
  // Quien echa lo mismo cada día lo repite con un toque. Va al final, y las gasolineras en orden alfabético, para que ningún botón cambie de lugar
  const ultima = cargas.lista.find((x) => x.gal > 0 && x.id !== nota?.id), montos = [...new Set([...(p.tanque <= 5 ? [20, 30, 50] : [50, 100, 200]), ...(ultima ? [pagado(ultima)] : [])])], enQ = (x: number) => (Number.isInteger(x) ? `Q${x}` : plata(x));
  // En la capital «Tus gasolineras» queda debajo de la lista oficial; lo recién guardado se ve antes en las notas
  const aHoy = p.dep !== 'Guatemala', limpiar = () => { setN(''); setSupuesto(false); setCierto(false); setNota(null); setSitio(''); setMonto(''); setEcho(''); };
  // Cambiar de combustible y regresar no debe dejar el mismo precio anotado dos veces
  // Una gasolinera ya conocida se queda en su municipio, aunque arriba esté elegido otro
  const lugarDe = (m: string) => (MARCAS.includes(m) || m === OTRA ? undefined : cargas.lista.find((x) => x.est && sinTilde(x.est) === sinTilde(m) && esDe(d, p.dep, x))?.mun ?? (p.dep === 'Guatemala' ? estaciones(d, p.comb, p.servicio, Date.now()).find((e) => e[1].replace(/^Gasolinera /, '') === m)?.[3] : undefined)) ?? p.mun;
  const guardar = (m: string) => { const est = m === OTRA ? '' : m, mun = lugarDe(m), ya = cargas.lista.find((x) => !x.gal && !x.supuesto === !supuesto && x.f === hoyEs(Date.now()) && x.est === est && x.precio === precio && x.comb === p.comb && x.serv === p.servicio && x.mun === mun); setNota({ id: ya?.id ?? cargas.anotar({ comb: p.comb, dep: p.dep, mun, precio, justo: fr.estado === 'viejo' ? 0 : v.techo, serv: p.servicio, est, gal: 0, ...(supuesto ? { supuesto } : {}) }), marca: m, ya: !!ya }); };
  const ubicar = (x: string) => { const lugar = x.trim(); setSitio(x); cargas.completar(nota!.id, { est: nota!.marca === OTRA || sinTilde(lugar).includes(sinTilde(nota!.marca)) ? lugar : [nota!.marca, lugar].filter(Boolean).join(', ') }); };
  // Ya anotado cuánto echó, la diferencia se dice por eso y no por un tanque lleno: así coincide con Mis notas
  const llenar = (gal: number, texto: string) => { setPuesto({ id: nota!.id, x: sitio.trim() }); setEchado(gal); cargas.completar(nota!.id, { gal }); setEcho(texto); };
  // Deshacer quita primero el monto y después la nota, salvo que ya estuviera anotada de antes
  const sinMonto = () => { setEcho(''); setMonto(''); cargas.completar(nota!.id, { gal: 0 }); };
  // Lo escrito se guarda de una vez: si cambia de pestaña sin tocar Guardar, no se pierde
  const escribir = (x: string) => { const y = limpio(x), m = montoDe(y); setMonto(y); cargas.completar(nota!.id, { gal: m ? galDe(m, precio) : 0 }); }, confirmar = () => { const m = montoDe(monto); if (m) llenar(galDe(m, precio), plata(m)); };
  const otroPrecio = <Boton testID="otro" fuerte texto={t.otro} onPress={() => { if (asentada.current) limpiar(); }} />;
  // Mientras hay montos debajo, el título no pasa de un renglón: al crecer movía el botón justo cuando lo iban a tocar
  const dicho = puesto.id === nota?.id ? puesto.x : '';
  const nombrar = nota && (nota.marca === OTRA || MARCAS.includes(nota.marca)) && <View style={s.fila}><View style={s.caja}><TextInput testID="en-sitio" maxLength={300} value={sitio} onChangeText={ubicar} onBlur={() => { const id = nota.id, x = sitio.trim(); setTimeout(() => setPuesto({ id, x }), 300); }} placeholder={nota.marca === OTRA ? t.cualNombre : t.porDonde} placeholderTextColor={C.gris} accessibilityLabel={nota.marca === OTRA ? t.cualNombre : t.porDonde} maxFontSizeMultiplier={1.2} style={s.entrada} /></View></View>;
  // Un toque en la marca guarda el precio; el lugar y lo que echó se agregan después, si quiere
  const anotar = !nota ? <View testID="anotar" style={{ gap: 10 }}>
    <T accessibilityRole="header" style={s.titulo}>{t.enCual}</T>
    <View style={s.marcas}>{[...MARCAS.filter((m) => !sabe(m)), ...conocidas, ...sueltas, OTRA].map((m) => <Pressable key={m} testID={`en-${m}`} accessibilityRole="button" accessibilityLabel={`${t.guardar}, ${m === OTRA ? t.otraMarca : m}`} onPress={() => { if (asentada.current) guardar(m); }} style={({ pressed }) => [s.marca, { maxWidth: 230 }, pressed && { backgroundColor: C.ambar }]}><T numberOfLines={1}>{m === OTRA ? t.otraMarca : m}</T></Pressable>)}</View>
    <View style={[s.fila, { marginTop: 4 }]}>{otroPrecio}</View>
  </View> : <View testID="guardado" accessibilityLiveRegion="polite" style={{ gap: 12 }}>
    <View style={[s.fila, { alignItems: 'center' }]}><Icono de="listo" tam={24} color={C.bajo} /><T numberOfLines={echo ? undefined : 2} style={[s.titulo, { flex: 1, minWidth: 0 }]}>{t.guardado}: {nota.marca === OTRA ? nombreGas({ est: dicho }, t) : [nota.marca, dicho].filter(Boolean).join(', ')}{echo ? `, ${echo}` : ''}</T>
      <Pressable testID="dejarlo" accessibilityRole="button" onPress={() => { if (echo) { sinMonto(); return; } if (nota.ya) cargas.completar(nota.id, { est: nota.marca === OTRA ? '' : nota.marca, gal: 0 }); else cargas.quitar(nota.id); setNota(null); setSitio(''); setMonto(''); }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={s.enlace}>{t.deshacer}</T></Pressable></View>
    {nota.marca !== OTRA && nombrar}
    {!!echo && (echado > p.tanque * 1.25 || echado < 0.3) && <View testID="no-cabe" style={s.fila}><T style={{ flex: 1, minWidth: 0, color: C.alto }}>{echado < 0.3 ? t.muyPoco(String(Math.round(echado * 100) / 100)) : t.noCabe(String(Math.round(echado * 100) / 100), t.tanqueDe(p.tanque))}</T><Pressable testID="revisar-monto" accessibilityRole="button" onPress={sinMonto} style={{ minHeight: 44, justifyContent: 'center' }}><T style={s.enlace}>{t.corregir}</T></Pressable></View>}
    {/* Sin marca, primero el nombre; con marca, primero cuánto echó */}
    {nota.marca === OTRA && nombrar}
    {!echo && <><T style={{ fontFamily: F.fuerte }}>{t.cuanto}</T><View style={s.marcas}><Pressable testID="echo-lleno" accessibilityRole="button" onPress={() => llenar(p.tanque, t.tanqueDe(p.tanque))} style={s.marca}><T>{t.lleno}, {t.tanqueDe(p.tanque)}</T></Pressable>{montos.map((x) => <Pressable key={x} testID={`echo-${x}`} accessibilityRole="button" onPress={() => llenar(galDe(x, precio), enQ(x))} style={s.marca}><T>{enQ(x)}</T></Pressable>)}</View>
    {!!monto && !montoDe(monto) && <T testID="falta-monto" accessibilityLiveRegion="polite" style={{ color: C.alto }}>{t.montoMal}</T>}
    {galDe(montoDe(monto) || 0, precio) > p.tanque * 1.25 && <T testID="no-cabria" accessibilityLiveRegion="polite" style={{ color: C.alto }}>{t.noCabe(String(Math.round(galDe(montoDe(monto) || 0, precio) * 100) / 100), t.tanqueDe(p.tanque))}</T>}
    <View style={s.fila}><View style={s.caja}><T style={s.titulo}>Q</T><TextInput testID="echo-otro" onClick={(e) => todo(e.currentTarget, monto.length)} value={monto} onChangeText={escribir} onSubmitEditing={confirmar} returnKeyType="done" keyboardType="decimal-pad" selectTextOnFocus placeholder={t.otraCantidad} placeholderTextColor={C.gris} accessibilityLabel={t.otraCantidad} maxFontSizeMultiplier={1.2} style={s.entrada} /></View>{!!monto && <Boton testID="echo-guardar" fuerte texto={t.guardarlo} onPress={confirmar} />}</View></>}
    <View style={s.fila}><Boton testID="ver-cargas" texto={aHoy && !echo ? t.verMias : t.verCargas} onPress={() => ir(aHoy && !echo ? 'hoy' : 'cargas')} />{otroPrecio}</View>
  </View>;
  return <View testID="consulta" style={{ flexGrow: 1 }}>
    <View style={s.tablero}>
      {/* Ya guardado, los selectores dejan su lugar para que se vea dónde escribir cuánto echó */}
      {nota ? <T testID="que-es" style={[s.rotulo, { flex: undefined, paddingTop: 10 }]}>{t.comb[p.comb]}, {(p.servicio === 'c' ? t.completo : t.auto).toLowerCase()}</T> : <><Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => { cambiar({ comb }); setNota(null); setCierto(false); }} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      <Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => { cambiar({ servicio }); setNota(null); setCierto(false); }} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} /></>}
      {!listo && <T accessibilityRole="header" style={s.pregunta}>{t.marca}</T>}
      <View style={s.renglon}><Bomba bajo={chico} id="visor" texto={visto} lee={`Q${visto}`} /><View style={{ flex: 1 }}><T style={[s.rotulo, { flex: undefined }]}>{listo ? t.tuyo[p.servicio] : fr.estado === 'viejo' ? t.ultimoOficial(fecha(v.fecha, p.idioma)) : t.hasta(q(v.limite))}</T>
        {/* Un dedazo en la última cifra se arregla sin marcar todo otra vez */}
        {listo && !nota && !mal && <Pressable testID="un-digito" accessibilityRole="button" onPress={() => { if (asentada.current) { setSupuesto(false); setN(n.endsWith('00') ? n.slice(0, 2) : n.slice(0, 3)); } }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.enlace, { color: C.blanco }]}>{t.corregir}</T></Pressable>}</View></View>
      {!listo && atajo > 0 && <Pressable testID="atajo" accessibilityRole="button" onPress={() => { setSupuesto(!previo); setN(String(Math.round(atajo * 100))); }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ color: C.blanco, textDecorationLine: 'underline' }}>{previo ? t.repetir(q(atajo)) : t.sinPrecio(q(atajo))}</T></Pressable>}
    </View>
    {!listo ? <View style={s.teclado}>{TECLAS.map((f, i) => <View key={i} style={[s.filaT, i > 0 && { borderTopWidth: 1 }]}>{f.map((k, j) =>
      <Pressable key={k} testID={`t-${k === '<' ? 'borrar' : k}`} accessibilityRole="button" accessibilityLabel={k === '<' ? t.borrar : k === 'ok' ? t.ok : k} onPress={() => tecla(k)} style={({ pressed }) => [s.tecla, chico && { minHeight: 45 }, j > 0 && { borderLeftWidth: 1 }, ((k === 'ok' && n.length > 1) || pressed) && { backgroundColor: C.ambar }]}>
        {k === '<' ? <Icono de="borrar" tam={26} color={n ? C.tinta : C.gris} /> : k === 'ok' ? <Icono de="listo" tam={26} color={n.length > 1 ? C.tinta : C.gris} /> : <T maxFontSizeMultiplier={1} style={s.teclaT}>{k}</T>}
      </Pressable>)}</View>)}<Tapa de="teclado" /></View>
      : mal ? <View testID="raro" style={s.cuerpo}><T style={s.titulo}>{bajo ? t.muyBajo(t.comb[p.comb]) : t.raro}</T><T>{bajo ? t.muyBajoSub(q(v.techo)) : t.raroSub}</T><View style={s.fila}><Boton testID="corregir" fuerte texto={t.corregir} onPress={limpiar} />{bajo && <Boton testID="si-cierto" texto={t.siCierto} onPress={() => { if (asentada.current) setCierto(true); }} />}</View></View>
      : fr.estado === 'viejo' ? <View testID="sin-datos" accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL.normal.fondo }]}><T style={s.nivel}>{t.noSe}</T><T>{fr.ley ? t.ley : t.viejoAviso(fecha(v.fecha, p.idioma), fr.dias)}</T>{!fr.ley && <T testID="contra-ultimo" style={{ fontFamily: F.fuerte }}>{t.contraUltimo(q(v.dif), v.dif, q(v.techo))}</T>}</View>
        <View style={s.cuerpo}>{anotar}</View>
      </View>
      : <View testID={`nivel-${v.nivel}`} accessibilityLiveRegion="polite">
        <View style={[s.veredicto, { backgroundColor: NIVEL[v.nivel].fondo }]}>
          <View style={holgado ? { alignItems: 'center', gap: 8, paddingTop: 8 } : s.renglon}>{holgado && <Medidor k={1.35} dif={v.dif} nivel={v.nivel} color={tono} />}<T testID="respuesta" maxFontSizeMultiplier={1.1} style={[s.nivel, { color: tono }, holgado ? s.nivelGrande : { flex: 1 }]}>{t.nivel[v.nivel]}</T>{!holgado && <Medidor dif={v.dif} nivel={v.nivel} color={tono} />}</View>
          <T testID="tanque" style={{ color: tono, fontSize: 20, lineHeight: 26, fontFamily: F.fuerte }}>{Math.abs(v.dif) < 0.1 || (v.nivel === 'normal' && v.dif > 0) ? t.igual : nota && echo ? (v.dif > 0 ? t.masEso : t.menosEso)(q(porGal(v.dif, echado))) : (v.dif > 0 ? t.mas : t.menos)(q(porGal(v.dif, p.tanque)), t.tanqueDe(p.tanque))}</T>
        </View>
        <View style={s.cuerpo}>
          {!nota && <T testID="nota" style={s.nota}>{t.nota(nombreDe(d, p, t.ciudad), q(v.techo), fecha(v.fecha, p.idioma), v.estimado)}{fr.estado === 'espera' || movida(d, p.comb) ? <T testID="aviso" style={s.nota}> {fr.estado === 'espera' ? t.esperaNuevo : t.espera}</T> : null}</T>}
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
  marcas: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  marca: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 11, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3 },
  caja: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 12, backgroundColor: C.blanco },
  entrada: { flex: 1, minWidth: 0, minHeight: 46, backgroundColor: 'transparent', outlineStyle: 'solid', outlineWidth: 0, fontFamily: F.medio, fontSize: 20, color: C.tinta, padding: 0 },
  veredicto: { paddingHorizontal: M, paddingVertical: 14, gap: 2 },
  nivel: { fontFamily: F.fuerte, fontSize: 42, lineHeight: 46 },
  nivelGrande: { fontSize: 58, lineHeight: 62, alignSelf: 'flex-start' },
  nota: { fontSize: 17, lineHeight: 22, color: C.gris },
});
