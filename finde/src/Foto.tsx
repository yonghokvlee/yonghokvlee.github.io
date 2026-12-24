import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { FOTOS, type Foto as Nombre } from './fotos';
import { C } from './tema';
/** Foto de ambiente. Es adorno: el texto ya dice lo mismo. */
export function Foto({ cual, style }: { cual: Nombre; style?: StyleProp<ImageStyle> }) {
  return <Image source={FOTOS[cual]} resizeMode="cover" fadeDuration={0} aria-hidden accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ backgroundColor: C.hoja, borderRadius: 12, width: '100%' }, style]} />;
}
