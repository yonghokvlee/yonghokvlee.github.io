import { Linking, View } from 'react-native';
import { tr } from '../idioma';
import { C, F, RUTAS } from '../tema';
import { Boton, Pantalla, T, Titulo } from '../ui';

export const PRIVACIDAD = 'https://yonghokvlee.github.io/puchica/store/privacidad.html';
const PASOS = [
  [RUTAS.impostor.nombre, 'Todos ven la misma palabra, menos el impostor. Cada quien dice una pista corta. Al final, señalen a quien creen que miente.'],
  [RUTAS.frente.nombre, 'Ponete el teléfono en la frente. Los demás te dan pistas sin decir la palabra. Incliná hacia abajo si le atinaste y hacia arriba si la pasás.'],
  [RUTAS.trivia.nombre, 'Diez preguntas de Guate, 20 segundos cada una. Compartí tu resultado y retá a la familia.'],
];
export function Ayuda({ salir, avisos, quitarAvisos }: { salir: () => void; avisos: boolean; quitarAvisos: () => void }) {
  return <Pantalla color={C.verde} titulo={tr('Cómo se juega')} salir={salir} pie={<Boton texto={tr('Entendido')} onPress={salir} testID="entendido" />}>
    {PASOS.map(([t, d]) => <T key={t} style={{ color: C.blanco, fontSize: 19, lineHeight: 27, marginTop: 18 }}><T style={{ fontFamily: F.fuerte, color: C.sol, fontSize: 22, lineHeight: 30 }}>{tr(t) + '\n'}</T>{tr(d)}</T>)}
    <Titulo>{tr('Tu información')}</Titulo>
    <T style={{ color: C.blanco, marginBottom: 14 }}>{tr('Funciona sin internet, sin cuenta y sin anuncios. Los nombres se quedan en este teléfono.')}</T>
    {avisos ? <View style={{ marginBottom: 10 }}><Boton tono="borde" texto={tr('Quitar avisos')} testID="quitar-avisos" onPress={quitarAvisos} /></View> : null}
    <Boton tono="borde" texto={tr('Ver política de privacidad')} testID="privacidad" onPress={() => { Linking.openURL(PRIVACIDAD).catch(() => {}); }} />
  </Pantalla>;
}
