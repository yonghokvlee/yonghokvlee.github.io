import { ScrollView, StyleSheet, View } from 'react-native';
import { Figura } from './Adornos';
import { EDADES, SIESTAS, textoSiesta } from './Ajustes';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { sumar, type Evento, type Idioma } from './logica';
import { racha, retoDe } from './retos';
import { C, F } from './tema';
import type { Textos } from './textos';
import { preguntaDe } from './trivia';

/** Un juego corto por día para cuando no salen, con los últimos siete días de la familia. */
export function Reto({ hoy, edad, hechos, alHacer, i, t }: { hoy: string; edad: number | null; hechos: string[]; alHacer: () => void; i: Idioma; t: Textos }) {
  const r = retoDe(hoy, edad), n = racha(hechos, hoy), ya = hechos.includes(hoy);
  return <View testID="reto" style={s.reto}>
    <T role="heading" style={s.grande}>{r.titulo[i]}</T>
    <T style={{ fontSize: 17, lineHeight: 25, color: C.blanco, marginBottom: 12 }}>{r.como[i]}</T>
    <View style={{ flexDirection: 'row' }}>{ya ? <T testID="reto-hecho" style={{ fontFamily: F.medio, minHeight: 44, lineHeight: 44, color: C.blanco }}>{t.hechoYa}</T> : <Boton testID="hacer-reto" fuerte claro texto={t.hecho} onPress={alHacer} />}</View>
    {n ? <View style={{ marginTop: 12 }}>
      <View aria-hidden style={s.semana}>{Array.from({ length: 7 }, (_, k) => sumar(hoy, k - 6)).map((f) => <View key={f} style={[s.dia, hechos.includes(f) && { backgroundColor: C.blanco }]} />)}</View>
      <T testID="racha" style={{ fontSize: 14, lineHeight: 20, color: C.blanco }}>{t.racha}: {n} {n === 1 ? t.dia1 : t.dias}</T>
    </View> : null}
  </View>;
}
/** Una pregunta por día para contestar juntos; al responder aparece algo para hacer. */
export function Trivia({ hoy, edad, dada, aciertos, alResponder, i, t }: { hoy: string; edad: number | null; dada: Prefs['trivia']; aciertos: number; alResponder: (op: number, bien: boolean) => void; i: Idioma; t: Textos }) {
  const q = preguntaDe(hoy, edad), ya = dada?.dia === hoy ? dada.op : null;
  if (!q) return null;
  return <View style={{ paddingTop: 24 }} testID="trivia">
    <T style={s.sobre}>{t.trivia}</T>
    <T role="heading" style={s.h}>{q.pregunta[i]}</T>
    {ya === null ? <View style={{ marginTop: 8 }}>{q.opciones[i].map((o, n) => <View key={o} style={s.opcion}><Boton testID={`trivia-${n}`} texto={o} onPress={() => alResponder(n, n === q.buena)} /></View>)}</View>
      : <><T testID="trivia-dada" style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 26, color: C.grana, marginTop: 6 }}>{ya === q.buena ? t.bien : t.casi} {q.opciones[i][q.buena]}</T><T>{q.luego[i]}</T>
        {aciertos ? <T style={s.sobre}>{t.aciertos(aciertos)}</T> : null}</>}
  </View>;
}
/** Tres preguntas de un toque la primera vez. Los planes ya se ven abajo y cambian con cada respuesta. */
export function Inicio3({ prefs, cambiar, t }: { prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const { paso } = prefs; if (paso > 2) return null;
  const sigue = (p: Partial<Prefs>) => cambiar({ ...p, paso: paso === 1 && (prefs.edad ?? 9) > 5 ? 3 : paso + 1 });
  return <View style={s.inicio} testID="inicio3">
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 }}><T role="heading" style={[s.h, { flex: 1, fontSize: 17 }]}>{[t.edadPeque, t.zona, t.siesta][paso]}</T><Boton testID="omitir" texto={t.omitir} onPress={() => cambiar({ paso: 3 })} /></View>
    <ScrollView key={paso} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 14, paddingTop: 6 }}>
      {paso === 0 ? EDADES.map((n) => <Ficha key={n} testID={`p-edad-${n}`} texto={n ? String(n) : t.bebe} activa={false} onPress={() => sigue({ edad: n })} />)
        : paso === 1 ? Object.keys(ZONAS).map((z) => <Ficha key={z} testID={`p-zona-${z}`} texto={z.replace('Zona ', 'Z')} activa={false} onPress={() => sigue({ zona: z })} />)
          : <><Ficha testID="p-siesta-no" texto={t.noSiesta} activa={false} onPress={() => sigue({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`p-siesta-${x}`} texto={textoSiesta(x)} activa={false} onPress={() => sigue({ siesta: x })} />)}</>}
    </ScrollView>
  </View>;
}
/** Lugares visitados: cada uno deja su figura bordada, como un muestrario. */
export function Album({ eventos, sellos, i, t }: { eventos: Evento[]; sellos: string[]; i: Idioma; t: Textos }) {
  const v = eventos.filter((e) => sellos.includes(e.id));
  return <View style={{ paddingTop: 24 }} testID="album">
    <T role="heading" style={s.h}>{t.album}{v.length ? `: ${v.length}` : ''}</T>
    {v.length ? <View style={s.sellos}>{v.map((e) => <View key={e.id} style={{ width: 92 }}>
      <Figura cual={e.categoria} lado={66} color={C.grana} />
      <T numberOfLines={2} style={{ fontSize: 13, lineHeight: 17, marginTop: 6 }}>{e.titulo[i]}</T>
    </View>)}</View> : <T style={{ color: C.gris }}>{t.albumVacio}</T>}
  </View>;
}
const s = StyleSheet.create({
  reto: { backgroundColor: C.anil, borderRadius: 4, padding: 20, marginTop: 8 },
  grande: { fontFamily: F.fuerte, fontSize: 30, lineHeight: 35, letterSpacing: -0.6, color: C.blanco, marginBottom: 6 },
  sobre: { fontSize: 14, lineHeight: 20, color: C.gris },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  semana: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  dia: { flex: 1, height: 6, backgroundColor: '#4A5A92' },
  opcion: { borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 3 },
  inicio: { backgroundColor: C.niebla, borderRadius: 4, paddingVertical: 6, marginBottom: 8 },
  sellos: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 12 },
});
