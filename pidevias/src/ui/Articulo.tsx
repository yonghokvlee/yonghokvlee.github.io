import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { ARTICULOS } from '../data/articulos.ts';
import type { Idioma, Item } from '../data/tipos.ts';
import { calmar } from '../calma.ts';
import { useAtras } from '../atras.ts';
import { clave, partir } from '../motor.ts';
import { C } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { Boton, Tx } from './Base.tsx';
import { correcta, porque } from './Pregunta.tsx';
/** De dónde sale la respuesta. Al tocarlo se lee el artículo tal como está en el Reglamento, con la parte que contesta la pregunta resaltada. */
export function Articulo({ it, i, c = C.gris, mas = '' }: { it: Item; i: Idioma; c?: string; mas?: string }) {
  const [ve, setVe] = useState(false), rollo = useRef<ComponentRef<typeof ScrollView>>(null), texto = ARTICULOS[it.a], nombre = fuente(i, it.a);
  useAtras(ve, () => setVe(false));
  if (!texto) return <Tx t={13.5} c={c} style={{ marginTop: 5 }}>{nombre + mas}</Tx>;
  const partes = partir(texto), una = clave(partes, `${correcta(it, 'es')} ${porque(it, 'es')}`, it.id);
  return (<>
    <Pressable testID="articulo" accessibilityRole="button" accessibilityHint={tx(i, 'leeLey')} onPress={() => setVe(true)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}><Tx t={14.5} c={c}><Tx t={14.5} p="m" c={c} style={{ textDecorationLine: 'underline' }}>{nombre}</Tx>{mas}</Tx></Pressable>
    <Modal visible={ve} transparent animationType="slide" onRequestClose={() => setVe(false)}>
      <Pressable accessibilityLabel={tx(i, 'cerrar')} onPress={() => { calmar(500); setVe(false); }} style={{ flex: 1, backgroundColor: 'rgba(16,24,20,.5)' }} />
      <View style={{ maxHeight: '72%', backgroundColor: '#fff', borderTopWidth: 5, borderTopColor: C.verde, paddingTop: 16, paddingBottom: 14 }}>
        <Tx t={21} p="g" style={{ paddingHorizontal: 20 }}>{nombre}</Tx><Tx t={14} c={C.gris} style={{ paddingHorizontal: 20, marginTop: 2, marginBottom: 8 }}>{tx(i, 'leyTal')}</Tx>
        <ScrollView ref={rollo} testID="ley" style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}>{partes.map((x, k) => <Tx key={k} onLayout={k === una ? (ev) => rollo.current?.scrollTo({ y: Math.max(0, ev.nativeEvent.layout.y - 70), animated: false }) : undefined} t={16.5} p={k === una ? 'm' : 'n'} style={[{ lineHeight: 24, paddingVertical: 4 }, k === una && { backgroundColor: '#FFE9A8', marginHorizontal: -8, paddingHorizontal: 8 }]}>{x}</Tx>)}</ScrollView>
        <View style={{ paddingHorizontal: 20, paddingTop: 8 }}><Boton id="cerrar-ley" t={tx(i, 'cerrar')} alTocar={() => { calmar(500); setVe(false); }} /></View>
      </View>
    </Modal>
  </>);
}
