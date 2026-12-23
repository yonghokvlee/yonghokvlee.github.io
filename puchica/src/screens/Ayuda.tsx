import { Linking } from 'react-native';
import { C, F, RUTAS } from '../tema';
import { Boton, Pantalla, T, Titulo } from '../ui';

export const PRIVACIDAD = 'https://yonghokvlee.github.io/puchica/store/privacidad.html';
const PASOS = [
  [RUTAS.impostor.nombre, 'Todos ven la misma palabra, menos el impostor. Cada quien dice una pista corta. Al final, señalen a quien creen que miente.'],
  [RUTAS.frente.nombre, 'Ponete el teléfono en la frente. Los demás te dan pistas sin decir la palabra. Incliná hacia abajo si le atinaste y hacia arriba si la pasás.'],
  [RUTAS.trivia.nombre, 'Diez preguntas de Guate, 20 segundos cada una. Compartí tu resultado y retá a la familia.'],
];
export function Ayuda({ salir }: { salir: () => void }) {
  return <Pantalla color={C.verde} titulo="Cómo se juega" salir={salir} pie={<Boton texto="Entendido" onPress={salir} testID="entendido" />}>
    {PASOS.map(([t, d]) => <T key={t} style={{ color: C.blanco, fontSize: 19, lineHeight: 27, marginTop: 18 }}><T style={{ fontFamily: F.fuerte, color: C.sol, fontSize: 22, lineHeight: 30 }}>{t + '\n'}</T>{d}</T>)}
    <Titulo>Tu información</Titulo>
    <T style={{ color: C.blanco, marginBottom: 14 }}>Funciona sin internet, sin cuenta y sin anuncios. Los nombres se quedan en este teléfono.</T>
    <Boton tono="borde" texto="Ver política de privacidad" testID="privacidad" onPress={() => { Linking.openURL(PRIVACIDAD).catch(() => {}); }} />
  </Pantalla>;
}
