import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { pedirAvisos } from '../avisos';
import type { Estado, Hora } from '../guardado.ts';
import { ejemplo } from '../recordatorio.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, Elige, Icono, Tx } from '../ui/Base.tsx';
type P = { e: Estado; hoy: number; cambiar: (f: (e: Estado) => Estado) => void };
/** Cómo se va a ver el aviso en el teléfono: con una pregunta de verdad. */
export function Muestra({ e, hoy }: Pick<P, 'e' | 'hoy'>) {
  const q = ejemplo(e, hoy);
  return q.f === 'texto' ? <View style={{ flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 13, boxShadow: '0px 2px 10px rgba(10,20,15,.13)' }}><View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.verde, alignItems: 'center', justifyContent: 'center' }}><Icono n="bell" s={19} c="#fff" /></View><View style={{ flex: 1 }}><Tx t={15.5} p="g" style={{ lineHeight: 20 }}>{q.txt[e.idioma][0]}</Tx><Tx t={14} c={C.gris}>{tx(e.idioma, 'avisoPregD', { n: 8 })}</Tx></View></View> : null;
}
export const EligeHora = ({ e, cambiar }: Pick<P, 'e' | 'cambiar'>) => <Elige<`${Hora}`> id="hora" v={`${e.hora ?? 19}`} ops={([7, 12, 19] as const).map((h) => [`${h}`, tx(e.idioma, `hora${h}`)])} alElegir={(h) => cambiar((x) => ({ ...x, hora: Number(h) as Hora }))} />;
/** Se pregunta una sola vez, después del primer tema: ahí ya se sabe para qué sirve el aviso. */
export function Invita({ e, hoy, cambiar }: P) {
  const t = (k: Parameters<typeof tx>[1]) => tx(e.idioma, k), [no, setNo] = useState(false);
  return (
    <View testID="invita" style={{ backgroundColor: C.fondo, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10, gap: 13 }}>
      <View><Tx t={20} p="g" style={{ lineHeight: 25 }}>{t('invita')}</Tx><Tx t={15} c={C.gris} style={{ marginTop: 3 }}>{t(no ? 'avisosNo' : 'invitaSub')}</Tx></View>
      {!no && <><Muestra e={e} hoy={hoy} /><EligeHora e={e} cambiar={cambiar} /></>}
      <Boton id={no ? 'invita-no' : 'invita-si'} t={t(no ? 'seguir' : 'invitaSi')} icono={no ? undefined : 'bell'} alTocar={async () => { if (no) return cambiar((x) => ({ ...x, pidio: true })); if (await pedirAvisos()) cambiar((x) => ({ ...x, avisos: true, pidio: true })); else setNo(true); }} />
      {!no && <Pressable testID="invita-no" accessibilityRole="button" onPress={() => cambiar((x) => ({ ...x, pidio: true }))} style={{ minHeight: 44, justifyContent: 'center', marginVertical: -6 }}><Tx t={16} p="m" c={C.verde} centro>{t('invitaNo')}</Tx></Pressable>}
    </View>
  );
}
