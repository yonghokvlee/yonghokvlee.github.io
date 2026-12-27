import { Fragment, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { deUnDia, lugares, paraEllos as sirve, porCentro, type Agendado } from './agenda';
import { Boton, Ficha, rutas, T } from './base';
import { buscar, conDia } from './buscar';
import { Dibujo } from './Dibujo';
import type { Prefs } from './datos';
import { DEPTOS, km, REGION, type Plan } from './elegir';
import type { Evento, Idioma } from './logica';
import { TiraDias } from './TiraDias';
import { Rejilla } from './Rejilla';
import type { Opciones } from './Tarjeta';
import { C, F, repetidas, tieneFoto } from './tema';
import { fechaCorta, fechaLarga, type Textos } from './textos';

/** Cómo dejaron la lista: se conserva al cambiar de pestaña. */
export type Lista = { /** Solo lo de este día. */ dia: string | null; centros: boolean; hasta: number; antes: boolean };
const SIN_MARCO = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as object; // el foco se ve en todo el recuadro
const TANDA = 10; // en teléfonos lentos, cincuenta fotos de golpe se traban
export const LISTA: Lista = { dia: null, centros: false, hasta: TANDA, antes: false };
/** Lo que buscaban sigue ahí al volver de otra pestaña. */
let buscado = '';
export const olvidarBusca = () => { buscado = ''; };
/** Todo lo que hay: los eventos por fecha y después los lugares de siempre, o por centro comercial. */
export function Eventos({ todo, eventos, lista, vieja, hoy, ahora, prefs, cambiar, tarjeta, estado, alCambiar, i, t }: {
  /** Toda la agenda, también lo que queda lejos: solo para buscar. */ todo: Evento[]; eventos: Evento[]; lista: Agendado[]; /** Desde cuándo no llega una agenda nueva; null si está al día. */ vieja: string | null; hoy: string; ahora: number; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; tarjeta: (p: Plan, fecha: string, o?: Opciones) => ReactNode; estado: Lista; alCambiar: (x: Partial<Lista>) => void; i: Idioma; t: Textos;
}) {
  const [abierto, setAbierto] = useState(''), [texto, ponTexto] = useState(buscado), setTexto = (x: string) => { buscado = x; ponTexto(x); }, [escribe, setEscribe] = useState(false), busca = texto.trim(), { centros, hasta, antes } = estado, elegido = conDia(busca, hoy).dia ?? (estado.dia && estado.dia >= hoy ? estado.dia : null), cambiaDia = (dia: string | null) => { setTexto(conDia(texto, hoy).texto); alCambiar({ dia }); }, halla = (p: Prefs) => buscar(todo, busca, p, i, hoy, ahora, elegido), hallazgo = busca ? halla(prefs) : null, hallo = hallazgo?.planes ?? [], dePago = busca && prefs.gratis && !hallo.length ? halla({ ...prefs, gratis: false }).planes.length : 0;
  const paraEllos = (e: Evento) => sirve(e, prefs);
  const suyos = hallo.filter((x) => paraEllos(x.plan.evento)), hallados = elegido ? suyos.filter((x) => x.fecha === elegido) : suyos, aqui = (x: { plan: Plan }) => (km(prefs.zona ?? 'Zona 1', x.plan.evento.zona) ?? 999) <= REGION, cercanos = hallados.filter(aqui), lejanos = hallados.filter((x) => !aqui(x)), otrosDias = elegido ? suyos.filter((x) => x.fecha !== elegido) : [], fila = (x: { plan: Plan; fecha: string }) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true });
  const mayores = lista.filter((x) => !paraEllos(x.plan.evento)), cortos = lista.filter((x) => paraEllos(x.plan.evento) && (!x.largo || x.fecha === hoy)), largos = lista.filter((x) => paraEllos(x.plan.evento) && x.largo && x.fecha !== hoy), dias = [...new Set(cortos.map((x) => x.fecha))];
  const todos = lugares(eventos, prefs, hoy, ahora), siempre = todos.filter((x) => paraEllos(x.evento)), sinFoto = repetidas([...cortos, ...largos].map((x) => x.plan.evento).concat(siempre.map((x) => x.evento)));
  const conFoto = (x: Agendado) => tieneFoto(x.plan.evento) && !!x.plan.periodo.de && !sinFoto.has(x.plan.evento.id);
  const paraGrandes = (l: (Plan & { fecha?: string })[], conDia = false) => (l.length ? <View testID="mayores" style={{ marginTop: 16 }}>
    <Boton renglon testID="abrir-mayores" texto={t.mayores(l.length)} onPress={() => setAbierto(abierto === 'mayores' ? '' : 'mayores')} />
    {abierto === 'mayores' ? l.map((x) => tarjeta(x, x.fecha ?? elegido!, { forma: 'fila', conDia, sinFoto: true })) : null}
  </View> : null);
  const otroDepto = !!prefs.zona && prefs.zona in DEPTOS; // los eventos con fecha son de la capital: primero lo que tienen cerca
  const deAqui = otroDepto ? siempre.filter((x) => (x.lejos ?? 0) <= REGION) : siempre, deLejos = siempre.filter((x) => !deAqui.includes(x));
  const masLejos = (l: ReactNode[]) => (l.length ? <View testID="lejanos" style={{ marginTop: 16 }}><Boton renglon testID="abrir-lejanos" texto={t.masLejos(l.length)} onPress={() => setAbierto(abierto === 'lejanos' ? '' : 'lejanos')} />
    {abierto === 'lejanos' ? l.slice(0, hasta) : null}{abierto === 'lejanos' && l.length > hasta ? <Boton testID="otra-tanda-lejos" texto={t.verMas} onPress={() => alCambiar({ hasta: hasta + TANDA })} /> : null}</View> : null);
  /** Desde la capital no se mezclan con los de cerca, pero se dice que los hay. */
  const deOtros = (x: { conFecha: Plan[]; varios: Plan[] }) => {
    const l = [...x.conFecha, ...x.varios].filter((y) => paraEllos(y.evento)).sort((a, b) => (a.lejos ?? 0) - (b.lejos ?? 0));
    return l.length ? <View testID="otros-deptos" style={{ marginTop: 16 }}><Boton renglon testID="abrir-otros-deptos" texto={t.otrosDeptos(l.length)} onPress={() => setAbierto(abierto === 'otros' ? '' : 'otros')} />
      {abierto === 'otros' ? l.map((y) => tarjeta(y, elegido!, { forma: 'fila', sinFoto: true })) : null}</View> : null;
  };
  const deSiempre = deAqui.length ? <View testID="siempre"><T role="heading" style={s.dia}>{t.siempre}</T>
    {deAqui.slice(0, hasta).map((x) => tarjeta(x, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.evento.id) }))}
    {deAqui.length > hasta ? <Boton testID="otra-tanda" texto={t.verMas} onPress={() => alCambiar({ hasta: hasta + TANDA })} /> : null}
  </View> : null;
  const unDia = () => {
    const x = deUnDia(vieja ? eventos.filter((e) => e.fijo) : eventos, prefs, elegido!, hoy, ahora), si = (l: Plan[]) => l.filter((y) => paraEllos(y.evento)), d = { conFecha: si(x.conFecha), varios: si(x.varios), siempre: si(x.siempre) }, otros = [...x.conFecha, ...x.varios, ...x.siempre].filter((y) => !paraEllos(y.evento)), rep = repetidas([...d.conFecha, ...d.varios, ...d.siempre].map((x) => x.evento)), foto = (x: Plan) => tieneFoto(x.evento) && !!x.periodo.de && !rep.has(x.evento.id);
    const quedaCerca = (x: Plan) => !otroDepto || (x.lejos ?? 0) <= REGION, cerca = d.siempre.filter(quedaCerca), conFecha = [...d.conFecha, ...d.varios].sort((x, y) => +!!x.evento.sinDia - +!!y.evento.sinDia), eventosCerca = conFecha.filter(quedaCerca), porKm = (a: Plan, b: Plan) => (a.lejos ?? 0) - (b.lejos ?? 0);
    const lejos = [...conFecha, ...d.siempre].filter((x) => !quedaCerca(x)).sort(porKm);
    const deEseDia = cerca.length ? <><T role="heading" style={s.dia}>{t.siempre}</T>
        {cerca.slice(0, hasta).map((x) => tarjeta(x, elegido!, { forma: 'fila', sinFoto: rep.has(x.evento.id) }))}
        {cerca.length > hasta ? <Boton testID="otra-tanda" texto={t.verMas} onPress={() => alCambiar({ hasta: hasta + TANDA })} /> : null}</> : null;
    return <View testID="un-dia"><T role="heading" style={s.dia}>{fechaLarga(elegido!, i)}</T>
      {!conFecha.length && !d.siempre.length ? <T>{t.enEsteDia}</T> : null}
      {!conFecha.length && d.siempre.length ? <T>{vieja ? t.sinEventosNuevos : t.sinEventosDia}</T> : conFecha.length && !eventosCerca.length ? <T testID="sin-cerca">{t.sinCercaDia}</T> : null}
      {/* Fuera de la capital van primero los eventos que tienen cerca, del más cercano al más lejano. */}
      {otroDepto ? (eventosCerca.length ? <View testID="eventos-cerca"><T role="heading" style={s.dia}>{t.eventosCerca}</T>{eventosCerca.sort((x, y) => +!!x.evento.sinDia - +!!y.evento.sinDia || porKm(x, y)).map((x) => tarjeta(x, elegido!, { forma: 'fila', sinFoto: rep.has(x.evento.id) }))}</View> : null)
        : <Rejilla lista={conFecha} conFoto={foto} dibujar={(x, o) => tarjeta(x, elegido!, { ...o, sinFoto: rep.has(x.evento.id) })} />}
      {deEseDia}
      {masLejos(lejos.map((x) => tarjeta(x, elegido!, { forma: 'fila', sinFoto: true })))}
      {deOtros(deUnDia(vieja || otroDepto ? [] : todo.filter((e) => !e.fijo && !eventos.includes(e)), prefs, elegido!, hoy, ahora))}
      {paraGrandes(otros)}
    </View>;
  };
  const gratis = <Ficha testID="eventos-gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />;
  // Si lo único cercano le queda grande al chiquito, se dice y va antes que lo que está a dos horas.
  const paraMayores = hallo.filter((x) => !paraEllos(x.plan.evento)), grandesCerca = !!lejanos.length && !cercanos.length && paraMayores.some(aqui), grandes = paraGrandes(paraMayores.map((x) => ({ ...x.plan, fecha: x.fecha })), true);
  const tira = <View style={{ marginTop: 12 }}><TiraDias id="ev-dia" hoy={hoy} elegido={elegido} todos={() => cambiaDia(null)} alElegir={cambiaDia} i={i} t={t} /></View>;
  return <View testID="eventos">
    <T role="heading" style={s.titulo}>{t.eventos}</T>
    <View style={[s.busca, escribe && { borderColor: C.verde, borderWidth: 2, paddingLeft: 11 }]}><Dibujo cual="lupa" lado={20} color={C.gris} />
      <TextInput testID="buscar" onFocus={() => setEscribe(true)} onBlur={() => setEscribe(false)} value={texto} onChangeText={(x) => { setTexto(x); alCambiar({ hasta: TANDA }); }} placeholder={t.buscarAqui} accessibilityLabel={t.buscarAqui} placeholderTextColor={C.gris} autoCorrect={false} returnKeyType="search" maxLength={40} maxFontSizeMultiplier={1.3} style={[s.campo, SIN_MARCO]} />
      {texto ? <Pressable testID="borrar-busca" accessibilityRole="button" accessibilityLabel={t.borrar} onPress={() => setTexto('')} style={s.borrar}><T maxFontSizeMultiplier={1} style={{ fontSize: 24, lineHeight: 28 }}>×</T></Pressable> : null}
    </View>
    {busca ? <View testID="hallados">{tira}<View style={[s.fila, { marginTop: 8 }]}>{gratis}</View>
      <T accessibilityLiveRegion="polite" style={{ marginTop: 12 }}>{hallazgo?.enVez ? `${t.enVez(hallazgo.enVez)} ` : ''}{hallazgo?.vacia && hallo.length ? t.zonaVacia(hallazgo.vacia) : hallados.length ? (cercanos.length ? t.nEncontrados(hallados.length) : grandesCerca ? t.grandesCerca : t.soloLejos) : otrosDias.length ? t.nadaEseDia : hallo.length ? t.soloGrandes : dePago ? t.dePagoHallado(dePago) : t.nadaBuscado(busca)}{vieja && hallados.some((x) => !x.plan.evento.fijo) ? `. ${t.viejosHallados}` : ''}</T>
      {dePago ? <Boton testID="busca-sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /> : null}
      {cercanos.slice(0, hasta).map(fila)}
      {grandesCerca ? grandes : null}
      {lejanos.length && hasta > cercanos.length ? <View testID="hallados-lejos">{cercanos.length || grandesCerca ? <T role="heading" style={s.dia}>{t.masLejosHallado}</T> : null}{lejanos.slice(0, hasta - cercanos.length).map(fila)}</View> : null}
      {hallados.length > hasta ? <Boton testID="mas-hallados" texto={t.verMas} onPress={() => alCambiar({ hasta: hasta + TANDA })} /> : null}
      {otrosDias.length ? <View testID="otros-dias"><T role="heading" style={s.dia}>{t.otrosDias}</T>{otrosDias.slice(0, hasta).map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true, conHoy: true }))}</View> : null}
      {grandesCerca ? null : grandes}
    </View> : <>
    <View style={s.fila}>
      <Ficha testID="por-fecha" texto={t.porFecha} activa={!centros} onPress={() => alCambiar({ centros: false })} />
      <Ficha testID="por-lugar" texto={t.porLugar} activa={centros} onPress={() => alCambiar({ centros: true })} />
      {gratis}
    </View>
    {tira}
    {vieja ? <View style={{ marginTop: 14 }}><Vieja f={vieja} hoy={hoy} i={i} t={t} /></View> : null}
    {centros ? <View style={{ marginTop: 8 }}>{otroDepto ? <T style={{ marginTop: 8 }}>{t.mallsCapital}</T> : null}{porCentro(vieja && elegido ? eventos.filter((e) => e.fijo) : eventos, prefs, hoy, ahora, elegido).sort((a, b) => +!a.planes.length - +!b.planes.length).map((x) => {
      const si = abierto === x.nombre, suyos = x.planes.filter((p) => paraEllos(p.evento)), otros = x.planes.filter((p) => !paraEllos(p.evento)), r = rutas(`${x.nombre}, ${x.zona}`), rep = repetidas(x.planes.map((p) => p.evento));
      return <View key={x.nombre} testID={`centro-${x.nombre}`} style={s.centro}>
        <Pressable testID={`abrir-centro-${x.nombre}`} accessibilityRole="button" aria-expanded={si} accessibilityState={{ expanded: si }} onPress={() => setAbierto(si ? '' : x.nombre)} style={s.cabeza}>
          <View style={{ flex: 1 }}><T style={s.nombre}>{x.nombre}</T><T style={s.chico}>{x.zona}{x.lejos ? ` · ≈${Math.round(x.lejos)} km` : ''}</T></View>
          <T style={[s.chico, suyos.length ? s.cuantos : null, { maxWidth: '42%', textAlign: 'right' }]}>{!suyos.length && otros.length ? t.mayores(otros.length) : !x.planes.length && x.otraEdad ? t.nadaEdad : !x.planes.length && x.dePago ? t.dePago(x.dePago) : t.nPlanes(suyos.length)}</T><T style={{ width: 14, textAlign: 'center' }}>{si ? '−' : '+'}</T>
        </Pressable>
        {si ? <View style={{ paddingBottom: 8 }}>
          <View style={[s.fila, { marginBottom: 16 }]}>
            {x.instagram ? <Boton borde testID={`insta-centro-${x.nombre}`} chico texto="Instagram" etiqueta={`Instagram: ${x.nombre}`} url={`https://www.instagram.com/${x.instagram}/`} /> : null}
            <Boton borde testID={`mapa-centro-${x.nombre}`} chico texto="Google Maps" etiqueta={`${t.mapa}, Google Maps: ${x.nombre}`} url={r.maps} />
            <Boton borde testID={`waze-centro-${x.nombre}`} chico texto="Waze" etiqueta={`${t.mapa}, Waze: ${x.nombre}`} url={r.waze} />
          </View>
          <Rejilla lista={suyos} conFoto={(p) => tieneFoto(p.evento) && !rep.has(p.evento.id)} dibujar={(p, o) => tarjeta(p, p.fecha, { ...o, conDia: true, sinFoto: rep.has(p.evento.id) })} />
          {otros.length ? <><T style={{ fontFamily: F.medio, marginTop: 8 }}>{t.mayores(otros.length)}</T>{otros.map((p) => tarjeta(p, p.fecha, { forma: 'fila', conDia: true, sinFoto: true }))}</> : null}
        </View> : null}
      </View>;
    })}</View> : elegido ? unDia() : <>
      {otroDepto ? <>{deSiempre}{!vieja && lista.length && deAqui.length ? <T testID="de-capital" style={{ marginTop: 24 }}>{t.eventosCapital}</T> : null}</> : null}
      {vieja && lista.length ? <View><Boton testID="anunciados" texto={t.anunciados(lista.length)} onPress={() => alCambiar({ antes: !antes })} />{antes ? <T style={s.chico}>{t.sinRevisarMas}</T> : null}</View> : null}
      {!vieja || antes ? <>
      {dias.map((d) => <Fragment key={d}><T role="heading" style={s.dia}>{d === hoy ? `${t.hoy}, ` : ''}{d === hoy && i === 'es' ? fechaLarga(d, i).toLowerCase() : fechaLarga(d, i)}</T><Rejilla lista={cortos.filter((x) => x.fecha === d)} conFoto={conFoto} dibujar={(x, o) => tarjeta(x.plan, x.fecha, { ...o, sinFoto: sinFoto.has(x.plan.evento.id) })} /></Fragment>)}
      {largos.length ? <T role="heading" style={s.dia}>{t.temporada}</T> : null}
      <Rejilla lista={largos} conFoto={conFoto} dibujar={(x, o) => tarjeta(x.plan, x.fecha, { ...o, conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) })} />
      </> : null}
      {!lista.length && !vieja ? <T testID="sin-eventos" style={{ marginTop: 16 }}>{t.sinEventos}</T> : null}
      {otroDepto ? null : deSiempre}
      {masLejos(deLejos.map((x) => tarjeta(x, x.fecha, { forma: 'fila', conDia: true, sinFoto: true })))}
      {paraGrandes([...(vieja && !antes ? [] : mayores.map((x) => ({ ...x.plan, fecha: x.fecha }))), ...todos.filter((x) => !paraEllos(x.evento))], true)}
    </>}
    </>}
    <T style={[s.chico, { marginTop: 20 }]}>{t.ambientes}</T>
  </View>;
}
/** Cuando la agenda dejó de llegar, se dice con la fecha a la vista. */
export const Vieja = ({ f, hoy, i, t }: { f: string; hoy: string; i: Idioma; t: Textos }) => <View testID="agenda-vieja" style={s.vieja}><T style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 }}>{t.agendaViejaMas}</T><T style={{ marginTop: 4 }}>{t.agendaVieja(fechaCorta(f, i, hoy))}</T></View>;
const s = StyleSheet.create({
  vieja: { backgroundColor: C.hoja, borderRadius: 12, padding: 16, marginTop: 4, marginBottom: 14 },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, letterSpacing: -0.7, color: C.verde, marginTop: 12, marginBottom: 12 },
  busca: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: C.gris, paddingLeft: 12, marginBottom: 12 },
  campo: { flex: 1, minWidth: 0, alignSelf: 'stretch', fontFamily: F.texto, fontSize: 16, color: C.tinta, paddingVertical: 10 },
  borrar: { width: 48, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dia: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.verde, marginTop: 24, marginBottom: 10 },
  centro: { borderBottomWidth: 1, borderBottomColor: C.linea },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10 },
  nombre: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 22 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
  cuantos: { color: C.tinta, fontFamily: F.medio },
});
