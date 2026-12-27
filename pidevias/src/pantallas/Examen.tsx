import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useAtras } from '../atras.ts';
import { ultimaNota, type Estado } from '../guardado.ts';
import type { Idioma, Item, Licencia } from '../data/tipos.ts';
import { EXPLICA } from '../data/nuevas.ts';
import { anotar, hojasDe, item, META, puntos, sumarDia, seguidas, type HojaLista } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C } from '../tema.ts';
import { deTres, nomTema, tx } from '../textos.ts';
import { Articulo } from '../ui/Articulo.tsx';
import { Escucha } from '../ui/Escucha.tsx';
import { BotonCasa, Barra, Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { elegida, Enunciado, porque, Pregunta, Respuesta, type Dicho } from '../ui/Pregunta.tsx';
import { calmar } from '../calma.ts';
import { Senal } from '../ui/Senal.tsx';
type Fijos = { e: Estado; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; repasar: (i: Item[]) => void; verTemas: () => void; leer: (h: HojaLista) => void };
/** Antes de empezar se ven las tres cosas que importan. Si quedó uno a medias, se puede seguir. */
export function Examen({ armar, resultado, ...r }: Fijos & { /** abre en el último resultado */ resultado?: boolean; armar: (aparte: boolean) => Item[] }) {
  const [va, setVa] = useState(false), [seguro, setSeguro] = useState(false), [ve, setVe] = useState<'' | 'aparte' | 'ultimo'>(resultado ? 'ultimo' : ''), i = r.e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), lic = r.e.lic, medias = r.e.prueba?.lic === lic && r.e.prueba.r.length ? r.e.prueba : undefined;
  const nueva = (aparte = false, corta = false) => { r.cambiar((x) => ({ ...x, prueba: { lic, ...(aparte && { aparte }), ...(corta && { corta }), vez: x.notas.length + 1, ids: armar(aparte).slice(0, corta ? 10 : undefined).map((y) => y.id), r: [] } })); setVa(true); };
  const hizo = r.e.aparte?.[lic], abre = puntos(r.e.mem, lic, r.hoy) >= META || r.e.notas.some((x) => x.n >= META && (!x.lic || x.lic === lic));
  const u = r.e.ultimo?.lic === lic && r.e.ultimo.ids.every((x) => item(x)) ? r.e.ultimo : undefined; useAtras(!!ve, () => setVe(''));
  if (va) return <Prueba {...r} />;
  if (ve === 'ultimo' && u) return <Resultado mem={r.e.mem} i={i} items={u.ids.map(item)} resp={u.r} alSalir={r.alSalir} repasar={r.repasar} />;
  if (ve === 'aparte' && hizo) return <Nuevas i={i} v={hizo} lic={lic} leer={r.leer} verTemas={r.verTemas} alSalir={() => setVe('')} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('examen')} alSalir={r.alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, flexGrow: 1, justifyContent: 'center', paddingBottom: 24 }}>
        {([[medias?.corta ? '10' : '50', medias?.corta ? 'ex10' : 'ex50'], [medias?.corta ? '8' : '38', 'ex38'], ['', 'ex0']] as const).slice(0, r.h < 600 ? 2 : 3).map(([n, x], k) => <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 18, minHeight: 104, borderTopWidth: k ? 1 : 0, borderTopColor: C.linea }}><View style={{ width: 74 }}>{n ? <Tx t={54} p="g" c={C.verde} style={{ letterSpacing: -2 }}>{n}</Tx> : <Icono n="clock" s={50} c={C.verde} />}</View><Tx t={18} p="m" style={{ flex: 1 }}>{t(x)}</Tx></View>)}
      </ScrollView>
      {u && <View style={{ marginHorizontal: 20 }}><Fila id="ver-ultimo" icono="clipboard-check" t={t('exUltimo')} der={<Tx t={19} p="g" c={C.verde}>{`${Math.round((100 * u.r.filter((x) => x.ok).length) / u.ids.length)}/100`}</Tx>} alTocar={() => setVe('ultimo')} /></View>}
      {!medias && <View style={{ marginHorizontal: 20, marginBottom: 14, marginTop: 8 }}>{hizo ? <><Dos i={i} a={hizo.antes} n={hizo.n} /><Pressable testID="ver-aparte" accessibilityRole="button" onPress={() => setVe('aparte')} style={{ minHeight: 44, justifyContent: 'center' }}><Tx t={16} p="m" c={C.verde}>{t('aparteVer')}</Tx></Pressable></> : abre ? <Fila id="aparte-ir" icono="bulb" t={t('aparte')} sub={t('aparteExp')} alTocar={() => nueva(true)} ultima /> : <Tx t={15} c={C.gris}>{t('aparteCierra')}</Tx>}</View>}
      <View style={{ paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}><Boton grande id="examen-ir" t={t(medias ? 'examenSeguir' : 'examenIr')} sub={medias && t('examenMedias', { n: medias.r.length, de: medias.ids.length })} icono="arrow-right" alTocar={() => { calmar(); if (medias) setVa(true); else nueva(); }} />{!medias && <Pressable testID="examen-corto" accessibilityRole="button" onPress={() => { calmar(); nueva(false, true); }} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={16.5} p="m" c={C.verde} centro>{t('examenCorto')}</Tx></Pressable>}{medias && <Pressable testID="examen-nuevo" accessibilityRole="button" onPress={() => { calmar(seguro ? 350 : 900); if (seguro) nueva(); else setSeguro(true); }} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={16.5} p="m" c={seguro ? C.rojo : C.verde} centro>{seguro ? medias.r.length === 1 ? t('examenBorraUna') : t('examenBorra', { n: medias.r.length }) : t('examenNuevo')}</Tx></Pressable>}</View>
    </View>
  );
}
/** Sale en español, como el examen real; la traducción se pide con un botón. Se marca y pasa sola a la siguiente; se puede volver atrás. Cada respuesta queda guardada, así que salir no pierde nada. */
function Prueba({ e, w, h, prende, hoy, cambiar, alSalir, repasar, verTemas, leer }: Fijos) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [p] = useState(e.prueba!), [items] = useState(() => p.ids.map(item).filter(Boolean));
  const [resp, setResp] = useState(p.r), [n, setN] = useState(Math.min(p.r.length, items.length - 1)), [fin, setFin] = useState(false), [trad, setTrad] = useState(false), [antes] = useState(ultimaNota(e)?.n ?? null), espera = useRef<ReturnType<typeof setTimeout> | null>(null), /** cuándo salió la pregunta: el segundo toque de un toque doble no la contesta */ salio = useRef(0), ya = resp[n];
  const nota = Math.round((100 * resp.filter((r) => r.ok).length) / items.length);
  useEffect(() => () => { if (espera.current) clearTimeout(espera.current); }, []);
  const decir = (d: Dicho, ok: boolean) => {
    if (espera.current || d === null || Date.now() - salio.current < 350) return; const y = [...resp]; y[n] = { d, ok }; setResp(y); cambiar((x) => ({ ...x, prueba: { ...p, r: y } }));
    espera.current = setTimeout(() => {
      espera.current = null; salio.current = Date.now(); if (n + 1 < items.length) setN(n + 1);
    }, 380);
  };
  /** La última no se entrega sola: se puede cambiar antes de terminar. */
  const entregar = () => {
    if (espera.current || resp.length < items.length) return; const y = resp;
      const final = Math.round((100 * y.filter((r) => r.ok).length) / items.length);
      // Las nuevas no entran a la memoria: así no salen en los repasos y siguen siendo nuevas.
      if (p.aparte) cambiar((x) => ({ ...x, prueba: undefined, aparte: { ...x.aparte, [p.lic]: { n: final, antes: ultimaNota(x)?.n ?? null, d: hoy, f: items.flatMap((it, k): [string, number][] => (y[k].ok ? [] : [[it.id, Number(y[k].d)]])) } } }));
      else cambiar((x) => ({ ...x, prueba: undefined, ultimo: { lic: p.lic, ids: items.map((z) => z.id), r: y }, mem: items.reduce((m, it, k) => anotar(m, it.id, y[k].ok, hoy), x.mem), /* con diez preguntas la nota diría poco */ notas: p.corta ? x.notas : [...x.notas, { n: final, d: hoy, lic: p.lic }].slice(-20), racha: sumarDia(x.racha, hoy) }));
      sonar('fin'); calmar(700); setFin(true);
  };
  if (fin && p.aparte) return <Nuevas i={i} v={{ n: nota, antes, f: items.flatMap((it, k): [string, number][] => (resp[k].ok ? [] : [[it.id, Number(resp[k].d)]])) }} lic={p.lic} leer={leer} verTemas={verTemas} alSalir={alSalir} />;
  if (fin) return <Resultado mem={e.mem} i={i} items={items} resp={resp} alSalir={alSalir} repasar={repasar} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><BotonCasa alTocar={alSalir} /><Tx t={17} p="g" numberOfLines={1} style={{ flex: 1, paddingTop: 2 }}>{t(p.aparte ? 'aparteCorto' : 'examen')}</Tx>{i !== 'es' && <Pressable testID="traducir" accessibilityRole="button" onPress={() => setTrad(!trad)} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 5 }}><Tx t={15} p="m" c={C.verde}>{t(trad ? 'sinTrad' : 'conTrad')}</Tx></Pressable>}<Escucha i={i} /><Tx t={17} p="m" c={C.gris} style={{ paddingRight: 18, paddingLeft: 4, paddingTop: 2 }}>{`${n + 1} / ${items.length}`}</Tx></View>
      <View style={{ height: 3, backgroundColor: C.linea }}><View style={{ height: 3, width: `${(100 * Math.max(n, resp.length === items.length ? resp.length : 0)) / items.length}%`, backgroundColor: C.verde }} /></View>
      <View style={{ flex: 1 }}><Pregunta key={n} it={items[n]} vez={p.vez} idioma={trad ? i : 'es'} w={w} h={h - 50} prende={prende} dicho={ya?.d ?? null} examen alDecir={decir} /></View>
      <View style={{ paddingHorizontal: 20, minHeight: 50, flexDirection: 'row', justifyContent: 'space-between' }}>{n > 0 ? <Pressable testID="anterior" accessibilityRole="button" onPress={() => { if (!espera.current) setN(n - 1); }} style={{ minHeight: 48, justifyContent: 'center', paddingRight: 20 }}><Tx t={16.5} p="m" c={C.verde}>{t('anterior')}</Tx></Pressable> : <View />}{ya && n < resp.length && n + 1 < items.length && <Pressable testID="siguiente" accessibilityRole="button" onPress={() => { if (!espera.current) setN(n + 1); }} style={{ minHeight: 48, justifyContent: 'center', paddingLeft: 20 }}><Tx t={16.5} p="m" c={C.verde}>{t('seguir')}</Tx></Pressable>}{n + 1 === items.length && resp.length === items.length && <Pressable testID="entregar" accessibilityRole="button" onPress={entregar} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 10, backgroundColor: C.verde, marginBottom: 8 }}><Tx t={17} p="g" c="#fff">{t('entregar')}</Tx></Pressable>}</View>
    </View>
  );
}
/** Cómo salió el examen: la nota sobre 100, los temas flojos y lo que se falló. Se puede volver a ver desde la entrada del examen. */
function Resultado({ mem, i, items, resp, alSalir, repasar }: { mem: Estado['mem']; i: Idioma; items: Item[]; resp: { d: string | number; ok: boolean }[]; alSalir: () => void; repasar: (x: Item[]) => void }) {
  const t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), nota = Math.round((100 * resp.filter((r) => r.ok).length) / items.length), fallos = items.filter((_, k) => resp[k] && !resp[k].ok), /** las que siguen sin salir bien */ faltan = fallos.filter((x) => !seguidas(mem[x.id])), pasa = nota >= META;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: pasa ? C.verde : C.asfalto, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 18 }}><Tx t={24} p="g" c="#fff">{/* diez preguntas no alcanzan para decir si pasa */ t(items.length < 20 ? 'cortoListo' : pasa ? 'aprobado' : 'reprobado')}</Tx><View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}><Tx testID="nota-examen" t={84} p="g" c="#fff" style={{ lineHeight: 92, letterSpacing: -3 }}>{nota}</Tx><Tx t={26} p="g" c="#fff">/100</Tx></View><Tx t={16.5} p="m" c="#fff">{t('buenasDe', { a: items.length - fallos.length, b: items.length })}</Tx><Tx t={16.5} c="#fff">{t('pasa', { n: META })}</Tx></View>
        <View style={{ padding: 20 }}>
          <PorTema items={items} resp={resp} i={i} /><Tx t={14.5} c={C.gris} style={{ marginTop: 14 }}>{t('notaExamen')}</Tx>
          {fallos.length > 0 && <Tx t={20} p="g" style={{ marginTop: 20 }}>{t('fallaste')}</Tx>}
          {fallos.map((x) => { const d = elegida(x, resp[items.indexOf(x)].d, i); return <View key={x.id} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea }}>{x.f === 'senal' ? <View style={{ marginBottom: 6 }}><Senal id={x.senal} s={62} /></View> : <Enunciado it={x} i={i} otra />}{d && <Tx t={15} c={C.rojo}>{t('elegiste', { n: d })}</Tx>}<Respuesta it={x} i={i} /><Tx t={15}>{porque(x, i)}</Tx><Articulo it={x} i={i} /></View>; })}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: C.linea }}>{faltan.length > 0 ? <Boton id="repasar" t={faltan.length > 20 ? t('repasar20', { n: faltan.length }) : faltan.length < fallos.length ? t('repasarN', { n: faltan.length }) : t('repasar')} alTocar={() => repasar(faltan.slice(0, 20))} /> : fallos.length > 0 && <Tx t={16} p="m" centro>{t('repasarYa')}</Tx>}<Pressable testID="listo" onPress={alSalir} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.verde} centro>{t('aInicio')}</Tx></Pressable></View>
    </View>);
}
/** Las dos notas lado a lado: lo que se memorizó y lo que se entendió. */
const Dos = ({ i, a, n }: { i: Idioma; a: number | null; n: number }) => <View testID="dos-notas" style={{ flexDirection: 'row', gap: 12 }}>{([['aparteVistas', a], ['aparteNuevas', n]] as const).filter(([, x]) => x !== null).map(([k, x]) => <View key={k} style={{ flex: 1, borderRadius: 11, backgroundColor: C.fondo, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 8 }}><Tx t={15} p="m" c={C.gris}>{tx(i, k)}</Tx><Tx t={46} p="g" c={x! >= META ? C.verde : C.tinta} style={{ letterSpacing: -1.5 }}>{x}</Tx></View>)}</View>;
/** El resultado con preguntas nuevas: qué quiere decir la nota, qué leer otra vez y en qué se falló. No dice "Aprobado": son solo 20. */
function Nuevas({ i, v, lic, leer, verTemas, alSalir }: { i: Idioma; v: { n: number; antes: number | null; f: [string, number][] }; lic: Licencia; leer: (h: HojaLista) => void; verTemas: () => void; alSalir: () => void }) {
  const t = (k: Parameters<typeof tx>[1], x?: Record<string, string | number>) => tx(i, k, x), mal = v.n < META || (v.antes !== null && v.antes - v.n > 15), justo = !mal && v.n < 85, van = [...new Set(v.f.map(([id]) => EXPLICA[Number(id.slice(6)) - 1]))], temas = hojasDe(lic).filter((h) => van.includes(h.id));
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('aparteCorto')} alSalir={alSalir} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 6, paddingBottom: 20 }}>
        <Tx testID="nota-examen" t={27} p="g" c={mal || justo ? C.tinta : C.verde} style={{ marginBottom: 12 }}>{t(mal ? 'reprobado' : justo ? 'justo' : 'aparteListo')}</Tx>
        <Dos i={i} a={v.antes} n={v.n} /><Tx t={17.5} p="m" style={{ marginTop: 14 }}>{t(mal ? (v.antes !== null && v.antes < META ? 'aparteFalta' : 'aparteMal') : justo ? 'aparteJusto' : 'aparteBien')}</Tx>
        {(mal || justo) && <View>{temas.slice(0, 4).map((h) => <Fila key={h.id} id={`leer-${h.id}`} t={h.t[deTres(i)]} alTocar={() => leer(h)} />)}</View>}
        <Tx t={14.5} c={C.gris} style={{ marginTop: 12 }}>{t('aparteOjo')}</Tx>
        {v.f.length > 0 && <Tx t={20} p="g" style={{ marginTop: 20 }}>{t('fallaste')}</Tx>}
        {v.f.map(([id, d]) => { const x = item(id); return <View key={id} style={{ paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea }}><Enunciado it={x} i={i} /><Tx t={15} c={C.rojo}>{t('elegiste', { n: elegida(x, d, i) ?? '' })}</Tx><Respuesta it={x} i={i} /><Tx t={15}>{porque(x, i)}</Tx><Articulo it={x} i={i} /></View>; })}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: C.linea }}><Boton id="leer-otra" t={t('leerOtra')} alTocar={verTemas} /></View>
    </View>
  );
}
/** Cómo salió cada tema, empezando por el más flojo. Se ven tres; los demás se abren. */
function PorTema({ items, resp, i }: { items: Item[]; resp: { ok: boolean }[]; i: Idioma }) {
  const [todos, setTodos] = useState(false), suma = new Map<Item['t'], [number, number]>(); items.forEach((x, k) => { const [a, b] = suma.get(x.t) ?? [0, 0]; suma.set(x.t, [a + (resp[k]?.ok ? 1 : 0), b + 1]); });
  const temas = [...suma].sort(([, a], [, b]) => a[0] / a[1] - b[0] / b[1]).filter(([, [a, b]], k) => !k || a < b); if (temas[0][1][0] === temas[0][1][1]) return null;
  return <View><Tx t={20} p="g" style={{ marginBottom: 6 }}>{tx(i, 'cuesta')}</Tx>{temas.slice(0, todos ? 99 : 3).map(([x, [a, b]]) => <View key={x} testID="por-tema" style={{ paddingVertical: 7 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Tx t={16} p="m" style={{ flexShrink: 1 }}>{nomTema(i, x)}</Tx><Tx t={16} p="g">{`${a}/${b}`}</Tx></View><View style={{ height: 7, borderRadius: 4, backgroundColor: '#DDE4DF', overflow: 'hidden', marginTop: 3 }}><View style={{ height: 7, width: `${(100 * a) / b}%`, backgroundColor: a / b >= META / 100 ? C.verde : C.ambar }} /></View></View>)}{!todos && temas.length > 3 && <Pressable testID="ver-temas-nota" accessibilityRole="button" onPress={() => setTodos(true)} style={{ minHeight: 44, justifyContent: 'center' }}><Tx t={16} p="m" c={C.verde}>{tx(i, 'verTodos')}</Tx></Pressable>}</View>;
}
