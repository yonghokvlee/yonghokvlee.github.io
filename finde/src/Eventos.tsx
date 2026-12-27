import { Fragment, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { lugares, porCentro, type Agendado } from './agenda';
import { Boton, Ficha, rutas, T } from './base';
import type { Prefs } from './datos';
import type { Plan } from './elegir';
import type { Evento, Idioma } from './logica';
import { Rejilla } from './Rejilla';
import type { Opciones } from './Tarjeta';
import { C, F, repetidas, tieneFoto } from './tema';
import { fechaCorta, fechaLarga, type Textos } from './textos';

const TANDA = 10; // en teléfonos lentos, cincuenta fotos de golpe se traban
/** Todo lo que hay: los eventos por fecha y después los lugares de siempre, o por centro comercial. */
export function Eventos({ eventos, lista, vieja, hoy, ahora, prefs, cambiar, tarjeta, i, t }: {
  eventos: Evento[]; lista: Agendado[]; /** Desde cuándo no llega una agenda nueva; null si está al día. */ vieja: string | null; hoy: string; ahora: number; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; tarjeta: (p: Plan, fecha: string, o?: Opciones) => ReactNode; i: Idioma; t: Textos;
}) {
  const [centros, setCentros] = useState(false), [abierto, setAbierto] = useState(''), [hasta, setHasta] = useState(TANDA), [antes, setAntes] = useState(false);
  const cortos = lista.filter((x) => !x.largo), largos = lista.filter((x) => x.largo), dias = [...new Set(cortos.map((x) => x.fecha))];
  const siempre = lugares(eventos, prefs, hoy, ahora), sinFoto = repetidas([...cortos, ...largos].map((x) => x.plan.evento).concat(siempre.map((x) => x.evento)));
  const conFoto = (x: Agendado) => tieneFoto(x.plan.evento) && !sinFoto.has(x.plan.evento.id);
  return <View testID="eventos">
    <T role="heading" style={s.titulo}>{t.eventos}</T>
    <View style={s.fila}>
      <Ficha testID="por-fecha" texto={t.porFecha} activa={!centros} onPress={() => setCentros(false)} />
      <Ficha testID="por-lugar" texto={t.porLugar} activa={centros} onPress={() => setCentros(true)} />
      <Ficha testID="eventos-gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
    </View>
    {vieja ? <View style={{ marginTop: 14 }}><Vieja f={vieja} hoy={hoy} i={i} t={t} /></View> : null}
    {centros ? <View style={{ marginTop: 8 }}>{porCentro(eventos, prefs, hoy, ahora).sort((a, b) => +!a.planes.length - +!b.planes.length).map((x) => {
      const si = abierto === x.nombre, r = rutas(`${x.nombre}, ${x.zona}`), rep = repetidas(x.planes.map((p) => p.evento));
      return <View key={x.nombre} testID={`centro-${x.nombre}`} style={s.centro}>
        <Pressable testID={`abrir-centro-${x.nombre}`} accessibilityRole="button" aria-expanded={si} accessibilityState={{ expanded: si }} onPress={() => setAbierto(si ? '' : x.nombre)} style={s.cabeza}>
          <View style={{ flex: 1 }}><T style={s.nombre}>{x.nombre}</T><T style={s.chico}>{x.zona}{x.lejos ? ` · ≈${Math.round(x.lejos)} km` : ''}</T></View>
          <T style={[s.chico, x.planes.length ? s.cuantos : null]}>{!x.planes.length && prefs.gratis ? t.nadaGratis : t.nPlanes(x.planes.length)}</T><T style={{ width: 14, textAlign: 'center' }}>{si ? '−' : '+'}</T>
        </Pressable>
        {si ? <View style={{ paddingBottom: 8 }}>
          <View style={[s.fila, { marginBottom: 16 }]}>
            {x.instagram ? <Boton borde testID={`insta-centro-${x.nombre}`} chico texto="Instagram" etiqueta={`Instagram: ${x.nombre}`} url={`https://www.instagram.com/${x.instagram}/`} /> : null}
            <Boton borde testID={`mapa-centro-${x.nombre}`} chico texto="Google Maps" etiqueta={`${t.mapa}, Google Maps: ${x.nombre}`} url={r.maps} />
            <Boton borde testID={`waze-centro-${x.nombre}`} chico texto="Waze" etiqueta={`${t.mapa}, Waze: ${x.nombre}`} url={r.waze} />
          </View>
          <Rejilla lista={x.planes} conFoto={(p) => tieneFoto(p.evento) && !rep.has(p.evento.id)} dibujar={(p, o) => tarjeta(p, p.fecha, { ...o, conDia: true, sinFoto: rep.has(p.evento.id) })} />
        </View> : null}
      </View>;
    })}</View> : <>
      {vieja && lista.length ? <View><Boton testID="anunciados" texto={t.anunciados(lista.length)} onPress={() => setAntes(!antes)} />{antes ? <T style={s.chico}>{t.sinRevisarMas}</T> : null}</View> : null}
      {!vieja || antes ? <>
      {dias.map((d) => <Fragment key={d}><T role="heading" style={s.dia}>{d === hoy ? `${t.hoy}, ` : ''}{d === hoy && i === 'es' ? fechaLarga(d, i).toLowerCase() : fechaLarga(d, i)}</T><Rejilla lista={cortos.filter((x) => x.fecha === d)} conFoto={conFoto} dibujar={(x, o) => tarjeta(x.plan, x.fecha, { ...o, sinFoto: sinFoto.has(x.plan.evento.id) })} /></Fragment>)}
      {largos.length ? <T role="heading" style={s.dia}>{t.temporada}</T> : null}
      <Rejilla lista={largos} conFoto={conFoto} dibujar={(x, o) => tarjeta(x.plan, x.fecha, { ...o, conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) })} />
      </> : null}
      {!lista.length && !vieja ? <T testID="sin-eventos" style={{ marginTop: 16 }}>{t.sinEventos}</T> : null}
      {siempre.length ? <View testID="siempre"><T role="heading" style={s.dia}>{t.siempre}</T>
        {siempre.slice(0, hasta).map((x) => tarjeta(x, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.evento.id) }))}
        {siempre.length > hasta ? <Boton testID="otra-tanda" texto={t.verMas} onPress={() => setHasta(hasta + TANDA)} /> : null}
      </View> : null}
    </>}
    <T style={[s.chico, { marginTop: 20 }]}>{t.ambientes}</T>
  </View>;
}
/** Cuando la agenda dejó de llegar, se dice con la fecha a la vista. */
export const Vieja = ({ f, hoy, i, t }: { f: string; hoy: string; i: Idioma; t: Textos }) => <View testID="agenda-vieja" style={s.vieja}><T style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 }}>{t.agendaVieja(fechaCorta(f, i, hoy))}</T><T style={{ marginTop: 4 }}>{t.agendaViejaMas}</T></View>;
const s = StyleSheet.create({
  vieja: { backgroundColor: C.hoja, borderRadius: 12, padding: 16, marginTop: 4, marginBottom: 14 },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, letterSpacing: -0.7, color: C.verde, marginTop: 12, marginBottom: 12 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dia: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.verde, marginTop: 24, marginBottom: 10 },
  centro: { borderBottomWidth: 1, borderBottomColor: C.linea },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10 },
  nombre: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 22 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
  cuantos: { color: C.tinta, fontFamily: F.medio },
});
