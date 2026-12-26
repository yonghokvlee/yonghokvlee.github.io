import { Pressable, StyleSheet, View } from 'react-native';
import { IDIOMAS } from './Ajustes';
import { T } from './base';
import type { Idioma } from './logica';
import { C, F } from './tema';
/** Los tres idiomas, a la vista y con su propio nombre. */
export function Idiomas({ i, alElegir }: { i: Idioma; alElegir: (i: Idioma) => void }) {
  return <View style={{ flexDirection: 'row' }}>{(['es', 'en', 'ko'] as const).map((x) => <Pressable key={x} testID={`idioma-${x}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[x]} accessibilityState={{ selected: x === i }} aria-pressed={x === i} onPress={() => alElegir(x)} style={s.idioma}><T maxFontSizeMultiplier={1.3} style={{ fontSize: 14, color: x === i ? C.verde : C.gris, textDecorationLine: x === i ? 'underline' : 'none', fontFamily: x === i ? F.fuerte : F.texto }}>{IDIOMAS[x]}</T></Pressable>)}</View>;
}
const s = StyleSheet.create({ idioma: { minHeight: 44, minWidth: 44, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' } });
