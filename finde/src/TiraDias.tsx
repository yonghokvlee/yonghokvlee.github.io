import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { T } from './base';
import { diasEntre, sumar, type Idioma } from './logica';
import { inicial } from './Tarjeta';
import { C, F } from './tema';
import { fechaCorta, nombreDia, type Textos } from './textos';
const TODO = 54;
/** Diez días para tocar. El elegido siempre queda a la vista. Con `todos` se puede quitar el día. */
export function TiraDias({ id, hoy, elegido, todos, alElegir, i, t }: { id: string; hoy: string; elegido: string | null; todos?: () => void; alElegir: (f: string) => void; i: Idioma; t: Textos }) {
  const tira = useRef<ComponentRef<typeof ScrollView>>(null), { width } = useWindowDimensions(), ve = Math.min(width - 32, 728) - (todos ? TODO + 8 : 0),
    // El último día a la vista sale cortado a la mitad: así se nota que hay más a un lado.
    PASO = Math.min(76, ve / (Math.round(ve / 50 - 0.5) + 0.5));
  useEffect(() => { tira.current?.scrollTo({ x: elegido ? Math.max(0, diasEntre(hoy, elegido) * PASO - (width - (todos ? TODO + 8 : 0)) / 2 + 40) : 0, animated: false }); }, [elegido, hoy, width]);
  const dias = <ScrollView ref={tira} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias} style={todos && { flex: 1 }}>
    {Array.from({ length: 10 }, (_, n) => sumar(hoy, n)).map((f, n) => { const si = f === elegido; return <Pressable key={f} testID={`${id}-${f}`} accessibilityRole="button" accessibilityLabel={`${nombreDia(f, i)}, ${fechaCorta(f, i)}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => alElegir(f)} style={[s.dia, { width: PASO - 4 }, si && s.si]}>
      <T style={[s.diaT, si && { color: C.blanco }]}>{n === 0 ? t.hoy : inicial(f, i)}</T><T style={[s.diaN, si && { color: C.blanco }]}>{+f.slice(8)}</T>
    </Pressable>; })}
  </ScrollView>;
  if (!todos) return dias;
  // «Todo» no se va con los días: así siempre se puede regresar a la lista completa.
  return <View style={{ flexDirection: 'row', gap: 8 }}><Pressable testID={`${id}-todos`} accessibilityRole="button" accessibilityState={{ selected: !elegido }} aria-pressed={!elegido} onPress={todos} style={[s.dia, { width: TODO, backgroundColor: C.hoja }, !elegido && s.si]}><T style={[{ fontFamily: F.medio, fontSize: 15 }, !elegido && { color: C.blanco }]}>{t.todosDias}</T></Pressable>{dias}</View>;
}
const s = StyleSheet.create({
  dias: { gap: 4, paddingBottom: 8 },
  dia: { height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  si: { backgroundColor: C.verde },
  diaT: { fontSize: 14, lineHeight: 18, color: C.gris },
  diaN: { fontSize: 18, lineHeight: 23, fontFamily: F.medio },
});
