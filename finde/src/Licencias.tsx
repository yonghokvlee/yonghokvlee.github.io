import { FlatList, View } from 'react-native';
import { Boton, T } from './base';
import licencias from './licencias.json';
import { C, F } from './tema';
import type { Textos } from './textos';
/** El texto completo de cada licencia, dentro de la app y sin internet. Se genera con scripts/licencias.mjs. */
export function Licencias({ volver, t }: { volver: () => void; t: Textos }) {
  return <View testID="lista-licencias" style={{ flexShrink: 1 }}>
    <T role="heading" style={{ fontFamily: F.fuerte, fontSize: 20, marginBottom: 8 }}>{t.licencias}</T>
    <FlatList data={licencias} keyExtractor={(x) => x.de[0] + x.texto.length} initialNumToRender={3} renderItem={({ item }) => <View style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}>
      <T style={{ fontFamily: F.medio, marginBottom: 6 }}>{item.de.join(', ')}</T><T style={{ fontSize: 14, lineHeight: 20, color: C.gris }}>{item.texto}</T>
    </View>} />
    <Boton testID="volver-licencias" fuerte texto={t.volver} onPress={volver} />
  </View>;
}
