import { Children, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { Animated, BackHandler, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Faja } from './Adornos';
import { CATEGORIAS } from './data/palabras';
import { idiomaPuesto, tr } from './idioma';
import { pideCalma } from './quieto';
import { REGLAS } from './reglas';
import { agregarPropia } from './logic/mazo';
import { C, COREANA, F } from './tema';

export function T({ children, style, ...r }: { children: ReactNode; style?: StyleProp<TextStyle>; accessibilityRole?: 'header'; testID?: string; numberOfLines?: number }) {
  const partes = Array.isArray(children) ? children : [children];
  if (!partes.some((x) => typeof x === 'string' && HANGUL.test(x))) return <Text maxFontSizeMultiplier={1.3} {...r} style={[e.t, style]}>{children}</Text>;
  // El lector de pantalla recibe el texto sin las uniones invisibles.
  const lee = Platform.OS !== 'web' && partes.every((x) => typeof x === 'string') ? { accessibilityLabel: partes.join('') } : null;
  return <Text maxFontSizeMultiplier={1.3} {...lee} {...r} style={[letraCoreana([e.t, style]), SIN_PARTIR]}>{Platform.OS === 'web' ? partes.map((x) => (typeof x === 'string' ? pegar(x) : x)) : partes.map((x) => (typeof x === 'string' ? unir(x) : x))}</Text>;
}
const HANGUL = /[\u3131-\u318E\uAC00-\uD7A3]/;
const SIN_PARTIR = Platform.OS === 'web' ? ({ wordBreak: 'keep-all' } as TextStyle) : null;
/** El coreano se puede partir en cualquier sílaba; una unión invisible entre ellas obliga a bajar la palabra entera. */
const unir = (s: string) => pegar(s).replace(/([\uAC00-\uD7A3])(?=[\uAC00-\uD7A3.,!?:)”])/g, '$1\u2060');
/** Junto a comillas y paréntesis también se cortaba: “중심”이라고, “차푸스(chapuz)”라면. */
const pegar = (s: string) => s.replace(/([\uAC00-\uD7A3])(?=\()/g, '$1\u2060').replace(/([”)])(?=[\uAC00-\uD7A3])/g, '$1\u2060');
/** Letra para un texto que escribe la persona, en el idioma que sea. */
export const letraPara = (s: string, letra: string) => (HANGUL.test(s) && idiomaPuesto() === 'ko' ? COREANA[letra] ?? letra : letra);
/** Cambia la letra por la coreana del mismo peso. */
function letraCoreana(style: StyleProp<TextStyle>): TextStyle {
  const s = StyleSheet.flatten(style) ?? {};
  if (idiomaPuesto() !== 'ko') return s; // sin cargarlas, el teléfono pone las suyas
  return { ...s, fontFamily: COREANA[s.fontFamily ?? ''] ?? s.fontFamily };
}

/** El nombre de la pantalla, o el de una persona en grande. */
export function Letrero({ children, chico, tinta }: { children: ReactNode; chico?: boolean; tinta?: string }) {
  return <T accessibilityRole="header" style={{ fontFamily: F.fuerte, color: tinta ?? (chico ? C.crema : C.sol), fontSize: chico ? 19 : 34, lineHeight: chico ? 26 : 44, textAlign: 'center' }}>{children}</T>;
}

export function Boton({ texto, onPress, tono = 'sol', style, testID, disabled }: {
  texto: string; onPress: () => void; tono?: 'sol' | 'crema' | 'borde' | 'vino'; style?: StyleProp<ViewStyle>; testID?: string; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={texto} testID={testID} onPress={onPress} disabled={disabled}
    style={({ pressed }) => [e.boton, tono === 'crema' && { backgroundColor: C.crema }, tono === 'borde' && e.borde, tono === 'vino' && { backgroundColor: C.vino }, pressed && { transform: [{ scale: 0.97 }] }, disabled && { backgroundColor: C.hondo }, style]}>
    <T style={[e.botonT, tono === 'vino' && { color: C.crema }, disabled && { color: C.crema }, tono === 'borde' && { color: C.crema, fontFamily: F.medio, fontSize: 18 }]}>{texto}</T>
  </Pressable>;
}

export function Atras({ onPress, etiqueta = tr('Regresar'), tinta = C.blanco }: { onPress: () => void; etiqueta?: string; tinta?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} testID="atras" onPress={onPress} style={e.atras}>
    <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M15 4 L7 12 L15 20" stroke={tinta} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
  </Pressable>;
}

/** Línea cortada, como la del boleto que da el brocha. */
export function Raya({ color = C.raya }: { color?: string }) {
  return <Svg width="100%" height={2}><Line x1={0} y1={1} x2="100%" y2={1} stroke={color} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" /></Svg>;
}
/** Un solo boleto con renglones, en vez de una tarjeta por cada cosa. */
export function Boleto({ children, style }: { children: ReactNode[]; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: C.crema, borderRadius: 8, overflow: 'hidden' }, style]}>{Children.toArray(children).map((x, i) => <View key={i}>{i ? <View style={{ paddingHorizontal: 18, marginTop: -1, marginBottom: -1, zIndex: 1 }}><Raya /></View> : null}{x}</View>)}</View>;
}

