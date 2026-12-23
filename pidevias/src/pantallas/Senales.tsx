import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SENALES, type Senal as S } from '../data/senales.ts';
import type { Idioma } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Barra, Boton, Tx } from '../ui/Base.tsx';
import { Senal } from '../ui/Senal.tsx';
export function Senales({ i, w, alSalir, practicar, contra }: { i: Idioma; w: number; alSalir: () => void; practicar: () => void; contra: () => void }) {
  const [ve, setVe] = useState<S | null>(null), lado = (w - 40 - 24) / 3;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Barra t={tx(i, 'senales')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: ve ? 230 : 30 }}>
        {(['regla', 'peligro', 'info'] as const).map((c) => <View key={c} style={{ marginBottom: 24 }}><Tx t={21} p="g">{tx(i, c)}</Tx><Tx t={15.5} c={C.gris} style={{ marginBottom: 14 }}>{tx(i, `${c}Sub`)}</Tx>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 18 }}>{SENALES.filter((s) => s.c === c).map((s) => <Pressable key={s.id} testID={`senal-${s.id}`} accessibilityRole="button" onPress={() => setVe(s)} style={{ width: lado, alignItems: 'center', gap: 6 }}><Senal id={s.id} s={Math.min(92, lado - 6)} /><Tx t={13.5} centro p={ve?.id === s.id ? 'g' : 'n'} style={{ lineHeight: 17 }}>{s.n[i]}</Tx></Pressable>)}</View></View>)}
      </ScrollView>
      {ve ? <Pressable testID="senal-abierta" onPress={() => setVe(null)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopWidth: 5, borderTopColor: C.verde, padding: 20, flexDirection: 'row', gap: 18, alignItems: 'center' }}><Senal id={ve.id} s={112} /><View style={{ flex: 1 }}><Tx t={21} p="g">{ve.n.es}</Tx>{i !== 'es' && <Tx t={15.5} c={C.gris}>{ve.n[i]}</Tx>}<Tx t={16} style={{ marginTop: 5 }}>{ve.h[i]}</Tx></View></Pressable>
        : <View style={{ paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea, flexDirection: 'row', gap: 10 }}><View style={{ flex: 1 }}><Boton id="practicar" t={tx(i, 'practicar')} alTocar={practicar} /></View><View style={{ flex: 1.35 }}><Boton id="ir-contra" tono="claro" icono="clock" t={tx(i, 'contra')} alTocar={contra} /></View></View>}
    </View>
  );
}
