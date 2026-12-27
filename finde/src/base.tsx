import { useEffect } from 'react';
import React from 'react';
import { Linking, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View, type TextProps, type ViewStyle } from 'react-native';
import { Dibujo } from './Dibujo';
import { C, F } from './tema';
import type { Textos } from './textos';
import type { Idioma } from './logica';
const abrir = (u: string) => { Linking.openURL(u).catch(() => {}); };
/** En la web un enlace de verdad (se puede abrir en otra pestaña o copiar); en el teléfono, la app que corresponda. */
const toque = (url?: string, onPress?: () => void): object => (!url ? { accessibilityRole: 'button', onPress } : Platform.OS === 'web' ? { href: url, hrefAttrs: { target: '_blank', rel: 'noopener' } } : { accessibilityRole: 'link', onPress: () => abrir(url) });
/** En coreano no se parte una palabra al final del renglón. */
const ENTERAS = (Platform.OS === 'web' ? { wordBreak: 'keep-all' } : {}) as object;
const HANGUL = /[가-힣]/, PESO: Record<string, '400' | '500' | '600'> = { [F.texto]: '400', [F.medio]: '500', [F.fuerte]: '600' };
const plano = (x: unknown): string => (Array.isArray(x) ? x.map(plano).join('') : typeof x === 'string' ? x : '');
/** El punto medio sale muy pegado en esta letra: lleva espacios más anchos. */
const aire = (x: React.ReactNode): React.ReactNode => (typeof x === 'string' ? x.replace(/ · /g, '\u2002·\u2002') : x);
/** Instrument Sans no trae coreano: ahí se usa la letra del teléfono con el mismo peso, para que los títulos no salgan delgados. */
export function T({ style, ...p }: TextProps) {
  const e = StyleSheet.flatten([s.t, style])!;
  if (HANGUL.test(plano(p.children))) return <Text maxFontSizeMultiplier={1.4} {...p} lineBreakStrategyIOS="hangul-word" style={{ ...e, ...ENTERAS, fontFamily: undefined, fontWeight: PESO[e.fontFamily ?? F.texto] }} />;
  return <Text maxFontSizeMultiplier={1.4} {...p} style={e}>{Array.isArray(p.children) ? React.Children.map(p.children, aire) : aire(p.children)}</Text>;
}
export function Ficha({ texto, activa, onPress, testID, ancho }: { texto: string; activa: boolean; onPress: () => void; testID?: string; /** Ancho mínimo, para que una cuadrícula quede pareja. */ ancho?: number }) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ selected: activa }} aria-pressed={activa} onPress={onPress} style={({ pressed }) => [s.ficha, ancho ? { minWidth: ancho, paddingHorizontal: 12 } : null, activa && { backgroundColor: C.verde }, pressed && { opacity: 0.7 }]}>
    <T numberOfLines={1} style={[s.fichaT, activa && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
/** `fuerte`: la acción principal. `borde`: la segunda. `renglon`: una lista de acciones. Sin ninguno: un enlace de texto. */
export function Boton({ texto, onPress, url, fuerte, borde, chico, renglon, testID, etiqueta }: { chico?: boolean; texto: string; onPress?: () => void; url?: string; fuerte?: boolean; borde?: boolean; renglon?: boolean; testID?: string; etiqueta?: string }) {
  return <Pressable testID={testID} accessibilityLabel={etiqueta ?? texto} {...toque(url, onPress)} style={({ pressed }) => [s.boton, (fuerte || borde) && s.lleno, fuerte && { backgroundColor: C.verde }, borde && s.borde, chico && { paddingHorizontal: 14, minHeight: 44 }, renglon && s.renglon, pressed && { opacity: 0.7 }]}>
    <T numberOfLines={1} style={[s.botonT, fuerte && { color: C.blanco }, !fuerte && !borde && !renglon && s.enlace]}>{texto}</T>
    {renglon ? <T style={{ color: C.gris }}>›</T> : null}
  </Pressable>;
}
/** El marcador para guardar: solo, o sobre una foto. */
export function Guardar({ id, titulo, guardado, onPress, t, sobre, hoja }: { id: string; titulo: string; guardado: boolean; onPress: () => void; t: Textos; sobre?: boolean; hoja?: boolean }) {
  return <Pressable testID={`${hoja ? 'hoja-' : ''}guardar-${id}`} accessibilityRole="button" accessibilityLabel={`${guardado ? t.quitar : t.guardar}: ${titulo}`} aria-pressed={guardado} onPress={onPress} style={({ pressed }) => [s.icono, pressed && { opacity: 0.5 }]}>
    <View style={sobre ? s.disco : null}><Dibujo cual={guardado ? 'guardadosLleno' : 'guardados'} lado={sobre ? 20 : 24} /></View>
  </Pressable>;
}
/** Hoja sobre la pantalla: abajo en el teléfono y va al centro en una tableta. El fondo cubre todo. */
export function Hoja({ visible, cerrar, alVolver = cerrar, etiqueta, testID, style, children }: { visible: boolean; cerrar: () => void; /** «Atrás» de Android, si no debe cerrar. */ alVolver?: () => void; etiqueta: string; testID: string; style?: ViewStyle; children: React.ReactNode }) {
  useEffect(() => { // al cerrar, el navegador vuelve a enfocar la tarjeta y movía la lista: se deja donde estaba
    if (Platform.OS !== 'web' || !visible) return;
    let x: HTMLElement | null = document.activeElement as HTMLElement | null;
    while (x && !x.scrollTop) x = x.parentElement;
    const y = x?.scrollTop ?? 0;
    return () => { if (x) requestAnimationFrame(() => { x!.scrollTop = y; }); };
  }, [visible]);
  const { width, height } = useWindowDimensions(), centro = width >= 768;
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={alVolver}>
    <View style={[s.capa, centro && { justifyContent: 'center' }]}>
      <Pressable testID={`velo-${testID}`} style={s.velo} accessibilityLabel={etiqueta} onPress={cerrar} />
      <View testID={testID} style={[s.hoja, { maxHeight: height * 0.9 }, centro && { borderRadius: 20 }, style]}>{children}</View>
    </View>
  </Modal>;
}
/** Para confirmar lo que no trae teléfono ni Instagram: ahí salen el horario y el número que publican otros. */
export const enGoogle = (titulo: string, lugar: string, i: Idioma = 'es') => `https://www.google.com/search?q=${encodeURIComponent(`${titulo} ${lugar} Guatemala ${i === 'es' ? 'horario teléfono' : i === 'en' ? 'hours phone number' : '영업시간 전화번호'}`)}`;
/** Cómo llegar: Google Maps con la ruta y Waze con el lugar buscado. No usamos coordenadas, solo la dirección publicada. */
/** «7760-1213», sin el +502. */
export const numero = (tel: string) => `${tel.slice(4, 8)}-${tel.slice(8)}`;
export const rutas = (lugar: string) => ({ maps: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lugar}, Guatemala`)}`, waze: `https://waze.com/ul?q=${encodeURIComponent(`${lugar}, Guatemala`)}` });
const s = StyleSheet.create({
  capa: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  velo: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(20,28,23,0.55)' },
  hoja: { backgroundColor: C.blanco, width: '100%', maxWidth: 560, borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  t: { fontFamily: F.texto, fontSize: 16, lineHeight: 23, color: C.tinta },
  ficha: { minHeight: 44, minWidth: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: C.hoja, justifyContent: 'center', alignItems: 'center' },
  fichaT: { fontFamily: F.medio, fontSize: 15 },
  boton: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-start' },
  lleno: { minHeight: 48, borderRadius: 24, paddingHorizontal: 22, alignItems: 'center' },
  borde: { borderWidth: 1, borderColor: C.verde },
  renglon: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: C.linea },
  botonT: { fontFamily: F.fuerte, fontSize: 16 },
  enlace: { textDecorationLine: 'underline', fontFamily: F.medio },
  icono: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disco: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.blanco, alignItems: 'center', justifyContent: 'center' },
});
