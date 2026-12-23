import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { abrir, Boton, T } from './base';
import type { Plan } from './elegir';
import type { Idioma } from './logica';
import { verPremio } from './premio';
import { C, F } from './tema';
import { nombreDia, type Textos } from './textos';

/** Plan de siete días, a cambio de ver un anuncio. Todo lo demás de la app sigue abierto sin verlo. */
export function Semana({ dias, abierta, alAbrir, alElegir, i, t }: { dias: { fecha: string; plan: Plan }[]; abierta: boolean; alAbrir: () => void; alElegir: (f: string) => void; i: Idioma; t: Textos }) {
  const [espera, setEspera] = useState(false);
  if (dias.length < 3) return null;
  const pedir = async () => { setEspera(true); const si = await verPremio(); setEspera(false); if (si) alAbrir(); };
  const lineas = dias.map(({ fecha, plan: { evento: e, periodo: p } }) => `${nombreDia(fecha, i)} ${+fecha.slice(8)}: ${e.titulo[i]}, ${p.de}, ${e.lugar} (${e.zona})\n${e.fuente.url}`);
  return <View style={s.caja} testID="semana">
    <T role="heading" style={s.h}>{t.semana}</T>
    {abierta ? <>
      {dias.map(({ fecha, plan: { evento: e, periodo: p } }) => <Pressable key={fecha} testID={`semana-${fecha}`} accessibilityRole="button" onPress={() => alElegir(fecha)} style={s.fila}>
        <T style={s.dia}>{nombreDia(fecha, i)}</T>
        <View style={{ flex: 1 }}><T numberOfLines={2} style={{ fontFamily: F.medio }}>{e.titulo[i]}</T><T style={s.chico}>{p.de} · {e.zona}</T></View>
      </Pressable>)}
      <View style={{ flexDirection: 'row', marginTop: 8 }}><Boton fuerte testID="compartir-semana" texto={t.compartir} onPress={() => abrir(`https://wa.me/?text=${encodeURIComponent(`${t.semana}\n\n${lineas.join('\n\n')}\n\n${t.visto}`)}`)} /></View>
    </> : <>
      <T style={s.chico}>{t.semanaQue}</T>
      <View style={{ flexDirection: 'row', marginTop: 8 }}><Boton testID="ver-semana" texto={espera ? t.cargando : t.semanaVer} onPress={() => { if (!espera) pedir(); }} /></View>
    </>}
  </View>;
}
const s = StyleSheet.create({
  caja: { backgroundColor: C.blanco, borderRadius: 18, padding: 12, marginTop: 4, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 },
  fila: { flexDirection: 'row', gap: 10, minHeight: 48, alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 4 },
  dia: { width: 92, fontFamily: F.fuerte, color: C.azul, fontSize: 15 },
  chico: { fontSize: 14, lineHeight: 20, color: C.gris },
});
