import { View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { C } from '../tema.ts';
import { Tx } from './Base.tsx';
/** Una licencia de mentiras, para que de un vistazo se sepa de qué es la app. No copia el documento oficial. */
export function Carnet({ w, style }: { w: number; style?: StyleProp<ViewStyle> }) {
  const k = w / 230;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ width: w, height: 145 * k, borderRadius: 13 * k, backgroundColor: '#fff', overflow: 'hidden', transform: [{ rotate: '-5deg' }], borderWidth: 3 * k, borderColor: '#fff', boxShadow: '0px 8px 20px rgba(10,20,15,.38)' }, style]}>
      <View style={{ height: 34 * k, backgroundColor: C.verde, justifyContent: 'center', paddingHorizontal: 11 * k, borderTopLeftRadius: 10 * k, borderTopRightRadius: 10 * k }}><Tx t={14.5 * k} p="g" c="#fff" maxFontSizeMultiplier={1} style={{ lineHeight: 19 * k, paddingTop: 2 * k }} numberOfLines={1}>LICENCIA DE CONDUCIR</Tx></View>
      <Svg width={224 * k} height={105 * k} viewBox="0 0 224 105"><Defs><ClipPath id="foto"><Rect x="11" y="11" width="62" height="78" rx="6" /></ClipPath></Defs><Rect width="224" height="105" fill="#EAF4EC" /><Path d="M0 90Q60 66 120 86T224 74V105H0Z" fill="#D3E8D8" />
        <G clipPath="url(#foto)"><Rect x="11" y="11" width="62" height="78" fill="#A9D0E0" /><Path d="M15 92Q17 66 42 66T69 92Z" fill="#C8322B" /><Rect x="36" y="56" width="12" height="14" fill="#B9773F" /><Circle cx="42" cy="44" r="16" fill="#C98A52" /><Path d="M25 45Q22 24 42 24T59 45Q56 35 48 34Q36 38 28 35Z" fill="#2B1D16" /><Circle cx="36" cy="45" r="1.800" fill="#2B1D16" /><Circle cx="48" cy="45" r="1.800" fill="#2B1D16" /><Path d="M36 51Q42 56 48 51" stroke="#2B1D16" strokeWidth="1.800" fill="none" strokeLinecap="round" /></G>
        <Path d="M86 20H164M86 34H146M86 48H156" stroke="#9DB3A5" strokeWidth="6" strokeLinecap="round" /><Path d="M88 80Q96 62 102 76T114 72T128 78T146 70" stroke="#1B3C8C" strokeWidth="2.500" fill="none" strokeLinecap="round" />
        <Circle cx="186" cy="58" r="27" fill="#C8322B" /><Circle cx="186" cy="58" r="22" fill="none" stroke="#fff" strokeWidth="2" /><Path d="M175 59L183 67L198 50" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
    </View>
  );
}
