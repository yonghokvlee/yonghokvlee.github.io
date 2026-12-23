import { Pressable, StyleSheet, View } from 'react-native';
import { Figura, Tejido } from './Adornos';
import { T } from './base';
import { FIGURAS, type Dibujo } from './figuras';
import { C, F } from './tema';
import type { Textos } from './textos';

export const POR_TELA = 12;
const COLUMNAS = 4, NOMBRES = Object.keys(FIGURAS) as Dibujo[];
/** Tres figuras para elegir hoy, distintas a las últimas que ya bordaron. */
export function opcionesDe(hoy: string, tejido: string[]): Dibujo[] {
  const usadas = new Set(tejido.slice(-POR_TELA).map((x) => x.split('|')[1])), libres = NOMBRES.filter((x) => !usadas.has(x)), n = Math.floor(Date.parse(hoy) / 864e5);
  return [0, 1, 2].map((k) => libres[(n * 7 + k * 19) % libres.length]);
}
/** El tejido de la familia: cada juego en casa y cada paseo deja una figura. Doce llenan una tela y empieza otra. */
export function Tela({ tejido, nueva, t }: { tejido: string[]; nueva: boolean; t: Textos }) {
  const telas = Math.max(1, Math.ceil(tejido.length / POR_TELA)), parte = tejido.slice((telas - 1) * POR_TELA), van = parte.length;
  return <View testID="tela" style={{ marginTop: 28 }}>
    <T role="heading" style={s.h}>{t.tela}</T>
    <T style={s.sub}>{van === POR_TELA ? t.telaLista : van ? t.telaVan(van, POR_TELA, telas) : t.telaVacia}</T>
    <View style={s.tela}>{Array.from({ length: POR_TELA / COLUMNAS }, (_, f) => <View key={f} style={{ backgroundColor: f % 2 ? C.anil : C.grana }}>
      <View style={s.greca}><Tejido alto={8} color={C.blanco} /></View>
      <View style={s.fila}>{Array.from({ length: COLUMNAS }, (_, c) => f * COLUMNAS + c).map((k) => {
        const d = parte[k]?.split('|')[1] as Dibujo | undefined;
        return <View key={`${k}${parte[k] ?? ''}`} testID={d ? `puntada-${k}` : undefined} style={s.hueco}>{d && d in FIGURAS ? <Figura cual={d} lado={56} color={C.blanco} borda={nueva && k === van - 1} /> : <View style={s.falta} />}</View>;
      })}</View>
    </View>)}<View style={[s.greca, { backgroundColor: C.grana, paddingBottom: 6 }]}><Tejido alto={8} color={C.blanco} /></View></View>
    {telas > 1 ? <View testID="telas-viejas" style={s.viejas}>{Array.from({ length: telas - 1 }, (_, k) => tejido.slice(k * POR_TELA, (k + 1) * POR_TELA)).reverse().map((x, k) => <View key={k} accessible accessibilityLabel={t.telaN(telas - 1 - k)}>
      <View aria-hidden style={s.mini}>{x.map((y, n) => { const d = y.split('|')[1]; return <View key={n} style={[s.cuadro, { backgroundColor: Math.floor(n / COLUMNAS) % 2 ? C.anil : C.grana }]}>{d in FIGURAS ? <Figura cual={d as Dibujo} lado={18} color={C.blanco} /> : null}</View>; })}</View>
      <T style={{ fontSize: 14, lineHeight: 20, color: C.gris }}>{t.telaN(telas - 1 - k)}</T>
    </View>)}</View> : null}
  </View>;
}
/** Elegir la figura de hoy: es del peque, no de la app. */
export function Elegir({ opciones, alElegir, t }: { opciones: Dibujo[]; alElegir: (d: Dibujo) => void; t: Textos }) {
  return <View testID="elegir-figura">
    <T style={{ fontFamily: F.medio, color: C.blanco, marginBottom: 10 }}>{t.elegiFigura}</T>
    <View style={{ flexDirection: 'row', gap: 10 }}>{opciones.map((d, n) => <Pressable key={d} testID={`figura-${n}`} accessibilityRole="button" accessibilityLabel={`${t.figura} ${n + 1}: ${d.replace('_', ' ')}`} onPress={() => alElegir(d)} style={({ pressed }) => [s.opcion, pressed && { backgroundColor: C.niebla }]}><Figura cual={d} lado={62} color={C.grana} borda /></Pressable>)}</View>
  </View>;
}
const s = StyleSheet.create({
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  sub: { fontSize: 14, lineHeight: 20, color: C.gris, marginBottom: 10 },
  tela: { borderRadius: 4, overflow: 'hidden' },
  greca: { paddingTop: 6 },
  fila: { flexDirection: 'row', paddingVertical: 8 },
  hueco: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center' },
  falta: { width: 6, height: 6, backgroundColor: C.blanco, opacity: 0.4 },
  viejas: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 20 },
  mini: { width: 96, flexDirection: 'row', flexWrap: 'wrap', borderRadius: 4, overflow: 'hidden' },
  cuadro: { width: 24, height: 26, alignItems: 'center', justifyContent: 'center' },
  opcion: { flex: 1, height: 88, backgroundColor: C.blanco, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});
