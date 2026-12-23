import { Linking, View } from 'react-native';
import { tr } from '../idioma';
import { C, F, RUTAS } from '../tema';
import { Boton, Pantalla, Pasos, T, Titulo } from '../ui';

export const PRIVACIDAD = 'https://yonghokvlee.github.io/puchica/store/privacidad.html';
export function Ayuda({ salir, avisos, quitarAvisos }: { salir: () => void; avisos: boolean; quitarAvisos: () => void }) {
  return <Pantalla color={C.verde} titulo={tr('Cómo se juega')} salir={salir} pie={<Boton texto={tr('Entendido')} onPress={salir} testID="entendido" />}>
    {(['parrilla', 'impostor', 'frente', 'trivia'] as const).map((j) => <View key={j}><T accessibilityRole="header" style={{ fontFamily: F.fuerte, color: C.sol, fontSize: 22, lineHeight: 30, marginTop: 18, marginBottom: 6 }}>{tr(RUTAS[j].nombre)}</T><Pasos juego={j} /></View>)}
    <Titulo>{tr('Tu información')}</Titulo>
    <T style={{ color: C.blanco, marginBottom: 14 }}>{tr('Se juega sin internet y sin cuenta. Los nombres se quedan en este teléfono. Los anuncios salen solo después de un resultado.')}</T>
    {avisos ? <View style={{ marginBottom: 10 }}><Boton tono="borde" texto={tr('Quitar avisos')} testID="quitar-avisos" onPress={quitarAvisos} /></View> : null}
    <Boton tono="borde" texto={tr('Ver política de privacidad')} testID="privacidad" onPress={() => { Linking.openURL(PRIVACIDAD).catch(() => {}); }} />
  </Pantalla>;
}
