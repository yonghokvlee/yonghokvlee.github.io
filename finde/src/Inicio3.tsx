import { ScrollView, StyleSheet, View } from 'react-native';
import { EDADES, SIESTAS, textoSiesta } from './Ajustes';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Tres preguntas de un toque la primera vez. Los planes ya se ven abajo y cambian con cada respuesta. */
export function Inicio3({ prefs, cambiar, t }: { prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const { paso } = prefs; if (paso > 2) return null;
  const sigue = (p: Partial<Prefs>) => cambiar({ ...p, paso: paso === 1 && (prefs.edad ?? 9) > 5 ? 3 : paso + 1 });
  return <View style={s.inicio} testID="inicio3">
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 }}><T role="heading" style={[s.h, { flex: 1, fontSize: 16 }]}>{[t.edadPeque, t.zona, t.siesta][paso]}</T><Boton testID="omitir" texto={t.omitir} onPress={() => cambiar({ paso: 3 })} /></View>
    {paso === 1 ? <View style={s.zonas}>{Object.keys(ZONAS).map((z) => <Ficha key={z} ancho={44} testID={`p-zona-${z}`} texto={z.replace('Zona ', '').replace('Carretera a', 'Carr.').replace(' Sacatepéquez', '').replace(' Petapa', '')} llama activa={false} onPress={() => sigue({ zona: z })} />)}</View>
      : <ScrollView key={paso} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 14, paddingTop: 6 }}>
        {paso === 0 ? EDADES.map((n) => <Ficha key={n} testID={`p-edad-${n}`} texto={n ? String(n) : t.bebe} llama activa={false} onPress={() => sigue({ edad: n })} />)
          : <><Ficha testID="p-siesta-no" texto={t.noSiesta} llama activa={false} onPress={() => sigue({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`p-siesta-${x}`} texto={textoSiesta(x)} llama activa={false} onPress={() => sigue({ siesta: x })} />)}</>}
      </ScrollView>}
  </View>;
}
const s = StyleSheet.create({
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  zonas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 12, paddingTop: 4 },
  inicio: { backgroundColor: C.blanco, borderRadius: 4, paddingVertical: 6, marginBottom: 8 },
});
