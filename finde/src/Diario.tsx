import { ScrollView, StyleSheet, View } from 'react-native';
import { EDADES, SIESTAS, textoSiesta } from './Ajustes';
import { Boton, Ficha, T } from './base';
import type { Prefs } from './datos';
import { ZONAS } from './elegir';
import type { Dibujo } from './figuras';
import type { Idioma } from './logica';
import { racha, retoDe } from './retos';
import { C, F } from './tema';
import { Elegir, opcionesDe } from './Tela';
import type { Textos } from './textos';
import { preguntaDe } from './trivia';

/** Un juego corto por día para cuando no salen. Al terminar, el peque elige el papel que se pega en el barrilete. */
export function Reto({ fondo, hoy, edad, hechos, tejido, alHacer, alElegir, i, t }: { fondo: string; hoy: string; edad: number | null; hechos: string[]; tejido: string[]; alHacer: () => void; alElegir: (d: Dibujo) => void; i: Idioma; t: Textos }) {
  const r = retoDe(hoy, edad), n = racha(hechos, hoy), ya = hechos.includes(hoy), bordada = tejido.some((x) => x.startsWith(`${hoy}|`));
  return <View testID="reto" style={[s.reto, { backgroundColor: fondo }]}>
    <T style={{ fontFamily: F.medio, color: C.blanco }}>{t.reto}</T>
    <T role="heading" style={s.grande}>{r.titulo[i]}</T>
    <T style={{ lineHeight: 25, color: C.blanco, marginBottom: 14 }}>{r.como[i]}</T>
    {!ya ? <View style={{ flexDirection: 'row' }}><Boton testID="hacer-reto" fuerte claro texto={t.hecho} onPress={alHacer} /></View>
      : <View testID="reto-hecho">{!bordada ? <Elegir opciones={opcionesDe(hoy, tejido)} alElegir={alElegir} t={t} /> : <T style={{ fontFamily: F.medio, color: C.blanco }}>{t.hechoYa}</T>}</View>}
    {n ? <T testID="racha" style={{ fontSize: 14, lineHeight: 20, color: C.blanco, marginTop: 10 }}>{t.racha}: {n} {n === 1 ? t.dia1 : t.dias}</T> : null}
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
      : <><T testID="trivia-dada" style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 26, color: C.rosa, marginTop: 6 }}>{ya === q.buena ? t.bien : t.casi} {q.opciones[i][q.buena]}</T><T>{q.luego[i]}</T>
        {aciertos ? <T style={s.sobre}>{t.aciertos(aciertos)}</T> : null}</>}
  </View>;
}
/** Tres preguntas de un toque la primera vez. Los planes ya se ven abajo y cambian con cada respuesta. */
export function Inicio3({ prefs, cambiar, t }: { prefs: Prefs; cambiar: (p: Partial<Prefs>) => void; t: Textos }) {
  const { paso } = prefs; if (paso > 2) return null;
  const sigue = (p: Partial<Prefs>) => cambiar({ ...p, paso: paso === 1 && (prefs.edad ?? 9) > 5 ? 3 : paso + 1 });
  return <View style={s.inicio} testID="inicio3">
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 }}><T role="heading" style={[s.h, { flex: 1, fontSize: 16 }]}>{[t.edadPeque, t.zona, t.siesta][paso]}</T><Boton testID="omitir" texto={t.omitir} onPress={() => cambiar({ paso: 3 })} /></View>
    {paso === 1 ? <View style={s.zonas}>{Object.keys(ZONAS).map((z) => <Ficha key={z} ancho={44} testID={`p-zona-${z}`} texto={z.replace('Zona ', '').replace('Carretera a', 'Carr.').replace(' Sacatepéquez', '').replace(' Petapa', '')} activa={false} onPress={() => sigue({ zona: z })} />)}</View>
      : <ScrollView key={paso} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 14, paddingTop: 6 }}>
        {paso === 0 ? EDADES.map((n) => <Ficha key={n} testID={`p-edad-${n}`} texto={n ? String(n) : t.bebe} activa={false} onPress={() => sigue({ edad: n })} />)
          : <><Ficha testID="p-siesta-no" texto={t.noSiesta} activa={false} onPress={() => sigue({ siesta: null })} />{SIESTAS.map((x) => <Ficha key={x} testID={`p-siesta-${x}`} texto={textoSiesta(x)} activa={false} onPress={() => sigue({ siesta: x })} />)}</>}
      </ScrollView>}
  </View>;
}
const s = StyleSheet.create({
  reto: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 20, marginHorizontal: -16 },
  grande: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 35, letterSpacing: -0.6, color: C.blanco, marginBottom: 6 },
  sobre: { fontSize: 14, lineHeight: 20, color: C.gris },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  opcion: { borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 3 },
  zonas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 12, paddingTop: 4 },
  inicio: { backgroundColor: C.blanco, borderRadius: 4, paddingVertical: 6, marginBottom: 8 },
});
