import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { anotar, item, META, sumarDia } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { BotonCasa, Barra, Boton, Icono, Tx } from '../ui/Base.tsx';
import { enunciado, porque, Pregunta, Respuesta, type Dicho } from '../ui/Pregunta.tsx';
import { Senal } from '../ui/Senal.tsx';
type Fijos = { e: Estado; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; repasar: (i: Item[]) => void };
/** Antes de empezar se ven las tres cosas que importan. Si quedó uno a medias, se puede seguir. */
export function Examen({ armar, ...r }: Fijos & { armar: () => Item[] }) {
  const [va, setVa] = useState(false), [seguro, setSeguro] = useState(false), i = r.e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), lic = r.e.lic, medias = r.e.prueba?.lic === lic ? r.e.prueba : undefined;
  const nueva = () => { r.cambiar((x) => ({ ...x, prueba: { lic, vez: x.notas.length + 1, ids: armar().map((y) => y.id), r: [] } })); setVa(true); };
  if (va) return <Prueba {...r} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('examen')} alSalir={r.alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, flexGrow: 1, justifyContent: 'center', paddingBottom: 24 }}>
        {([['50', 'ex50'], ['38', 'ex38'], ['', 'ex0']] as const).map(([n, x], k) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 18, minHeight: 104, borderTopWidth: k ? 1 : 0, borderTopColor: C.linea }}><View style={{ width: 74 }}>{n ? <Tx t={54} p="g" c={C.verde} style={{ letterSpacing: -2 }}>{n}</Tx> : <Icono n="clock" s={50} c={C.verde} />}</View><Tx t={18} p="m" style={{ flex: 1 }}>{t(x)}</Tx></View>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}><Boton grande id="examen-ir" t={t(medias ? 'examenSeguir' : 'examenIr')} sub={medias && t('examenMedias', { n: medias.r.length })} icono="arrow-right" alTocar={() => (medias ? setVa(true) : nueva())} />{medias && <Pressable testID="examen-nuevo" accessibilityRole="button" onPress={() => (seguro || !medias.r.length ? nueva() : setSeguro(true))} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={16.5} p="m" c={seguro ? C.rojo : C.verde} centro>{seguro ? t('examenBorra', { n: medias.r.length }) : t('examenNuevo')}</Tx></Pressable>}</View>
    </View>
  );
}
/** Sale en español, como el examen real; la traducción se pide con un botón. Se marca y pasa sola a la siguiente; se puede volver atrás. Cada respuesta queda guardada, así que salir no pierde nada. */
function Prueba({ e, w, h, prende, hoy, cambiar, alSalir, repasar }: Fijos) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [p] = useState(e.prueba!), [items] = useState(() => p.ids.map(item).filter(Boolean));
  const [resp, setResp] = useState(p.r), [n, setN] = useState(Math.min(p.r.length, items.length - 1)), [fin, setFin] = useState(false), [trad, setTrad] = useState(false), espera = useRef<ReturnType<typeof setTimeout> | null>(null), ya = resp[n], meta = META;
  const nota = Math.round((100 * resp.filter((r) => r.ok).length) / items.length), fallos = items.filter((_, k) => resp[k] && !resp[k].ok);
  useEffect(() => () => { if (espera.current) clearTimeout(espera.current); }, []);
  const decir = (d: Dicho, ok: boolean) => {
    if (espera.current || d === null) return; const y = [...resp]; y[n] = { d, ok }; setResp(y); cambiar((x) => ({ ...x, prueba: { ...p, r: y } }));
    espera.current = setTimeout(() => {
      espera.current = null; if (n + 1 < items.length) return setN(n + 1);
      const final = Math.round((100 * y.filter((r) => r.ok).length) / items.length);
      cambiar((x) => ({ ...x, prueba: undefined, mem: items.reduce((m, it, k) => anotar(m, it.id, y[k].ok, hoy), x.mem), notas: [...x.notas, { n: final, d: hoy }].slice(-20), racha: sumarDia(x.racha, hoy) }));
      sonar('fin'); setFin(true);
    }, 380);
  };
  if (fin) { const pasa = nota >= meta; return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: pasa ? C.verde : C.asfalto, padding: 8 }}><View style={{ borderWidth: 2.5, borderColor: '#fff', borderRadius: 10, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}><View style={{ flexShrink: 1, paddingBottom: 14 }}><Tx t={30} p="g" c="#fff">{t(pasa ? 'aprobado' : 'reprobado')}</Tx><Tx t={16} p="m" c="#fff">{`${t('buenasDe', { a: items.length - fallos.length, b: items.length })}. ${t('pasa', { n: meta })}`}</Tx></View><Tx testID="nota-examen" t={96} p="g" c="#fff" style={{ lineHeight: 104, letterSpacing: -3 }}>{nota}</Tx></View></View>
        <View style={{ padding: 20 }}>
          <Tx t={14.5} c={C.gris}>{t('notaExamen')}</Tx>
          {fallos.length > 0 && <Tx t={20} p="g" style={{ marginTop: 20 }}>{t('fallaste')}</Tx>}
          {fallos.map((x) => <View key={x.id} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea }}>{x.f === 'senal' ? <View style={{ marginBottom: 6 }}><Senal id={x.senal} s={62} /></View> : <Tx t={15} c={C.gris}>{enunciado(x, i)}</Tx>}<Respuesta it={x} i={i} /><Tx t={15}>{porque(x, i)}</Tx><Tx t={13} c={C.gris}>{fuente(i, x.a)}</Tx></View>)}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: C.linea }}>{fallos.length > 0 && <Boton id="repasar" t={t('repasar')} alTocar={() => repasar(fallos.slice(0, 20))} />}<Pressable testID="listo" onPress={alSalir} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.verde} centro>{t('aInicio')}</Tx></Pressable></View>
    </View>); }
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><BotonCasa alTocar={alSalir} /><Tx t={17} p="g" style={{ flex: 1, paddingTop: 2 }}>{t('examen')}</Tx>{i !== 'es' && <Pressable testID="traducir" accessibilityRole="button" onPress={() => setTrad(!trad)} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 }}><Tx t={15.5} p="m" c={C.verde}>{t(trad ? 'sinTrad' : 'conTrad')}</Tx></Pressable>}<Tx t={17} p="m" c={C.gris} style={{ paddingRight: 20, paddingTop: 2 }}>{`${n + 1} / ${items.length}`}</Tx></View>
      <View style={{ height: 3, backgroundColor: C.linea }}><View style={{ height: 3, width: `${(100 * n) / items.length}%`, backgroundColor: C.verde }} /></View>
      <View style={{ flex: 1 }}><Pregunta key={n} it={items[n]} vez={p.vez} idioma={trad ? i : 'es'} w={w} h={h - 50} prende={prende} dicho={ya?.d ?? null} examen alDecir={decir} /></View>
      <View style={{ paddingHorizontal: 20, minHeight: 50, flexDirection: 'row', justifyContent: 'space-between' }}>{n > 0 ? <Pressable testID="anterior" accessibilityRole="button" onPress={() => { if (!espera.current) setN(n - 1); }} style={{ minHeight: 48, justifyContent: 'center', paddingRight: 20 }}><Tx t={16.5} p="m" c={C.verde}>{t('anterior')}</Tx></Pressable> : <View />}{ya && n < resp.length && n + 1 < items.length && <Pressable testID="siguiente" accessibilityRole="button" onPress={() => { if (!espera.current) setN(n + 1); }} style={{ minHeight: 48, justifyContent: 'center', paddingLeft: 20 }}><Tx t={16.5} p="m" c={C.verde}>{t('seguir')}</Tx></Pressable>}</View>
    </View>
  );
}
