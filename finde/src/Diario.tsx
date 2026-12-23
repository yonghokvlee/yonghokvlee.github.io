import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Boton, Ficha, T } from './base';
import { sumar, type Evento, type Idioma } from './logica';
import { SIESTAS, EDADES, textoSiesta } from './Ajustes';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import { preguntaDe } from './trivia';
import { racha, retoDe } from './retos';
import { C, CAT, F } from './tema';
import type { Textos } from './textos';

/** Un juego corto por día para cuando no salen, con la racha de la familia. */
export function Reto({ hoy, edad, hechos, alHacer, i, t }: { hoy: string; edad: number | null; hechos: string[]; alHacer: () => void; i: Idioma; t: Textos }) {
  const r = retoDe(hoy, edad), n = racha(hechos, hoy), ya = hechos.includes(hoy);
  return <View style={[s.caja, { backgroundColor: C.sol }]} testID="reto">
    <View style={s.fila}><T style={s.sobre}>{t.reto}</T>{n ? <T testID="racha" style={s.racha}>{t.racha}: {n} {n === 1 ? t.dia1 : t.dias}</T> : null}</View>
    {n ? <View aria-hidden style={s.semana}>{Array.from({ length: 7 }, (_, k) => sumar(hoy, k - 6)).map((f) => <View key={f} style={[s.punto, hechos.includes(f) && { backgroundColor: C.rosa }]} />)}</View> : null}
    <T role="heading" style={s.h}>{r.titulo[i]}</T>
    <T style={{ fontSize: 15, lineHeight: 21 }}>{r.como[i]}</T>
    <View style={{ flexDirection: 'row', marginTop: 8 }}>{ya ? <T testID="reto-hecho" style={s.ya}>✓ {t.hechoYa}</T> : <Boton testID="hacer-reto" fuerte texto={t.hecho} onPress={alHacer} />}</View>
  </View>;
}
/** Una pregunta por día para contestar juntos; al responder aparece algo para hacer. */
export function Trivia({ hoy, edad, dada, aciertos, alResponder, i, t }: { hoy: string; edad: number | null; dada: Prefs['trivia']; aciertos: number; alResponder: (op: number, bien: boolean) => void; i: Idioma; t: Textos }) {
  const q = preguntaDe(hoy, edad), ya = dada?.dia === hoy ? dada.op : null;
  if (!q) return null;
  return <View style={[s.caja, { backgroundColor: C.blanco }]} testID="trivia">
    <View style={s.fila}><T style={s.sobre}>{t.trivia}</T>{aciertos ? <T style={[s.racha, { backgroundColor: C.cielo }]}>{i === 'ko' ? `${aciertos}${t.aciertos}` : `${aciertos} ${t.aciertos}`}</T> : null}</View>
    <T role="heading" style={s.h}>{q.pregunta[i]}</T>
    {ya === null ? <View style={s.opciones}>{q.opciones[i].map((o, n) => <Boton key={o} testID={`trivia-${n}`} texto={o} onPress={() => alResponder(n, n === q.buena)} />)}</View>
      : <><T testID="trivia-dada" style={s.ya}>{ya === q.buena ? t.bien : t.casi} {q.opciones[i][q.buena]}</T><T style={{ fontSize: 15, lineHeight: 21 }}>{q.luego[i]}</T></>}
  </View>;
}
/** Tres preguntas de un toque la primera vez. Los planes ya se ven abajo y cambian con cada respuesta. */
export function Inicio3({ prefs, cambiar, t }: { prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const { paso } = prefs; if (paso > 2) return null;
  const sigue = (p: Partial<Prefs>) => cambiar({ ...p, paso: paso === 1 && (prefs.edad ?? 9) > 5 ? 3 : paso + 1 });
  return <View style={[s.caja, { backgroundColor: C.sol, paddingHorizontal: 0 }]} testID="inicio3">
    <View style={[s.fila, { alignItems: 'center', paddingHorizontal: 12 }]}><T role="heading" style={[s.h, { flex: 1 }]}>{[t.edadPeque, t.zona, t.siesta][paso]}</T><Boton testID="omitir" texto={t.omitir} onPress={() => cambiar({ paso: 3 })} /></View>
    <ScrollView key={paso} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 12, paddingTop: 8 }}>
      {paso === 0 ? EDADES.map((n) => <Ficha key={n} testID={`p-edad-${n}`} texto={n ? String(n) : t.bebe} activa={false} onPress={() => sigue({ edad: n })} />)
        : paso === 1 ? Object.keys(ZONAS).map((z) => <Ficha key={z} testID={`p-zona-${z}`} texto={z.replace('Zona ', 'Z')} activa={false} onPress={() => sigue({ zona: z })} />)
          : <><Ficha testID="p-siesta-no" texto={t.noSiesta} activa={false} onPress={() => sigue({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`p-siesta-${x}`} texto={textoSiesta(x)} activa={false} onPress={() => sigue({ siesta: x })} />)}</>}
    </ScrollView>
  </View>;
}
/** Sellos de los lugares visitados. Se ve junto a los guardados. */
export function Album({ eventos, sellos, i, t }: { eventos: Evento[]; sellos: string[]; i: Idioma; t: Textos }) {
  const v = eventos.filter((e) => sellos.includes(e.id));
  return <View style={[s.caja, { backgroundColor: C.blanco }]} testID="album">
    <T role="heading" style={s.h}>{t.album}{v.length ? `: ${v.length}` : ''}</T>
    {v.length ? <View style={s.sellos}>{v.map((e) => <View key={e.id} style={s.sello}>
      <View style={[s.circulo, { borderColor: CAT[e.categoria].color }]}>{e.emoji ? <T maxFontSizeMultiplier={1} style={{ fontSize: 28, lineHeight: 38 }}>{e.emoji}</T> : <Svg width={30} height={30} viewBox="0 0 24 24"><Path d={CAT[e.categoria].d} stroke={CAT[e.categoria].color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>}</View>
      <T numberOfLines={2} style={s.nombre}>{e.titulo[i]}</T>
    </View>)}</View> : <T style={{ fontSize: 15, lineHeight: 21, color: C.gris }}>{t.albumVacio}</T>}
  </View>;
}
const s = StyleSheet.create({
  caja: { borderRadius: 18, padding: 12, marginTop: 4, marginBottom: 8 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  sobre: { fontFamily: F.medio, fontSize: 14, lineHeight: 20 },
  racha: { fontFamily: F.fuerte, fontSize: 14, lineHeight: 20, backgroundColor: C.blanco, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8 },
  semana: { flexDirection: 'row', gap: 6, marginVertical: 5 },
  punto: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.blanco },
  h: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, marginBottom: 2 },
  ya: { fontFamily: F.fuerte, minHeight: 44, lineHeight: 44, color: '#0B6B43' },
  opciones: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  sellos: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  sello: { width: 92, alignItems: 'center' },
  circulo: { width: 58, height: 58, borderRadius: 29, borderWidth: 3, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  nombre: { fontSize: 13, lineHeight: 17, textAlign: 'center', marginTop: 3 },
});
