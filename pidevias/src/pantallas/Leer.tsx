import { ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { hecha, hojasDe, type HojaLista } from '../motor.ts';
import { C } from '../tema.ts';
import { deTres, tx } from '../textos.ts';
import { Barra, Boton, Tx } from '../ui/Base.tsx';
import { correcta, enunciado, porque } from '../ui/Pregunta.tsx';
import { Emblema, Parte } from '../ui/Piezas.tsx';
/** Una hoja: arriba lo que hay que ver de un golpe y abajo sus preguntas con la respuesta. El botón para contestarlas está siempre a la vista. */
export function Leer({ e, h, w, alSalir, contestar }: { e: Estado; h: HojaLista; w: number; alSalir: () => void; contestar: (items: Item[]) => void }) {
  const i = e.idioma, ex = i === 'es' ? undefined : i, faltan = h.preguntas.filter((x) => !e.mem[x.id]), van = faltan.length ? faltan : h.preguntas, ya = hecha(e.mem, h);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Barra t={tx(i, 'hojaN', { n: h.n, de: hojasDe(e.lic).length })} alSalir={alSalir} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 26 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 2, paddingBottom: 18 }}><Emblema h={h} s={64} /><Tx testID="hoja-titulo" t={27} p="g" style={{ flex: 1, lineHeight: 31, letterSpacing: -0.4 }}>{h.t[deTres(i)]}</Tx></View>
        <View style={{ paddingHorizontal: 20, gap: 24 }}>{h.p.map((p, k) => <Parte key={k} p={p} i={i} w={w - 40} />)}</View>
        <View style={{ backgroundColor: C.fondo, marginTop: 28, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 8 }}>
          <Tx t={20} p="g">{tx(i, 'loQuePreguntan')}</Tx><Tx t={15} c={C.gris} style={{ marginBottom: 6 }}>{tx(i, 'loQuePreguntanSub')}</Tx>
          {h.preguntas.filter((x) => x.f !== 'senal' && x.f !== 'velo' && x.f !== 'cruce' && x.f !== 'calle').map((x) => { const r = correcta(x, 'es'); return <View key={x.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}><Tx t={15.5} style={{ lineHeight: 21 }}>{enunciado(x, 'es')}</Tx>{ex && <Tx t={14} c={C.gris} style={{ lineHeight: 19 }}>{enunciado(x, ex)}</Tx>}<Tx t={16.5} p="g" c={C.verde} style={{ marginTop: 3, lineHeight: 22 }}>{r}</Tx>{ex && correcta(x, ex) !== r && <Tx t={14.5} p="m" c={C.verde} style={{ lineHeight: 19 }}>{correcta(x, ex)}</Tx>}<Tx t={14.5} c={C.gris} style={{ marginTop: 2, lineHeight: 19 }}>{porque(x, i)}</Tx></View>; })}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.linea }}><Boton grande id="contestar" t={tx(i, ya ? 'otraVezHoja' : 'contestar', { n: van.length })} icono="arrow-right" alTocar={() => contestar(van)} /></View>
    </View>
  );
}