/** El cielo de la portada, para que un final se sienta como llegar a algún lado. */
function Cielo({ children }: { children: ReactNode }) {
  return <View style={{ alignSelf: 'stretch', backgroundColor: C.sol }}>
    <View style={{ height: 172, justifyContent: 'flex-end', alignItems: 'center', overflow: 'hidden' }}>
      <Svg style={{ position: 'absolute', left: 0, bottom: 0 }} width="100%" height={150} viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice">
        <Circle cx={96} cy={52} r={26} fill={C.luz} /><Path d="M170 150 C240 130 270 80 306 34 Q313 26 321 34 L330 31 C360 80 400 130 470 150 Z" fill={C.cerro} />
        <Path d="M-300 150 V118 Q-120 84 40 112 Q140 128 230 108 Q330 86 420 112 Q560 134 700 104 V150 Z" fill={C.milpa} />
      </Svg>
      <View style={{ marginBottom: 8 }}>{children}</View>
    </View>
    <View style={{ backgroundColor: C.vino, height: 28 }}><Faja alto={24} /></View>
  </View>;
}
/** Pantalla de adentro: nombre arriba, contenido y botón fijo abajo. */
export function Pantalla({ color, titulo, salir, pie, children, centrado, parte, lista, fijo, cielo }: {
  color: string; titulo?: string; cielo?: ReactNode; salir?: () => void; pie?: ReactNode; children: ReactNode; centrado?: boolean; parte?: number; fijo?: boolean; lista?: Ref<ScrollViewInstance>;
}) {
  const m = useSafeAreaInsets(), [x] = useState(() => new Animated.Value(pideCalma() || fijo ? 0 : 28));
  // Cada pantalla llega de la derecha, como pasar una hoja.
  useEffect(() => { Animated.timing(x, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <View style={{ flex: 1, backgroundColor: color, overflow: 'hidden' }}>
    <View style={{ paddingTop: m.top + 8, paddingHorizontal: 12, minHeight: m.top + 60, flexDirection: 'row', alignItems: 'center', backgroundColor: cielo ? C.sol : undefined }}>
      {salir ? <Atras onPress={salir} tinta={cielo ? C.vino : undefined} /> : <View style={{ width: 44 }} />}
      <View style={{ flex: 1, alignItems: 'center' }}>{titulo ? <Letrero chico tinta={cielo ? C.vino : undefined}>{titulo}</Letrero> : null}</View>
      <View style={{ width: 44 }} />
    </View>
    {parte === undefined ? null : <View style={{ height: 4, backgroundColor: C.hondo, marginTop: 6 }}><View testID="parte" style={{ height: 4, width: `${Math.max(0.04, parte) * 100}%`, backgroundColor: C.sol }} /></View>}
    {fijo ? <View style={[e.cuerpo, { flex: 1, paddingBottom: 0 }]}><View style={e.ancho}>{children}</View></View> : <ScrollView ref={lista} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} bounces={!cielo} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      {cielo ? <Cielo>{cielo}</Cielo> : null}
      <View style={[e.cuerpo, centrado && { flexGrow: 1, justifyContent: 'center' }]}><Animated.View style={[e.ancho, { transform: [{ translateX: x }] }]}>{children}</Animated.View></View>
    </ScrollView>}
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
/** Lo que casi nadie cambia queda guardado; a la vista solo las palabras fáciles. */
export function Opciones({ elegidas, normales, onCambio, propias, onPropias, children }: { propias: string[]; onPropias: (x: string[]) => void; elegidas: string[]; normales: string[]; onCambio: (x: string[]) => void; children: ReactNode }) {
  const [ver, setVer] = useState(false), faciles = mismas(FACILES, elegidas);
  const [nuestras, setNuestras] = useState(false);
  return <><View style={[e.filas, { marginTop: 18 }]}>
    <Ficha testID="nuestras" texto={propias.length ? tr('Palabras nuestras: {n}', { n: propias.length }) : tr('Palabras nuestras')} activa={propias.length > 0} onPress={() => setNuestras(!nuestras)} />
    {ver ? null : <><Ficha testID="faciles" texto={tr('Palabras fáciles')} activa={faciles} onPress={() => onCambio(faciles ? normales : FACILES)} />
    <Ficha testID="opciones" texto={tr('Más opciones')} activa={false} onPress={() => setVer(true)} /></>}
  </View>
    {nuestras ? <Propias xs={propias} onCambio={onPropias} /> : null}
    {ver ? children : null}
  </>;
}

/** Nombres de la familia, apodos, lo que solo este grupo entiende. */
function Propias({ xs, onCambio }: { xs: string[]; onCambio: (x: string[]) => void }) {
  const [texto, setTexto] = useState('');
  const agregar = () => { onCambio(agregarPropia(xs, texto)); setTexto(''); };
  return <View testID="propias" style={{ marginTop: 14, gap: 10 }}>
    <T style={{ color: C.blanco }}>{tr('Nombres, apodos, lo que solo ustedes entienden.')}</T>
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <TextInput testID="propia" accessibilityLabel={tr('Palabra nueva')} placeholder={tr('Palabra nueva')} placeholderTextColor={C.cafe} value={texto} onChangeText={setTexto} maxLength={24} autoCorrect={false} returnKeyType="done" submitBehavior="submit" onSubmitEditing={agregar} maxFontSizeMultiplier={1.3}
        style={{ flex: 1, minWidth: 0, minHeight: 48, borderRadius: 8, backgroundColor: C.crema, paddingHorizontal: 14, fontFamily: letraPara(texto || tr('Palabra nueva'), F.medio), fontSize: 19, color: C.tinta }} />
      <Pressable accessibilityRole="button" accessibilityLabel={tr('Agregar')} testID="agregar-propia" onPress={agregar} style={{ minHeight: 48, borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: C.sol }}><T style={{ fontFamily: F.fuerte }}>{tr('Agregar')}</T></Pressable>
    </View>
    {xs.length ? <><View style={e.filas}>{xs.map((x) => <Pressable key={x} testID="palabra-propia" accessibilityRole="button" accessibilityLabel={tr('Quitar a {n}', { n: x })} onPress={() => onCambio(xs.filter((y) => y !== x))} style={[e.ficha, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
      <T style={{ fontFamily: F.medio, fontSize: 17, color: C.blanco }}>{x}</T><T style={{ fontSize: 20, lineHeight: 24, color: C.sol }}>×</T></Pressable>)}</View>
      <T style={{ color: C.crema }}>{tr('Tocá una palabra para quitarla.')}</T></> : null}
  </View>;
}

export const FACILES = ['animales', 'mimica', 'casa', 'navidad', 'oficios'];
export function Categorias({ elegidas, onCambio }: { elegidas: string[]; onCambio: (x: string[]) => void }) {
  const son = (x: string[]) => mismas(x, elegidas), todas = CATEGORIAS.map((c) => c.id);
  return <View style={e.filas}>
    <Ficha testID="cat-faciles" texto={tr('Palabras fáciles')} activa={son(FACILES)} onPress={() => onCambio(FACILES)} />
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
  boton: { minHeight: 58, borderRadius: 8, backgroundColor: C.sol, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10, alignSelf: 'stretch' },
  borde: { backgroundColor: 'transparent', minHeight: 50 },
  botonT: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 28, color: C.tinta, textAlign: 'center' },
  atras: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { paddingHorizontal: 20, paddingBottom: 24, paddingTop: 12, alignItems: 'center' },
  ancho: { width: '100%', maxWidth: 520 },
  filas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ficha: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,246,224,0.45)' },
  tarjeta: { backgroundColor: C.crema, borderRadius: 8, padding: 22 },
});
