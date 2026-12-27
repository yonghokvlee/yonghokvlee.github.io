import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useAtras } from '../atras.ts';
import { SENALES, senal, type Clase } from '../data/senales.ts';
import type { Item } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { azar, itemsDe, nivel, revolver } from '../motor.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { useLeible } from '../voz.ts';
import { Escucha } from '../ui/Escucha.tsx';
import { Barra, Boton, Elige, Tx } from '../ui/Base.tsx';
import { Senal } from '../ui/Senal.tsx';
const CUANTAS = 15;
/** El grupo que se estaba viendo, para volver a él después de practicar. */
let ultimo: Clase = 'regla';
/** Todas las señales juntas, por lo que hacen: mandar, avisar o guiar. Al tocar una se ve grande con lo que pide. */
export function Senales({ e, w, hoy, alSalir, practicar, retoma }: { /** en qué pregunta quedó la práctica de ese grupo */ retoma: (c: Clase) => string | undefined; e: Estado; w: number; hoy: number; alSalir: () => void; practicar: (items: Item[], c: Clase) => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [c, setC] = useState<Clase>(ultimo), [ve, setVe] = useState<string | null>(null), lado = Math.floor((w - 40 - 20) / 3), s = ve ? senal(ve) : null;
  useAtras(!!ve, () => setVe(null)); useLeible(s ? [s.n.es, s.h.es] : []);
  // Primero las que no se saben; las del grupo que se está viendo.
  const van = () => { const x = revolver(itemsDe(e.lic, 'vertical').filter((y) => y.f === 'senal' && senal(y.senal).c === c), azar(Date.now())), sabe = (y: Item) => nivel(e.mem, y.id, hoy) === 'sabida'; return [...x.filter((y) => !sabe(y)), ...x.filter(sabe)].slice(0, CUANTAS); };
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('senales')} alSalir={() => { ultimo = 'regla'; alSalir(); }} />
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}><Elige<Clase> id="clase" v={c} ops={(['regla', 'peligro', 'info'] as const).map((k) => [k, t(`sen_${k}`)])} alElegir={(k) => { ultimo = k; setC(k); }} /></View>
      <ScrollView key={c} testID="senales" contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 18, paddingHorizontal: 20, paddingTop: 6, paddingBottom: 20 }}>
        {SENALES.filter((x) => x.c === c).map((x) => <Pressable key={x.id} testID={`senal-${x.id}`} accessibilityRole="button" onPress={() => setVe(x.id)} style={({ pressed }) => ({ width: lado, alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1 })}><Senal id={x.id} s={Math.min(92, lado - 6)} /><Tx t={14} p="m" centro style={{ lineHeight: 17.5 }}>{x.n.es}</Tx>{i !== 'es' && <Tx t={13} c={C.gris} centro style={{ lineHeight: 16, marginTop: -3 }}>{x.n[i]}</Tx>}</Pressable>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.linea }}><Boton id="practicar-senales" t={t('senPractica')} sub={retoma(c)} alTocar={() => practicar(van(), c)} /></View>
      <Modal visible={!!s} transparent animationType="fade" onRequestClose={() => setVe(null)}>
        <Pressable accessibilityLabel={t('cerrar')} onPress={() => setVe(null)} style={{ flex: 1, backgroundColor: 'rgba(16,24,20,.5)' }} />
        {s && <View testID="senal-grande" style={{ backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 22, paddingBottom: 14 }}>
          <View style={{ alignItems: 'center', marginBottom: 16 }}><Senal id={s.id} s={150} /></View>
          <View style={{ position: 'absolute', right: 10, top: 8 }}><Escucha i={i} /></View>
          <Tx t={23} p="g">{s.n.es}</Tx>{i !== 'es' && <Tx t={17} p="m" c={C.gris}>{s.n[i]}</Tx>}<Tx t={17.5} style={{ marginTop: 6, marginBottom: 16 }}>{s.h[i]}</Tx>
          <Boton id="cerrar-senal" t={t('cerrar')} alTocar={() => setVe(null)} />
        </View>}
      </Modal>
    </View>
  );
}
