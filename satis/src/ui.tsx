import { createContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { CURVAS } from './curvas.ts';
import { I } from './iconos.ts';
import { idiomaActual, tr } from './idioma.ts';
import { Entra } from './movimiento.tsx';
import { C, F } from './tema.ts';
import { junta } from './texto.ts';

const COREANO = Platform.OS === 'web' ? ({ wordBreak: 'keep-all', overflowWrap: 'break-word' } as unknown as TextStyle) : null;
/** Barlow no trae hangul y el teléfono lo pintaba siempre delgado: en coreano se usa la letra del sistema con su grosor real. */
const GROSOR: Record<string, TextStyle['fontWeight']> = { [F.t]: '400', [F.m]: '600', [F.g]: '700' };
export function T({ children, style, ...r }: { children: ReactNode; style?: StyleProp<TextStyle>; accessibilityRole?: 'header' | 'link'; onPress?: () => void; accessibilityLiveRegion?: 'polite'; testID?: string }) {
  const f = StyleSheet.flatten([e.t, COREANO, style]) as TextStyle, texto = typeof children === 'string' ? junta(children) : children;
  return <Text maxFontSizeMultiplier={1.4} {...r} style={idiomaActual() === 'ko' ? [f, { fontFamily: undefined, fontWeight: GROSOR[f.fontFamily ?? F.t] }] : f}>{texto}</Text>;
}
export const H = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <T accessibilityRole="header" style={[e.h, style]}>{children}</T>;
export function Boton({ texto, detalle, onPress, tono = 'lava', testID, style, color }: { color?: string; texto: string; detalle?: string; onPress: () => void; tono?: 'lava' | 'claro' | 'texto'; testID?: string; style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto} testID={testID} onPress={onPress}
    style={({ pressed }) => [e.boton, tono === 'claro' && e.claro, tono === 'texto' && e.texto, pressed && { transform: [{ scale: 0.98 }] }, style]}>
    <T style={[e.botonT, tono !== 'lava' && { fontFamily: F.m, fontSize: 18, lineHeight: 24 }, color ? { color } : null]}>{texto}</T>
    {detalle ? <T style={{ fontSize: 16, lineHeight: 21, textAlign: 'center' }}>{detalle}</T> : null}
  </Pressable>;
}
export function Icono({ d, color = C.tinta, tam = 24 }: { d: string; color?: string; tam?: number }) {
  return <Svg width={tam} height={tam} viewBox="0 0 256 256"><Path d={d} fill={color} /></Svg>;
}
export { I };
export function Redondo({ d, onPress, nombre, testID, color }: { color?: string; d: string; onPress: () => void; nombre: string; testID: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={nombre} testID={testID} onPress={onPress} hitSlop={4} style={e.redondo}><Icono d={d} color={color} /></Pressable>;
}
/** Curvas de nivel, como en el mapa de un sendero. */
export const Curvas = () => <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%" viewBox="0 0 360 240" preserveAspectRatio="xMaxYMin slice"><Path d={CURVAS} stroke="#1D535E" strokeWidth={1.1} fill="none" /></Svg></View>;
/** Baja la pantalla tantos puntos. */
export const Correr = createContext<(dy: number) => void>(() => {});
/** Lo que el pie necesita saber de la pantalla: si ya se llegó abajo y cómo seguir bajando. */
export type Rollo = { /** Todo cabe en la pantalla: lo de arriba sigue a la vista. */ cabe: boolean; fin: boolean; bajar: () => void };
export function Pantalla({ children, titulo, salir, pie, fondo = C.hoja, cabeza, vista, banda, tinte, lugar }: { /** Hasta dónde había bajado, para volver ahí desde un tema. */ lugar?: { current: number }; /** Color del pie: verde o rojo cuando dice cómo le fue. */ tinte?: string; /** Franja oscura de lado a lado, para el resultado. */ banda?: ReactNode; children: ReactNode; titulo?: string; salir?: () => void; pie?: ReactNode | ((r: Rollo) => ReactNode); fondo?: string; cabeza?: ReactNode; vista?: string }) {
  const m = useSafeAreaInsets(), rollo = useRef<ScrollViewInstance>(null), [fin, setFin] = useState<boolean | null>(null), [sigue, setSigue] = useState(false), [cabe, setCabe] = useState(false), med = useRef({ y: 0, ve: 0, todo: 0, llego: false, desde: 0 }).current;
  const falta = useRef(lugar?.current ?? 0), vuelve = (todo: number) => { if (falta.current && med.ve && todo >= falta.current + med.ve - 60) { rollo.current?.scrollTo({ y: falta.current, animated: false }); falta.current = 0; } };
  // «Abajo» se queda solo si llegó bajando: si todo cabía y luego apareció un paso más, todavía falta leer.
  const mide = (x: Partial<typeof med>) => { Object.assign(med, x); if (!med.ve || !med.todo) return; const abajo = med.y + med.ve >= med.todo - 48; if (abajo && x.y !== undefined && Date.now() - med.desde > 400) med.llego = true;
    // Solo un contenido que crece quita el «ya leyó todo». El pie de «Practicar» es más alto que el de «Seguir leyendo»: si su propia altura contara, en cuatro lecciones los dos botones se turnaban sin parar.
    setFin((f) => med.llego || abajo || (!!f && x.todo === undefined)); setSigue(!abajo); setCabe(med.todo <= med.ve + 24); };
  // `vista`: 'fin' baja hasta las opciones cuando sale la explicación, que las tapaba en pantallas chicas o con letra grande; otro valor vuelve arriba.
  const acomodar = () => { if (vista === 'fin') rollo.current?.scrollToEnd({ animated: true }); };
  useEffect(() => { if (vista && vista !== 'fin') { med.llego = false; med.y = 0; med.desde = Date.now(); /* Se supone que todo cabe hasta medir lo nuevo: así el botón no parpadea en cada pregunta corta. */ setFin(true); const a = [80, 480].map((ms) => setTimeout(() => mide({ todo: med.todo }), ms)); /* La segunda vez, porque puede llegar tarde un aviso de dónde estaba la pantalla anterior y el botón de bajar no salía. */ rollo.current?.scrollTo({ y: 0, animated: false }); return () => a.forEach(clearTimeout); } if (vista === 'fin') acomodar(); }, [vista]);
  return <View style={{ flex: 1, backgroundColor: fondo }}>
    <View style={{ paddingTop: m.top + 8, paddingHorizontal: 12, paddingBottom: 6, minHeight: banda ? m.top + 14 : 0, marginBottom: banda ? -1 : 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: banda ? C.noche : undefined }}>
      {salir ? <Redondo d={cabeza ? I.x : I.atras} onPress={salir} nombre={tr(cabeza ? 'Salir' : 'Regresar')} testID="atras" color={banda ? C.nube : C.tinta} /> : null}
      <View style={{ flex: 1 }}>{cabeza ?? (titulo ? <T accessibilityRole="header" style={{ fontFamily: F.g, fontSize: 24, lineHeight: 29, color: banda ? C.nube : C.tinta }}>{titulo}</T> : null)}</View>
    </View>
    <ScrollView ref={rollo} scrollEventThrottle={48} onScroll={(x) => { const { y } = x.nativeEvent.contentOffset; if (lugar && !falta.current) lugar.current = y; mide({ y }); }} onContentSizeChange={(_, todo) => { mide({ todo }); vuelve(todo); }} onLayout={(x) => { /* La primera medida cuenta como contenido nuevo: si no, el texto largo de la primera pregunta se daba por leído. */ mide({ ve: x.nativeEvent.layout.height, ...(med.ve ? {} : { todo: med.todo }) }); acomodar(); vuelve(med.todo); }} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: banda ? 0 : 8, paddingBottom: 24, alignItems: 'center' }}>{banda ? <View style={{ alignSelf: 'stretch', marginHorizontal: -20, paddingHorizontal: 20, paddingBottom: 22, marginBottom: 6, backgroundColor: C.noche, alignItems: 'center', overflow: 'hidden' }}><Curvas /><Entra style={e.ancho}>{banda}</Entra></View> : null}<Correr.Provider value={(dy) => { setTimeout(() => rollo.current?.scrollTo({ y: med.y + dy, animated: true }), 60); }}><Entra style={e.ancho} ms={banda ? 320 : 200}>{children}</Entra></Correr.Provider></ScrollView>
    {pie ? <View style={{ backgroundColor: tinte, borderTopWidth: 1, borderColor: sigue ? C.linea : 'transparent', paddingHorizontal: 20, paddingTop: 12, paddingBottom: Math.max(m.bottom, 12) + 4, alignItems: 'center' }}><View style={[e.ancho, { gap: 8, opacity: typeof pie === 'function' && fin === null ? 0 : 1 }]}>{typeof pie === 'function' ? pie({ cabe, fin: !!fin, bajar: () => rollo.current?.scrollTo({ y: med.y + med.ve * 0.8, animated: true }) }) : pie}</View></View> : null}
  </View>;
}
export function Ficha({ texto, activa, onPress, testID, marca }: { /** Lleva un cheque o un más: parecía un botón para entrar y al tocarlo se quitaba. */ marca?: boolean; texto: string; activa: boolean; onPress: () => void; testID?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={texto} accessibilityState={{ selected: activa }} testID={testID} onPress={onPress} style={[e.ficha, marca && { flexDirection: 'row', alignItems: 'center', gap: 6 }, activa && { backgroundColor: C.tinta, borderColor: C.tinta }]}>
    {marca ? <View style={{ transform: [{ rotate: activa ? '0deg' : '45deg' }] }}><Icono d={activa ? I.si : I.x} color={activa ? C.nube : C.gris} tam={16} /></View> : null}<T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, color: activa ? C.nube : C.tinta }}>{texto}</T>
  </Pressable>;
}
export function Barra({ v, casi = 0, color = C.maiz, alto = 8 }: { v: number; /** Lo visto que todavía no se practicó bien: el mismo color, más claro. */ casi?: number; color?: string; alto?: number }) {
  return <View style={{ height: alto, borderRadius: alto, backgroundColor: C.linea, overflow: 'hidden' }}>{casi > v ? <View style={{ position: 'absolute', height: alto, borderRadius: alto, opacity: 0.4, width: `${Math.max(1.5, Math.min(100, casi * 100))}%`, backgroundColor: color }} /> : null}<View style={{ height: alto, borderRadius: alto, width: `${Math.max(v > 0 ? 1.5 : 0, Math.min(100, v * 100))}%`, backgroundColor: color }} /></View>;
}
/** En el navegador, el botón de regresar sacaba de la app a media práctica. Una entrada de más en el historial lo recibe, y aquí hace lo mismo que la flecha. */
const pila: { current: (() => void) | undefined }[] = [];
let oye = false;
const guardia = () => { try { if (!(history.state as { satis?: 1 } | null)?.satis) history.pushState({ satis: 1 }, ''); } catch { /* sin historial, la flecha de la pantalla sigue sirviendo */ } };
function atrasWeb(ref: { current: (() => void) | undefined }) {
  if (Platform.OS !== 'web') return;
  if (!oye) { oye = true; addEventListener('popstate', () => { const x = pila.at(-1); if (!x) return; if (!x.current) { history.back(); return; } guardia(); x.current(); }); }
  pila.push(ref); guardia();
  return () => { pila.splice(pila.indexOf(ref), 1); };
}
/** Sin `fn`, el botón de regresar sale de la app, como en cualquier primera pantalla. */
export function useAtras(fn?: () => void) {
  const ref = useRef(fn); ref.current = fn;
  useEffect(() => atrasWeb(ref), []);
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { ref.current?.(); return !!ref.current; }); return () => s.remove(); }, []);
}
export const e = StyleSheet.create({
  t: { fontFamily: F.t, fontSize: 18, lineHeight: 25, color: C.tinta },
  h: { fontFamily: F.g, fontSize: 32, lineHeight: 36 },
  boton: { minHeight: 58, borderRadius: 8, backgroundColor: C.maiz, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 9, alignSelf: 'stretch' },
  claro: { backgroundColor: C.nube, borderWidth: 1.5, borderColor: C.tinta, minHeight: 52 }, texto: { backgroundColor: 'transparent', minHeight: 46, paddingVertical: 4 },
  botonT: { fontFamily: F.g, fontSize: 24, lineHeight: 29, textAlign: 'center' },
  redondo: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  ancho: { width: '100%', maxWidth: 520 }, filas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ficha: { minHeight: 46, maxWidth: '100%', paddingVertical: 8, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 6, borderWidth: 1.5, borderColor: C.linea, backgroundColor: C.nube },
  /** Renglón con una línea fina abajo: listas y opciones, sin tarjetas. */
  renglon: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingVertical: 11, borderBottomWidth: 1, borderColor: C.linea },
});
