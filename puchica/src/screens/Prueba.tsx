import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Cambiar, Datos } from '../guardado';
import { IDIOMAS, tr, type Idioma } from '../idioma';
import { Paisaje } from '../Paisaje';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, T } from '../ui';
import type { Destino } from './Inicio';

/** Primera vez que se abre la app: la portada y, con un toque, el primer nivel. Se aprende jugando; lo demás está en el inicio. */
export function Prueba({ datos, cambiar, ir }: { datos: Datos; cambiar: Cambiar; ir: (d: Destino | 'inicio') => void }) {
  const [sale, setSale] = useState(false);
  const { width, height } = useWindowDimensions(), m = useSafeAreaInsets();
  const jugar = () => { cambiar({ probado: true }); ir('subir'); };
  // El idioma del teléfono ya viene puesto; quien quiera otro lo cambia aquí mismo.
  const idiomas = <View style={{ flexDirection: 'row', justifyContent: 'center' }}>{(Object.keys(IDIOMAS) as Idioma[]).map((k) => <Pressable key={k} testID={`idioma-${k}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[k]} accessibilityState={{ selected: k === datos.idioma }} onPress={() => cambiar({ idioma: k })}
    style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 }}><T style={{ fontFamily: F.medio, color: k === datos.idioma ? C.sol : C.crema }}>{IDIOMAS[k]}</T></Pressable>)}</View>;
  // La portada: qué es, y un solo botón. La camioneta arranca y ya estás jugando.
  return <View testID="portada" style={{ flex: 1, backgroundColor: C.vino }}>
    <View style={{ flex: 1, backgroundColor: C.sol, paddingTop: m.top + height * 0.05, alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ alignItems: 'center', paddingHorizontal: 20 }}>
        <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: Math.min(76, width * 0.165), lineHeight: Math.min(98, width * 0.215), color: C.vino }}>¡Púchica!</T>
        <T style={{ fontFamily: F.fuerte, fontSize: 20, lineHeight: 28, textAlign: 'center' }}>{tr('Que nadie se quede sin camioneta')}</T>
      </View>
      <Paisaje ancho={width} alto={Math.min(height * 0.56, 560)} grande dice={tr('Subite, que ya nos vamos')} seVa={sale ? jugar : undefined} />
    </View>
    <View style={{ alignSelf: 'center', width: Math.min(width - 40, 460), paddingTop: 14, paddingBottom: Math.max(m.bottom, 8) + 4, gap: 4 }}>
      <Boton texto={tr('Jugar')} testID="subirse" onPress={() => { sonar('bocina'); setSale(true); }} />
      {idiomas}
    </View>
  </View>;
}
