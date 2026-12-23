import { Pressable } from 'react-native';
import { IDIOMAS, type Idioma } from '../idioma';
import { C } from '../tema';
import { Boleto, e, Pantalla, T } from '../ui';

/** Cada nombre va en su propio idioma, para que lo encuentre quien no lee el que está puesto. */
export function Idiomas({ idioma, elegir, salir }: { idioma: Idioma; elegir: (i: Idioma) => void; salir: () => void }) {
  return <Pantalla color={C.vino} salir={salir} centrado>
    <Boleto>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Pressable key={i} testID={`idioma-${i}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[i]} accessibilityState={{ selected: i === idioma }} onPress={() => elegir(i)}
      style={[e.boton, { minHeight: 68, borderRadius: 0, backgroundColor: i === idioma ? C.sol : C.crema }]}><T style={e.botonT}>{`${IDIOMAS[i]}`}</T></Pressable>)}</Boleto>
  </Pantalla>;
}
