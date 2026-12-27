import { useState } from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { FOTOS, type Foto as Nombre } from './fotos';
import type { Imagen } from './logica';
import { C } from './tema';
/** Foto de un plan. Es adorno: el texto ya dice lo mismo. Si la foto con permiso no carga, queda la incluida. */
export function Foto({ cual, imagen, style }: { cual: Nombre | null; imagen?: Imagen; style?: StyleProp<ImageStyle> }) {
  const [falla, setFalla] = useState<string | null>(null), usar = imagen && falla !== imagen.url ? imagen : null;
  if (!usar && !cual) return null;
  return <Image source={usar ? { uri: usar.url } : FOTOS[cual!]} onError={() => { if (usar) setFalla(usar.url); }} resizeMode="cover" fadeDuration={0} aria-hidden accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ backgroundColor: C.hoja, borderRadius: 12, width: '100%' }, style]} />;
}
