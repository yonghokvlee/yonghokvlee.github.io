import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton, T } from './base';
import { buscar, type Datos } from './logica';
import { TANQUE, type Prefs } from './datos';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Municipio y tamaño del tanque en una sola pantalla. Se busca por municipio o departamento, con o sin tildes. */
export function Lugar({ d, p, t, cambiar, cerrar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cerrar: () => void }) {
  const [b, setB] = useState('');
  const lista = buscar(d, b);
  const mover = (n: number) => cambiar({ tanque: Math.min(TANQUE.max, Math.max(TANQUE.min, p.tanque + n)) });
  return <Modal animationType="slide" onRequestClose={cerrar}>
    <SafeAreaView testID="lugar" style={s.todo}>
      <T accessibilityRole="header" style={s.titulo}>{t.tam}</T>
      <View style={s.tanque}>
        <Pressable testID="menos" accessibilityRole="button" accessibilityLabel={`${t.tam} -1`} onPress={() => mover(-1)} style={s.paso}><T style={s.pasoT}>−</T></Pressable>
        <T testID="galones" style={s.gal}>{p.tanque} {t.gal}</T>
        <Pressable testID="mas" accessibilityRole="button" accessibilityLabel={`${t.tam} +1`} onPress={() => mover(1)} style={s.paso}><T style={s.pasoT}>+</T></Pressable>
      </View>
      <T accessibilityRole="header" style={s.titulo}>{t.lugar}: {p.mun}</T>
      <TextInput testID="buscar" value={b} onChangeText={setB} placeholder={t.buscar} accessibilityLabel={t.buscar} placeholderTextColor={C.gris} autoCorrect={false} style={s.buscar} />
      <FlatList data={lista} keyExtractor={(x) => `${x.dep}/${x.mun}`} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} ListEmptyComponent={<T style={{ padding: 12 }}>{t.nada}</T>}
        renderItem={({ item }) => { const si = item.dep === p.dep && item.mun === p.mun; return <Pressable testID={`mun-${item.dep}-${item.mun}`} accessibilityRole="button" accessibilityState={{ selected: si }} onPress={() => { cambiar({ ...item, elegido: true }); cerrar(); }} style={[s.mun, si && { backgroundColor: C.ambar }]}><T style={{ fontFamily: F.fuerte }}>{item.mun}</T><T style={s.dep}>{item.dep}</T></Pressable>; }} />
      <View style={{ flexDirection: 'row', paddingTop: 8 }}><Boton testID="cerrar" fuerte texto={t.cerrar} onPress={() => { cambiar({ elegido: true }); cerrar(); }} /></View>
    </SafeAreaView>
  </Modal>;
}
const s = StyleSheet.create({
  todo: { flex: 1, backgroundColor: C.crema, padding: 14, width: '100%', maxWidth: 520, alignSelf: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 28 },
  tanque: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  paso: { width: 52, height: 48, borderRadius: 12, backgroundColor: C.noche, alignItems: 'center', justifyContent: 'center' },
  pasoT: { color: C.blanco, fontFamily: F.fuerte, fontSize: 26, lineHeight: 30 },
  gal: { fontFamily: F.fuerte, fontSize: 26, lineHeight: 32, minWidth: 90, textAlign: 'center' },
  buscar: { minHeight: 48, borderRadius: 12, borderWidth: 1.5, borderColor: C.gris, backgroundColor: C.blanco, paddingHorizontal: 12, fontSize: 18, fontFamily: F.medio, color: C.tinta, marginVertical: 8 },
  mun: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 12, borderBottomWidth: 1, borderColor: C.linea, borderRadius: 8 },
  dep: { fontSize: 15, color: C.gris },
});
