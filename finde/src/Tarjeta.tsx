import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Boton, enGoogle, Guardar, rutas, T } from './base';
import { AQUI, DEPTOS, type Plan } from './elegir';
import { Dibujo, iconoDe } from './Dibujo';
import { Foto } from './Foto';
import { diasEntre, notaVieja, alerta, desdeEdad, diaSemana, porConfirmar, seguro, type Evento, type Idioma } from './logica';
import { DEL_LUGAR } from './lugares';
import { C, F, fotoDe } from './tema';
import { cuandoIr, cuesta, diaFila, fechaCorta, type Textos } from './textos';

export type Forma = 'grande' | 'cuadro' | 'fila';
export type Opciones = { forma?: Forma; /** Pasar a otra idea y regresar: van sobre la foto, en un lugar fijo, para poder tocar varias veces seguidas. */ alOtra?: () => void; alVolver?: () => void; /** Lugar entre los elegidos del día. */ numero?: number; conDia?: boolean; /** Entre otros días, también se dice «Hoy». */ conHoy?: boolean; /** Alto de la foto entre su ancho. */ alto?: number; /** La foto ya salió antes en la misma lista. */ sinFoto?: boolean };
/** Un plan en tres renglones: cuándo, cuánto y dónde. Al tocarlo se abre la hoja con todo lo demás. */
export function Tarjeta({ plan, fecha, hoy, ahora, edad, edades, adultos, guardadoPara, apartado, i, t, guardado, alGuardar, alAbrir, forma = 'cuadro', numero, conDia, conHoy, alto = 1, sinFoto, alOtra, alVolver }: Opciones & {
  plan: Plan; fecha: string; hoy: string; ahora: number; edad: number | null; edades: number[]; adultos: number; /** Lo guardaron, pero para otro día. */ guardadoPara?: string; /** Dijeron que ya fueron o que no es para ellos: así lo dice la tarjeta. */ apartado?: string | null; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; alAbrir: () => void;
}) {
  const { height } = useWindowDimensions(), portada = Math.min(260, Math.max(96, height * 0.44 - 170)), { evento: e, periodo: p } = plan, grande = forma === 'grande', fila = forma === 'fila', sitio = e.lugar.split(',')[0];
  const dia = conDia && fecha !== hoy && !e.sinDia ? diaFila(fecha, hoy, inicial(fecha, i), i) : conHoy && fecha === hoy ? t.hoy : null, hora = cuandoIr(p, e, { fecha, hoy, ahora }, t), cuando = [dia, hora].filter(Boolean).join(' · ').replace(/(\d\d:\d\d) (a|to) (?=\d)/g, '$1\u00a0$2\u00a0');
  const firme = seguro(e, hoy, p), unico = (['soloHoy', 'ultimo'] as const).find((r) => plan.razones.includes(r));
  const fin = e.cuando.reduce((a, x) => (x.hasta > a ? x.hasta : a), '');
  const aviso = [(edad === null ? desdeEdad(e) > 2 : edad < desdeEdad(e)) ? `${(e.edad?.[0] ?? 0) >= desdeEdad(e) ? t.desdeEdad(desdeEdad(e)) : t.mejorDesde(desdeEdad(e))}${grande && edad !== null ? `. ${edad === 0 ? t.paraBebe : t.noSuEdad(edades.length < 2)}` : edades.length > 1 && Math.max(...edades) >= desdeEdad(e) ? `. ${t.noSuEdad(false)}` : ''}` : null, grande && (plan.lejos ?? 0) > AQUI ? t.quedaLejos : null, !numero && !e.fijo && !e.dudoso && fin > fecha ? `${t.hasta[0].toUpperCase()}${t.hasta.slice(1)} ${fechaCorta(fin, i)}` : null, apartado, e.previa ? t.previa : null, porConfirmar(e, hoy, p) ? e.duda?.[i] ?? (notaVieja(e, hoy) && diasEntre(e.publicado!, hoy) > 365 ? t.datosDe(e.publicado!.slice(0, 4)) : t.confirma) : numero && unico ? t.r[unico] : null].filter(Boolean).join(fila ? '\u00a0· ' : '\n');
  const precio = cuesta(e, edades, t, adultos);
  const suya = sinFoto ? null : fotoDe(e), foto = suya && fila && !DEL_LUGAR[suya] ? null : suya, imagen = sinFoto ? undefined : e.imagen, hay = !!(foto || imagen), boton = <Guardar id={e.id} titulo={e.titulo[i]} guardado={guardado} onPress={alGuardar} t={t} sobre={!fila} />;
  const directo = !!(e.telefono || e.instagram), porDonde = e.telefono ? t.llamar : directo ? t.preguntar : t.buscar;
  const km = plan.lejos ? `≈${plan.lejos}\u00a0km` : plan.lejos === 0 && !(e.zona in DEPTOS) ? t.r.tuZona : null, ambiente = !!foto && !imagen && !DEL_LUGAR[foto];
  const etiqueta = ambiente && !fila ? <View pointerEvents="none" testID={`ambiente-${e.id}`} style={[s.ambiente, grande ? { top: 8 } : { bottom: 8 }]}><T maxFontSizeMultiplier={1.1} style={{ fontSize: 12, lineHeight: 16, color: C.blanco }}>{t.ambienteCorta}</T></View> : null;
  return <View testID={`${numero ? 'pick' : 'evento'}-${e.id}`} style={fila ? s.fila : { marginBottom: grande ? 16 : 20 }}>
    <Pressable testID={`abrir-${e.id}`} accessibilityRole="button" accessibilityHint={t.detalles} onPress={alAbrir} style={({ pressed }) => [fila && s.filaDentro, pressed && { opacity: 0.8 }]}>
      {!fila && !grande ? <View style={{ aspectRatio: 1 / alto }}>{hay ? <Foto cual={foto} imagen={imagen} style={{ height: '100%' }} /> : <View style={s.sello}><Dibujo cual={iconoDe(e)} lado={56} /></View>}{etiqueta}</View> : hay ? <Foto cual={foto} imagen={imagen} style={fila ? s.mini : { height: portada }} /> : fila ? <View style={s.mini}><View style={s.sello}><Dibujo cual={iconoDe(e)} lado={34} /></View></View> : <View style={{ height: portada }}><View style={[s.sello, (alOtra || alVolver) && { paddingBottom: 40 }]}><Dibujo cual={iconoDe(e)} lado={48} /></View></View>}
      <View style={fila ? { flex: 1 } : { marginTop: 8 }}>
        <T numberOfLines={4} style={[s.titulo, grande && s.tituloGrande]}>{e.titulo[i]}</T>
        {grande && e.gancho ? <T testID={`gancho-${e.id}`} numberOfLines={3}>{e.gancho[i]}</T> : null}
        {cuando ? <T testID={`cuando-${e.id}`} numberOfLines={4} style={[s.dato, s.fuerte, grande && { fontSize: 16, lineHeight: 22, color: e.dudoso ? C.tinta : C.verde, fontFamily: F.fuerte, marginTop: 2 }]}>{cuando}</T> : null}
        {precio || aviso ? <T style={[s.dato, s.fuerte]}>{[precio, aviso].filter(Boolean).join(fila ? '\u00a0· ' : '\n')}</T> : null}
        {alerta(e, hoy) ? <T testID={`alerta-corta-${e.id}`} style={[s.dato, s.alerta]}>{fila ? t.sitioCorto : alerta(e, hoy)![i]}</T> : null}
        {guardadoPara ? <T testID={`para-${e.id}`} style={[s.dato, s.fuerte]}>{t.guardadoPara(guardadoPara)}</T> : null}
        <T testID={`lugar-${e.id}`} numberOfLines={4} style={s.dato}>{grande ? `${sitio}, ${e.zona}${km ? ` · ${km}` : ''}` : `${sitio}\u00a0· ${e.zona}${km ? `, ${plan.lejos ? km : km.toLowerCase()}` : ''}`}</T>
      </View>
    </Pressable>
    {grande ? etiqueta : null}
    {fila ? boton : <View style={s.esquina}>{boton}</View>}
    {grande && (alOtra || alVolver) ? <View pointerEvents="box-none" style={[s.sobreFoto, { top: portada - 48 }]}>
      {alVolver ? <Encima testID="previo" texto={t.anterior} onPress={alVolver} /> : <View />}
      {alOtra ? <Encima testID="otra" texto={t.otra} onPress={alOtra} /> : null}
    </View> : null}
    {grande ? <View style={s.botones}>
      {firme || !directo ? null : <Boton chico fuerte testID={`confirmar-${e.id}`} texto={porDonde} etiqueta={`${porDonde}: ${e.lugar}`} url={confirmar(e)} />}
      <Boton chico testID={`ir-${e.id}`} fuerte={firme || !directo} borde={!firme && directo} texto={t.mapa} etiqueta={`${t.mapa}, Google Maps: ${e.lugar}`} url={rutas(`${e.lugar}, ${e.zona}`).maps} />
      {!firme && !directo ? <Boton chico borde testID={`confirmar-${e.id}`} texto={porDonde} etiqueta={`${porDonde}: ${e.lugar}`} url={confirmar(e)} /> : null}
      {e.instagram && firme ? <Boton chico borde testID={`directo-${e.id}`} texto="Instagram" etiqueta={`${t.enInstagram}: ${e.lugar}`} url={e.instagram} /> : null}
    </View> : null}
  </View>;
}
/** Botón blanco sobre la foto: se ve de 36 y se toca en 44. */
const Encima = ({ testID, texto, onPress }: { testID: string; texto: string; onPress: () => void }) => <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.encima, pressed && { opacity: 0.6 }]}><View style={s.pastilla}><T numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontFamily: F.fuerte, fontSize: 15, lineHeight: 20 }}>{texto}</T></View></Pressable>;
/** Por dónde se confirma más rápido: el teléfono del lugar, su Instagram o lo que sale en Google. */
export const confirmar = (e: Evento) => (e.telefono ? `tel:${e.telefono}` : e.instagram ?? enGoogle(e.titulo.es, e.lugar));
export const inicial = (f: string, i: Idioma) => ({ es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ko: ['일', '월', '화', '수', '목', '금', '토'] })[i][diaSemana(f)];
const s = StyleSheet.create({
  alerta: { fontFamily: F.fuerte, color: C.tinta, borderLeftWidth: 3, borderLeftColor: C.tinta, paddingLeft: 8, marginVertical: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.linea, paddingVertical: 10 },
  filaDentro: { flexDirection: 'row', flex: 1, gap: 14, alignItems: 'center' },
  mini: { width: 76, height: 76, borderRadius: 10 },
  sello: { flex: 1, borderRadius: 10, backgroundColor: C.hoja, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 16, lineHeight: 21, letterSpacing: -0.1 },
  tituloGrande: { fontSize: 23, lineHeight: 28, letterSpacing: -0.4 },
  dato: { fontSize: 14, lineHeight: 20, color: C.gris },
  fuerte: { fontFamily: F.medio, color: C.tinta },
  ambiente: { position: 'absolute', left: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: '#38423B' },
  esquina: { position: 'absolute', top: 4, right: 4 },
  sobreFoto: { position: 'absolute', left: 6, right: 6, flexDirection: 'row', justifyContent: 'space-between' },
  encima: { minHeight: 44, justifyContent: 'center' },
  pastilla: { minHeight: 36, borderRadius: 18, paddingHorizontal: 14, backgroundColor: C.blanco, justifyContent: 'center' },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
});
