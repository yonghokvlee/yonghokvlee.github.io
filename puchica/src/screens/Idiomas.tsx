import { Pressable, View } from 'react-native';
import { IDIOMAS, type Idioma } from '../idioma';
import { C } from '../tema';
import { e, Pantalla, T } from '../ui';

/** Cada nombre va en su propio idioma, para que lo encuentre quien no lee el que está puesto. */
export function Idiomas({ idioma, elegir, salir }: { idioma: Idioma; elegir: (i: Idioma) => void; salir: () => void }) {
  return <Pantalla color={C.azul} salir={salir} centrado>
    <View style={{ gap: 12 }}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Pressable key={i} testID={`idioma-${i}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[i]} accessibilityState={{ selected: i === idioma }} onPress={() => elegir(i)}
      style={[e.boton, { backgroundColor: C.crema, borderWidth: 4, borderColor: i === idioma ? C.sol : C.crema }]}><T style={e.botonT}>{`${IDIOMAS[i]}${i === idioma ? '  ✓' : ''}`}</T></Pressable>)}</View>
  </Pantalla>;
}
