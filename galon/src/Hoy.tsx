import { useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { Seccion } from './Barra';
import { Bomba, Boton, Enlace, Flecha, Icono, Opciones, T } from './base';
import { rindeDe, type Prefs } from './datos';
import { dondeEstoy } from './donde';
import { atiendenIgual, cabeceraCerca, convienen, estaciones, fecha, frescura, movida, noticia, precioDe, q, rango, semana, vecinos, veredicto, type Aqui, type Comb, type Datos, type Estacion, type Rumbo, type Servicio } from './logica';
import { Mapa } from './Mapa';
import { useCorrido } from './movimiento';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Desde cuánto por tanque vale la pena hablar de ahorro. */
const SE_NOTA = 3;
/** Kilómetros desde los que la persona no anda por la capital. */
const LEJOS = 40;
const enMapa = (e: Estacion) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolinera ${e[0] === 'Independiente' ? '' : e[0]} ${e[1]}, ${e[2]}, ${e[3]}, Guatemala`.replace(/ +/g, ' '))}`;
/** Lo que se quiere saber antes de salir: hasta cuánto pagar, cuánto se ahorra y dónde. */
export function Hoy({ d, p, t, cambiar, ir }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; ir: (x: Seccion) => void }) {
  const [aCapital, setACapital] = useState(false), ventana = useWindowDimensions(), an = Math.min(520, ventana.width), ahora = Date.now();
  const enCapital = p.dep === 'Guatemala' || aCapital, l = aCapital ? { dep: 'Guatemala', mun: 'Guatemala' } : p, v = veredicto(d, l, p.comb, p.servicio, 30), fr = frescura(d, ahora), viejo = fr.estado === 'viejo';
  const w = semana(d, l.dep, p.comb), m = noticia(w, p.tanque), lista = enCapital && !viejo ? estaciones(d, p.comb, p.servicio, ahora) : [], ahorro = lista.length ? (v.techo - precioDe(lista[0], p.comb)) * p.tanque : 0;
  const r = rango(d, l.dep, p.comb, p.servicio), corrido = useCorrido(v.limite).toFixed(2).padStart(5, '0'), bajo = ventana.height < 660;
  const cambio = m.de === 'mes' ? w.mes : w.cambio, tono = !m.monto ? C.blanco : m.monto > 0 ? C.altoClaro : C.bajoClaro;
  return <View testID="hoy" style={{ flexGrow: 1 }}>
    <View style={s.tablero}>
      <Opciones<Comb> oscuro activa={p.comb} elegir={(comb) => cambiar({ comb })} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
      <Opciones<Servicio> oscuro activa={p.servicio} elegir={(servicio) => cambiar({ servicio })} lista={[{ k: 'a', id: 'serv-a', texto: t.auto }, { k: 'c', id: 'serv-c', texto: t.completo }]} />
      {viejo ? <View testID="sin-datos" style={{ paddingVertical: 14, gap: 4 }}><T accessibilityRole="header" style={s.titular}>{t.sinLimite}</T><T style={s.claro}>{fr.ley ? t.ley : t.viejoAviso(fr.dias)}</T></View> : <>
        <T accessibilityRole="header" style={[s.titular, { marginTop: bajo ? 4 : 8 }]}>{aCapital ? t.limiteCapital : t.limite}</T>
        <View style={s.renglon}>
          <Bomba id="limite" texto={corrido} lee={q(v.limite)} bajo={bajo} />
          <View style={{ flex: 1 }}><T testID="otro-limite" style={s.claro}>{t.otroLimite(p.servicio === 'a', q(veredicto(d, l, p.comb, p.servicio === 'a' ? 'c' : 'a', 30).limite))}</T><T style={s.tenue}>{v.estimado ? t.estimadoAl(fecha(v.fecha, p.idioma)) : fecha(v.fecha, p.idioma)}</T></View>
        </View>
        <View testID="escala" style={s.escala}>{([[C.bajoClaro, t.escala[0], 4], [C.ambar, t.escala[1], 3], [C.altoClaro, t.escala[2](q(v.caro + 0.01)), 5]] as const).map(([color, texto, flex]) => <View key={color} style={{ flex }}><View style={{ height: 6, backgroundColor: color }} /><T maxFontSizeMultiplier={1.1} style={{ fontSize: 15, lineHeight: 20, color }}>{texto}</T></View>)}</View>
        <View testID="semana" style={[s.renglon, { gap: 8, paddingBottom: 12 }]}>{!!m.monto && <Flecha sube={m.monto > 0} color={tono} />}<T style={[s.claro, { flex: 1, color: tono }]}>{!m.monto ? t.quieto : (m.de === 'mes' ? t.mes : t.semana)(q(cambio), q(m.monto), m.monto > 0) + (w.est ? ` (${t.estimado})` : '')}</T></View>
        {(fr.estado === 'espera' || movida(d, p.comb)) && <T testID="aviso" style={[s.tenue, { marginTop: -6, paddingBottom: 12 }]}>{t.espera}</T>}
      </>}
    </View>
    {enCapital && !viejo && (lista.length ? <Capital d={d} p={p} t={t} l={l} lista={lista} ahorro={ahorro} an={an} cambiar={cambiar} /> : <View style={s.cuerpo}><T testID="sin-lista">{t.sinLista}</T></View>)}
    {!enCapital && !viejo && <View style={s.cuerpo}>
      {r && <View testID="rango"><T accessibilityRole="header" style={s.titulo}>{t.entreCaras(q((r.max - r.min) * p.tanque))}</T><T style={s.gris}>{t.entreCarasSub(p.dep, p.tanque)}, {r.estimado ? t.estimadoAl(fecha(r.fecha, p.idioma)) : fecha(r.fecha, p.idioma)}</T><Rango r={r} t={t} /></View>}
      <T style={{ marginTop: 14 }}>{t.sinNombres}</T>
      <View style={s.boton}><Boton testID="cerca-mapa" texto={t.verMapa} onPress={() => { Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolineras en ${p.mun}, ${p.dep}, Guatemala`)}`).catch(() => {}); }} /></View>
      <Vecinos d={d} p={p} t={t} />
    </View>}
    <View style={[s.cuerpo, { gap: 12, paddingBottom: 18 }]}>
      {p.dep !== 'Guatemala' && !viejo && <Boton testID="a-capital" texto={aCapital ? t.verDepto(p.dep) : t.verCapital} onPress={() => { setACapital(!aCapital); cambiar({ area: '' }); ir('hoy'); }} />}
      {!viejo && <Boton testID="compartir" texto={t.compartir} onPress={() => { Share.share({ message: t.mensaje(t.comb[p.comb], l.mun, q(v.limite), fecha(v.fecha, p.idioma)) }).catch(() => {}); }} />}
      {viejo && <Boton testID="ir-precios-viejos" texto={t.tabs[2]} onPress={() => ir('precios')} />}
    </View>
  </View>;
}
/** El mapa con el precio de cada rumbo y, abajo, a cuáles ir. Con la ubicación, primero la que más conviene ya descontado el viaje. */
function Capital({ d, p, t, l, lista, ahorro, an, cambiar }: { d: Datos; p: Prefs; t: Textos; l: { dep: string; mun: string }; lista: Estacion[]; ahorro: number; an: number; cambiar: (x: Partial<Prefs>) => void }) {
  const [todas, setTodas] = useState(false), [conTrato, setConTrato] = useState(false), [yo, setYo] = useState<Aqui | null>(null), [busca, setBusca] = useState<'' | 'si' | 'no'>(''), [lejos, setLejos] = useState<{ dep: string; mun: string } | null>(null);
  // El dato que más plata mueve en la capital: algunas atienden al precio de autoservicio
  const iguales = p.servicio === 'a' ? atiendenIgual(d, l, p.comb, Date.now()) : [], completo = veredicto(d, l, p.comb, 'c', 30).techo, gana = iguales.length ? (completo - Math.max(...iguales.map((e) => precioDe(e, p.comb)))) * p.tanque : 0, hayTrato = gana >= SE_NOTA, trato = hayTrato && conTrato;
  const mias = trato ? iguales : lista, usual = trato ? completo : veredicto(d, l, p.comb, p.servicio, 30).techo, ahorra = trato || ahorro >= SE_NOTA, area = mias.some((e) => e[7] === p.area) ? p.area : '';
  const conv = yo ? convienen(mias, p.comb, yo, usual, p.tanque, rindeDe(p), SE_NOTA) : null, orden = conv?.orden ?? mias.map((e) => ({ e, km: null, neto: null })), de = area ? orden.filter((x) => x.e[7] === area) : orden, ver = de.slice(0, todas || area ? 99 : 5), mejor = yo ? orden[0] : null;
  const nombre = (e: Estacion) => (e[0] === 'Independiente' ? e[1].replace(/^Gasolinera /, '') : `${e[0]}${e[7] ? `, ${t.rumbos[e[7] as Rumbo]}` : ''}`);
  const ubicar = async () => { if (yo) { setYo(null); setBusca(''); return; } setBusca('si'); setLejos(null); const x = await dondeEstoy(); if (x && convienen(lista, p.comb, x, usual, p.tanque, rindeDe(p), 0).orden.every((o) => o.km === null || o.km > LEJOS)) { setLejos(cabeceraCerca(x)); setBusca(''); return; } setYo(x); setBusca(x ? '' : 'no'); if (x) cambiar({ area: '' }); };
  return <>
    <View style={s.fondo}>
      {mejor && mejor.neto !== null && <View testID="mejor" style={s.ahorro}>{conv!.vale ? <><T style={[s.grande, { color: C.bajoClaro }]}>{t.mejor(nombre(mejor.e))}</T><T style={s.claro}>{t.mejorSub(q(mejor.neto), mejor.km!.toFixed(1))}</T></> : <><T style={s.grande}>{t.cercana(nombre(mejor.e))}</T><T style={s.claro}>{t.cercanaSub(q(precioDe(mejor.e, p.comb)), mejor.km!.toFixed(1))}</T></>}</View>}
      {!mejor && !hayTrato && <View testID="ahorro" style={s.ahorro}><T style={[s.grande, ahorra && { color: C.bajoClaro }]}>{ahorra ? t.ahorro(q(ahorro)) : t.pareja}</T><T style={s.claro}>{ahorra ? t.ahorroSub(p.tanque) : t.parejaSub}</T></View>}
      {hayTrato && <Pressable testID="atienden" accessibilityRole="button" accessibilityState={{ selected: trato }} onPress={() => { setConTrato(!conTrato); cambiar({ area: '' }); }} style={s.aviso}><T style={s.grande}>{t.atienden(iguales.length)}</T><T style={s.claro}>{t.atiendenSub(q(gana), q(completo))} <T style={[s.claro, { textDecorationLine: 'underline' }]}>{trato ? t.volverAuto : t.verlas}</T></T></Pressable>}
      <Pressable testID="cerca" accessibilityRole="button" onPress={ubicar} style={({ pressed }) => [yo ? s.quitar : s.cerca, pressed && { opacity: 0.8 }]}><T style={yo ? s.quitarT : s.cercaT}>{busca === 'si' ? t.buscando : yo ? t.sinCerca : t.cerca}</T></Pressable>
      {busca === 'no' && <T testID="sin-ubicacion" style={[s.claro, { paddingHorizontal: M, marginBottom: 8 }]}>{t.sinUbicacion}</T>}
      {lejos && <View testID="lejos" style={{ paddingHorizontal: M, marginBottom: 10 }}><T style={s.claro}>{t.lejos}</T>{lejos.dep !== p.dep && <Pressable testID="cambiar-a" accessibilityRole="button" onPress={() => cambiar({ ...lejos, area: '', elegido: true })} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.claro, { fontFamily: F.fuerte, textDecorationLine: 'underline' }]}>{t.cambiarA(lejos.mun)}</T></Pressable>}</View>}
      <Mapa lista={mias} c={p.comb} area={area} ahorra={ahorra} yo={yo} elegir={(r) => cambiar({ area: r === area ? '' : r })} an={an} t={t} />
      <T style={s.credito}>{t.aprox}</T>
    </View>
    <View testID="baratas" style={s.cuerpo}>
      <T accessibilityRole="header" style={s.titulo}>{area ? t.listaDe(t.rumbos[area as Rumbo]) : conv ? (conv.vale ? t.listaConviene : t.listaCerca) : trato ? t.listaTrato(mias.length) : t.listaTodas(mias.length)}</T>
      <T style={s.gris}>{t.listaSub(fecha(d.baratas!.fecha, p.idioma))}{hayTrato && !trato ? ` ${t.pareja}.` : ''}</T>
      {ver.map(({ e, km, neto }, i) => { const menos = (usual - precioDe(e, p.comb)) * p.tanque; return <Enlace key={e[1] + e[2]} testID={`estacion-${i}`} url={enMapa(e)} style={s.estacion}>
        <View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte }}>{nombre(e)}</T><T style={s.gris}>{km !== null ? `${km.toFixed(1)} km. ` : ''}{e[2]}{e[3] === 'Guatemala' ? '' : `, ${e[3]}`}</T></View>
        <View style={{ alignItems: 'flex-end' }}><T style={s.precio}>{q(precioDe(e, p.comb))}</T>{neto !== null ? neto >= 1 && <T style={s.menos}>{t.gana(q(neto))}</T> : menos >= SE_NOTA && <T style={s.menos}>{t.menosQ(q(menos))}</T>}</View><Icono de="derecha" tam={20} color={C.gris} />
      </Enlace>; })}
      {area ? <View style={s.boton}><Boton testID="todos-rumbos" texto={t.todosRumbos} onPress={() => cambiar({ area: '' })} /></View> : mias.length > 5 && <View style={s.boton}><Boton testID="ver-todas" texto={todas ? t.verMenos : t.verTodas(mias.length)} onPress={() => setTodas(!todas)} /></View>}
    </View>
  </>;
}
/** De la más barata a la más cara, con el promedio en su lugar. */
const Rango = ({ r, t }: { r: { min: number; medio: number; max: number }; t: Textos }) => { const x = ((r.medio - r.min) / Math.max(0.01, r.max - r.min)) * 100; return <View style={{ marginTop: 14 }}>
  <View style={s.regla}><View style={{ width: `${x}%`, backgroundColor: C.bajo }} /><View style={{ flex: 1, backgroundColor: C.alto }} /><View style={[s.marca, { left: `${x}%` }]} /></View>
  <View style={s.extremos}>{([[t.masBarata, r.min, C.bajo, 'flex-start'], [t.promedioCorto, r.medio, C.tinta, 'center'], [t.masCara, r.max, C.alto, 'flex-end']] as const).map(([n, v, color, alignItems]) => <View key={n} style={{ flex: 1, alignItems }}><T style={s.gris}>{n}</T><T style={[s.precio, { color }]}>{q(v)}</T></View>)}</View>
</View>; };
function Vecinos({ d, p, t }: { d: Datos; p: Prefs; t: Textos }) {
  const l = vecinos(d, p, p.comb).slice(0, 4);
  return l.length ? <View testID="vecinos" style={{ marginTop: 20 }}>
    <T accessibilityRole="header" style={s.titulo}>{t.vecinos}</T><T style={s.gris}>{t.vecinosSub(p.mun)}</T>
    {l.map((x) => <View key={x.mun} style={s.estacion}><T style={{ flex: 1, fontFamily: F.fuerte }}>{x.mun}</T><T style={[s.precio, { color: C.bajo }]}>-{q(x.dif)}</T></View>)}
  </View> : null;
}
const s = StyleSheet.create({
  tablero: { backgroundColor: C.noche, paddingHorizontal: M },
  fondo: { backgroundColor: C.noche },
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titular: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 31, color: C.blanco },
  claro: { fontSize: 18, lineHeight: 23, color: C.blanco },
  tenue: { fontSize: 16, lineHeight: 21, color: C.tenue },
  escala: { flexDirection: 'row', gap: 4, marginBottom: 8 },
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
