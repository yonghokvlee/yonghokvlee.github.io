import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Flecha, T } from './base';
import type { Adivinas, Prefs } from './datos';
import { frescura, marcador, q, suele, type Datos, type Rumbo } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Cómo le fue a la persona, arriba de todo la primera vez que entra después del informe. */
export function Resultados({ t, adivinas }: { t: Textos; adivinas: Adivinas }) {
  const { lista, ver } = adivinas, [nuevas] = useState(() => lista.filter((x) => x.fue && !x.vista)), m = marcador(lista);
  useEffect(() => { ver(); }, []); // solo al entrar
  return nuevas.length ? <View style={{ paddingHorizontal: M, paddingVertical: 12, gap: 8 }}>
    {nuevas.slice(0, 3).map((x) => { const bien = x.va === x.fue; return <View key={x.base + x.comb} testID="resultado" style={[s.resultado, { backgroundColor: bien ? C.bajo : C.noche }]}>
      <T style={s.grito}>{bien ? t.acertaste : t.fallaste}</T><T style={{ color: C.blanco }}>{t.paso(t.comb[x.comb], x.fue!, q(x.cambio!))}{bien && m.seguidas > 1 ? `. ${t.seguidas(m.seguidas)}` : ''}</T>
    </View>; })}
  </View> : null;
}
const RUMBOS: Rumbo[] = ['sube', 'igual', 'baja'];
/** Lo que dice el historial sobre la próxima semana, y un juego sin dinero: adivinar para dónde va el precio y ver si se le gana al historial. */
export function Proxima({ d, p, t, adivinas }: { d: Datos; p: Prefs; t: Textos; adivinas: Adivinas }) {
  const { lista, base } = adivinas, h = suele(d, p.comb), m = marcador(lista), mia = lista.find((x) => !x.fue && x.base === base && x.comb === p.comb);
  if (frescura(d, Date.now()).estado === 'viejo') return null;
  return <View testID="proxima" style={s.todo}>
    <T accessibilityRole="header" style={s.titulo}>{t.proxima}</T>
    {h ? <><T testID="pista">{t.suele(h.va, h.de10, h.veces, h.vino)}</T>
      <View accessible={false} aria-hidden style={s.diez}>{Array.from({ length: 10 }, (_, i) => <View key={i} style={{ opacity: i < h.de10 ? 1 : 0.22 }}><Flecha sube={h.va === 'sube'} color={h.va === 'sube' ? C.alto : C.bajo} /></View>)}</View>
      {h.de10 >= 6 && <T style={{ fontFamily: F.fuerte }}>{h.va === 'sube' ? t.noEsperar : t.esperar}</T>}<T style={s.gris}>{t.noSeguro}</T></> : <T testID="pista">{t.sinPista}</T>}
    <T accessibilityRole="header" style={[s.titulo, { fontSize: 21, marginTop: 10 }]}>{t.adivina}</T>
    <View style={s.fila}>{RUMBOS.map((k) => { const si = mia?.va === k; return <Pressable key={k} testID={`adivina-${k}`} accessibilityRole="button" accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => adivinas.elegir({ comb: p.comb, va: k, app: h?.va ?? null })} style={({ pressed }) => [s.boton, si && { backgroundColor: C.ambar }, pressed && { opacity: 0.7 }]}>
      {k === 'igual' ? <View style={s.raya} /> : <Flecha sube={k === 'sube'} color={C.tinta} />}<T style={{ fontFamily: F.fuerte, textAlign: 'center' }}>{t.rumbos[k]}</T>
    </Pressable>; })}</View>
    <T testID="adivina-estado" accessibilityLiveRegion="polite" style={s.gris}>{mia ? `${t.elegiste(t.rumbos[mia.va])} ${t.cambiaAun}` : t.promCapital}</T>
    {m.total > 0 && <View testID="marcador" style={s.marcador}>
      <View style={{ flex: 1 }}><T style={s.gris}>{t.marcaVos}</T><T style={s.puntos}>{t.deTotal(m.bien, m.total)}</T></View>
      {m.appTotal > 0 && <View style={{ flex: 1 }}><T style={s.gris}>{t.marcaApp}</T><T style={s.puntos}>{t.deTotal(m.app, m.appTotal)}</T></View>}
    </View>}
  </View>;
}
const s = StyleSheet.create({
  todo: { paddingHorizontal: M, paddingVertical: 16, gap: 8, borderBottomWidth: 1, borderColor: C.linea },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
  resultado: { borderRadius: 3, paddingHorizontal: 16, paddingVertical: 12 },
  grito: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, color: C.blanco },
  diez: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  fila: { flexDirection: 'row', gap: 10 },
  boton: { flex: 1, minHeight: 72, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 6 },
  raya: { width: 22, height: 5, marginVertical: 6, backgroundColor: C.tinta },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris },
  marcador: { flexDirection: 'row', borderTopWidth: 1, borderColor: C.linea, paddingTop: 10, marginTop: 4 },
  puntos: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30 },
});
