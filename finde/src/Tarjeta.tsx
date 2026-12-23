import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { abrir, Boton, T } from './base';
import { CONTACTO } from './config';
import type { Plan, Razon } from './elegir';
import { diaSemana, sinRevisar, type Idioma } from './logica';
import { C, CAT, F } from './tema';
import { fechaCorta, nombreDia, type Textos } from './textos';

const ORDEN: Razon[] = ['tuZona', 'cerca', 'techo', 'soloHoy', 'ultimo', 'siesta'];
/** Un plan. Los tres elegidos llevan número y testID "pick-"; el resto, "evento-". */
export function Tarjeta({ plan, numero, fecha, hoy, i, t, guardado, alGuardar, fuimos, alIr }: {
  plan: Plan; numero?: number; fecha: string; hoy: string; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; fuimos: boolean; alIr: () => void;
}) {
  const { width, height, fontScale } = useWindowDimensions(), apretado = height < 700 || fontScale > 1.15, angosto = width < 380 || fontScale > 1.15, mini = width < 340; // en pantallas muy chicas el corazón sube y el dibujo se va
  const [abierta, setAbierta] = useState(false), { evento: e, periodo: p } = plan, c = CAT[e.categoria];
  const hora = p.de ? (p.a ? `${p.de}–${p.a}` : p.de) : t.sinHora;
  const precio = e.precio === null ? t.consultar : e.precio === 0 ? t.gratis : `Q${e.precio}`;
  const vieja = sinRevisar(e, hoy), razones = ORDEN.filter((r) => plan.razones.includes(r)).slice(0, 2 - +vieja - +!!e.publicado);
  const mensaje = `${e.titulo[i]}\n${nombreDia(fecha, i)}, ${fechaCorta(fecha, i)}, ${hora}\n${e.lugar}, ${e.zona}\n${precio}\n${e.fuente.url}\n${t.visto}`;
  const datos = [e.edad ? `${e.edad[0]}–${e.edad[1]} ${t.anios}` : t.edadNo, `${t.fuente}: ${e.fuente.nombre}`, `${t.revisado} ${fechaCorta(e.verificado, i)}`];
  const corazon = <Pressable testID={`guardar-${e.id}`} accessibilityRole="button" accessibilityLabel={`${guardado ? t.quitar : t.guardar}: ${e.titulo[i]}`} onPress={alGuardar} style={s.corazon}>
        <Svg width={26} height={26} viewBox="0 0 24 24"><Path d="M12 20 C4 14 3 10 3 8 a4.5 4.5 0 0 1 9 -1.5 a4.5 4.5 0 0 1 9 1.5 c0 2 -1 6 -9 12 Z" stroke={C.rosa} strokeWidth={2} fill={guardado ? C.rosa : 'none'} strokeLinejoin="round" /></Svg>
      </Pressable>;
  return <View style={s.caja} testID={`${numero ? 'pick' : 'evento'}-${e.id}`}>
    <View style={{ flexDirection: 'row' }}>
      <Pressable testID={`abrir-${e.id}`} accessibilityRole="button" aria-expanded={abierta} accessibilityState={{ expanded: abierta }} onPress={() => setAbierta(!abierta)} style={{ flex: 1, flexDirection: 'row', gap: 10 }}>
        {mini ? null : <View style={[s.dibujo, { backgroundColor: c.color }]}>
          <Svg width={30} height={30} viewBox="0 0 24 24"><Path d={c.d} stroke={C.blanco} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        </View>}
        <View style={{ flex: 1 }}>
          <T numberOfLines={abierta ? undefined : 2} style={s.titulo}>{e.titulo[i]}</T>
          <T numberOfLines={2} style={s.hora}>{hora}  <T style={[s.precio, e.precio === 0 && { color: '#0B6B43' }]}>{precio}</T></T>
          <T numberOfLines={abierta ? undefined : 2} style={s.lugar}>{e.zona} · {abierta ? e.lugar : e.lugar.split(',')[0]}</T>
        </View>
      </Pressable>
      {mini ? corazon : null}
    </View>
    {(!apretado && razones.length) || e.publicado || vieja ? <View style={s.razones}>
      {!apretado && razones.map((r) => <T key={r} style={s.razon}>{t.r[r]}</T>)}
      {vieja ? <T style={[s.razon, { backgroundColor: '#FFF1C2' }]} testID={`viejo-${e.id}`}>{t.confirma}</T> : null}
      {e.publicado ? <T style={[s.razon, { backgroundColor: '#FFF1C2' }]}>{t.viejaFuente} {e.publicado.slice(0, 4)}</T> : null}
    </View> : null}
    <View style={s.botones}>
      {e.instagram ? <Boton angosto={angosto} testID={`insta-${e.id}`} fuerte texto="Instagram" etiqueta={`Instagram: ${e.lugar}`} onPress={() => abrir(e.instagram!)} /> : null}
      <Boton angosto={angosto} testID={`fuente-${e.id}`} fuerte={!e.instagram} texto={e.instagram && angosto ? t.fuente : t.original} etiqueta={`${t.original}: ${e.fuente.nombre}`} onPress={() => abrir(e.fuente.url)} />
      <Pressable testID={`compartir-${e.id}`} accessibilityRole="button" accessibilityLabel={`${t.compartir}: ${e.titulo[i]}`} onPress={() => abrir(`https://wa.me/?text=${encodeURIComponent(mensaje)}`)} style={s.wa}>
        <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M4 20 l1.5 -4 A8.5 8.5 0 1 1 9 19 Z M9 10 h6 M9 13.5 h4" stroke={C.blanco} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      </Pressable>
      {mini ? null : corazon}
    </View>
    {abierta ? <View style={{ gap: 8, marginTop: 10 }}>
      {vieja ? <T style={s.viejo}>{t.viejo}</T> : null}
      {e.nota ? <T>{e.nota[i]}</T> : null}
      <T style={s.chico}>{datos.join('. ')}.{!e.fijo && p.desde !== p.hasta && p.hasta !== fecha ? ` ${t.hasta} ${fechaCorta(p.hasta, i)}.` : ''}</T>
      <View style={s.botones}>
        {fecha === hoy || fuimos ? <Boton testID={`fuimos-${e.id}`} fuerte={!fuimos} texto={fuimos ? `✓ ${t.yaFuimos}` : t.fuimos} onPress={alIr} /> : null}
        {e.reserva ? <Boton texto={t.reservar} fuerte onPress={() => abrir(e.reserva!)} /> : null}
        <Boton texto={t.mapa} onPress={() => abrir(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.lugar}, ${e.zona}, Guatemala`)}`)} />
        {CONTACTO ? <Boton texto={t.reportar} onPress={() => abrir(CONTACTO)} /> : null}
      </View>
    </View> : null}
  </View>;
}
export const inicial = (f: string, i: Idioma) => ({ es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ko: ['일', '월', '화', '수', '목', '금', '토'] })[i][diaSemana(f)];
const s = StyleSheet.create({
  caja: { backgroundColor: C.blanco, borderRadius: 18, padding: 10, marginBottom: 8 },
  dibujo: { width: 50, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 23 },
  hora: { fontFamily: F.medio, color: C.azul, fontSize: 15, lineHeight: 21 },
  precio: { fontFamily: F.fuerte, fontSize: 15 },
  lugar: { color: C.gris, fontSize: 14, lineHeight: 19 },
  corazon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  razones: { flexDirection: 'row', minHeight: 21, flexWrap: 'wrap', gap: 6, marginTop: 6 },
  razon: { backgroundColor: C.cielo, borderRadius: 7, overflow: 'hidden', paddingHorizontal: 8, fontSize: 13, lineHeight: 21, fontFamily: F.medio },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 7 },
  wa: { width: 44, minHeight: 44, borderRadius: 12, backgroundColor: '#0B6B43', alignItems: 'center', justifyContent: 'center' },
  viejo: { backgroundColor: '#FFF1C2', borderRadius: 10, padding: 8, overflow: 'hidden', fontSize: 14 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
});
