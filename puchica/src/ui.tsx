import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { CATEGORIAS } from './data/palabras';
import { tr } from './idioma';
import { REGLAS } from './reglas';
import { C, COREANA, F } from './tema';

export function T({ children, style, ...r }: { children: ReactNode; style?: StyleProp<TextStyle>; accessibilityRole?: 'header'; testID?: string; numberOfLines?: number }) {
  const partes = Array.isArray(children) ? children : [children];
  if (!partes.some((x) => typeof x === 'string' && HANGUL.test(x))) return <Text maxFontSizeMultiplier={1.3} {...r} style={[e.t, style]}>{children}</Text>;
  // El lector de pantalla recibe el texto sin las uniones invisibles.
  const lee = Platform.OS !== 'web' && partes.every((x) => typeof x === 'string') ? { accessibilityLabel: partes.join('') } : null;
  return <Text maxFontSizeMultiplier={1.3} {...lee} {...r} style={[letraCoreana([e.t, style]), SIN_PARTIR]}>{partes.map((x) => (typeof x === 'string' ? unir(x) : x))}</Text>;
}
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/;
const SIN_PARTIR = Platform.OS === 'web' ? ({ wordBreak: 'keep-all' } as TextStyle) : null;
/** El coreano se puede partir en cualquier sílaba; una unión invisible entre ellas obliga a bajar la palabra entera. */
const unir = (s: string) => (Platform.OS === 'web' ? s.replace(PARTICULA, '$1\u2060') : s.replace(/([\uAC00-\uD7A3])(?=[\uAC00-\uD7A3.,!?:)”])/g, '$1\u2060').replace(PARTICULA, '$1\u2060'));
// La partícula va pegada a lo que cierra antes: “애정의 날”이라고, (Siguanaba)는, 15일.
const PARTICULA = /([\dA-Za-z”)])(?=[\uAC00-\uD7A3])/g;
/** Letra para un texto que escribe la persona, en el idioma que sea. */
export const letraPara = (s: string, letra: string) => (HANGUL.test(s) ? COREANA[letra] ?? letra : letra);
/** Cambia la letra por la coreana del mismo peso. */
function letraCoreana(style: StyleProp<TextStyle>): TextStyle {
  const s = StyleSheet.flatten(style) ?? {};
  return { ...s, fontFamily: COREANA[s.fontFamily ?? ''] ?? s.fontFamily };
}

/** Letrero negro de ruta, como el que va sobre el vidrio de la camioneta. */
export function Letrero({ children, chico }: { children: ReactNode; chico?: boolean }) {
  return <View style={[e.letrero, chico && { paddingVertical: 4, paddingHorizontal: 12 }]}>
    <T accessibilityRole="header" style={{ fontFamily: F.grande, color: C.sol, fontSize: chico ? 17 : 28, lineHeight: chico ? 24 : 38, textAlign: 'center' }}>{children}</T>
  </View>;
}

export function Boton({ texto, onPress, tono = 'sol', style, testID, disabled }: {
  texto: string; onPress: () => void; tono?: 'sol' | 'crema' | 'borde'; style?: StyleProp<ViewStyle>; testID?: string; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={texto} testID={testID} onPress={onPress} disabled={disabled}
    style={({ pressed }) => [e.boton, tono === 'crema' && { backgroundColor: C.crema }, tono === 'borde' && e.borde, pressed && { transform: [{ scale: 0.97 }] }, disabled && { backgroundColor: C.arena }, style]}>
    <T style={[e.botonT, tono === 'borde' && { color: C.blanco, fontFamily: F.fuerte, fontSize: 18 }]}>{texto}</T>
  </Pressable>;
}

export function Atras({ onPress, etiqueta = tr('Regresar') }: { onPress: () => void; etiqueta?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} testID="atras" onPress={onPress} style={e.atras}>
    <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M15 4 L7 12 L15 20" stroke={C.blanco} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
  </Pressable>;
}

/** Pantalla a todo color con franjas pintadas arriba y botón fijo abajo. */
export function Pantalla({ color, titulo, salir, pie, children, centrado, parte, lista }: {
  color: string; titulo?: string; salir?: () => void; pie?: ReactNode; children: ReactNode; centrado?: boolean; parte?: number; lista?: Ref<ScrollViewInstance>;
}) {
  const m = useSafeAreaInsets();
  return <View style={{ flex: 1, backgroundColor: color }}>
    <View style={{ paddingTop: m.top + 8, paddingHorizontal: 12, minHeight: m.top + 60, flexDirection: 'row', alignItems: 'center' }}>
      {salir ? <Atras onPress={salir} /> : <View style={{ width: 44 }} />}
      <View style={{ flex: 1, alignItems: 'center' }}>{titulo ? <Letrero chico>{titulo}</Letrero> : null}</View>
      <View style={{ width: 44 }} />
    </View>
    {/* La franja amarilla también es la barra de avance. */}
    <View style={{ height: parte === undefined ? 5 : 12, backgroundColor: parte === undefined ? C.sol : 'rgba(0,0,0,0.35)', marginTop: 10 }}>{parte === undefined ? null : <View testID="parte" style={{ height: 12, width: `${Math.max(0.04, parte) * 100}%`, backgroundColor: C.sol }} />}</View><View style={{ height: 3, backgroundColor: C.crema, marginTop: 4 }} />
    <ScrollView ref={lista} style={{ flex: 1 }} contentContainerStyle={[e.cuerpo, centrado && { flexGrow: 1, justifyContent: 'center' }]} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={e.ancho}>{children}</View>
    </ScrollView>
    {pie ? <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: Math.max(m.bottom, 16) + 4, alignItems: 'center' }}><View style={[e.ancho, { gap: 10 }]}>{pie}</View></View> : null}
  </View>;
}

