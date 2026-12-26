import { Pressable, useWindowDimensions, View } from 'react-native';
import { abrir, type Vista } from './data/banco.ts';
import { MATERIAS } from './data/materias.ts';
import { tr } from './idioma.ts';
import { Entra } from './movimiento.tsx';
import { junta } from './texto.ts';
import { C, F } from './tema.ts';
import { e, I, Icono, T } from './ui.tsx';

export const LETRAS = ['A', 'B', 'C', 'D'];
export { abrir };
/** Una pregunta con cuatro óvalos, como la hoja de respuestas. `elegida` < 0: todavía no contesta. `muda`: no dice si acertó. */
export function Hoja({ p, elegida, onElegir, muda, sello, soloTema }: { /** Arriba ya dice de qué prueba es. */ soloTema?: boolean; p: Vista; elegida: number; onElegir: (i: number) => void; muda?: boolean; sello?: string }) {
  const listo = elegida >= 0 && !muda, larga = p.q.length > 95, { height } = useWindowDimensions(), apretada = listo && height < 700 && p.q.length + (p.l?.length ?? 0) + p.x.length > 90; // En pantalla chica y con mucho que leer, ya contestada quedan la correcta y la suya: así la pregunta y la explicación se ven juntas.
  return <Entra lado ms={170}>
    <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris }}>{sello ? `${sello} · ` : ''}{soloTema ? tr(MATERIAS[p.m].temas[p.t]) : `${tr(MATERIAS[p.m].nombre)}${muda ? '' : `: ${tr(MATERIAS[p.m].temas[p.t])}`}`}</T>
    {p.l ? <View style={{ marginTop: 10, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 18, lineHeight: 26 }}>{p.l}</T></View> : null}
    <T testID="pregunta" accessibilityRole="header" style={{ fontFamily: F.m, fontSize: larga || p.l ? 20 : 24, lineHeight: larga || p.l ? 27 : 31, marginTop: 8, marginBottom: 14 }}>{junta(p.q)}</T>
    <View style={{ borderTopWidth: 1, borderColor: C.linea, marginHorizontal: -20 }}>{p.op.map((o, i) => {
      const buena = listo && o === p.ok, mala = listo && i === elegida && o !== p.ok, puesta = i === elegida;
      if (apretada && !buena && !puesta) return null;
      return <Pressable key={o} testID={`op-${i}`} accessibilityRole="button" accessibilityLabel={`${LETRAS[i]}: ${o}${buena ? `. ${tr('Correcta')}` : mala ? `. ${tr('Incorrecta')}` : ''}`} accessibilityState={{ selected: puesta, disabled: listo }} disabled={listo} onPress={() => onElegir(i)}
        style={({ pressed }) => [e.renglon, { paddingHorizontal: 20, minHeight: 62 }, pressed && { backgroundColor: '#EEF3F3' }, puesta && muda && { backgroundColor: '#EEF3F3' }, buena && { backgroundColor: C.bienF }, mala && { backgroundColor: C.malF }]}>
        <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: buena ? C.bien : mala ? C.mal : puesta ? C.tinta : '#6F8286', backgroundColor: buena ? C.bien : mala ? C.mal : puesta ? C.tinta : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {buena || mala ? <Icono d={buena ? I.si : I.x} color={C.nube} tam={18} /> : <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 20, color: puesta ? C.nube : C.tinta }}>{LETRAS[i]}</T>}
        </View>
        <T style={{ flex: 1, fontSize: 19, lineHeight: 25 }}>{junta(o)}</T>
      </Pressable>;
    })}</View>
  </Entra>;
}
