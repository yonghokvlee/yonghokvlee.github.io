import { StyleSheet, View } from 'react-native';
import { abrir, Boton, T } from './base';
import type { Idioma, Patrocinio } from './logica';
import { C, F } from './tema';
import type { Textos } from './textos';

/** Un espacio publicitario. Apagado al lanzar: solo aparece si la agenda trae `anuncios`. Nunca entra en los tres planes elegidos. */
export function Espacio({ p, i, t, lugar }: { p?: Patrocinio; i: Idioma; t: Textos; lugar: string }) {
  if (!p) return null;
  return <View testID={`anuncio-${lugar}`} style={sA.caja}>
    <T style={sA.marca}>{t.anuncio}</T>
    <T numberOfLines={2} style={sA.titulo}>{p.titulo[i]}</T>
    <T numberOfLines={2} style={sA.texto}>{p.negocio}. {p.texto[i]}</T>
    <View style={{ flexDirection: 'row', marginTop: 7 }}><Boton texto={t.verAnuncio} etiqueta={`${t.verAnuncio}: ${p.negocio}`} onPress={() => abrir(p.url)} /></View>
  </View>;
}
/** Borde y fondo distintos a los de un plan, para que nadie lo confunda con una recomendación. */
export const sA = StyleSheet.create({
  caja: { backgroundColor: C.niebla, borderRadius: 4, padding: 14, marginTop: 14, marginBottom: 8 },
  marca: { fontSize: 13, lineHeight: 18, color: C.gris },
  titulo: { fontFamily: F.fuerte, fontSize: 17, lineHeight: 22, marginTop: 4 },
  texto: { fontSize: 14, lineHeight: 19, color: C.gris },
});