export function Titulo({ children }: { children: ReactNode }) {
  return <T style={{ fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, color: C.blanco, marginTop: 20, marginBottom: 8 }}>{children}</T>;
}

export function Ficha({ texto, activa, onPress, testID }: { texto: string; activa: boolean; onPress: () => void; testID?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={texto} accessibilityState={{ selected: activa }} testID={testID} onPress={onPress}
    style={[e.ficha, activa ? { backgroundColor: C.sol, borderColor: C.sol } : null]}>
    <T style={{ fontFamily: F.medio, fontSize: 17, color: activa ? C.tinta : C.blanco }}>{texto}</T>
  </Pressable>;
}

export function Pasos({ juego }: { juego: keyof typeof REGLAS }) {
  return <View testID="reglas" style={{ gap: 8 }}>{REGLAS[juego].map((x, i) => <View key={x} style={{ flexDirection: 'row', gap: 12 }}>
    <T style={{ fontFamily: F.grande, fontSize: 20, lineHeight: 26, width: 22, color: C.crema }}>{i + 1}</T>
    <T style={{ flex: 1, fontSize: 19, lineHeight: 26, color: C.blanco }}>{tr(x)}</T>
  </View>)}</View>;
}
/** Abiertas la primera vez; después quedan a un toque. */
export function Reglas({ juego, sabe }: { juego: keyof typeof REGLAS; sabe: string[] }) {
  const [ver, setVer] = useState(!sabe.includes(juego));
  return <View style={{ marginTop: 10 }}>{ver ? <Pasos juego={juego} /> : <View style={e.filas}><Ficha testID="ver-reglas" texto={tr('¿Cómo se juega?')} activa={false} onPress={() => setVer(true)} /></View>}</View>;
}

/** El botón de regresar de Android, mientras `activo`. */
export function useAtras(activo: boolean, fn: () => void) {
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => {
    if (!activo) return;
    const s = BackHandler.addEventListener('hardwareBackPress', () => { ref.current(); return true; });
    return () => s.remove();
  }, [activo]);
}
const mismas = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
/** Lo que casi nadie cambia queda guardado; a la vista solo si juegan niños. */
export function Opciones({ elegidas, normales, onCambio, children }: { elegidas: string[]; normales: string[]; onCambio: (x: string[]) => void; children: ReactNode }) {
  const [ver, setVer] = useState(false), ninos = mismas(NINOS, elegidas);
  if (ver) return <>{children}</>;
  return <View style={[e.filas, { marginTop: 18 }]}>
    <Ficha testID="con-ninos" texto={tr('Con niños')} activa={ninos} onPress={() => onCambio(ninos ? normales : NINOS)} />
    <Ficha testID="opciones" texto={tr('Más opciones')} activa={false} onPress={() => setVer(true)} />
  </View>;
}

export const NINOS = ['animales', 'mimica', 'casa', 'navidad', 'oficios'];
export function Categorias({ elegidas, onCambio }: { elegidas: string[]; onCambio: (x: string[]) => void }) {
  const son = (x: string[]) => mismas(x, elegidas), todas = CATEGORIAS.map((c) => c.id);
  return <View style={e.filas}>
    <Ficha testID="cat-ninos" texto={tr('Con niños')} activa={son(NINOS)} onPress={() => onCambio(NINOS)} />
    <Ficha testID="cat-todas" texto={tr('Todas')} activa={son(todas)} onPress={() => onCambio(todas)} />
    <View style={{ width: '100%', height: 0 }} />
    {CATEGORIAS.map((c) => {
      const si = elegidas.includes(c.id);
      return <Ficha key={c.id} testID={`cat-${c.id}`} texto={tr(c.nombre)} activa={si}
        onPress={() => { const n = si ? elegidas.filter((x) => x !== c.id) : [...elegidas, c.id]; if (n.length) onCambio(n); }} />;
    })}
  </View>;
}

export const e = StyleSheet.create({
  t: { fontFamily: F.texto, fontSize: 18, lineHeight: 25, color: C.tinta },
  letrero: { backgroundColor: C.letrero, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 18, borderWidth: 2, borderColor: C.sol, alignSelf: 'center' },
  boton: { minHeight: 58, borderRadius: 16, backgroundColor: C.sol, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10, alignSelf: 'stretch' },
  borde: { backgroundColor: 'transparent', borderWidth: 2, borderColor: C.blanco, minHeight: 52 },
  botonT: { fontFamily: F.grande, fontSize: 20, lineHeight: 28, color: C.tinta, textAlign: 'center' },
  atras: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { paddingHorizontal: 20, paddingBottom: 24, paddingTop: 12, alignItems: 'center' },
  ancho: { width: '100%', maxWidth: 520 },
  filas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ficha: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, borderWidth: 2, borderColor: C.blanco },
  tarjeta: { backgroundColor: C.crema, borderRadius: 20, padding: 22 },
});
