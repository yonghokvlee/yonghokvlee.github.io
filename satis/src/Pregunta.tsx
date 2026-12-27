import { Pressable, View } from 'react-native';
import { abrir, type Vista } from './data/banco.ts';
import { Figura } from './Figura.tsx';
import { MATERIAS } from './data/materias.ts';
import { tr } from './idioma.ts';
import { Entra } from './movimiento.tsx';
import { junta } from './texto.ts';
import { C, F } from './tema.ts';
import { e, I, Icono, T } from './ui.tsx';

export const LETRAS = ['A', 'B', 'C', 'D'];
export { abrir };
/** El nombre de la unidad ya dice la respuesta: «Vectores» arriba de «Un vector». */
const delata = (p: Vista) => { const l = (x: string) => x.toLowerCase().match(/\p{L}{5,}/gu)?.map((y) => y.slice(0, 5)) ?? [], ok = l(p.ok); return l(MATERIAS[p.m].temas[p.t]).some((x) => ok.includes(x)); };
/** Una pregunta con cuatro óvalos, como la hoja de respuestas. `elegida` < 0: todavía no contesta. `muda`: no dice si acertó. */
export function Hoja({ p, elegida, onElegir, muda, sello, soloTema }: { /** Arriba ya dice de qué prueba es. */ soloTema?: boolean; p: Vista; elegida: number; onElegir: (i: number) => void; muda?: boolean; sello?: string }) {
  const listo = elegida >= 0 && !muda, larga = p.q.length > 95;
  return <Entra lado ms={170}>
    <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 21, color: C.gris }}>{sello ? `${sello} · ` : ''}{soloTema ? delata(p) ? tr('Pregunta') : tr(MATERIAS[p.m].temas[p.t]) : `${tr(MATERIAS[p.m].nombre)}${muda ? '' : `: ${tr(MATERIAS[p.m].temas[p.t])}`}`}</T>
    {p.l ? <View style={{ marginTop: 10, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.linea }}><T style={{ fontSize: 18, lineHeight: 26 }}>{p.l}</T></View> : null}
    <T testID="pregunta" accessibilityRole="header" style={{ fontFamily: F.m, fontSize: larga || p.l ? 20 : 24, lineHeight: larga || p.l ? 27 : 31, marginTop: 8, marginBottom: 14 }}>{junta(p.q)}</T>
    {p.f ? <Figura f={p.f} /> : null}
    <View style={{ borderTopWidth: 1, borderColor: C.linea, marginHorizontal: -20 }}>{p.op.map((o, i) => {
      const buena = listo && o === p.ok, mala = listo && i === elegida && o !== p.ok, puesta = i === elegida, chica = listo && !buena && !puesta; // Ya contestada, las otras dos se encogen para que quepa la explicación.
      return <Pressable key={o} testID={`op-${i}`} accessibilityRole="button" accessibilityLabel={`${LETRAS[i]}: ${o}${buena ? `. ${tr('Correcta')}` : mala ? `. ${tr('Incorrecta')}` : ''}`} accessibilityState={{ selected: puesta, disabled: listo }} disabled={listo} onPress={() => onElegir(i)}
        style={({ pressed }) => [e.renglon, { paddingHorizontal: 20, minHeight: p.l || p.f ? 52 : 62 }, chica && { minHeight: 34, paddingVertical: 4 }, pressed && { backgroundColor: '#EEF3F3' }, puesta && muda && { backgroundColor: '#EEF3F3' }, buena && { backgroundColor: C.bienF }, mala && { backgroundColor: C.malF }]}>
        <View style={{ width: 34, height: chica ? 24 : 34, borderRadius: 17, borderWidth: chica ? 0 : 1.5, borderColor: buena ? C.bien : mala ? C.mal : puesta ? C.tinta : '#6F8286', backgroundColor: buena ? C.bien : mala ? C.mal : puesta ? C.tinta : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {buena || mala ? <Icono d={buena ? I.si : I.x} color={C.nube} tam={18} /> : <T style={{ fontFamily: F.m, fontSize: 16, lineHeight: 20, color: puesta ? C.nube : chica ? C.gris : C.tinta }}>{LETRAS[i]}</T>}
        </View>
        <T style={[{ flex: 1, fontSize: 19, lineHeight: 25 }, chica && { fontSize: 16, lineHeight: 21, color: C.gris }]}>{junta(o)}</T>
      </Pressable>;
    })}</View>
  </Entra>;
}
