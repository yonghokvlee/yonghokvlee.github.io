import { useRef, useState, type ReactNode } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAtras } from './atras';
import { Boton, Enlace, Icono, Opciones, Renglon, T, Tapa } from './base';
import { buscar, numero, sinTilde, type Datos, type Idioma, type Lugar as Sitio } from './logica';
import { FUENTE, AUTOS, conAuto, limpio, TANQUE, URL_PRIVACIDAD, type Prefs } from './datos';
import { C, F, M } from './tema';
import type { Textos } from './textos';

export const IDIOMAS: { k: Idioma; id: string; texto: string }[] = [{ k: 'es', id: 'idioma-es', texto: 'Español' }, { k: 'en', id: 'idioma-en', texto: 'English' }, { k: 'ko', id: 'idioma-ko', texto: '한국어' }];
/** Los municipios donde carga más gente, para no hacer buscar a la mayoría. */
export const COMUNES: Sitio[] = [['Guatemala', 'Guatemala'], ['Guatemala', 'Mixco'], ['Guatemala', 'Villa Nueva'], ['Quetzaltenango', 'Quetzaltenango'], ['Escuintla', 'Escuintla'], ['Sacatepéquez', 'Antigua Guatemala'], ['Chimaltenango', 'Chimaltenango'], ['Huehuetenango', 'Huehuetenango'], ['Alta Verapaz', 'Cobán']].map(([dep, mun]) => ({ dep, mun }));
const Hoja = ({ id, titulo, t, cerrar, children }: { id: string; titulo: string; t: Textos; cerrar: () => void; children: ReactNode }) => {
  useAtras(true, cerrar);
  return <Modal animationType="slide" onRequestClose={cerrar}>
  <SafeAreaView testID={id} style={s.todo}><T accessibilityRole="header" style={s.titulo}>{titulo}</T>{children}<View style={{ flexDirection: 'row', paddingVertical: 12 }}><Boton testID="cerrar" fuerte texto={t.cerrar} onPress={cerrar} /></View><Tapa de={id} /></SafeAreaView>
</Modal>;
};
/** Se busca por municipio, departamento o apodo, con o sin tildes. Al tocar uno, se elige y se cierra. */
export function Lugar({ d, p, t, cambiar, cerrar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cerrar: () => void }) {
  const [b, setB] = useState(''), comun = (x: Sitio) => COMUNES.some((y) => y.dep === x.dep && y.mun === x.mun), comunes = comun(p) ? COMUNES : [{ dep: p.dep, mun: p.mun }, ...COMUNES], elegir = (x: Sitio) => { cambiar({ ...x, elegido: true, area: '' }); cerrar(); }, lista = b.trim() ? buscar(d, b) : [...comunes, ...buscar(d, '').filter((x) => !comunes.some((y) => y.dep === x.dep && y.mun === x.mun))];
  // Con Intro se elige solo si no hay duda de cuál es
  const unico = () => { const iguales = lista.filter((x) => sinTilde(x.mun) === sinTilde(b.trim())), x = lista.length === 1 ? lista[0] : iguales.length === 1 ? iguales[0] : null; if (b.trim() && x) elegir(x); };
  return <Hoja id="lugar" titulo={t.dondeT} t={t} cerrar={cerrar}>
    <TextInput testID="buscar" value={b} onChangeText={setB} onSubmitEditing={unico} placeholder={t.buscar} accessibilityLabel={t.buscar} placeholderTextColor={C.gris} autoCorrect={false} style={s.buscar} />
    <FlatList data={lista} keyExtractor={(x) => `${x.dep}/${x.mun}`} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} ListEmptyComponent={<T style={{ paddingVertical: 14 }}>{t.nada}</T>}  ListFooterComponent={<View style={{ height: 24 }} />}
      renderItem={({ item, index }) => { const si = item.dep === p.dep && item.mun === p.mun; return <>{!b.trim() && index === comunes.length - COMUNES.length && <T style={s.grupo}>{t.comunes}</T>}{!b.trim() && index === comunes.length && <T style={s.grupo}>{t.todosLosMun}</T>}<Pressable testID={`mun-${item.dep}-${item.mun}`} accessibilityRole="button" accessibilityState={{ selected: si }} onPress={() => elegir(item)} style={s.mun}><T style={[{ flexShrink: 1 }, si && { fontFamily: F.fuerte }]}>{item.mun === 'Guatemala' ? t.ciudad : item.mun}</T>{item.dep !== item.mun && <T style={s.dep}>{item.dep}</T>}</Pressable></>; }} />
  </Hoja>;
}
/** Tanque, idioma, privacidad y créditos. */
export function Ajustes({ p, t, cambiar, cerrar }: { p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cerrar: () => void }) {
  const rollo = useRef<ScrollViewInstance>(null), [creditos, setCreditos] = useState(false), [priv, setPriv] = useState(false), [gal, setGal] = useState(String(p.tanque)), antes = useRef(p.tanque), leer = (x: string) => { const n = Math.round(numero(x) * 10) / 10; return n >= TANQUE.min && n <= TANQUE.max ? n : 0; }, poner = (n: number) => { const tanque = Math.min(TANQUE.max, Math.max(TANQUE.min, n)); cambiar({ tanque }); setGal(String(tanque)); }, mover = (n: number) => poner(p.tanque + n);
  return <Hoja id="ajustes-hoja" titulo={t.ajustesT} t={t} cerrar={cerrar}><ScrollView ref={rollo} style={{ flex: 1 }}>
    <View style={s.bloque}><T style={s.fuerte}>{t.tam}</T>
      <Opciones activa={p.auto} elegir={(auto) => { const x = conAuto(p, auto); cambiar(x); setGal(String(x.tanque)); }} lista={AUTOS.map(([k, gal]) => ({ k: gal, id: `auto-${k}`, texto: t.autos[k] }))} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
        <Pressable testID="menos" accessibilityRole="button" accessibilityLabel={`${t.tam} -1`} onPress={() => mover(-1)} style={s.paso}><Icono de="menos" /></Pressable>
        <TextInput testID="galones" value={gal} onBlur={() => { if (leer(gal)) setGal(String(leer(gal))); }} onFocus={() => { antes.current = p.tanque; }} onChangeText={(x) => { setGal(limpio(x)); cambiar({ tanque: leer(x) || antes.current }); }} keyboardType="decimal-pad" selectTextOnFocus maxLength={5} accessibilityLabel={t.tam} maxFontSizeMultiplier={1.2} style={s.gal} /><T style={s.fuerte}>{t.tanqueDe(p.tanque).replace(/^[\d.]+ ?/, '')}</T>
        <Pressable testID="mas" accessibilityRole="button" accessibilityLabel={`${t.tam} +1`} onPress={() => mover(1)} style={s.paso}><Icono de="mas" /></Pressable>
      </View>{!leer(gal) && <T testID="falta-tanque" accessibilityLiveRegion="polite" style={{ color: C.alto, marginTop: 6 }}>{t.tanqueMal}</T>}</View>
    <View style={s.bloque}><T style={s.fuerte}>{t.idiomaT}</T><Opciones lista={IDIOMAS} activa={p.idioma} elegir={(idioma) => cambiar({ idioma })} /></View>
    <View style={s.bloque}><T style={s.fuerte}>{t.deDonde}</T><T testID="de-donde">{t.fuente}</T><T testID="como-sale">{t.comoSale}</T></View>
    <View><Renglon testID="ajustes-fuente" url={FUENTE} texto={t.verFuente} /><Renglon testID="privacidad" onPress={() => setPriv(!priv)} texto={t.privacidad} />{priv && <View style={{ paddingVertical: 12, gap: 10 }}><T testID="privacidad-texto">{t.privacidadT}</T><Enlace testID="privacidad-web" url={URL_PRIVACIDAD} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ textDecorationLine: 'underline' }}>{t.privacidadWeb}</T></Enlace></View>}<Renglon testID="ver-creditos" onPress={() => { setCreditos(!creditos); if (!creditos) setTimeout(() => rollo.current?.scrollToEnd({ animated: true }), 80); }} texto={t.licencias} />{creditos && <T testID="creditos" style={[s.dep, { paddingVertical: 12 }]}>{t.creditos}</T>}</View>
  </ScrollView></Hoja>;
}
const s = StyleSheet.create({
  todo: { flex: 1, backgroundColor: C.papel, paddingHorizontal: M, paddingTop: 6, width: '100%', maxWidth: 520, alignSelf: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, marginTop: 10, marginBottom: 4 },
  bloque: { paddingVertical: 14, borderBottomWidth: 1, borderColor: C.linea },
  fuerte: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26 },
  paso: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3 },
  gal: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, width: 64, minHeight: 48, textAlign: 'center', color: C.tinta, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, backgroundColor: C.blanco, padding: 0, outlineStyle: 'solid', outlineWidth: 0 },
  buscar: { minHeight: 52, outlineStyle: 'solid', outlineWidth: 0, borderBottomWidth: 2, borderColor: C.tinta, paddingHorizontal: 0, fontSize: 20, fontFamily: F.medio, color: C.tinta, marginBottom: 4 },
  mun: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderColor: C.linea },
  grupo: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 22, color: C.gris, paddingTop: 16, paddingBottom: 4 },
  dep: { fontSize: 16, lineHeight: 21, color: C.gris },
});
