import { Linking, Pressable, View } from 'react-native';
import type { Datos } from '../guardado';
import { IDIOMAS, tr } from '../idioma';
import { CALCOMANIAS, ganadas } from '../logic/calcomanias';
import { C, F } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import type { Destino } from './Inicio';

export const PRIVACIDAD = 'https://yonghokvlee.github.io/puchica/store/privacidad.html';
/** “Más”: lo que no es jugar. Las reglas no van aquí: cada juego trae las suyas. */
export function Ayuda({ datos, ir, salir, cambiarSonido, quitarAvisos }: { datos: Datos; ir: (d: Destino) => void; salir: () => void; cambiarSonido: () => void; quitarAvisos: () => void }) {
  const filas: [string, string, string, () => void][] = [
    ['calcomanias', tr('Calcomanías'), tr('{a} de {b}', { a: ganadas(datos).length, b: CALCOMANIAS.length }), () => ir('calcomanias')],
    ['sonido', tr('Sonido'), datos.sonido ? tr('Sí') : tr('No'), cambiarSonido],
    ['idioma', 'Idioma / Language / 언어', IDIOMAS[datos.idioma], () => ir('idioma')],
    ...(datos.avisos ? [['quitar-avisos', tr('Avisos de Chepe'), tr('Sí'), quitarAvisos] as [string, string, string, () => void]] : []),
  ];
  return <Pantalla color={C.verde} titulo={tr('Más')} salir={salir} pie={<Boton texto={tr('A jugar')} onPress={salir} testID="entendido" />}>
    <View style={{ gap: 10, marginTop: 8 }}>{filas.map(([id, t, d, f]) => <Pressable key={id} testID={id} accessibilityRole="button" accessibilityLabel={`${t}. ${d}`} onPress={f}
      style={{ minHeight: 62, borderRadius: 14, backgroundColor: C.crema, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <T style={{ flexShrink: 1, fontFamily: F.fuerte, fontSize: 19, lineHeight: 26 }}>{t}</T><T style={{ fontFamily: F.medio, fontSize: 18, lineHeight: 25 }}>{d}</T>
    </Pressable>)}</View>
    <T style={{ color: C.blanco, marginTop: 22, marginBottom: 14 }}>{tr('Se juega sin internet y sin cuenta. Los nombres se quedan en este teléfono.')}</T>
    <Boton tono="borde" texto={tr('Ver política de privacidad')} testID="privacidad" onPress={() => { Linking.openURL(PRIVACIDAD).catch(() => {}); }} />
  </Pantalla>;
}
