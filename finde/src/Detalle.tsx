import { useRef } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, enGoogle, Ficha, Guardar, Hoja, numero, rutas, T } from './base';
import { calendario } from './calendario';
import { CONTACTO } from './config';
import type { Plan } from './elegir';
import { Foto } from './Foto';
import { alerta as oficial, periodoEn, diasEntre, sumar, familia, notaDe, seguro, porConfirmar, sinRevisar, type Evento, type Idioma, notaVieja } from './logica';
import { DEL_LUGAR } from './lugares';
import { inicial } from './Tarjeta';
import { C, F, fotoDe } from './tema';
import { fechaCorta, fechaLarga, horario, mesAnio, precioDe, type Textos, sinTarifa, sitioEn } from './textos';

/** Dice siempre de dónde sale la foto y si muestra el lugar o solo el ambiente. */
function Credito({ e, t }: { e: Evento; t: Textos }) {
  const f = fotoDe(e), real = f && DEL_LUGAR[f];
  if (!f && !e.imagen) return null;
  if (e.imagen) return <T testID="credito" style={s.chico}>{t.fotoDe(e.imagen.credito)}</T>;
  if (!real) return null; // la de ambiente se dice junto a la foto
  const texto = `${t.delLugar(real.anio)} ${t.fotoDe(real.autor)}, ${real.licencia === 'dominio público' ? t.dominio : real.licencia}`;
  return <Pressable testID="credito" accessibilityRole="link" accessibilityLabel={texto} onPress={() => Linking.openURL(real.url).catch(() => {})} style={{ minHeight: 44, justifyContent: 'center', marginVertical: -6 }}><T style={[s.chico, { textDecorationLine: 'underline' }]}>{texto}</T></Pressable>;
}
/** El precio con todo lo que se paga: lo de cada quien, lo que suma la familia con uno y con dos adultos, y lo que va aparte. */
export function precioLargo(e: Evento, edades: number[], i: Idioma, t: Textos, adultos = 1): string {
  const total = familia(e, edades, adultos), varios = edades.length > 1;
  return [e.minutos && e.precio ? t.porMinutos(t.porNino(e.precio), e.minutos) : precioDe(e, t, edades.length === 1 ? edades[0] : null), e.precio === null && !e.compra && !e.dolares && !e.adulto && e.telefono ? t.preguntaPrecio : '', varios && e.libreHasta !== undefined && Math.min(...edades) < (e.porAltura ? 5 : e.libreHasta) ? (e.porAltura ? t.bajos : t.menores(e.libreHasta)) : '', (varios || e.adulto) && total ? (e.minutos ? t.porMinutos(t.losDos(total, Math.max(1, edades.length), adultos), e.minutos) : t.losDos(total, Math.max(1, edades.length), adultos)) : '', sinTarifa(e, edades) ? t.sinTarifa(e.ninoDesde!) : '', e.precio && e.adulto === undefined && !e.compra && !e.minimo ? t.adultoNo : '', e.aparte ? t.aparte(e.aparte[i]) : '', e.extranjero && i !== 'es' ? t.extranjero(e.extranjero) : ''].filter(Boolean).join(' · ');
}
/** Todo sobre un plan en una hoja: cuándo, dónde, cuánto y cada enlace una sola vez. */
export function Detalle({ plan, fecha, hoy, edades, adultos, enCasa, alVan, i, t, guardado, alGuardar, apartado, alApartar, cerrar }: { plan: Plan; fecha: string; hoy: string; edades: number[]; adultos: number; /** Hay estado de sitio donde viven. */ enCasa: boolean; alVan: (n: number) => void; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; /** Ya se pidió no sugerirlo. */ apartado: boolean; /** Días sin sugerirlo; 0 lo devuelve. */ alApartar: (dias: number) => void; cerrar: () => void }) {
  const tocado = useRef(0), aparta = (dias: number) => { if (Date.now() - tocado.current < 700) return; tocado.current = Date.now(); alApartar(dias); }; // dos toques seguidos no lo deshacen: el botón de regreso sale en el mismo lugar
  const m = useSafeAreaInsets(), { evento: e, periodo: p } = plan, sitio = `${e.lugar}, ${e.zona}`, r = rutas(sitio), hora = horario(p, e, t, hoy), precio = precioLargo(e, edades, i, t, adultos);
  const ultimo = e.cuando.reduce((a, x) => (x.hasta > a ? x.hasta : a), ''), sigue = !e.fijo && !e.dudoso && ultimo > fecha ? `${t.hasta} ${fechaCorta(ultimo, i)}` : null;
  // Lo mismo que se advierte en la pantalla viaja con el mensaje y con el recordatorio.
  const nota = notaDe(e, hoy, p), viejo = [notaVieja(e, hoy) ? t.deEl(mesAnio(e.publicado!, i)) : '', sinRevisar(e, hoy) ? t.viejo(fechaCorta(e.verificado, i, hoy)) : ''].filter(Boolean), propia = porConfirmar(e, hoy, p) ? e.duda?.[i] : undefined, dudas = [oficial(e, hoy)?.[i] ?? (enCasa ? t.sitioCasa : ''), oficial(e, hoy) ? t.sitioDura : '', propia, viejo.length ? (propia ? viejo.map((x) => `${x.split(". ")[0]}.`) : viejo).join(' ') : porConfirmar(e, hoy, p) && !e.duda ? t.confirma : ''].filter(Boolean).map((x) => (/[.!?]$/.test(String(x)) ? x : `${x}.`)).join(' '), alerta = [dudas, nota?.[i]].filter(Boolean).join(' ');
  const paraQuien = e.edad ? `${e.edad[0]}–${e.edad[1]} ${t.anios}` : e.ideal ? t.creemos(...e.ideal) : t.edadNo, costo = [precio, e.previa ? t.previa : ''].filter(Boolean).join(' · ');
  const mensaje = `${t.vamos}\n\n*${e.titulo[i]}*\n${e.gancho ? `${e.gancho[i]}\n` : ''}${costo}\n${fechaLarga(fecha, i)}\n${[hora, sigue].filter(Boolean).join(' · ')}\n${sitioEn(sitio, i)}\n${e.telefono ? `${t.tel} ${numero(e.telefono)}\n` : ''}${r.maps}\n${e.edad ? `${t.edad}: ${paraQuien}\n` : ''}${alerta ? `${alerta}\n` : ''}${e.fuente.url}\n${t.visto}`;
  // Lo que se repite dice qué días, para poder elegir otro.
  const abre = diasEntre(p.desde, p.hasta) > 7 ? [1, 2, 3, 4, 5, 6, 0].filter((n) => e.cuando.some((x) => x.desde <= fecha && x.hasta >= fecha && diasEntre(x.desde, x.hasta) > 7 && (x.dias ?? [0, 1, 2, 3, 4, 5, 6]).includes(n))) : null;
  // Un feriado cercano se dice aquí: si no, el horario de siempre hace creer que también abre ese día.
  const feriados = [...new Set(e.cuando.flatMap((x) => x.salvo ?? []))].filter((d) => d >= hoy && diasEntre(hoy, d) <= 14 && !periodoEn(e, d)).sort();
  const datos: [string, string][] = [[t.cuando, (e.sinDia ? [t.sinDia(fechaCorta(p.desde, i), fechaCorta(p.hasta, i))] : [`${fechaLarga(fecha, i)}`, hora, sigue, abre && abre.length < 7 ? t.abre(abre.map((n) => inicial(sumar('2027-01-03', n), i)).join(', ')) : '', feriados.length ? t.sinConfirmar(feriados.map((d) => fechaCorta(d, i)).join(', ')) : '']).filter(Boolean).join('\n')], [t.donde, `${sitioEn(sitio, i)}${plan.lejos ? ` · ${t.recta(plan.lejos)}` : ''}${e.techo === null ? (e.enMall ? `\n${t.enMall}` : '') : `\n${e.techo ? t.r.techo : t.aireLibre}`}`], [t.precio, precio], [t.edad, paraQuien], [t.fuente, `${e.fuente.nombre} · ${t.revisado(fechaCorta(e.verificado, i, hoy))}`]];
  const pregunta = porConfirmar(e, hoy, p), foto = fotoDe(e), hay = !!(foto || e.imagen);
  return <Hoja visible cerrar={cerrar} etiqueta={t.cerrar} testID={`detalle-${e.id}`}>
      <View style={s.barra}><T numberOfLines={1} style={{ flex: 1, color: C.gris }}>{e.lugar.split(',')[0]}</T>
        <Guardar hoja id={e.id} titulo={e.titulo[i]} guardado={guardado} onPress={alGuardar} t={t} />
        <Pressable testID="cerrar-detalle" accessibilityRole="button" accessibilityLabel={t.cerrar} onPress={cerrar} style={s.cerrar}><T maxFontSizeMultiplier={1} style={{ fontSize: 26, lineHeight: 30 }}>×</T></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: m.bottom + 16 }}>
        <Foto cual={foto} imagen={e.imagen} style={{ height: 190, borderRadius: 0 }} />
        {hay && !e.imagen && !DEL_LUGAR[foto!] ? <T testID="credito" style={[s.chico, { paddingHorizontal: 20, paddingTop: 8 }]}>{t.ambiente}</T> : null}
        <View style={{ padding: 20, paddingTop: hay ? 12 : 4 }}>
          <T role="heading" style={s.titulo}>{e.titulo[i]}</T>{e.gancho ? <T>{e.gancho[i]}</T> : null}
          {dudas ? <T testID={`viejo-${e.id}`} style={{ fontFamily: F.medio, marginTop: 8 }}>{dudas}</T> : null}{e.previa ? <T style={{ fontFamily: F.medio, marginTop: 4 }}>{t.previa}</T> : null}
          {/* Si hay que confirmar, por dónde se dice aquí mismo y no hasta abajo. */}
          {pregunta ? <View testID="por-donde" style={{ marginTop: 10, alignItems: 'flex-start' }}>
            {e.telefono ? <Boton chico borde testID={`llamar-${e.id}`} texto={`${t.llamar} ${numero(e.telefono)}`} etiqueta={`${t.llamar}: ${e.lugar}`} url={`tel:${e.telefono}`} />
              : e.instagram ? <Boton chico borde testID={`insta-${e.id}`} texto={t.preguntar} etiqueta={`Instagram: ${e.lugar}`} url={e.instagram} />
              : <><T style={{ color: C.gris, marginBottom: 8 }}>{t.sinTelefono}</T><Boton chico borde testID={`buscar-${e.id}`} texto={t.buscar} etiqueta={`${t.buscar}: ${e.titulo[i]}, ${sitio}`} url={enGoogle(e.titulo.es, e.lugar, i)} /></>}
          </View> : null}
          <View style={{ marginVertical: 12 }}>{datos.map(([k, v]) => <View key={k} style={s.dato}><T style={s.clave}>{k}</T><View style={{ flex: 1 }}><T>{v}</T>{k === t.precio && e.adulto ? <View testID="cuantos-van" style={{ marginTop: 8 }}><T style={{ color: C.gris, marginBottom: 6 }}>{t.cuantosVan}</T><View style={{ flexDirection: 'row', gap: 6 }}>{[1, 2, 3, 4].map((n) => <Ficha key={n} testID={`van-${n}`} ancho={46} texto={`${n}`} activa={adultos === n} onPress={() => alVan(n)} />)}</View></View> : null}</View></View>)}</View>
          {nota ? <T style={{ marginBottom: 14 }}>{nota[i]}</T> : null}
          <T style={{ color: C.gris }}>{t.mapa}</T>
          <View style={s.dos}><View style={{ flex: 1 }}><Boton fuerte chico testID={`mapa-${e.id}`} texto="Google Maps" etiqueta={`${t.mapa}, Google Maps: ${sitio}`} url={r.maps} /></View><View style={{ flex: 1 }}><Boton fuerte chico testID={`waze-${e.id}`} texto="Waze" etiqueta={`${t.mapa}, Waze: ${sitio}`} url={r.waze} /></View></View>
          <View style={{ marginTop: 8 }}>
            <Boton renglon testID={`compartir-${e.id}`} texto={t.compartir} etiqueta={`${t.compartir}: ${e.titulo[i]}`} url={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} />
            {e.telefono && !pregunta ? <Boton renglon testID={`llamar-${e.id}`} texto={`${t.llamar} ${numero(e.telefono)}`} etiqueta={`${t.llamar}: ${e.lugar}`} url={`tel:${e.telefono}`} /> : null}
            {e.instagram && (!pregunta || e.telefono) ? <Boton renglon testID={`insta-${e.id}`} texto={t.enInstagram} etiqueta={`Instagram: ${e.lugar}`} url={e.instagram} /> : null}
            {!e.telefono && !e.instagram && !pregunta ? <Boton renglon testID={`buscar-${e.id}`} texto={t.buscar} etiqueta={`${t.buscar}: ${e.titulo[i]}, ${sitio}`} url={enGoogle(e.titulo.es, e.lugar, i)} /> : null}
            {oficial(e, hoy) ? <Boton renglon testID={`alerta-${e.id}`} texto={t.sitioFuente} etiqueta={`${t.sitioFuente}: ${e.alerta!.fuente.nombre}`} url={e.alerta!.fuente.url} /> : null}
            <Boton renglon testID={`fuente-${e.id}`} texto={t.original} etiqueta={`${t.original}: ${e.fuente.nombre}`} url={e.fuente.url} />
            <Boton renglon testID={`calendario-${e.id}`} texto={t.calendario} url={calendario(e, p, fecha, i, [costo, `${t.edad}: ${paraQuien}`, alerta, e.puntual && p.de && !p.a ? t.finEstimado : ''].filter(Boolean).join('\n'), sigue ?? '', hora, seguro(e, hoy, p))} />
            {e.reserva ? <Boton renglon texto={t.reservar} url={e.reserva} /> : null}
            {CONTACTO ? <Boton renglon texto={t.reportar} url={CONTACTO} /> : null}
          </View>
          {apartado ? <View testID="apartado" style={{ marginTop: 14, alignItems: 'flex-start' }}><T>{t.apartado}</T><Boton testID={`devolver-${e.id}`} texto={t.deVuelta} onPress={() => aparta(0)} /></View>
            : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>{e.fijo || fecha <= hoy ? <Ficha testID={`fuimos-${e.id}`} texto={t.fuimos} activa={false} onPress={() => aparta(60)} /> : null}<Ficha testID={`nova-${e.id}`} texto={t.noVa} activa={false} onPress={() => aparta(365)} /></View>}
          <View style={{ marginTop: 16 }}><Credito e={e} t={t} /></View>
        </View>
      </ScrollView>
  </Hoja>;
}
const s = StyleSheet.create({
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  chico: { fontSize: 14, lineHeight: 19, color: C.gris },
  dato: { flexDirection: 'row', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.linea },
  clave: { width: 74, color: C.gris },
  dos: { flexDirection: 'row', gap: 10, marginTop: 6 },
  barra: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingLeft: 20, paddingRight: 8 },
  cerrar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
