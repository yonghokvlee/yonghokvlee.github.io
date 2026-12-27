import { ScrollView, View } from 'react-native';
import { CORREO, PRIVACIDAD } from '../data/privacidad.ts';
import type { Idioma } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Barra, Tx } from '../ui/Base.tsx';
export function Privacidad({ idioma, alSalir }: { idioma: Idioma; alSalir: () => void }) {
  const p = PRIVACIDAD[idioma], partes = CORREO ? [...p.partes, [p.contacto, CORREO]] : p.partes;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={tx(idioma, 'privacidad')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Tx t={15} c={C.gris}>{p.fecha}</Tx>
        {partes.map(([a, b]) => <View key={a} style={{ marginTop: 20 }}><Tx t={18} p="g">{a}</Tx><Tx t={16} style={{ marginTop: 3 }}>{b}</Tx></View>)}
      </ScrollView></View>
  );
}
