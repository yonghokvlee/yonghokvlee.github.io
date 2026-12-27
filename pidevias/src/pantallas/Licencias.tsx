import { ScrollView, View } from 'react-native';
import { LICENCIAS } from '../data/licencias.ts';
import type { Idioma } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Barra, Tx } from '../ui/Base.tsx';
/** Textos completos de las licencias, en su idioma original. */
export function Licencias({ idioma, alSalir }: { idioma: Idioma; alSalir: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={tx(idioma, 'licencias')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {LICENCIAS.map((g) => <View key={g.de[0][0]} style={{ marginBottom: 28 }}>
          {g.de.map(([n, a]) => <View key={n} style={{ marginBottom: 8 }}><Tx t={16} p="g">{n}</Tx>{!!a && <Tx t={14} c={C.gris}>{a}</Tx>}</View>)}
          <Tx t={14} c={C.gris} style={{ marginTop: 4 }}>{g.cuerpo}</Tx>
        </View>)}
      </ScrollView></View>
  );
}
