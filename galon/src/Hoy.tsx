import { useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Seccion } from './Barra';
import { Bomba, Boton, Compartir, Enlace, Flecha, Icono, Opciones, Renglon, T } from './base';
import { nombreGas, rindeDe, type Cargas, type Prefs } from './datos';
import { useAtras } from './atras';
import { dondeEstoy } from './donde';
import { atiendenIgual, cabeceraCerca, contra, convienen, direccion, esDe, estaciones, fecha, frescura, km, mias, movida, nombreDe, noticia, plata, porGal, precioDe, q, rango, semana, vecinos, veredicto, type Aqui, type Comb, type Datos, type Estacion, type Rumbo, type Servicio } from './logica';
import { Mapa } from './Mapa';
import { useCorrido } from './movimiento';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Desde cuánto por tanque vale la pena hablar de ahorro. */
const SE_NOTA = 3;
/** Cuántos kilómetros de más se aceptan para que a uno lo atiendan al mismo precio. */
const CORTESIA = 1;
/** Con un tanque chico, como el de una moto, un quetzal ya se nota. */
const minimo = (tanque: number) => Math.min(SE_NOTA, tanque / 4);
/** Hasta cuántos días después se nombran, sin precio, las que salían más baratas. */
const RECUERDO = 21;
/** Kilómetros desde los que la persona no anda por la capital. */
const LEJOS = 40;
/** La ubicación vive solo mientras la app está abierta y por un rato, para no pedirla otra vez al volver de otra pestaña. */
let ultimo: { x: Aqui; cuando: number } | null = null;
const enMapa = (e: Estacion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolinera ${e[0] === 'Independiente' ? '' : e[0]} ${e[1]}, ${e[2]}, ${e[3]}, Guatemala`.replace(/ +/g, ' '))}`;
/** Lo que se quiere saber antes de salir: hasta cuánto pagar, cuánto se ahorra y dónde. */
export function Hoy({ d, sinRed, bajar, p, t, cambiar, cargas, ir, rodar, ajustar }: { ajustar: () => void; rodar: (y: number) => void; d: Datos; sinRed: boolean; bajar: () => Promise<void>; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cargas: Cargas; ir: (x: Seccion, nota?: number) => void }) {
  const [desde, setDesde] = useState(''), [bajando, setBajando] = useState(false), ventana = useWindowDimensions(), an = Math.min(520, ventana.width), ahora = Date.now();
  // Si cambia de municipio mientras ve la capital, vuelve a mostrar el que eligió
  const aqui = `${p.dep}/${p.mun}`, aCapital = desde === aqui, setACapital = (si: boolean) => setDesde(si ? aqui : '');
  const enCapital = p.dep === 'Guatemala' || aCapital, l = aCapital ? { dep: 'Guatemala', mun: 'Guatemala' } : p, v = veredicto(d, l, p.comb, p.servicio, 30), fr = frescura(d, ahora), viejo = fr.estado === 'viejo';
  const w = semana(d, l.dep, p.comb), m = noticia(w, p.tanque), lista = enCapital && !viejo ? estaciones(d, p.comb, p.servicio, ahora) : [], ahorro = lista.length ? porGal(veredicto(d, p, p.comb, p.servicio, 30).techo - precioDe(lista[0], p.comb), p.tanque) : 0;
  const eran = enCapital && viejo && !fr.ley ? estaciones(d, p.comb, p.servicio, ahora, RECUERDO) : [];
  const r = rango(d, l.dep, p.comb, p.servicio), corrido = useCorrido(v.limite).toFixed(2).padStart(5, '0'), bajo = ventana.height < 660;
  useAtras(aCapital, () => { setACapital(false); ir('hoy'); });
  const cambio = m.de === 'mes' ? w.mes : w.cambio, tono = !m.monto ? C.blanco : m.monto > 0 ? C.altoClaro : C.bajoClaro;
  const tengo = mias(d, p.dep, cargas.lista, p.comb, p.servicio).length > 0, tuyas = <Mias d={d} p={p} t={t} cargas={cargas} ir={ir} />;
  return <View testID="hoy" style={{ flexGrow: 1 }}>
    <View style={s.tablero}>
      {aCapital && <Pressable testID="volver-depto" accessibilityRole="button" onPress={() => { setACapital(false); ir('hoy'); }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.claro, { textDecorationLine: 'underline' }]}>{t.verDepto(nombreDe(d, p))}</T></Pressable>}
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      <Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => cambiar({ servicio })} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} />
      {viejo ? <View testID="sin-datos" style={{ paddingVertical: 14, gap: 4 }}><T accessibilityRole="header" style={s.titular}>{t.sinLimite}</T><T style={s.claro}>{fr.ley ? t.ley : t.viejoAviso(fecha(v.fecha, p.idioma), fr.dias)}</T>{!fr.ley && <T testID="ultimo" style={[s.claro, { fontFamily: F.fuerte }]}>{t.ultimo(q(v.techo))}</T>}
        {sinRed && <><T testID="sin-red" style={[s.claro, { marginTop: 6 }]}>{t.sinRed}</T><Pressable testID="reintentar" accessibilityRole="button" disabled={bajando} onPress={async () => { setBajando(true); await Promise.all([bajar(), new Promise((x) => { setTimeout(x, 700); })]); setBajando(false); }} style={({ pressed }) => [s.cerca, { marginHorizontal: 0, marginTop: 8 }, (pressed || bajando) && { opacity: 0.8 }]}><T style={s.cercaT}>{bajando ? t.bajando : t.reintentar}</T></Pressable></>}</View> : <>
        <T accessibilityRole="header" style={[s.titular, { marginTop: bajo ? 4 : 8 }]}>{fr.estado === 'espera' ? t.limitePasado : aCapital ? t.limiteCapital : t.limite}</T>
        <View style={s.renglon}>
          <Bomba id="limite" texto={corrido} lee={q(v.limite)} bajo={bajo} />
          <View style={{ flex: 1, paddingBottom: 4 }}><T testID="usual" style={[s.claro, { fontFamily: F.fuerte }]}>{t.elGalon(q(v.techo))}</T><T testID="margen" style={s.claro}>{t.margen(q(v.limite - v.techo))}</T><T style={s.tenue}>{v.estimado ? t.estimadoAl(fecha(v.fecha, p.idioma)) : fecha(v.fecha, p.idioma)}{v.deTodos && l.mun !== l.dep && l.dep !== 'Guatemala' ? `, ${t.todoDepto(l.dep)}` : ''}</T></View>
        </View>
        <Pressable testID="lleno" accessibilityRole="button" accessibilityHint={t.ajustesT} onPress={ajustar} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.claro, { textDecorationLine: 'underline' }]}>{t.tanqueLleno(p.tanque, plata(v.techo * p.tanque))}</T></Pressable>
        {aCapital && lista.length > 0 && ahorro >= minimo(p.tanque) ? <T testID="desde" style={[s.claro, { color: C.bajoClaro, fontFamily: F.fuerte, paddingBottom: 12 }]}>{t.llenaLista(q(precioDe(lista[0], p.comb)))}</T> : fr.estado === 'nuevo' && <View testID="semana" style={[s.renglon, { gap: 8, paddingBottom: 12 }]}>{!!m.monto && <Flecha sube={m.monto > 0} color={tono} />}<T style={[s.claro, { flex: 1, color: tono }]}>{!m.monto ? t.quieto : (m.de === 'mes' ? t.mes : t.semana)(q(cambio), q(m.monto), m.monto > 0) + (w.est ? ` (${t.estimado})` : '')}</T></View>}
        {(fr.estado === 'espera' || movida(d, p.comb)) && <T testID="aviso" style={[s.claro, { marginTop: -4, paddingBottom: 12 }]}>{fr.estado === 'espera' ? t.esperaNuevo : t.espera}</T>}
      </>}
    </View>
    {enCapital && !viejo && (lista.length ? <Capital d={d} p={p} t={t} l={l} lista={lista} ahorro={ahorro} an={an} cambiar={cambiar} rodar={rodar} /> : <View style={s.cuerpo}><T testID="sin-lista">{t.sinLista}</T></View>)}
    {!enCapital && !viejo && <View style={s.cuerpo}>
      {tengo && tuyas}
      <Vecinos d={d} p={p} t={t} verCapital={() => { setACapital(true); cambiar({ area: '' }); ir('hoy'); }} />
      {r && <View testID="rango"><T accessibilityRole="header" style={s.titulo}>{t.preciosEn(p.dep)}</T><T style={s.gris}>{t.entreCaras(q((r.max - r.min) * p.tanque))}, {r.estimado ? t.estimadoAl(fecha(r.fecha, p.idioma)) : fecha(r.fecha, p.idioma)}. {t.sinNombres}</T><Rango r={{ ...r, medio: Math.min(r.max, Math.max(r.min, v.techo)) }} t={t} /></View>}
      {!tengo && <View style={{ marginTop: 20 }}>{tuyas}</View>}
      </View>}
    {eran.length > 0 && <Eran d={d} p={p} t={t} lista={eran} />}
    {p.dep === 'Guatemala' && !viejo && <View style={s.cuerpo}><Vecinos d={d} p={p} t={t} verCapital={() => {}} /></View>}
    {(enCapital || viejo) && tengo && <View style={s.cuerpo}>{tuyas}</View>}
    <View style={[s.cuerpo, { paddingTop: 6, paddingBottom: 18 }]}>
      {!enCapital && !viejo && <Renglon testID="cerca-mapa" texto={t.verMapa} url={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolineras en ${p.mun}, ${p.dep}, Guatemala`)}`} />}
      {p.dep !== 'Guatemala' && !viejo && <Renglon testID="a-capital" texto={aCapital ? t.verDepto(nombreDe(d, p)) : t.verCapital} onPress={() => { setACapital(!aCapital); cambiar({ area: '' }); ir('hoy'); }} />}
      {!viejo && <Compartir testID="compartir" texto={t.compartir} copiado={t.copiado} mensaje={() => t.mensaje(t.comb[p.comb], l.mun, q(v.limite), fecha(v.fecha, p.idioma))} />}
      {viejo && <Renglon testID="ir-precios-viejos" texto={t.verGrafica} onPress={() => ir('precios')} />}
    </View>
  </View>;
}
const llamada = (e: Estacion, t: Textos) => (e[0] === 'Independiente' ? e[1].replace(/^Gasolinera /, '') : `${e[0]}${e[7] ? `, ${t.rumbos[e[7] as Rumbo]}` : ''}`);
/** El mapa con el precio de cada rumbo y, abajo, a cuáles ir. En autoservicio van primero las que atienden al mismo precio. Con la ubicación, primero la que más conviene ya descontado el viaje. */
function Capital({ d, p, t, l, lista, ahorro, an, cambiar, rodar }: { rodar: (y: number) => void; d: Datos; p: Prefs; t: Textos; l: { dep: string; mun: string }; lista: Estacion[]; ahorro: number; an: number; cambiar: (x: Partial<Prefs>) => void }) {
  const [abierto, setAbierto] = useState<Record<string, boolean>>({}), [yo, guardaYo] = useState<Aqui | null>(() => (ultimo && Date.now() - ultimo.cuando < 9e5 ? ultimo.x : null)), setYo = (x: Aqui | null) => { ultimo = x && { x, cuando: Date.now() }; guardaYo(x); }, [busca, setBusca] = useState<'' | 'si' | 'no'>(''), [lejos, setLejos] = useState<{ dep: string; mun: string } | null>(null);
  // Quien viene de otro departamento compara con lo que paga allá
  const usual = veredicto(d, p, p.comb, p.servicio, 30).techo, ahorra = ahorro >= minimo(p.tanque);
  const tratan = p.servicio === 'a' ? atiendenIgual(d, l, p.comb, Date.now()) : [], solas = lista.filter((e) => !tratan.some((x) => x[2] === e[2] && x[3] === e[3])), union = [...tratan, ...solas], area = union.some((e) => e[7] === p.area) ? p.area : '';
  const grupos = [tratan, solas].map((g, i) => ({ trato: !i, ...(yo ? convienen(g, p.comb, yo, usual, p.tanque, rindeDe(p), minimo(p.tanque)) : { vale: false, orden: g.map((e) => ({ e, km: null, neto: null })) }) })).filter((g) => g.orden.length);
  // Al mismo precio, que lo atiendan a uno vale un par de kilómetros más
  const [uno, otro] = grupos, gana = !yo ? null : otro && !uno.vale && (otro.vale || (otro.orden[0].km ?? 1e9) + CORTESIA < (uno.orden[0].km ?? 1e9)) ? otro : uno, mejor = gana?.orden[0];
  const alla = gana?.trato ? otro?.orden[0] : uno?.trato ? uno.orden[0] : null, cerquita = gana?.trato && alla?.km != null && alla.km <= (mejor!.km ?? 0) - 0.1 ? alla : null, atenta = !gana?.trato && !gana?.vale && alla?.km != null ? alla : null, nombre = (e: Estacion) => llamada(e, t);
  // Si la más cercana no es la que más conviene, se dice cuál es, en vez de afirmar que no vale la pena
  const mas = mejor && !gana!.vale && !gana!.trato ? gana!.orden.reduce((a, b) => ((b.neto ?? -1e9) > (a.neto ?? -1e9) ? b : a)) : null, otraMas = mas && mas !== mejor && mas.neto! - (mejor!.neto ?? 0) >= 0.5 ? mas : null;
  // Atrás quita el rumbo elegido antes de salir
  useAtras(!!area, () => cambiar({ area: '' }));
  const sinTuMun = l.dep === p.dep && !union.some((e) => e[3] === p.mun);
  const ubicar = async () => { if (yo) { setYo(null); setBusca(''); return; } setBusca('si'); setLejos(null); const x = await dondeEstoy(); if (x && convienen(union, p.comb, x, usual, p.tanque, rindeDe(p), 0).orden.every((o) => o.km === null || o.km > LEJOS)) { setLejos(cabeceraCerca(x)); setBusca(''); return; } setYo(x); setBusca(x ? '' : 'no'); if (x) cambiar({ area: '' }); else setTimeout(() => rodar(lugarMapa.current.fondo + lugarMapa.current.aviso - 110), 120); };
  const lugarLista = useRef(0), lugarMapa = useRef({ fondo: 0, aviso: 0 }), alRumbo = (r: string) => { cambiar({ area: r }); setTimeout(() => rodar(lugarLista.current - 150), 60); };
  const pasado = frescura(d, Date.now()).estado === 'espera'; let n = 0;
  const mapa = <>
      <Mapa lista={union} c={p.comb} area={area} ahorra={ahorra} yo={yo} elegir={(r) => (r === area ? cambiar({ area: '' }) : alRumbo(r))} an={an} t={t} />
      <T style={s.credito}>{ahorra ? `${t.verdeMapa} ` : ''}{t.aprox}</T>
  </>;
  return <>
    <View onLayout={(e) => { lugarMapa.current.fondo = e.nativeEvent.layout.y; }} style={s.fondo}>
      {mejor && mejor.km !== null ? <View testID="mejor" style={s.aviso}><Enlace testID="ir-mejor" url={enMapa(mejor.e)}><T style={s.grande}>{(gana!.vale ? t.mejor : cerquita ? t.tratoCerca : t.cercana)(nombre(mejor.e))}</T><T style={s.claro}>{gana!.vale ? t.mejorSub(q(mejor.neto!), mejor.km.toFixed(1), p.servicio === 'c', q(precioDe(mejor.e, p.comb)), l.dep === p.dep ? '' : p.mun) : t.cercanaSub(q(precioDe(mejor.e, p.comb)), mejor.km.toFixed(1), otraMas ? t.otraMas(nombre(otraMas.e), q(precioDe(otraMas.e, p.comb)), otraMas.km!.toFixed(1)) : gana!.trato ? t.cercanaTrato : t.cercanaBasta)}</T><T style={[s.claro, { fontFamily: F.fuerte, textDecorationLine: 'underline', marginTop: 4 }]}>{t.abrirMapa}</T></Enlace>{cerquita && <T testID="mas-cerca" style={[s.claro, { marginTop: 6 }]}>{t.masCerca(nombre(cerquita.e), cerquita.km!.toFixed(1), q(precioDe(cerquita.e, p.comb)))}</T>}{atenta && <T testID="alla-atienden" style={[s.claro, { marginTop: 6 }]}>{t.siQueresAtencion(nombre(atenta.e), atenta.km!.toFixed(1), q(precioDe(atenta.e, p.comb)))}</T>}</View>
        : tratan.length ? <View testID="atienden" style={s.aviso}><T style={s.grande}>{pasado ? t.atendian(tratan.length, fecha(d.baratas!.fecha, p.idioma)) : t.atienden(tratan.length)}</T><T style={s.claro}>{pasado ? t.atendianSub : t.atiendenSub}</T></View>
        : <View testID="ahorro" style={s.ahorro}><T style={[s.grande, ahorra && { color: C.bajoClaro }]}>{!ahorra ? t.pareja : pasado ? t.ahorroPasado(q(ahorro), fecha(d.baratas!.fecha, p.idioma)) : t.ahorro(q(ahorro))}</T><T style={s.claro}>{ahorra ? t.ahorroSub(p.tanque, l.dep === p.dep ? '' : p.mun, `${nombre(lista[0])}, ${lista[0][3] === 'Guatemala' ? t.ciudad : lista[0][3]}`) : t.parejaSub}</T></View>}
      <Pressable testID="cerca" accessibilityRole="button" onPress={ubicar} style={({ pressed }) => [yo ? s.quitar : s.cerca, pressed && { opacity: 0.8 }]}><T style={yo ? s.quitarT : s.cercaT}>{busca === 'si' ? t.buscando : yo ? t.sinCerca : t.cercaTrato}</T></Pressable>
      {busca === 'no' && <T testID="sin-ubicacion" onLayout={(e) => { lugarMapa.current.aviso = e.nativeEvent.layout.y; }} style={[s.claro, { paddingHorizontal: M, marginBottom: 8 }]}>{sinTuMun ? t.sinUbicacionLejos : t.sinUbicacion}</T>}
      {lejos && <View testID="lejos" style={{ paddingHorizontal: M, marginBottom: 10 }}><T style={s.claro}>{t.lejos}</T>{lejos.dep !== p.dep && <Pressable testID="cambiar-a" accessibilityRole="button" onPress={() => cambiar({ ...lejos, area: '', elegido: true })} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.claro, { fontFamily: F.fuerte, textDecorationLine: 'underline' }]}>{t.cambiarA(lejos.mun)}</T></Pressable>}</View>}
      {mapa}
    </View>
    <View testID="baratas" onLayout={(e) => { lugarLista.current = e.nativeEvent.layout.y; }} style={s.cuerpo}>
      {sinTuMun && <T testID="no-aqui" style={{ marginTop: 16 }}>{t.sinTuMun(p.mun)}</T>}
      {(gana && !gana.trato ? [...grupos].reverse() : grupos).map((g, orden) => { const de = area ? g.orden.filter((x) => x.e[7] === area).sort((a, b) => precioDe(a.e, p.comb) - precioDe(b.e, p.comb)) : g.orden, k = String(g.trato), tope = grupos.length > 1 ? 4 : 5, ver = de.slice(0, abierto[k] || area ? 99 : tope), alguna = de.some((x) => (x.neto ?? 0) >= minimo(p.tanque)); return de.length ? <View key={k} testID={g.trato ? 'grupo-trato' : 'grupo-solas'} style={{ marginBottom: 18 }}>
        <T accessibilityRole="header" style={s.titulo}>{g.trato ? (area ? `${t.listaTrato} (${t.rumbos[area as Rumbo]})` : t.listaTrato) : area ? (grupos.length > 1 ? t.listaAuto : t.listaDe)(t.rumbos[area as Rumbo]) : yo ? (g.vale ? t.listaConviene : grupos.length > 1 ? t.listaCercaAuto : t.listaCerca) : t.listaTodas}</T>
        <T style={s.gris}>{p.servicio === 'c' ? `${t.preciosCompleto} ` : ''}{t.listaSub(fecha(d.baratas!.fecha, p.idioma))}{l.dep !== p.dep && !orden ? ` ${t.contraLugar(p.mun)}` : ''}{yo && !alguna && !orden ? ` ${t.ningunaGana}` : ''}</T>
        {ver.map(({ e, km, neto }) => { const menos = porGal(usual - precioDe(e, p.comb), p.tanque); return <Enlace key={e[1] + e[2]} testID={`estacion-${n++}`} url={enMapa(e)} style={s.estacion}>
          <View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{nombre(e)}</T><T testID="direccion" numberOfLines={4} style={s.gris}>{km !== null ? `${km.toFixed(1)} km. ` : ''}{direccion(e)}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T style={s.precio}>{q(precioDe(e, p.comb))}</T>{neto !== null ? <T style={neto >= minimo(p.tanque) ? s.menos : s.gris}>{neto >= minimo(p.tanque) ? t.gana(q(neto)) : alguna ? t.noGana : ''}</T> : menos >= minimo(p.tanque) ? <T style={s.menos}>{t.menosQ(q(menos))}</T> : -menos >= minimo(p.tanque) && <T style={s.gris}>{t.miaMas(q(menos))}</T>}</View><Icono de="derecha" tam={20} color={C.gris} />
        </Enlace>; })}
        {!area && de.length > tope && <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID={g.trato ? 'ver-trato' : 'ver-solas'} texto={abierto[k] ? t.verMenos : t.verTodas(de.length)} onPress={() => setAbierto({ ...abierto, [k]: !abierto[k] })} /></View>}
      </View> : null; })}
      {area ? <View style={{ flexDirection: 'row' }}><Boton testID="todos-rumbos" texto={t.todosRumbos} onPress={() => alRumbo('')} /></View> : null}
    </View>
  </>;
}
/** Con la lista vencida: dónde solía salir mejor, sin precio ni promesa. */
function Eran({ d, p, t, lista }: { d: Datos; p: Prefs; t: Textos; lista: Estacion[] }) {
  const [yo, setYo] = useState<Aqui | null>(null), [busca, setBusca] = useState<'' | 'si' | 'no'>('');
  const ver = (yo ? lista.map((e) => ({ e, k: km(yo, e) })).sort((a, b) => (a.k ?? 1e9) - (b.k ?? 1e9)) : lista.map((e) => ({ e, k: null }))).slice(0, 8);
  return <View testID="eran" style={s.cuerpo}><T accessibilityRole="header" style={s.titulo}>{t.eranBaratas(fecha(d.baratas!.fecha, p.idioma))}</T><T style={s.gris}>{t.eranSub}</T>
    {!yo && <View style={s.boton}><Boton testID="eran-cerca" fuerte texto={busca === 'si' ? t.buscando : t.cercaTrato} onPress={async () => { setBusca('si'); const x = await dondeEstoy(); setYo(x); setBusca(x ? '' : 'no'); }} /></View>}
    {busca === 'no' && <T style={[s.gris, { marginTop: 8 }]}>{t.sinUbicacion}</T>}
    {ver.map(({ e, k }, i) => <Enlace key={e[1] + e[2]} testID={`era-${i}`} url={enMapa(e)} style={s.estacion}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{llamada(e, t)}</T><T testID="direccion" numberOfLines={2} style={s.gris}>{k !== null ? `${k.toFixed(1)} km. ` : ''}{direccion(e)}</T></View><Icono de="derecha" tam={20} color={C.gris} /></Enlace>)}
  </View>;
}
/** Para quien sale del departamento: si conviene llenar aquí o esperar. Es lo único que el Ministerio permite decir fuera de la capital sobre dónde sale mejor. */
function Vecinos({ d, p, t, verCapital }: { d: Datos; p: Prefs; t: Textos; verCapital: () => void }) {
  const [todos, setTodos] = useState(false), de = (si: boolean) => vecinos(d, p.dep, p.comb, p.servicio, Date.now(), si, veredicto(d, p, p.comb, p.servicio, 30).techo), { fecha: f, lista } = de(todos), nota = (x: { dif: number }) => Math.abs(porGal(x.dif, p.tanque)) >= minimo(p.tanque), ver = todos ? lista : lista.filter(nota);
  return ver.length || de(true).lista.length ? <View testID="vecinos" style={{ marginBottom: 20 }}><T accessibilityRole="header" style={s.titulo}>{t.salis}</T>{!ver.length && <T>{t.vecinosIgual}</T>}
    {ver.map((x, i) => <Pressable key={x.dep} testID={`vecino-${i}`} disabled={!x.enLista} accessibilityRole={x.enLista ? 'button' : undefined} onPress={verCapital} style={s.estacion}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{x.dep === 'Guatemala' ? t.laCapital : x.dep}</T><T style={[s.gris, x.enLista && { color: C.bajo }]}>{x.enLista ? t.llenaCapital(q(porGal(x.dif, p.tanque)), q(veredicto(d, { dep: 'Guatemala', mun: 'Guatemala' }, p.comb, p.servicio, 30).techo)) : !nota(x) ? t.llenaIgual : x.dif < 0 ? t.llenaAlla : t.llenaAqui}</T></View><View style={{ alignItems: 'flex-end' }}><T style={[s.precio, { color: x.enLista || !nota(x) ? C.tinta : x.dif < 0 ? C.bajo : C.alto }]}>{x.enLista ? t.desde(q(x.precio)) : !nota(x) ? '' : x.dif < 0 ? t.miaMenos(q(porGal(x.dif, p.tanque))) : t.miaMas(q(porGal(x.dif, p.tanque)))}</T>{(x.enLista || nota(x)) && <T style={s.gris}>{x.enLista ? t.elGal : t.porTanque}</T>}</View>{x.enLista && <Icono de="derecha" tam={20} color={C.gris} />}</Pressable>)}
    <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="todos-deptos" texto={todos ? t.verMenos : t.verDeptos} onPress={() => setTodos(!todos)} /></View>
    {ver.length > 0 && <T style={[s.gris, { marginTop: 8 }]}>{t.salisSub(fecha(f, p.idioma), p.tanque, p.servicio === 'c')}</T>}</View> : null;
}
/** De la más barata a la más cara, con lo usual en su lugar. */
const Rango = ({ r, t }: { r: { min: number; medio: number; max: number }; t: Textos }) => { const x = ((r.medio - r.min) / Math.max(0.01, r.max - r.min)) * 100; return <View style={{ marginTop: 14 }}>
  <View style={s.regla}><View style={{ width: `${x}%`, backgroundColor: C.bajo }} /><View style={{ flex: 1, backgroundColor: C.alto }} /><View style={[s.marca, { left: `${x}%` }]} /></View>
  <View style={s.extremos}>{([[t.masBarata, r.min, C.bajo, 'flex-start'], [t.miaIgual, r.medio, C.tinta, 'center'], [t.masCara, r.max, C.alto, 'flex-end']] as const).map(([n, v, color, alignItems]) => <View key={n} style={{ flex: 1, alignItems }}><T style={s.gris}>{n}</T><T style={[s.precio, { color }]}>{q(v)}</T></View>)}</View>
</View>; };
/** Las que la persona fue anotando. Fuera de la capital el Ministerio no da nombres, y esta lista los reemplaza. */
function Mias({ d, p, t, cargas, ir }: { d: Datos; p: Prefs; t: Textos; cargas: Cargas; ir: (x: Seccion, nota?: number) => void }) {
  const l = mias(d, p.dep, cargas.lista, p.comb, p.servicio).slice(0, 6), nuevas = l.filter((x) => !x.vieja), entre = nuevas.length > 1 ? porGal(nuevas.at(-1)!.precio - nuevas[0].precio, p.tanque) : 0, mias0 = cargas.lista.some((x) => x.est !== undefined && esDe(d, p.dep, x)), mismoDia = l.length > 1 && l.every((x) => x.f === l[0].f);
  return <View testID="mias" style={{ marginBottom: 20 }}>
    <T accessibilityRole="header" style={s.titulo}>{l.length ? t.mias : t.miasVacia}</T><T style={l.length ? s.gris : undefined}>{!l.length ? (mias0 ? t.miasOtras : t.miasVaciaSub) : mismoDia ? t.miasOrden : t.miasSub(p.tanque)}</T>{entre >= SE_NOTA && <T testID="mias-gana" style={{ fontFamily: F.fuerte, marginTop: 6 }}>{t.miasGana(nombreGas(l[0], t), q(entre), nombreGas(nuevas.at(-1)!, t))}</T>}
    {l.map((x, i) => { const n = x.dif * p.tanque, k = contra(x.dif); return <Pressable key={x.est} testID={`mia-${i}`} accessibilityRole="button" onPress={() => ir('cargas', x.id)} style={s.estacion}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{nombreGas(x, t)}</T><T style={[s.gris, !mismoDia && !x.vieja && { color: k < 0 ? C.bajo : k ? C.alto : C.gris }]}>{x.mun && x.mun !== p.mun ? `${nombreDe(d, { dep: p.dep, mun: x.mun }, t.ciudad)}, ` : ''}{fecha(x.f, p.idioma)}{mismoDia || x.vieja ? '' : `, ${k < 0 ? t.enTanque(t.miaMenos(q(n))) : k ? t.enTanque(t.miaMas(q(n))) : t.miaIgual.toLowerCase()}`}</T></View><T style={s.precio}>{q(x.precio)}</T><Icono de="derecha" tam={20} color={C.gris} /></Pressable>; })}
    <View style={s.boton}><Boton testID="marcar-uno" fuerte texto={t.marcarUno} onPress={() => ir('revisar')} /></View>
  </View>;
}
const s = StyleSheet.create({
  tablero: { backgroundColor: C.noche, paddingHorizontal: M },
  fondo: { backgroundColor: C.noche },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titular: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 31, color: C.blanco },
  claro: { fontSize: 18, lineHeight: 23, color: C.blanco },
  tenue: { fontSize: 16, lineHeight: 21, color: C.tenue },
  ahorro: { marginHorizontal: M, paddingVertical: 10, borderTopWidth: 1, borderColor: '#33443F' },
  grande: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 29, color: C.blanco },
  cerca: { minHeight: 48, marginHorizontal: M, marginTop: 12, marginBottom: 10, borderRadius: 3, backgroundColor: C.ambar, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  cercaT: { fontFamily: F.fuerte, fontSize: 19, lineHeight: 24 },
  quitar: { minHeight: 44, marginHorizontal: M, justifyContent: 'center', alignSelf: 'flex-start' },
  quitarT: { fontSize: 16, lineHeight: 21, color: C.tenue, textDecorationLine: 'underline' },
  credito: { fontSize: 13, lineHeight: 17, color: C.tenue, paddingHorizontal: M, paddingVertical: 8 },
  aviso: { backgroundColor: C.bajo, paddingHorizontal: M, paddingVertical: 10 },
  cuerpo: { paddingHorizontal: M, paddingTop: 16 },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris },
  estacion: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderColor: C.linea },
  precio: { fontFamily: F.fuerte, fontSize: 22, lineHeight: 27 },
  menos: { fontSize: 15, lineHeight: 19, color: C.bajo },
  boton: { flexDirection: 'row', marginTop: 14 },
  regla: { height: 12, flexDirection: 'row' },
  marca: { position: 'absolute', top: -5, width: 4, height: 22, marginLeft: -2, backgroundColor: C.tinta },
  extremos: { flexDirection: 'row', marginTop: 10 },
});
