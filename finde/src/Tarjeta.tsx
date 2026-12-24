import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Barrilete, Vuelo } from './Barrilete';
import { Boton, Icono, Lugar, T } from './base';
import { CONTACTO } from './config';
import type { Plan, Razon } from './elegir';
import { diaSemana, sinRevisar, type Idioma } from './logica';
import { C, dibujoDe, F, fondoDe } from './tema';
import { calendario } from './calendario';
import { fechaCorta, horario, nombreDia, precioDe, type Textos } from './textos';

/** Une las sílabas coreanas con un carácter invisible para que una palabra no se parta entre dos líneas. */
const entero = (x: string) => x.replace(/([가-힣])(?=[가-힣])/g, '$1\u2060');
const ORDEN: Razon[] = ['techo', 'tuZona', 'cerca'];
/** Un plan. El primero va grande sobre el color del día, con su barrilete; los demás son renglones con un barrilete chico. */
export function Tarjeta({ plan, numero, fecha, hoy, i, t, guardado, alGuardar, justo }: {
  plan: Plan; numero?: number; fecha: string; hoy: string; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; justo?: boolean;
}) {
  const { width, height, fontScale } = useWindowDimensions(), corto = justo || height < 700 || fontScale > 1.15, mini = width < 340, margen = mini ? 58 : 70;
  const [abierta, setAbierta] = useState(false), { evento: e, periodo: p } = plan, hero = numero === 1, claro = hero;
  const chica = corto || mini, tinta = hero ? C.blanco : C.tinta, suave = hero ? C.blanco : C.gris, acento = hero ? C.blanco : C.rosa;
  const hora = horario(p, e, t), precio = precioDe(e, t);
  const vieja = sinRevisar(e, hoy), razon = ORDEN.find((r) => plan.razones.includes(r)), unico = (['soloHoy', 'ultimo'] as const).find((r) => plan.razones.includes(r));
  const lugar = `${e.lugar.split(',')[0]}, ${e.zona}${plan.lejos ? ` · ≈${plan.lejos} km` : ''}`, mapa = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${e.lugar}, ${e.zona}, Guatemala`)}`;
  const ultimo = e.cuando.reduce((m, x) => (x.hasta > m ? x.hasta : m), '');
  const donde = [vieja ? t.confirma : e.publicado ? t.viejaFuente(e.publicado.slice(0, 4)) : null, razon ? t.r[razon] : null, !numero && !unico && !e.fijo && ultimo > fecha ? `${t.hasta} ${fechaCorta(ultimo, i)}` : null].filter(Boolean).join(' · ');
  const mensaje = `${e.titulo[i]}\n${nombreDia(fecha, i)}, ${fechaCorta(fecha, i)}, ${hora}\n${e.lugar}, ${e.zona}\n${mapa}\n${precio}\n${e.fuente.url}\n${t.visto}`;
  const mandar = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
  const datos = [e.edad ? `${e.edad[0]}–${e.edad[1]} ${t.anios}` : /años|edad/.test(e.nota?.es ?? '') ? null : t.edadNo, `${t.fuente}: ${e.fuente.nombre}`, `${t.revisado} ${fechaCorta(e.verificado, i)}`].filter(Boolean);
  const reloj = <View style={s.hora}>
    {hero && p.de && e.puntual ? <T maxFontSizeMultiplier={1.15} style={s.deHero}>{p.de}</T> : <T style={hero ? s.rango : [s.de, !p.de && { color: suave }]}>{hora}</T>}
  </View>;
  return <View style={hero ? s.hero : s.renglon} testID={`${numero ? 'pick' : 'evento'}-${e.id}`}>
    <Pressable testID={`abrir-${e.id}`} accessibilityRole="button" aria-expanded={abierta} accessibilityState={{ expanded: abierta }} onPress={() => setAbierta(!abierta)} style={[{ flexDirection: 'column-reverse' }, hero ? { paddingRight: mini ? 100 : chica ? 88 : 122, minHeight: chica ? 0 : 142, justifyContent: 'flex-end' } : { marginLeft: margen }]}>
      <View>
        <T numberOfLines={abierta ? undefined : hero ? 3 : 2} style={[hero ? s.tituloHero : s.titulo, { color: tinta }]}>{hero && i === 'ko' ? entero(e.titulo.ko) : e.titulo[i]}</T>
        {e.gancho && (abierta || !corto || justo) ? <T testID={`gancho-${e.id}`} numberOfLines={abierta ? undefined : hero ? 2 : 1} style={{ fontSize: hero ? 16 : 14, lineHeight: hero ? 22 : 20, color: tinta }}>{e.gancho[i]}</T> : null}
        <T numberOfLines={abierta ? undefined : hero || fontScale > 1.15 || (unico && !corto) ? 2 : 1} style={{ fontSize: 14, lineHeight: 20, color: suave }}><T style={[s.precio, { color: tinta }]}>{precio}</T>{unico ? <T style={[s.precio, { color: acento }]}>{` · ${t.r[unico]}`}</T> : null}{donde ? ` · ${donde}` : ''}</T>
      </View>
      {reloj}
    </Pressable>
    <View pointerEvents="none" style={hero ? [s.barrilete, chica && { right: -34, top: mini ? 4 : -16 }] : s.chico}>{hero ? <Vuelo clave={`${e.id}${fecha}`}><Barrilete semilla={e.id} cual={dibujoDe(e)} lado={chica ? 132 : 178} evitar={fondoDe(fecha)} /></Vuelo> : <Barrilete semilla={e.id} cual={dibujoDe(e)} lado={mini ? 48 : 56} />}</View>
    <View style={hero ? { paddingRight: mini ? 90 : 100 } : { marginLeft: margen, marginTop: -4 }}><Lugar testID={`mapa-${e.id}`} texto={abierta ? `${e.lugar}, ${e.zona}` : lugar} lineas={abierta ? 4 : hero ? 2 : 1} color={tinta} etiqueta={`${t.mapa}: ${e.lugar}, ${e.zona}`} url={mapa} /></View>
    <View style={[s.acciones, hero ? { marginTop: 4 } : [s.pegadas, { marginLeft: margen }]]}>
      {e.instagram ? <Boton claro={claro} testID={`insta-${e.id}`} fuerte={hero && !justo} texto={hero && !mini ? t.enInstagram : 'Instagram'} etiqueta={`Instagram: ${e.lugar}`} url={e.instagram!} /> : null}
      <Boton claro={claro} testID={`fuente-${e.id}`} fuerte={hero && !justo && !e.instagram} texto={e.instagram ? t.fuente : t.original} etiqueta={`${t.original}: ${e.fuente.nombre}`} url={e.fuente.url} />
      <View style={{ flex: 1, marginLeft: -18 }} />
      <View style={s.iconos}><Icono cual="mandar" testID={`compartir-${e.id}`} etiqueta={`${t.compartir}: ${e.titulo[i]}`} color={tinta} url={mandar} />
      <Icono cual="guardar" testID={`guardar-${e.id}`} etiqueta={`${guardado ? t.quitar : t.guardar}: ${e.titulo[i]}`} color={hero ? C.blanco : C.tinta} lleno={guardado} onPress={alGuardar} /></View>
    </View>
    {abierta ? <View style={[s.detalle, !hero && { marginLeft: margen }]}>
      {vieja ? <T testID={`viejo-${e.id}`} style={{ fontFamily: F.medio, fontSize: 16, color: acento }}>{t.viejo}</T> : null}
      {e.nota ? <T style={{ fontSize: 16, lineHeight: 22, color: tinta }}>{e.nota[i]}</T> : null}
      <T style={{ fontSize: 14, lineHeight: 20, color: suave }}>{datos.join('. ')}.{!e.fijo && p.desde !== p.hasta && p.hasta !== fecha ? ` ${t.hasta} ${fechaCorta(p.hasta, i)}.` : ''}</T>
      <View style={[s.acciones, { flexWrap: 'wrap' }]}>
        <Boton claro={claro} texto={t.compartir} url={mandar} />
        {e.reserva ? <Boton claro={claro} texto={t.reservar} url={e.reserva!} /> : null}
        <Boton claro={claro} testID={`calendario-${e.id}`} texto={t.calendario} url={calendario(e, p, fecha, i)} />
        {CONTACTO ? <Boton claro={claro} texto={t.reportar} url={CONTACTO} /> : null}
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
  rango: { fontFamily: F.medio, fontSize: 18, lineHeight: 26, color: C.blanco },
  de: { fontFamily: F.medio, fontSize: 14, lineHeight: 18, color: C.rosa },
  tituloHero: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 28, letterSpacing: -0.4 },
  titulo: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 23, letterSpacing: -0.2 },
  precio: { fontFamily: F.medio, fontSize: 14 },
  pegadas: { marginTop: -3 },
  acciones: { flexDirection: 'row', alignItems: 'center', columnGap: 18 },
  iconos: { flexDirection: 'row', marginRight: -11 },
  detalle: { gap: 8, paddingTop: 6, paddingBottom: 10 },
});
