import { Pressable, View } from 'react-native';
import { abrir, type Vista } from './data/banco.ts';
import { MATERIAS } from './data/materias.ts';
import { tr } from './idioma.ts';
import { C, F } from './tema.ts';
import { e, I, Icono, T } from './ui.tsx';

export const LETRAS = ['A', 'B', 'C', 'D'];
export { abrir };
/** Una pregunta con cuatro óvalos, como la hoja de respuestas. `elegida` < 0: todavía no contesta. `muda`: no dice si acertó. */
export function Hoja({ p, elegida, onElegir, muda, sello }: { p: Vista; elegida: number; onElegir: (i: number) => void; muda?: boolean; sello?: string }) {
  const listo = elegida >= 0 && !muda, larga = p.q.length > 95;
  return <View>
    <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris }}>{sello ? `${sello} · ` : ''}{tr(MATERIAS[p.m].nombre)}: {tr(MATERIAS[p.m].temas[p.t])}</T>
    {p.l ? <View style={[e.caja, { marginTop: 8, padding: 14, borderLeftWidth: 0 }]}><T style={{ fontSize: 17, lineHeight: 25 }}>{p.l}</T></View> : null}
    <T testID="pregunta" accessibilityRole="header" style={{ fontFamily: F.m, fontSize: larga || p.l ? 20 : 24, lineHeight: larga || p.l ? 27 : 31, marginTop: 8, marginBottom: 14 }}>{p.q}</T>
    <View style={{ gap: 9 }}>{p.op.map((o, i) => {
      const buena = listo && o === p.ok, mala = listo && i === elegida && o !== p.ok, puesta = i === elegida;
      return <Pressable key={o} testID={`op-${i}`} accessibilityRole="button" accessibilityLabel={`${LETRAS[i]}: ${o}${buena ? `. ${tr('Correcta')}` : mala ? `. ${tr('Incorrecta')}` : ''}`} accessibilityState={{ selected: puesta, disabled: listo }} disabled={listo} onPress={() => onElegir(i)}
        style={({ pressed }) => [{ minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 14, borderWidth: 2, borderColor: C.linea, backgroundColor: C.nube }, pressed && { borderColor: C.tinta }, puesta && muda && { borderColor: C.tinta }, buena && { backgroundColor: C.bienF, borderColor: C.bien }, mala && { backgroundColor: C.malF, borderColor: C.mal }]}>
        <View style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: buena ? C.bien : mala ? C.mal : C.tinta, backgroundColor: buena ? C.bien : mala ? C.mal : puesta ? C.tinta : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {buena || mala ? <Icono d={buena ? I.si : I.x} color={C.nube} tam={18} /> : <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 20, color: puesta ? C.nube : C.tinta }}>{LETRAS[i]}</T>}
        </View>
        <T style={{ flex: 1, fontSize: 19, lineHeight: 25 }}>{o}</T>
      </Pressable>;
    })}</View>
  </View>;
}
