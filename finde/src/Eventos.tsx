import { Fragment, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { porCentro, type Agendado } from './agenda';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import type { Plan } from './elegir';
import type { Evento, Idioma } from './logica';
import { C, F } from './tema';
import { fechaCorta, nombreDia, type Textos } from './textos';

/** Todos los eventos familiares en una sola lista: por fecha o por centro comercial. */
export function Eventos({ eventos, lista, hoy, ahora, prefs, cambiar, tarjeta, i, t }: {
  eventos: Evento[]; lista: Agendado[]; hoy: string; ahora: number; prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; tarjeta: (p: Plan, fecha: string) => ReactNode; i: Idioma; t: Textos;
}) {
  const [centros, setCentros] = useState(false), [abierto, setAbierto] = useState('');
  const cortos = lista.filter((x) => !x.largo), largos = lista.filter((x) => x.largo);
  return <View testID="eventos">
    <T role="heading" style={s.titulo}>{t.eventos}</T>
    <View style={s.fila}>
      <Ficha testID="por-fecha" texto={t.porFecha} activa={!centros} onPress={() => setCentros(false)} />
      <Ficha testID="por-lugar" texto={t.porLugar} activa={centros} onPress={() => setCentros(true)} />
      <Ficha testID="eventos-gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
    </View>
    {centros ? porCentro(eventos, prefs, hoy, ahora).map((x) => {
      const si = abierto === x.nombre;
      return <View key={x.nombre} testID={`centro-${x.nombre}`} style={s.centro}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable testID={`abrir-centro-${x.nombre}`} accessibilityRole="button" aria-expanded={si} accessibilityState={{ expanded: si }} disabled={!x.planes.length} onPress={() => setAbierto(si ? '' : x.nombre)} style={{ flex: 1, minHeight: 56, justifyContent: 'center' }}>
            <T style={s.nombre}>{x.nombre}</T>
            <T style={s.chico}>{x.zona}{x.lejos ? ` ≈${Math.round(x.lejos)} km` : ''} · <T style={[s.chico, x.planes.length ? s.cuantos : null]}>{t.nEventos(x.planes.length)}</T></T>
          </Pressable>
          <Boton testID={`mapa-centro-${x.nombre}`} texto={t.mapaCorto} etiqueta={`${t.mapa}: ${x.nombre}`} url={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${x.nombre}, ${x.zona}, Guatemala`)}`} />
          {x.instagram ? <Boton testID={`insta-centro-${x.nombre}`} texto="Instagram" etiqueta={`Instagram: ${x.nombre}`} url={`https://www.instagram.com/${x.instagram}/`} /> : null}
        </View>
        {si ? x.planes.map((p, n) => <Fragment key={p.evento.id}>{x.planes[n - 1]?.fecha === p.fecha ? null : <Dia fecha={p.fecha} hoy={hoy} i={i} t={t} />}{tarjeta(p, p.fecha)}</Fragment>) : null}
      </View>;
    }) : <>
      {cortos.map(({ fecha, plan }, n) => <Fragment key={plan.evento.id}>{cortos[n - 1]?.fecha === fecha ? null : <Dia fecha={fecha} hoy={hoy} i={i} t={t} />}{tarjeta(plan, fecha)}</Fragment>)}
      {largos.length ? <T role="heading" style={s.dia}>{t.temporada}</T> : null}
      {largos.map(({ fecha, plan }) => tarjeta(plan, fecha))}
      {!lista.length ? <T testID="sin-eventos" style={{ marginTop: 16 }}>{t.sinEventos}</T> : null}
    </>}
  </View>;
}
const Dia = ({ fecha, hoy, i, t }: { fecha: string; hoy: string; i: Idioma; t: Textos }) => <T role="heading" style={s.dia}>{fecha === hoy ? `${t.hoy}, ` : ''}{fecha === hoy && i !== 'ko' ? nombreDia(fecha, i).toLowerCase() : nombreDia(fecha, i)}, {fechaCorta(fecha, i)}</T>;
const s = StyleSheet.create({
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, letterSpacing: -0.5, marginTop: 16, marginBottom: 8 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dia: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.rosa, marginTop: 20 },
  centro: { borderBottomWidth: 1, borderBottomColor: C.linea, paddingVertical: 6 },
  nombre: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
  cuantos: { color: C.tinta, fontFamily: F.medio },
});
