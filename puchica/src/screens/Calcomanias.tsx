import { View } from 'react-native';
import { Calco } from '../Calco';
import type { Datos } from '../guardado';
import { CALCOMANIAS } from '../logic/calcomanias';
import { C, F } from '../tema';
import { Boton, Pantalla, T } from '../ui';

export function Calcomanias({ datos, salir }: { datos: Datos; salir: () => void }) {
  const n = CALCOMANIAS.filter((c) => c.ya(datos)).length;
  return <Pantalla color={C.azul} titulo="Calcomanías" salir={salir} pie={<Boton texto="A jugar" testID="a-jugar" onPress={salir} />}>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 8, marginBottom: 14 }}>{n === CALCOMANIAS.length ? '¡La camioneta más adornada de Guate!' : `Tenés ${n} de ${CALCOMANIAS.length} para tu camioneta`}</T>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 }}>
      {CALCOMANIAS.map((c) => { const ya = c.ya(datos); return <View key={c.id} testID={ya ? 'calco-si' : 'calco-no'} style={{ width: '33.33%', alignItems: 'center', paddingHorizontal: 4 }}>
        <Calco id={c.id} lado={84} ganada={ya} />
        <T style={{ color: ya ? C.sol : C.blanco, fontFamily: F.fuerte, fontSize: 16, lineHeight: 21, textAlign: 'center', marginTop: 5 }}>{c.nombre}</T>
        <T style={{ color: C.blanco, fontSize: 15, lineHeight: 19, textAlign: 'center' }}>{c.como}</T>
      </View>; })}
    </View>
  </Pantalla>;
}
