import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Platform, Pressable, Share, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, F } from './tema';
/** En coreano la línea se corta entre palabras, no en medio de una: un carácter invisible une las sílabas. */
const unir = (x: ReactNode): ReactNode => (Array.isArray(x) ? x.map(unir) : typeof x === 'string' ? x.replace(/([가-힣])(?=[가-힣])/g, '$1\u2060') : x);
const hangul = (x: ReactNode): boolean => (Array.isArray(x) ? x.some(hangul) : typeof x === 'string' && /[가-힣]/.test(x));
/** La letra de la app no trae coreano: en ese caso usa la del sistema, para que las negritas sigan siendo negritas. */
export function T({ style, children, ...p }: TextProps) {
  const e = StyleSheet.flatten([s.t, style])!;
  const ko = hangul(children);
  return <Text maxFontSizeMultiplier={1.3} {...p} style={ko ? { ...e, fontFamily: undefined, fontWeight: e.fontFamily === F.fuerte ? '700' : '400', fontSize: Math.round(e.fontSize! * 0.88), ...(Platform.OS === 'web' && { wordBreak: 'keep-all' as never }) } : e}>{ko ? (Platform.OS === 'web' ? children : unir(children)) : children}</Text>;
}

/** Trazos de Iconoir (MIT, ver CREDITOS.md); el de borrar es propio, con el mismo grosor. */
const TRAZOS = { abajo: 'M6 9L12 15L18 9', derecha: 'M9 6L15 12L9 18',
  hoy: 'M20 10C20 14.4183 12 22 12 22C12 22 4 14.4183 4 10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10ZM12 11C12.5523 11 13 10.5523 13 10C13 9.44772 12.5523 9 12 9C11.4477 9 11 9.44772 11 10C11 10.5523 11.4477 11 12 11Z', borrar: 'M8.5 5.5H20V18.5H8.5L3 12Z M11.5 9.5L16.5 14.5M16.5 9.5L11.5 14.5', listo: 'M5 13L9 17L19 7', mas: 'M6 12H18M12 6V18', menos: 'M6 12H18',
  revisar: 'M12 4L12 8M4 8L6.5 10.5M17.5 10.5L20 8M3 17H6M12 17L13 11M18 17H21M8.5 20.001H4C2.74418 18.3295 2 16.2516 2 14C2 8.47715 6.47715 4 12 4C17.5228 4 22 8.47715 22 14C22 16.2516 21.2558 18.3295 20 20.001L15.5 20M12 23C13.6569 23 15 21.6569 15 20C15 18.3431 13.6569 17 12 17C10.3431 17 9 18.3431 9 20C9 21.6569 10.3431 23 12 23Z',
  precios: 'M20 20H4V4M4 16.5L12 9L15 12L19.5 7.5',
  calcular: 'M1 21V3C1 1.89543 1.89543 1 3 1H21C22.1046 1 23 1.89543 23 3V21C23 22.1046 22.1046 23 21 23H3C1.89543 23 1 22.1046 1 21ZM15 7L17 7H19M15 15.5H17L19 15.5M15 18.5H17H19M5 7H7M9 7H7M7 7V5M7 7V9M5.58609 18.4142L7.0003 17M8.41452 15.5858L7.0003 17M7.0003 17L5.58609 15.5858M7.0003 17L8.41452 18.4142',
  cargas: 'M8 14L16 14M8 10L10 10M8 18L12 18M10 3H6C4.89543 3 4 3.89543 4 5V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V5C20 3.89543 19.1046 3 18 3H14.5M10 3V1M10 3V5' };
// Al tocar otra vez el campo se vuelve a seleccionar todo: si no, lo nuevo quedaba pegado a lo de antes
type Elegible = { select?: () => void; value?: string; setSelection?: (a: number, b: number) => void } | null;
/** El navegador a veces suelta la selección justo después del toque: se repite, salvo que ya haya empezado a escribir. */
export const todo = (c: unknown, n: number) => { const y = c as Elegible; if (!y?.select) { y?.setSelection?.(0, n); return; } const v = y.value; y.select(); setTimeout(() => { if (y.value === v) y.select!(); }, 0); };
export const Icono = ({ de, color = C.tinta, tam = 24 }: { de: keyof typeof TRAZOS; color?: string; tam?: number }) => <Svg width={tam} height={tam} viewBox="0 0 24 24"><Path d={TRAZOS[de]} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>;
export const Flecha = ({ sube, color }: { sube: boolean; color: string }) => <Svg width={20} height={18} viewBox="0 0 20 18"><Path d={sube ? 'M10 1 L19 17 H1 Z' : 'M10 17 L1 1 H19 Z'} fill={color} /></Svg>;

