import { Linking, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Boton, Guardar, rutas, T } from './base';
import { calendario } from './calendario';
import { CONTACTO } from './config';
import type { Plan } from './elegir';
import { Foto } from './Foto';
import { sinRevisar, type Evento, type Idioma } from './logica';
import { DEL_LUGAR } from './lugares';
import { C, F, fotoDe } from './tema';
import { fechaCorta, horario, nombreDia, precioDe, type Textos } from './textos';

/** Dice siempre de dónde sale la foto y si muestra el lugar o solo el ambiente. */
function Credito({ e, t }: { e: Evento; t: Textos }) {
  const real = DEL_LUGAR[fotoDe(e)];
  if (e.imagen) return <T testID="credito" style={s.chico}>{t.fotoDe(e.imagen.credito)}</T>;
  if (!real) return <T testID="credito" style={s.chico}>{t.ambiente}</T>;
  const texto = `${t.delLugar(real.anio)} ${t.fotoDe(real.autor)}, ${real.licencia === 'dominio público' ? t.dominio : real.licencia}`;
  return <Pressable testID="credito" accessibilityRole="link" accessibilityLabel={texto} onPress={() => Linking.openURL(real.url).catch(() => {})} style={{ minHeight: 44, justifyContent: 'center', marginVertical: -6 }}><T style={[s.chico, { textDecorationLine: 'underline' }]}>{texto}</T></Pressable>;
}
/** Todo sobre un plan en una hoja: cuándo, dónde, cuánto y cada enlace una sola vez. */
export function Detalle({ plan, fecha, hoy, i, t, guardado, alGuardar, cerrar }: { plan: Plan; fecha: string; hoy: string; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; cerrar: () => void }) {
  const m = useSafeAreaInsets(), { evento: e, periodo: p } = plan, sitio = `${e.lugar}, ${e.zona}`, r = rutas(sitio), hora = horario(p, e, t), precio = precioDe(e, t);
  const ultimo = e.cuando.reduce((a, x) => (x.hasta > a ? x.hasta : a), ''), sigue = !e.fijo && ultimo > fecha ? `${t.hasta} ${fechaCorta(ultimo, i)}` : null;
  const mensaje = `${e.titulo[i]}\n${nombreDia(fecha, i)}, ${fechaCorta(fecha, i)}, ${hora}\n${sitio}\n${r.maps}\n${precio}\n${e.fuente.url}\n${t.visto}`;
  const datos: [string, string][] = [[t.cuando, [`${nombreDia(fecha, i)}, ${fechaCorta(fecha, i)}, ${hora}`, sigue].filter(Boolean).join(' · ')], [t.donde, `${sitio}${plan.lejos ? ` · ≈${plan.lejos} km` : ''}`], [t.precio, precio], [t.edad, e.edad ? `${e.edad[0]}–${e.edad[1]} ${t.anios}` : t.edadNo], [t.fuente, `${e.fuente.nombre} · ${t.revisado} ${fechaCorta(e.verificado, i)}`]];
  return <Modal visible transparent animationType="slide" onRequestClose={cerrar}>
    <Pressable style={s.velo} accessibilityLabel={t.cerrar} onPress={cerrar} />
    <View testID={`detalle-${e.id}`} style={s.hoja}>
      <ScrollView contentContainerStyle={{ paddingBottom: m.bottom + 16 }}>
        <Foto cual={fotoDe(e)} imagen={e.imagen} style={{ height: 190, borderRadius: 0 }} />
        <View style={{ padding: 20, paddingTop: 10 }}>
          <Credito e={e} t={t} />
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 8 }}><View style={{ flex: 1 }}><T role="heading" style={s.titulo}>{e.titulo[i]}</T>{e.gancho ? <T>{e.gancho[i]}</T> : null}</View><Guardar hoja id={e.id} titulo={e.titulo[i]} guardado={guardado} onPress={alGuardar} t={t} /></View>
          {sinRevisar(e, hoy) ? <T testID={`viejo-${e.id}`} style={{ fontFamily: F.medio, marginTop: 8 }}>{t.viejo}</T> : null}
          <View style={{ marginVertical: 12 }}>{datos.map(([k, v]) => <View key={k} style={s.dato}><T style={s.clave}>{k}</T><T style={{ flex: 1 }}>{v}</T></View>)}</View>
          {e.nota ? <T style={{ marginBottom: 14 }}>{e.nota[i]}</T> : null}
          {e.instagram ? <Boton fuerte testID={`insta-${e.id}`} texto={t.enInstagram} etiqueta={`Instagram: ${e.lugar}`} url={e.instagram} /> : null}
          <View style={s.dos}><View style={{ flex: 1 }}><Boton borde testID={`mapa-${e.id}`} texto="Google Maps" etiqueta={`${t.mapa}, Google Maps: ${sitio}`} url={r.maps} /></View><View style={{ flex: 1 }}><Boton borde testID={`waze-${e.id}`} texto="Waze" etiqueta={`${t.mapa}, Waze: ${sitio}`} url={r.waze} /></View></View>
          <View style={{ marginTop: 8 }}>
            <Boton renglon testID={`fuente-${e.id}`} texto={t.original} etiqueta={`${t.original}: ${e.fuente.nombre}`} url={e.fuente.url} />
            <Boton renglon testID={`compartir-${e.id}`} texto={t.compartir} etiqueta={`${t.compartir}: ${e.titulo[i]}`} url={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} />
            <Boton renglon testID={`calendario-${e.id}`} texto={t.calendario} url={calendario(e, p, fecha, i)} />
            {e.reserva ? <Boton renglon texto={t.reservar} url={e.reserva} /> : null}
            {CONTACTO ? <Boton renglon texto={t.reportar} url={CONTACTO} /> : null}
          </View>
        </View>
      </ScrollView>
      <Pressable testID="cerrar-detalle" accessibilityRole="button" accessibilityLabel={t.cerrar} onPress={cerrar} style={s.cerrar}><T maxFontSizeMultiplier={1} style={{ fontSize: 24, lineHeight: 28 }}>×</T></Pressable>
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  velo: { flex: 1, minHeight: 40, backgroundColor: 'rgba(20,28,23,0.55)' },
  hoja: { backgroundColor: C.blanco, maxHeight: '90%', width: '100%', maxWidth: 560, alignSelf: 'center', borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden', marginTop: -16 },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  chico: { fontSize: 14, lineHeight: 19, color: C.gris },
  dato: { flexDirection: 'row', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.linea },
  clave: { width: 74, color: C.gris },
  dos: { flexDirection: 'row', gap: 10, marginTop: 10 },
  cerrar: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 22, backgroundColor: C.blanco, alignItems: 'center', justifyContent: 'center' },
});
