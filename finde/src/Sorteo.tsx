import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Barrilete, Vuelo } from './Barrilete';
import { abrir, Boton, T } from './base';
import type { Plan } from './elegir';
import type { Idioma } from './logica';
import { C, dibujoDe, F } from './tema';
import type { Textos } from './textos';

/** «Que elija tu peque»: los tres planes de hoy convertidos en tres barriletes grandes. El que toque, ese es. */
export function Sorteo({ planes, visible, cerrar, fondo, i, t }: { fondo: string; planes: Plan[]; visible: boolean; cerrar: () => void; i: Idioma; t: Textos }) {
  const m = useSafeAreaInsets(), [toco, setToco] = useState<number | null>(null), plan = toco === null ? null : planes[toco];
  const salir = () => { setToco(null); cerrar(); };
  return <Modal visible={visible} animationType="slide" onRequestClose={salir}>
    <StatusBar style="light" />
    <View testID="sorteo" style={[s.todo, { backgroundColor: fondo, paddingTop: m.top + 12, paddingBottom: m.bottom + 12 }]}>
      <View style={{ alignItems: 'flex-end' }}><Boton claro testID="cerrar-sorteo" texto={t.cerrar} onPress={salir} /></View>
      {plan ? <View style={s.centro}>
        <View style={{ alignSelf: 'center' }}><Vuelo clave={plan.evento.id}><Barrilete semilla={plan.evento.id} cual={dibujoDe(plan.evento)} lado={280} evitar={fondo} /></Vuelo></View>
        <T role="heading" testID="salio" style={s.salio}>{plan.evento.titulo[i]}</T>
        <T style={s.linea}>{plan.evento.gancho?.[i]}</T>
        <T style={s.linea}>{plan.periodo.de ? `${plan.periodo.de}${plan.periodo.a ? ` ${t.a} ${plan.periodo.a}` : ''} · ` : ''}{plan.evento.lugar.split(',')[0]}</T>
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 20 }}>
          <Boton claro fuerte texto={plan.evento.instagram ? 'Instagram' : t.original} onPress={() => abrir(plan.evento.instagram ?? plan.evento.fuente.url)} />
          <Boton claro testID="otra-vez" texto={t.otraVez} onPress={() => setToco(null)} />
        </View>
      </View> : <View style={{ flex: 1 }}>
        <T role="heading" style={s.titulo}>{t.queElija}</T>
        <T style={[s.linea, { marginBottom: 16 }]}>{t.queElijaComo}</T>
        {planes.map((x, n) => <Pressable key={x.evento.id} testID={`carta-${n}`} accessibilityRole="button" accessibilityLabel={`${t.figura} ${n + 1}`} onPress={() => setToco(n)} style={({ pressed }) => [s.carta, { alignItems: (['flex-start', 'flex-end', 'center'] as const)[n] }, pressed && { opacity: 0.8 }]}>
          <Vuelo clave={`${visible}${n}`} corto><Barrilete semilla={x.evento.id} cual={dibujoDe(x.evento)} lado={174} evitar={fondo} /></Vuelo>
        </Pressable>)}
      </View>}
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  todo: { flex: 1, paddingHorizontal: 20 },
  titulo: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: C.blanco },
  linea: { color: C.blanco, fontSize: 16, lineHeight: 24 },
  carta: { flex: 1, minHeight: 120, maxHeight: 190, paddingHorizontal: 12, justifyContent: 'center' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'flex-start' },
  salio: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: C.blanco, marginTop: 20, marginBottom: 6 },
});
