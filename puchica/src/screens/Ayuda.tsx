import { useState } from 'react';
import { Linking, Pressable } from 'react-native';
import { esFacil, type Datos } from '../guardado';
import { IDIOMAS, tr } from '../idioma';
import { CALCOMANIAS, ganadas } from '../logic/calcomanias';
import { C, F } from '../tema';
import { Boleto, Boton, Pantalla, T } from '../ui';
import type { Destino } from './Inicio';

/** Las licencias se muestran como vienen, en inglés. El detalle está en LICENCIAS.md. */
const LICENCIAS = `GeoPattern: © 2014 Jason Long, Brandon Mills. MIT License.
react-native-confetti-cannon: © 2019 Vincent Catillon. MIT License.
block-puzzle-engine: © 2026 Göktuğ. MIT License.
Interface Sounds: Kenney (www.kenney.nl). CC0 1.0.
Bowlby One, Barlow, Noto Sans KR: SIL Open Font License 1.1.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
export const PRIVACIDAD = 'https://yonghokvlee.github.io/puchica/store/privacidad.html';
/** “Más”: lo que no es jugar. Las reglas no van aquí: cada juego trae las suyas. */
export function Ayuda({ datos, ir, salir, cambiarSonido, cambiarFacil, quitarAvisos }: { cambiarFacil: () => void; datos: Datos; ir: (d: Destino) => void; salir: () => void; cambiarSonido: () => void; quitarAvisos: () => void }) {
  const [creditos, setCreditos] = useState(false);
  const filas: [string, string, string, () => void][] = [
    ['calcomanias', tr('Calcomanías'), tr('{a} de {b}', { a: ganadas(datos).length, b: CALCOMANIAS.length }), () => ir('calcomanias')],
    ['sonido', tr('Sonido'), datos.sonido ? tr('Sí') : tr('No'), cambiarSonido],
    ['modo-facil', tr('Preguntas fáciles'), esFacil(datos) ? tr('Sí') : tr('No'), cambiarFacil],
    ['idioma', 'Idioma / Language / 언어', IDIOMAS[datos.idioma], () => ir('idioma')],
    ...(datos.avisos ? [['quitar-avisos', tr('Avisos de Chepe'), tr('Sí'), quitarAvisos] as [string, string, string, () => void]] : []),
  ];
  return <Pantalla color={C.vino} titulo={tr('Más')} salir={salir} pie={<Boton texto={tr('A jugar')} onPress={salir} testID="entendido" />}>
    <Boleto style={{ marginTop: 8 }}>{filas.map(([id, t, d, f]) => <Pressable key={id} testID={id} accessibilityRole="button" accessibilityLabel={`${t}. ${d}`} onPress={f}
      style={{ minHeight: 64, paddingHorizontal: 18, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <T style={{ flexShrink: 1, fontFamily: F.fuerte, fontSize: 19, lineHeight: 26 }}>{t}</T><T style={{ fontFamily: F.medio, fontSize: 18, lineHeight: 25 }}>{d}</T>
    </Pressable>)}</Boleto>
    <T style={{ color: C.blanco, marginTop: 22, marginBottom: 14 }}>{tr('Se juega sin internet y sin cuenta. Los nombres se quedan en este teléfono.')}</T>
    <Boton tono="borde" texto={tr('Política de privacidad')} testID="privacidad" onPress={() => { Linking.openURL(PRIVACIDAD).catch(() => {}); }} />
    {creditos ? <T testID="licencias" style={{ color: C.crema, fontSize: 16, lineHeight: 23, marginTop: 10 }}>{LICENCIAS}</T> : <Boton tono="borde" texto={tr('Créditos')} testID="creditos" onPress={() => setCreditos(true)} />}
  </Pantalla>;
}
