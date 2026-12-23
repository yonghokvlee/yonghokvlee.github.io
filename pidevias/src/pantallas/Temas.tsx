import { Pressable, ScrollView, View } from 'react-native';
import type { Tema } from '../data/tipos.ts';
import type { Estado } from '../guardado.ts';
import { dominio, TEMAS } from '../motor.ts';
import { C } from '../tema.ts';
import { nomTema, tx } from '../textos.ts';
import { Barra, Icono, Tx } from '../ui/Base.tsx';
/** Cada tema es un tramo de calle: lo pintado de amarillo es lo que ya se domina. */
export function Temas({ e, hoy, alSalir, alEscoger }: { e: Estado; hoy: number; alSalir: () => void; alEscoger: (t: Tema) => void }) {
  const i = e.idioma, hay = Object.keys(e.mem).length > 0, n = TEMAS.map((t) => Math.round(100 * dominio(e.mem, t, e.lic, hoy))), flojo = n.indexOf(Math.min(...n));
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={tx(i, 'temas')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        {TEMAS.map((t, k) => (
          <Pressable key={t} testID={`tema-${t}`} accessibilityRole="button" onPress={() => alEscoger(t)} style={({ pressed }) => ({ paddingVertical: 13, borderBottomWidth: k < TEMAS.length - 1 ? 1 : 0, borderBottomColor: C.linea, opacity: pressed ? 0.55 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 }}><Tx t={17} p="m" style={{ flex: 1 }}>{nomTema(i, t)}</Tx>{hay && k === flojo && <Tx t={14} p="m" c={C.rojo}>{tx(i, 'flojo')}</Tx>}{hay ? <Tx t={18} p="g">{n[k]}</Tx> : <Icono n="chevron-right" s={20} c="#94A09A" />}</View>
            <View style={{ height: 14, borderRadius: 4, backgroundColor: C.asfalto, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 6 }}>{Array.from({ length: 12 }, (_, j) => <View key={j} style={{ flex: 1, height: 3, backgroundColor: hay && j < Math.round((n[k] / 100) * 12) ? C.ambar : 'rgba(255,255,255,.4)' }} />)}</View>
          </Pressable>
        ))}
      </ScrollView></View>
  );
}
