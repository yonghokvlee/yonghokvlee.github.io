import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Barrilete, Vuelo } from './Barrilete';
import { abrir, Boton, T } from './base';
import type { Plan } from './elegir';
import type { Idioma } from './logica';
import { C, dibujoDe, F } from './tema';
import type { Textos } from './textos';

/** «Que elija tu peque»: los tres planes de hoy convertidos en tres barriletes grandes. El que toque, ese es. */
export function Sorteo({ planes, sorpresa, visible, cerrar, fondo, i, t }: { fondo: string; /** Un cuarto barrilete, cerrado: un lugar que no ha salido estos días. */ sorpresa: Plan | null; planes: Plan[]; visible: boolean; cerrar: () => void; i: Idioma; t: Textos }) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions(), lado = Math.min(174, (width - 60) / 2, (height - 220) / 3), [toco, setToco] = useState<number | null>(null), cartas = sorpresa ? [...planes, sorpresa] : planes, plan = toco === null ? null : cartas[toco];
  const salir = () => { setToco(null); cerrar(); };
  return <Modal visible={visible} animationType="slide" onRequestClose={salir}>
    <StatusBar style="light" />
    <View testID="sorteo" style={[s.todo, { backgroundColor: fondo, paddingTop: m.top + 12, paddingBottom: m.bottom + 12 }]}>
      <View style={{ alignItems: 'flex-end' }}><Boton claro testID="cerrar-sorteo" texto={t.cerrar} onPress={salir} /></View>
      {plan ? <View style={s.centro}>
        <View style={{ alignSelf: 'center' }}><Vuelo clave={plan.evento.id}><Barrilete semilla={plan.evento.id} cual={dibujoDe(plan.evento)} lado={Math.min(280, height * 0.38)} evitar={fondo} /></Vuelo></View>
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
        <View style={s.cartas}>{cartas.map((x, n) => { const tapada = x === sorpresa; return <Pressable key={x.evento.id} testID={`carta-${n}`} accessibilityRole="button" accessibilityLabel={tapada ? t.sorpresa : `${t.figura} ${n + 1}`} onPress={() => setToco(n)} style={({ pressed }) => [s.carta, cartas.length > 3 ? { width: '50%', height: '40%' } : { width: '100%', height: '32%', alignItems: (['flex-start', 'flex-end', 'center'] as const)[n] }, pressed && { opacity: 0.8 }]}>
          <Vuelo clave={`${visible}${n}`} corto><Barrilete semilla={tapada ? `sorpresa${x.evento.id}` : x.evento.id} cual={tapada ? undefined : dibujoDe(x.evento)} lado={lado} evitar={fondo} /></Vuelo>
          {cartas.length > 3 ? <T style={s.linea}>{tapada ? t.sorpresa : ' '}</T> : null}
        </Pressable>; })}</View>
      </View>}
    </View>
  </Modal>;
}
const s = StyleSheet.create({
  todo: { flex: 1, paddingHorizontal: 20 },
  titulo: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: C.blanco },
  linea: { color: C.blanco, fontSize: 16, lineHeight: 24 },
  cartas: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center' },
  carta: { alignItems: 'center', justifyContent: 'center' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'flex-start' },
  salio: { fontFamily: F.fuerte, fontSize: 32, lineHeight: 36, letterSpacing: -0.7, color: C.blanco, marginTop: 20, marginBottom: 6 },
});
