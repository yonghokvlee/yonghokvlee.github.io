import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { anotar, bloquesDe, META, REPARTO, sumarDia } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C } from '../tema.ts';
import { fuente, nomTema, tx } from '../textos.ts';
import { BotonCasa, Barra, Boton, Dejar, Tx } from '../ui/Base.tsx';
import { correcta, enunciado, porque, Pregunta, type Dicho } from '../ui/Pregunta.tsx';
import { Senal } from '../ui/Senal.tsx';
type Fijos = { e: Estado; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; repasar: (i: Item[]) => void };
/** Antes de empezar se ve de qué temas salen las 50 preguntas. */
export function Examen({ armar, ...r }: Fijos & { armar: () => Item[] }) {
  const [items, setItems] = useState<Item[] | null>(null), i = r.e.idioma, t = (k: Parameters<typeof tx>[1]) => tx(i, k), lic = r.e.lic;
  if (items) return <Prueba {...r} items={items} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('examen')} alSalir={r.alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24 }}>
        <Tx t={26} p="g">{t('examenT')}</Tx><Tx t={16} c={C.gris} style={{ marginTop: 5, marginBottom: 14 }}>{t('examenExp')}</Tx>
        {bloquesDe(lic).map((b) => <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 40, borderBottomWidth: 1, borderBottomColor: C.linea }}><Tx t={16} style={{ flex: 1 }}>{nomTema(i, b)}</Tx><View style={{ flexDirection: 'row', gap: 3 }}>{Array.from({ length: REPARTO[lic][b]! }, (_, k) => <View key={k} style={{ width: 6, height: 14, borderRadius: 1.5, backgroundColor: C.verde }} />)}</View><Tx t={17} p="g" style={{ width: 26, textAlign: 'right' }}>{REPARTO[lic][b]!}</Tx></View>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}><Boton grande id="examen-ir" t={t('examenIr')} icono="arrow-right" alTocar={() => setItems(armar())} /></View>
    </View>
  );
}
function Prueba({ e, items, w, h, prende, hoy, cambiar, alSalir, repasar }: Fijos & { items: Item[] }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const [n, setN] = useState(0), [resp, setResp] = useState<{ d: Dicho; ok: boolean }[]>([]), [fin, setFin] = useState(false), [quiere, setQuiere] = useState(false), [vez] = useState(() => e.notas.length + 1), ya = resp[n];
  const nota = Math.round((100 * resp.filter((r) => r.ok).length) / items.length), meta = META, fallos = items.filter((_, k) => resp[k] && !resp[k].ok);
  const seguir = () => {
    if (n + 1 < items.length) return setN(n + 1);
    cambiar((x) => ({ ...x, mem: items.reduce((m, it, k) => anotar(m, it.id, resp[k].ok, hoy), x.mem), notas: [...x.notas, { n: nota, d: hoy }].slice(-20), racha: sumarDia(x.racha, hoy) }));
    sonar('fin'); setFin(true);
  };
  const salir = () => (resp.length ? setQuiere(true) : alSalir());
  // El botón de atrás del teléfono también pregunta antes de perder las respuestas.
  useEffect(() => { if (fin || !resp.length) return; const s = BackHandler.addEventListener('hardwareBackPress', () => { setQuiere(true); return true; }); return () => s.remove(); }, [fin, resp.length]);
  if (fin) { const pasa = nota >= meta; return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: pasa ? C.verde : C.asfalto, padding: 8 }}><View style={{ borderWidth: 2.5, borderColor: '#fff', borderRadius: 10, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}><View style={{ flexShrink: 1, paddingBottom: 14 }}><Tx t={30} p="g" c="#fff">{t(pasa ? 'aprobado' : 'reprobado')}</Tx><Tx t={16} p="m" c="#fff">{t('pasa', { n: meta })}</Tx></View><Tx testID="nota-examen" t={96} p="g" c="#fff" style={{ lineHeight: 104, letterSpacing: -3 }}>{nota}</Tx></View></View>
        <View style={{ padding: 20 }}>
          <Tx t={14.5} c={C.gris}>{t('notaExamen')}</Tx>
          {fallos.length > 0 && <Tx t={20} p="g" style={{ marginTop: 20 }}>{t('fallaste')}</Tx>}
          {fallos.map((x) => <View key={x.id} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea }}>{x.f === 'senal' ? <View style={{ marginBottom: 6 }}><Senal id={x.senal} s={62} /></View> : <Tx t={15} c={C.gris}>{enunciado(x, i)}</Tx>}<Tx t={17} p="m">{correcta(x, i)}</Tx><Tx t={15}>{porque(x, i)}</Tx><Tx t={13} c={C.gris}>{fuente(i, x.a)}</Tx></View>)}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: C.linea }}>{fallos.length > 0 && <Boton id="repasar" t={t('repasar')} alTocar={() => repasar(fallos.slice(0, 10))} />}<Pressable testID="listo" onPress={alSalir} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.verde} centro>{t('aInicio')}</Tx></Pressable></View>
    </View>); }
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><BotonCasa alTocar={salir} /><Tx t={17} p="g" style={{ flex: 1, paddingTop: 2 }}>{t('examen')}</Tx><Tx t={17} p="m" c={C.gris} style={{ paddingRight: 20, paddingTop: 2 }}>{`${n + 1} / ${items.length}`}</Tx></View>
      <View style={{ height: 3, backgroundColor: C.linea }}><View style={{ height: 3, width: `${(100 * n) / items.length}%`, backgroundColor: C.verde }} /></View>
      <View style={{ flex: 1 }}><Pregunta key={n} it={items[n]} vez={vez} idioma={i} w={w} h={h - 20} prende={prende} dicho={ya?.d ?? null} examen alDecir={(d, ok) => setResp((r) => { const y = [...r]; y[n] = { d, ok }; return y; })} /></View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 14, paddingTop: 6, opacity: ya ? 1 : 0.35 }} pointerEvents={ya ? 'auto' : 'none'}><Boton id="seguir" t={t('seguir')} alTocar={seguir} /></View>
      {quiere && <Dejar titulo={t('dejarQ')} sub={t('dejarSub')} seguir={t('quedarExamen')} salir={t('salir')} alSeguir={() => setQuiere(false)} alSalir={alSalir} />}
    </View>
  );
}
