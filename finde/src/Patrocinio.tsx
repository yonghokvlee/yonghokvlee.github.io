import { StyleSheet, View } from 'react-native';
import { Anuncio } from './Anuncio';
import { abrir, Boton, T } from './base';
import type { Idioma, Patrocinio } from './logica';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Un espacio publicitario: primero un negocio local; si no hay, AdMob. Nunca entra en los tres planes elegidos. */
export function Espacio({ p, i, t, lugar }: { p?: Patrocinio; i: Idioma; t: Textos; lugar: string }) {
  if (!p) return <Anuncio t={t} />;
  return <View testID={`anuncio-${lugar}`} style={sA.caja}>
    <T style={sA.marca}>{t.anuncio}</T>
    <T numberOfLines={2} style={sA.titulo}>{p.titulo[i]}</T>
    <T numberOfLines={2} style={sA.texto}>{p.negocio}. {p.texto[i]}</T>
    <View style={{ flexDirection: 'row', marginTop: 7 }}><Boton texto={t.verAnuncio} etiqueta={`${t.verAnuncio}: ${p.negocio}`} onPress={() => abrir(p.url)} /></View>
  </View>;
}
/** Borde y fondo distintos a los de un plan, para que nadie lo confunda con una recomendación. */
export const sA = StyleSheet.create({
  caja: { borderRadius: 18, borderWidth: 1.5, borderColor: '#AEB9D3', borderStyle: 'dashed', padding: 10, marginBottom: 8 },
  marca: { alignSelf: 'flex-start', backgroundColor: C.tinta, color: C.blanco, borderRadius: 6, overflow: 'hidden', paddingHorizontal: 7, fontSize: 13, lineHeight: 20, fontFamily: F.medio },
  titulo: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 22, marginTop: 4 },
  texto: { fontSize: 14, lineHeight: 19, color: C.gris },
});
