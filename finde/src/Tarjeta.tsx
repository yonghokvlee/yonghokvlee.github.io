import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Barrilete, Vuelo } from './Barrilete';
import { abrir, Boton, Icono, T } from './base';
import { CONTACTO } from './config';
import type { Plan, Razon } from './elegir';
import { diaSemana, sinRevisar, type Idioma } from './logica';
import { C, dibujoDe, F, fondoDe } from './tema';
import { calendario } from './calendario';
import { fechaCorta, nombreDia, type Textos } from './textos';

/** Une las sílabas coreanas con un carácter invisible para que una palabra no se parta entre dos líneas. */
const entero = (x: string) => x.replace(/([가-힣])(?=[가-힣])/g, '$1\u2060');
const ORDEN: Razon[] = ['techo', 'tuZona', 'cerca'];
/** Un plan. El primero va grande sobre el color del día, con su barrilete; los demás son renglones con un barrilete chico. */
export function Tarjeta({ plan, numero, fecha, hoy, i, t, guardado, alGuardar, fuimos, alIr, alVer, justo }: {
  plan: Plan; numero?: number; fecha: string; hoy: string; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; fuimos: boolean; alIr: () => void; /** Ver la figura recién bordada. */ alVer: () => void; justo?: boolean;
}) {
  const { width, height, fontScale } = useWindowDimensions(), corto = justo || height < 700 || fontScale > 1.15, mini = width < 340, margen = mini ? 58 : 70;
  const [abierta, setAbierta] = useState(false), { evento: e, periodo: p } = plan, hero = numero === 1, claro = hero;
  const chica = corto || mini, tinta = hero ? C.blanco : C.tinta, suave = hero ? C.blanco : C.gris, acento = hero ? C.blanco : C.rosa;
  const hora = p.de ? (p.a ? `${p.de}–${p.a}` : p.de) : t.sinHora;
  const precio = e.precio === null ? t.consultar : e.precio === 0 ? t.gratis : `Q${e.precio}`;
  const vieja = sinRevisar(e, hoy), razon = ORDEN.find((r) => plan.razones.includes(r)), unico = (['soloHoy', 'ultimo'] as const).find((r) => plan.razones.includes(r));
  // El nombre del lugar no se repite si ya está en el título.
  const lugar = e.lugar.split(',')[0], repite = !abierta && e.titulo[i].includes(lugar.replace(/^Parque /, '')), cerca = razon === 'tuZona' || razon === 'cerca';
  const donde = [vieja ? t.confirma : e.publicado ? t.viejaFuente(e.publicado.slice(0, 4)) : null, razon ? t.r[razon] : null, abierta || repite || (!unico && !cerca) ? (plan.lejos && !abierta && !cerca ? `≈${plan.lejos} km` : e.zona) : null, abierta ? e.lugar : repite ? null : lugar].filter(Boolean).join(' · ');
  const mensaje = `${e.titulo[i]}\n${nombreDia(fecha, i)}, ${fechaCorta(fecha, i)}, ${hora}\n${e.lugar}, ${e.zona}\n${precio}\n${e.fuente.url}\n${t.visto}`;
  const datos = [e.edad ? `${e.edad[0]}–${e.edad[1]} ${t.anios}` : t.edadNo, `${t.fuente}: ${e.fuente.nombre}`, `${t.revisado} ${fechaCorta(e.verificado, i)}`];
  const reloj = <View style={s.hora}>
    {p.de ? <><T maxFontSizeMultiplier={1.15} style={hero ? s.deHero : s.de}>{p.de}</T>{p.a ? <T maxFontSizeMultiplier={1.3} style={{ fontSize: 14, lineHeight: 18, color: suave }}>{t.a} {p.a}</T> : null}</> : <T style={{ fontSize: 14, lineHeight: 18, color: suave }}>{t.sinHora}</T>}
  </View>;
  return <View style={hero ? s.hero : s.renglon} testID={`${numero ? 'pick' : 'evento'}-${e.id}`}>
    <Pressable testID={`abrir-${e.id}`} accessibilityRole="button" aria-expanded={abierta} accessibilityState={{ expanded: abierta }} onPress={() => setAbierta(!abierta)} style={[{ flexDirection: 'column-reverse' }, hero ? { paddingRight: mini ? 100 : chica ? 88 : 122, minHeight: chica ? 0 : 142, justifyContent: 'flex-end' } : { marginLeft: margen }]}>
      <View>
        <T numberOfLines={abierta ? undefined : hero ? 3 : 2} style={[hero ? s.tituloHero : s.titulo, { color: tinta }]}>{hero && i === 'ko' ? entero(e.titulo.ko) : e.titulo[i]}</T>
        {e.gancho && (abierta || !corto || justo) ? <T testID={`gancho-${e.id}`} numberOfLines={abierta ? undefined : hero ? 2 : 1} style={{ fontSize: hero ? 16 : 14, lineHeight: hero ? 22 : 20, color: tinta }}>{e.gancho[i]}</T> : null}
        <T numberOfLines={abierta ? undefined : hero || fontScale > 1.15 || (unico && !corto) ? 2 : 1} style={{ fontSize: 14, lineHeight: 20, color: suave }}><T style={[s.precio, { color: tinta }]}>{precio}</T>{unico ? <T style={[s.precio, { color: acento }]}>{` · ${t.r[unico]}`}</T> : null}{` · ${donde}`}</T>
      </View>
      {reloj}
    </Pressable>
    <View pointerEvents="none" style={hero ? [s.barrilete, chica && { right: -34, top: -16 }] : s.chico}>{hero ? <Vuelo clave={`${e.id}${fecha}`}><Barrilete semilla={e.id} cual={dibujoDe(e)} lado={chica ? 132 : 178} evitar={fondoDe(fecha)} /></Vuelo> : <Barrilete semilla={e.id} cual={dibujoDe(e)} lado={mini ? 48 : 56} />}</View>
    <View style={[s.acciones, hero ? { marginTop: 4 } : [s.pegadas, { marginLeft: margen }]]}>
      {e.instagram ? <Boton claro={claro} testID={`insta-${e.id}`} fuerte={hero && !justo} texto={hero ? t.enInstagram : 'Instagram'} etiqueta={`Instagram: ${e.lugar}`} onPress={() => abrir(e.instagram!)} /> : null}
      <Boton claro={claro} testID={`fuente-${e.id}`} fuerte={hero && !justo && !e.instagram} texto={e.instagram ? t.fuente : t.original} etiqueta={`${t.original}: ${e.fuente.nombre}`} onPress={() => abrir(e.fuente.url)} />
      <View style={{ flex: 1, marginLeft: -18 }} />
      <View style={s.iconos}><Icono cual="mandar" testID={`compartir-${e.id}`} etiqueta={`${t.compartir}: ${e.titulo[i]}`} color={tinta} onPress={() => abrir(`https://wa.me/?text=${encodeURIComponent(mensaje)}`)} />
      <Icono cual="guardar" testID={`guardar-${e.id}`} etiqueta={`${guardado ? t.quitar : t.guardar}: ${e.titulo[i]}`} color={hero ? C.blanco : C.tinta} lleno={guardado} onPress={alGuardar} /></View>
    </View>
    {abierta ? <View style={[s.detalle, !hero && { marginLeft: margen }]}>
      {vieja ? <T testID={`viejo-${e.id}`} style={{ fontFamily: F.medio, fontSize: 16, color: acento }}>{t.viejo}</T> : null}
      {e.nota ? <T style={{ fontSize: 16, lineHeight: 22, color: tinta }}>{e.nota[i]}</T> : null}
      <T style={{ fontSize: 14, lineHeight: 20, color: suave }}>{datos.join('. ')}.{!e.fijo && p.desde !== p.hasta && p.hasta !== fecha ? ` ${t.hasta} ${fechaCorta(p.hasta, i)}.` : ''}</T>
      <View style={[s.acciones, { flexWrap: 'wrap' }]}>
        {fuimos ? <Boton claro={claro} testID={`ver-tela-${e.id}`} fuerte texto={t.verTela} onPress={alVer} /> : null}
        {fecha === hoy || fuimos ? <Boton claro={claro} testID={`fuimos-${e.id}`} fuerte={!fuimos} texto={fuimos ? t.yaFuimos : t.fuimos} onPress={alIr} /> : null}
        {e.reserva ? <Boton claro={claro} texto={t.reservar} onPress={() => abrir(e.reserva!)} /> : null}
        <Boton claro={claro} texto={t.mapa} onPress={() => abrir(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.lugar}, ${e.zona}, Guatemala`)}`)} />
        <Boton claro={claro} testID={`calendario-${e.id}`} texto={t.calendario} onPress={() => abrir(calendario(e, p, fecha, i))} />
        {CONTACTO ? <Boton claro={claro} texto={t.reportar} onPress={() => abrir(CONTACTO)} /> : null}
      </View>
    </View> : null}
  </View>;
}
export const inicial = (f: string, i: Idioma) => ({ es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ko: ['일', '월', '화', '수', '목', '금', '토'] })[i][diaSemana(f)];
const s = StyleSheet.create({
  hero: { paddingTop: 0, paddingBottom: 8 },
  renglon: { borderBottomWidth: 1, borderBottomColor: C.linea, paddingTop: 9, paddingBottom: 0 },
  barrilete: { position: 'absolute', right: -62, top: -18 },
  chico: { position: 'absolute', left: 0, top: 12 },
  hora: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  deHero: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 38, color: C.blanco, letterSpacing: -0.8 },
  de: { fontFamily: F.medio, fontSize: 14, lineHeight: 18, color: C.rosa },
  tituloHero: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 28, letterSpacing: -0.4 },
  titulo: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 23, letterSpacing: -0.2 },
  precio: { fontFamily: F.medio, fontSize: 14 },
  pegadas: { marginTop: -3 },
  acciones: { flexDirection: 'row', alignItems: 'center', columnGap: 18 },
  iconos: { flexDirection: 'row', marginRight: -11 },
  detalle: { gap: 8, paddingTop: 6, paddingBottom: 10 },
});
