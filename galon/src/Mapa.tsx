import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import calles from '../datos/mapa.json';
import { T } from './base';
import { porRumbo, precioDe, q, type Aqui, type Comb, type Estacion, type Rumbo } from './logica';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Franja de arriba que se recorta: ninguna etiqueta llega ahí. */
const Y0 = 22;
/** Centro de cada etiqueta en el dibujo de 360 de ancho, cerca de su calle y sin tapar a las demás. */
const SITIO: Record<Rumbo, [number, number]> = { centro: [186, 72], zona10: [236, 122], atlantico: [306, 52], roosevelt: [86, 66], sancristobal: [58, 158], batres: [138, 116], petapa: [186, 170], villanueva: [116, 216], salvador: [306, 190] };
/** La ubicación es aproximada: si cae sobre una etiqueta, el punto se corre al borde más cercano para no tapar el precio. */
const fuera = (x: number, y: number, centros: number[][]) => { for (const [cx, cy] of centros) if (Math.abs(x - cx) < 48 && Math.abs(y - cy) < 28) return [x, y < cy ? cy - 28 : cy + 28]; return [x, y]; };
/** La capital con sus calles principales y el precio más bajo de cada rumbo. Los puntos son las gasolineras de la lista. */
export function Mapa({ lista, c, area, ahorra, yo, elegir, an, t }: { lista: Estacion[]; c: Comb; area: string; ahorra: boolean; yo: Aqui | null; elegir: (r: Rumbo) => void; an: number; t: Textos }) {
  const k = an / calles.ancho, alto = calles.alto - Y0, rs = porRumbo(lista, c), min = Math.min(...rs.map((x) => x.v));
  const punto = yo && fuera((yo.lon - calles.x0) * calles.k * k, ((calles.y1 - yo.lat) * calles.ky - Y0) * k, rs.map(({ r }) => [SITIO[r][0] * k, (SITIO[r][1] - Y0) * k]));
  // Cerca de la orilla el punto se mete un poco para verse entero
  if (punto) for (const [i, fin] of [[0, an], [1, alto * k]] as const) if (punto[i] > -12 && punto[i] < fin + 12) punto[i] = Math.min(fin - 12, Math.max(12, punto[i]));
  return <View testID="mapa" style={{ width: an, height: alto * k, overflow: 'hidden' }}>
    <View pointerEvents="none" aria-hidden><Svg width={an} height={alto * k} viewBox={`0 ${Y0} ${calles.ancho} ${alto}`}>
      <Path d={calles.chicas} stroke="#2C3F39" strokeWidth={1} fill="none" /><Path d={calles.grandes} stroke="#4A625A" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {lista.map((e, i) => e[8] !== null && e[9] !== null && <Circle key={i} cx={(e[8] - calles.x0) * calles.k} cy={(calles.y1 - e[9]) * calles.ky} r={area === e[7] ? 5 : 3.5} fill={ahorra && precioDe(e, c) === min ? C.bajoClaro : C.ambar} opacity={area && area !== e[7] ? 0.35 : 1} />)}
    </Svg></View>
    {rs.map(({ r, v, n }) => { const si = r === area, barato = ahorra && v === min, tinta = si || !barato ? C.tinta : C.blanco; return <Pressable key={r} testID={`rumbo-${r}`} accessibilityRole="button" accessibilityLabel={`${t.rumbos[r]}, ${q(v)}, ${n}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => elegir(r)} style={[s.toque, { left: SITIO[r][0] * k - 45, top: (SITIO[r][1] - Y0) * k - 23 }]}>
      <View style={[s.rotulo, { backgroundColor: si ? C.ambar : barato ? C.bajo : C.papel }]}><T maxFontSizeMultiplier={1} style={[s.rumbo, { color: tinta }]}>{t.rumbos[r]}</T><T maxFontSizeMultiplier={1} style={[s.precio, { color: tinta }]}>{q(v)}</T></View>
    </Pressable>; })}
    {punto && <View testID="yo" pointerEvents="none" style={[s.yo, { left: punto[0] - 9, top: punto[1] - 9 }]} />}
  </View>;
}
const s = StyleSheet.create({
  toque: { position: 'absolute', width: 90, height: 46, alignItems: 'center', justifyContent: 'center' },
  rotulo: { borderRadius: 3, paddingHorizontal: 7, paddingTop: 2, paddingBottom: 3, alignItems: 'center' },
  yo: { position: 'absolute', width: 18, height: 18, borderRadius: 9, borderWidth: 4, borderColor: C.blanco, backgroundColor: '#1E6FD9' },
  rumbo: { fontSize: 13, lineHeight: 15 },
  precio: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 20 },
});