/** Un selector de una fila: hasta tres opciones van pegadas en una sola barra; con más, cada una es su propia casilla. La elegida va rellena. */
export function Opciones<K extends string | number>({ lista, activa, elegir, oscuro }: { lista: { k: K; id: string; texto: string }[]; activa: K; elegir: (k: K) => void; oscuro?: boolean }) {
  const junto = lista.length < 4, borde = oscuro ? '#4A5F58' : C.tinta;
  return <View style={junto ? [s.barra, { borderColor: borde }] : s.sueltas}>{lista.map(({ k, id, texto }, i) => { const si = k === activa, color = oscuro ? (si ? C.tinta : C.blanco) : si ? C.blanco : C.tinta; return <Pressable key={k} testID={id} accessibilityRole="button" accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => elegir(k)} style={[s.opcion, junto ? i > 0 && { borderLeftWidth: 1, borderColor: borde } : [s.suelta, { borderColor: borde }], si && { backgroundColor: oscuro ? C.papel : C.noche }]}>
    <T numberOfLines={1} maxFontSizeMultiplier={1.15} style={[s.opcionT, { color }, si && { fontFamily: F.fuerte }]}>{texto}</T>
  </Pressable>; })}</View>;
}
/** Renglón que lleva a otra parte. */
export const Renglon = ({ texto, onPress, testID, url }: { texto: string; testID: string } & ({ url: string; onPress?: never } | { onPress: () => void; url?: never })) => {
  const dentro = <><T style={{ flex: 1 }}>{texto}</T><Icono de="derecha" tam={20} color={C.gris} /></>;
  return url ? <Enlace url={url} testID={testID} style={s.renglon}>{dentro}</Enlace> : <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.renglon, pressed && { opacity: 0.6 }]}>{dentro}</Pressable>;
};
/** Manda un texto por donde la persona quiera. Si el navegador no sabe compartir, lo copia y lo dice. */
export function Compartir({ texto, testID, mensaje, copiado, estilo }: { texto: string; testID: string; mensaje: () => string; copiado: string; estilo?: 'claro' }) {
  const [ya, setYa] = useState(false), rotulo = ya ? copiado : texto;
  const mandar = () => { const message = mensaje(); setYa(false); Share.share({ message }).catch((e: { name?: string }) => { if (Platform.OS === 'web' && e?.name !== 'AbortError') navigator.clipboard?.writeText(message).then(() => setYa(true)).catch(() => {}); }); };
  return estilo ? <Pressable testID={testID} accessibilityRole="button" onPress={mandar} style={{ minHeight: 44, minWidth: 88, justifyContent: 'center', alignSelf: 'flex-start' }}><T style={{ color: C.blanco, textDecorationLine: 'underline' }}>{rotulo}</T></Pressable> : <Renglon testID={testID} texto={rotulo} onPress={mandar} />;
}
/** Abre una página fuera de la app. En la web es un enlace de verdad, para que el navegador no lo bloquee. */
export const Enlace = ({ url, testID, style, children }: { url: string; testID: string; style?: StyleProp<ViewStyle>; children: ReactNode }) => <Pressable testID={testID} accessibilityRole="link" style={style} {...(Platform.OS === 'web' ? { href: url, hrefAttrs: { target: '_blank', rel: 'noopener' } } : { onPress: () => { Linking.openURL(url).catch(() => {}); } })}>{children}</Pressable>;
/** Un precio con los segmentos apagados detrás, como en la bomba. */
export const Bomba = ({ id, texto, lee, bajo }: { id: string; texto: string; lee: string; bajo?: boolean }) => <View testID={id} accessible accessibilityLabel={lee} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
  <T maxFontSizeMultiplier={1} style={s.moneda}>Q</T>
  <View><T aria-hidden maxFontSizeMultiplier={1} style={[s.numero, s.fantasma, bajo && s.bajo]}>{'88.88'}</T><T maxFontSizeMultiplier={1} style={[s.numero, bajo && s.bajo]}>{texto}</T></View>
</View>;
/** Quien toca dos veces seguidas no debe activar lo que aparece debajo del dedo: al cambiar `de`, la pantalla no recibe toques por un instante. */
export function Tapa({ de }: { de: string }) {
  const [libre, setLibre] = useState('');
  useEffect(() => { const x = setTimeout(() => setLibre(de), 350); return () => clearTimeout(x); }, [de]);
  return libre === de ? null : <View testID="tapa" accessible={false} importantForAccessibility="no" onStartShouldSetResponder={() => true} style={StyleSheet.absoluteFill} />;
}
export function Boton({ texto, onPress, fuerte, testID }: { texto: string; onPress: () => void; fuerte?: boolean; testID: string }) {
  return <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.boton, fuerte ? { backgroundColor: C.noche } : { borderColor: C.tinta, borderWidth: 1.5 }, pressed && { opacity: 0.7 }]}>
    <T style={[s.botonT, fuerte && { color: C.blanco }]}>{texto}</T>
  </Pressable>;
}
const s = StyleSheet.create({
  moneda: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 40, color: C.ambar },
  numero: { fontFamily: F.bomba, fontSize: 46, lineHeight: 68, letterSpacing: 0, color: C.ambar },
  bajo: { lineHeight: 58 },
  fantasma: { position: 'absolute', right: 0, color: '#22312D' },
  t: { fontFamily: F.medio, fontSize: 18, lineHeight: 24, color: C.tinta },
  barra: { flexDirection: 'row', borderWidth: 1, borderRadius: 3, overflow: 'hidden', marginTop: 8, marginBottom: 2 },
  sueltas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  opcion: { flexGrow: 1, minHeight: 44, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center' },
  suelta: { flexGrow: 0, minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderRadius: 3 },
  opcionT: { fontSize: 18, lineHeight: 23 },
  renglon: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderColor: C.linea },
  boton: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minHeight: 52, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 3, justifyContent: 'center', alignItems: 'center' },
  botonT: { fontFamily: F.fuerte, fontSize: 19, lineHeight: 24, textAlign: 'center' },
});
