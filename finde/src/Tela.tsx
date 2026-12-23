import { Pressable, StyleSheet, View } from 'react-native';
import { Figura, Gajos, Vuelo } from './Barrilete';
import { T } from './base';
import { FIGURAS, type Dibujo } from './figuras';
import { C, F } from './tema';
import type { Textos } from './textos';

export const POR_TELA = 12;
const NOMBRES = Object.keys(FIGURAS) as Dibujo[];
/** Tres figuras para elegir hoy, distintas a las últimas que ya pegaron. */
export function opcionesDe(hoy: string, tejido: string[]): Dibujo[] {
  const usadas = new Set(tejido.slice(-POR_TELA).map((x) => x.split('|')[1])), libres = NOMBRES.filter((x) => !usadas.has(x)), n = Math.floor(Date.parse(hoy) / 864e5);
  return [0, 1, 2].map((k) => libres[(n * 7 + k * 19) % libres.length]);
}
/** El barrilete de la familia: cada juego en casa y cada paseo le pega un papel. Con doce vuela, y empieza otro. */
export function Tela({ tejido, nueva, t }: { tejido: string[]; nueva: boolean; t: Textos }) {
  const telas = Math.max(1, Math.ceil(tejido.length / POR_TELA)), de = (k: number) => tejido.slice(k * POR_TELA, (k + 1) * POR_TELA).map((x) => { const d = x.split('|')[1]; return d in FIGURAS ? (d as Dibujo) : undefined; }), parte = de(telas - 1), van = parte.length;
  const barrilete = <Gajos dibujos={parte} lado={300} nuevo={nueva ? van - 1 : undefined} />;
  return <View testID="tela" style={{ marginTop: 28 }}>
    <T role="heading" style={s.h}>{t.tela}</T>
    <T testID={`van-${van}`} style={s.sub}>{van === POR_TELA ? t.telaLista : van ? t.telaVan(van, POR_TELA, telas) : t.telaVacia}</T>
    <View style={{ alignItems: 'center' }}>{van === POR_TELA ? <Vuelo clave={`${telas}`}>{barrilete}</Vuelo> : barrilete}</View>
    {telas > 1 ? <View testID="telas-viejas" style={s.viejas}>{Array.from({ length: telas - 1 }, (_, k) => telas - 2 - k).map((k) => <View key={k} accessible accessibilityLabel={t.telaN(k + 1)} style={{ alignItems: 'center' }}>
      <Gajos dibujos={de(k)} lado={92} />
      <T style={{ fontSize: 14, lineHeight: 20, color: C.gris }}>{t.telaN(k + 1)}</T>
    </View>)}</View> : null}
  </View>;
}
/** Elegir la figura de hoy: es del peque, no de la app. */
export function Elegir({ opciones, alElegir, t }: { opciones: Dibujo[]; alElegir: (d: Dibujo) => void; t: Textos }) {
  return <View testID="elegir-figura">
    <T style={{ fontFamily: F.medio, color: C.blanco, marginBottom: 10 }}>{t.elegiFigura}</T>
    <View style={{ flexDirection: 'row', gap: 10 }}>{opciones.map((d, n) => <Pressable key={d} testID={`figura-${n}`} accessibilityRole="button" accessibilityLabel={`${t.figura} ${n + 1}: ${d.replace('_', ' ')}`} onPress={() => alElegir(d)} style={({ pressed }) => [s.opcion, pressed && { backgroundColor: C.niebla }]}><Figura cual={d} lado={62} color={C.tinta} /></Pressable>)}</View>
  </View>;
}
const s = StyleSheet.create({
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  sub: { fontSize: 14, lineHeight: 20, color: C.gris, marginBottom: 10 },
  viejas: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 20 },
  opcion: { flex: 1, height: 88, backgroundColor: C.blanco, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});
