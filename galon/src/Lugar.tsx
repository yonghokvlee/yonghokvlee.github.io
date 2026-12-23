import { useState } from 'react';
import { FlatList, Linking, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton, Icono, Opciones, T } from './base';
import { buscar, type Datos, type Idioma } from './logica';
import { TANQUE, URL_PRIVACIDAD, type Prefs } from './datos';
import { C, F, M } from './tema';
import type { Textos } from './textos';

export const IDIOMAS: { k: Idioma; id: string; texto: string }[] = [{ k: 'es', id: 'idioma-es', texto: 'Español' }, { k: 'en', id: 'idioma-en', texto: 'English' }, { k: 'ko', id: 'idioma-ko', texto: '한국어' }];
/** Municipio, tanque e idioma en una sola pantalla. Se busca por municipio o departamento, con o sin tildes. */
export function Lugar({ d, p, t, cambiar, cerrar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cerrar: () => void }) {
  const [b, setB] = useState('');
  const lista = buscar(d, b);
  const mover = (n: number) => cambiar({ tanque: Math.min(TANQUE.max, Math.max(TANQUE.min, p.tanque + n)) });
  return <Modal animationType="slide" onRequestClose={cerrar}>
    <SafeAreaView testID="lugar" style={s.todo}>
      <Opciones lista={IDIOMAS} activa={p.idioma} elegir={(idioma) => cambiar({ idioma })} />
      <View style={s.tanque}>
        <T accessibilityRole="header" style={s.titulo}>{t.tam}</T>
        <Pressable testID="menos" accessibilityRole="button" accessibilityLabel={`${t.tam} -1`} onPress={() => mover(-1)} style={s.paso}><Icono de="menos" /></Pressable>
        <T testID="galones" style={s.gal}>{p.tanque} {t.gal}</T>
        <Pressable testID="mas" accessibilityRole="button" accessibilityLabel={`${t.tam} +1`} onPress={() => mover(1)} style={s.paso}><Icono de="mas" /></Pressable>
      </View>
      <T accessibilityRole="header" style={[s.titulo, { flexGrow: 0, marginTop: 14 }]}>{t.lugar}: {p.mun}</T>
      <TextInput testID="buscar" value={b} onChangeText={setB} placeholder={t.buscar} accessibilityLabel={t.buscar} placeholderTextColor={C.gris} autoCorrect={false} style={s.buscar} />
      <FlatList data={lista} keyExtractor={(x) => `${x.dep}/${x.mun}`} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} ListEmptyComponent={<T style={{ paddingVertical: 14 }}>{t.nada}</T>}
        ListFooterComponent={<View style={{ paddingVertical: 8 }}>
          <Pressable testID="privacidad" accessibilityRole="link" onPress={() => { Linking.openURL(URL_PRIVACIDAD).catch(() => {}); }} style={{ minHeight: 44, justifyContent: 'center' }}><T style={[s.dep, { textDecorationLine: 'underline' }]}>{t.privacidad}</T></Pressable>
          <T testID="creditos" style={s.dep}>{t.creditos}</T>
        </View>}
        renderItem={({ item }) => { const si = item.dep === p.dep && item.mun === p.mun; return <Pressable testID={`mun-${item.dep}-${item.mun}`} accessibilityRole="button" accessibilityState={{ selected: si }} onPress={() => { cambiar(item); cerrar(); }} style={s.mun}><T style={[{ flexShrink: 1 }, si && { fontFamily: F.fuerte }]}>{item.mun}</T><T style={s.dep}>{item.dep}</T></Pressable>; }} />
      <View style={{ flexDirection: 'row', paddingVertical: 12 }}><Boton testID="cerrar" fuerte texto={t.cerrar} onPress={cerrar} /></View>
    </SafeAreaView>
  </Modal>;
}
const s = StyleSheet.create({
  todo: { flex: 1, backgroundColor: C.papel, paddingHorizontal: M, paddingTop: 6, width: '100%', maxWidth: 520, alignSelf: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 28, flexGrow: 1, flexShrink: 1 },
  tanque: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  paso: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  gal: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, minWidth: 64, textAlign: 'center' },
  buscar: { minHeight: 52, outlineWidth: 0, borderBottomWidth: 2, borderColor: C.tinta, fontSize: 20, fontFamily: F.medio, color: C.tinta, marginBottom: 4 },
  mun: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderColor: C.linea },
  dep: { fontSize: 16, color: C.gris },
});
