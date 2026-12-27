import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { conRonda, type Estado, type Ronda } from '../guardado.ts';
import type { Idioma, Item, Licencia } from '../data/tipos.ts';
import { acertadas, anotar, DICE, hecha, item, META, puntos, sumarDia, type HojaLista, type Paso } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { Articulo } from '../ui/Articulo.tsx';
import { MIO, Vehiculo } from '../ui/Autos.tsx';
import { Escucha } from '../ui/Escucha.tsx';
import { BotonCasa, Boton, Icono, Tx } from '../ui/Base.tsx';
import { Marcador } from '../ui/Marcador.tsx';
import { Emblema, Truco } from '../ui/Piezas.tsx';
import { HAY_AVISOS } from '../avisos';
import { Invita } from './Invita.tsx';
import { Raya } from '../ui/Raya.tsx';
import { TRUCOS } from '../data/trucos.ts';
import { elegida, Enunciado, porque, Pregunta, Respuesta, type Dicho } from '../ui/Pregunta.tsx';
import { Senal } from '../ui/Senal.tsx';
import { rotuloDe, rumbo } from './Inicio.tsx';

/** El avance es una calle: el carro va por donde vas y, al lado, el número de pregunta. */
function Avance({ idioma, w, n, va, de, son, malas, oculta, prende, lic, alSalir }: { idioma: Idioma; /** cuáles salieron mal, en orden */ malas: boolean[]; /** la pregunta que se ve, sin contar las que vuelven */ va: number; /** cuántas distintas son: no crece al fallar */ son: number; /** al final solo quedan las que se repiten, y abajo ya dice cuántas */ oculta?: boolean; lic: Licencia; w: number; n: number; de: number; prende: boolean; alSalir: () => void }) {
  const largo = w - 58 - 78 - 40, x = useRef(new Animated.Value(0)).current, mio = MIO[lic], paso = (largo - 46) / de;
  useEffect(() => { Animated.timing(x, { toValue: n * paso, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [n, paso, x]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 54 }}>
      <BotonCasa alTocar={alSalir} />
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: de, now: n }} style={{ width: largo, height: 30, borderRadius: 6, backgroundColor: C.asfalto, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 9, gap: de > 16 ? 4 : 7 }}>{Array.from({ length: de }, (_, i) => <View key={i} style={{ flex: 1, height: 3, backgroundColor: i < n ? (malas[i] ? '#FF6B5E' : '#5FD39A') : 'rgba(255,255,255,.6)' }} />)}</View>
        <Animated.View style={{ position: 'absolute', left: 2, width: 42, height: 30, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { rotate: '90deg' }] }}><Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.48 : 0.72} prende={prende} /></Animated.View>
      </View>
      <Escucha i={idioma} /><View style={{ flex: 1, alignItems: 'center' }}><Tx testID="cuenta" t={18} p="g" c={C.verde} maxFontSizeMultiplier={1.1} style={{ paddingTop: 3 }}>{oculta ? '' : `${va}/${son}`}</Tx></View>
    </View>
  );
}
type Props = { e: Estado; items: Item[]; /** se acaban de ver en tarjetas: se preguntan con otras palabras */ tras?: boolean; hoja?: HojaLista; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; paso: Paso; seguir: (p: Paso) => void };
/** Una ronda de preguntas. Lo que sale bien pasa solo; lo que se falla se explica y vuelve unas preguntas después, hasta que salga. */
export function Vuelta(p: Props & { /** la que se dejó a medias */ ronda?: Ronda; /** con qué nombre se guarda si no es de un tema */ clave?: string }) {
  const { e, items, w, h, prende, hoy, cambiar, alSalir } = p, i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const guarda = p.hoja?.id ?? p.clave, [ronda] = useState(p.ronda), [cola, setCola] = useState(() => (ronda ? ronda.cola.map(item) : items)), [n, setN] = useState(ronda?.n ?? 0), [dicho, setDicho] = useState<Dicho>(null), [bien, setBien] = useState(false), [malas, setMalas] = useState<boolean[]>(ronda?.malas ?? []), [fin, setFin] = useState(false), /** en qué pregunta se pidió la explicación completa */ [razon, setRazon] = useState(-1);
  const antes = useRef(ronda?.antes ?? puntos(e.mem, e.lic, hoy)), fallos = useRef<string[]>([...(ronda?.fallos ?? [])]), sube = useRef(new Animated.Value(0)).current;
  // Cada pregunta se queda con las palabras con que salió la primera vez en esta ronda. Tras las tarjetas, las señales se preguntan al revés: por el nombre.
  const it = cola[n], palabras = useRef<Record<string, boolean>>({}), conOtras = (id: string) => (palabras.current[id] ??= !!p.tras || (e.mem[id]?.n ?? 0) > 1), vez = useMemo(() => (e.mem[it.id]?.n ?? 0) | (p.tras && it.f === 'senal' ? 1 : 0), [it.id, n]), lenta = it.f === 'cruce' || it.f === 'calle';
  const yaFallo = useRef(new Set(p.hoja && !ronda ? items.filter((x) => e.mem[x.id]?.c === 0).map((x) => x.id) : [])).current;
  const salio = useRef(Date.now()), seguir = () => { if (n + 1 < cola.length) { salio.current = Date.now(); setN(n + 1); setDicho(null); return; } cambiar((x) => ({ ...x, racha: sumarDia(x.racha, hoy) })); sonar('fin'); setFin(true); };
  const decir = (d: Dicho, ok: boolean) => {
    // El segundo toque de un toque doble no contesta la pregunta que acaba de salir.
    if (dicho !== null || Date.now() - salio.current < 350) return;
    setDicho(d); setBien(ok); setMalas([...malas, !ok]); sonar(ok ? 'bien' : 'mal');
    // Vuelve a las 5 preguntas y, si se falla otra vez, a las 9. Después queda para el próximo repaso.
    const veces = cola.filter((x) => x.id === it.id).length, lejos = veces > 1 ? 9 : 5;
    if (!ok) { if (!fallos.current.includes(it.id)) fallos.current.push(it.id); }
    const sigue = !ok && veces < 3 ? [...cola.slice(0, n + 1 + lejos), it, ...cola.slice(n + 1 + lejos)] : cola; if (sigue !== cola) setCola(sigue);
    // Con la respuesta se guarda en qué pregunta iba, para seguir ahí mismo si se sale.
    const ronda: Ronda | undefined = guarda && n + 1 < sigue.length ? { h: guarda, lic: e.lic, d: hoy, ids: items.map((x) => x.id), cola: sigue.map((x) => x.id), n: n + 1, malas: [...malas, !ok], fallos: [...fallos.current], antes: antes.current, ...(p.tras && { tras: true }) } : undefined;
    cambiar((x) => ({ ...x, mem: anotar(x.mem, it.id, ok, hoy), /* el tema que se acaba de tocar es el que sigue en el inicio */ ...(p.hoja && x.leidos?.includes(p.hoja.id) && { leidos: [...x.leidos.filter((y) => y !== p.hoja!.id), p.hoja.id] }), ...(guarda && { rondas: conRonda(x.rondas, x.lic, guarda, ronda, hoy) }) }));
    if (!ok || lenta) { sube.setValue(0); Animated.timing(sube, { toValue: 1, duration: 280, delay: lenta ? 350 : 60, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }
  };
  useEffect(() => { if (dicho === null || !bien || lenta || fin) return; const id = setTimeout(seguir, 750); return () => clearTimeout(id); }, [dicho, bien, n]);
  if (fin) return <Fin {...p} /** volvía de otro día: ya no es «a la primera» */ volvia={yaFallo.size > 0} fallos={fallos.current} antes={antes.current} />;
  const repe = yaFallo.has(it.id) || cola.slice(0, n).some((x) => x.id === it.id), soloRepes = new Set(cola.slice(0, n).map((x) => x.id)).size === items.length, quedan = Math.max(1, cola.length - n - (dicho !== null && !bien ? 1 : 0));
  const mal = dicho !== null && !bien, junto = mal && (it.f === 'texto' || it.f === 'senal'), dijo = mal ? elegida(it, dicho, i) : null, corto = mal && !!TRUCOS[it.id] && razon !== n, vuelve = mal && /* se avisa una vez por ronda: repetido, era una línea más que nadie leía */ !malas.slice(0, n).some(Boolean) && cola.slice(n + 1).some((x) => x.id === it.id) ? `. ${t('vuelveLuego')}` : '';
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Avance idioma={i} malas={malas} w={w} n={n + (dicho !== null ? 1 : 0)} de={cola.length} prende={prende} lic={e.lic} va={new Set(cola.slice(0, n + 1).map((x) => x.id)).size} son={items.length} oculta={repe} alSalir={alSalir} />
      {repe && <Tx testID="otra-vez" t={15} p="m" c={C.gris} centro style={{ marginTop: 2 }}>{!soloRepes ? t('otraVez') : quedan > 1 ? t('otraFaltan', { n: quedan }) : t('otraUltima')}</Tx>}
      <View style={{ flex: 1 }}><Pregunta key={`${it.id}-${n}`} it={it} vez={vez} idioma={i} w={w} h={repe ? h - 28 : h} prende={prende} dicho={dicho} corregida={junto} otra={conOtras(it.id)} alDecir={decir} /></View>
      {dicho !== null && (mal || lenta) && <Animated.View style={[s.panel, !junto && s.encima, { backgroundColor: bien ? C.verde : '#fff', borderTopColor: bien ? C.verde : C.rojo, transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [360, 0] }) }] }]}>
        <Tx t={23} p="g" c={bien ? '#fff' : C.rojo} style={{ marginBottom: 6 }}>{bien ? t('cabal') : t('casi')}</Tx>
        {dijo && <Tx t={16} c={C.tinta} style={{ marginBottom: 5 }}>{t('elegiste', { n: dijo })}</Tx>}
        {(it.f === 'cruce' || (!bien && it.f !== 'calle')) && <View style={{ marginBottom: 4 }}><Respuesta it={it} i={i} t={19} c={bien ? '#fff' : C.verde} /></View>}
        {!bien && <Truco id={it.id} i={i} st={{ marginVertical: 5 }} />}{/* Si hay un truco para acordarse, basta con eso: la explicación y el artículo se abren al tocar. */}
        {corto && <Pressable testID="ver-porque" accessibilityRole="button" onPress={() => setRazon(n)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginBottom: 4 }}><Tx t={16} c={C.tinta}><Tx t={16} p="m" c={C.verde} style={{ textDecorationLine: 'underline' }}>{t('verPorque')}</Tx>{vuelve}</Tx></Pressable>}
        {!corto && <><Tx t={16.5} c={bien ? '#EAF5EF' : C.tinta}>{porque(it, i)}</Tx>
        <View style={{ marginBottom: 8 }}><Articulo it={it} i={i} c={bien ? '#CFE6DA' : C.tinta} mas={vuelve} /></View></>}
        <Boton id="seguir" t={t('seguir')} tono={bien ? 'claro' : 'verde'} alTocar={seguir} />
      </Animated.View>}
    </View>
  );
}
/** El final: cuántos puntos se ganaron, a dónde llegó el carro y un solo botón para lo que sigue. */
function Fin({ e, items, hoja, w, h, prende, hoy, cambiar, alSalir, paso, seguir, fallos, antes, volvia }: Props & { volvia: boolean; fallos: string[]; antes: number }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), ahora = puntos(e.mem, e.lic, hoy), va = Math.floor(ahora), mas = va - Math.floor(antes), [ve, setVe] = useState(false), rollo = useRef<ComponentRef<typeof ScrollView>>(null), [titulo, sub] = rotuloDe(paso, e, t);
  /** el segundo toque de un toque doble en Seguir no aprieta lo que sale aquí */
  const [salio] = useState(Date.now), firme = (g: () => void) => () => { if (Date.now() - salio > 450) g(); };
  // Se celebra una sola vez, al cruzar la línea.
  const [cruzo] = useState(!e.cruzo && ahora >= META), entra = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (cruzo) cambiar((x) => ({ ...x, cruzo: true })); Animated.spring(entra, { toValue: 1, friction: 6, tension: 60, useNativeDriver: NATIVO }).start(); }, []);
  const invita = HAY_AVISOS && !e.pidio && !e.avisos && !!hoja, [puso] = useState(invita);
  return (
    <View style={{ flex: 1, backgroundColor: C.verde }}>
      <ScrollView ref={rollo} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 16 }}>
        {!ve && <Animated.View style={{ flexGrow: 1, justifyContent: 'center', transform: [{ scale: entra.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }}>
          {hoja && h > 660 && !invita && <View style={{ marginBottom: 16, alignSelf: 'flex-start', borderRadius: 14, padding: 9, backgroundColor: '#fff' }}><Emblema h={hoja} s={76} /></View>}
          <Tx testID="fin" t={21} p="m" c="#fff">{cruzo ? t('cruzaste') : hoja ? `${hecha(e.mem, hoja) ? t('hojaLista', { n: hoja.n }) : t('hojaMitad', { n: hoja.n })}` : t('repasoListo')}</Tx>
          <Tx t={i === 'ko' ? (w < 380 ? 27 : 31) : hoja && fallos.length < items.length ? (w < 340 ? 30 : w < 380 ? 34 : 38) : w < 380 ? 38 : 44} p="g" c={C.ambar} style={{ letterSpacing: -1, marginTop: 2 }}>{fallos.length === items.length ? t('vuelveManana') : t(hoja && !volvia ? 'aPrimera' : 'buenasDe', { a: items.length - fallos.length, b: items.length })}</Tx>
          <Tx t={18} p="m" c="#fff" style={{ marginTop: 4 }}>{`${ahora < DICE ? t('llevas', { n: acertadas(e.mem, e.lic) }) : t('valen', { n: va })}\n${rumbo(e, hoy).replace('\n', ' ')}`}</Tx>
          {(!hoja || h > 600 || fallos.length === items.length) && fallos.length > 0 && <Tx t={15.5} c="#CFE6DA" style={{ marginTop: 6 }}>{mas < 0 ? t('bajaron', { n: -mas }) : t('porQueNo')}</Tx>}
          <View style={{ height: 22 }} />{!invita && <Marcador p={ahora} antes={antes} lic={e.lic} idioma={i} w={w - 40} prende={prende} />}
        </Animated.View>}
        {fallos.length > 0 && !invita && <Pressable testID="ver-fallos" accessibilityRole="button" accessibilityState={{ expanded: ve }} onPress={() => { setVe(!ve); rollo.current?.scrollTo({ y: 0, animated: false }); }} style={{ minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: ve ? 0 : 18 }}><Tx t={16.5} p="m" c="#fff">{fallos.length > 1 ? t('fallasteN', { n: fallos.length }) : t('fallasteUna')}</Tx><View style={{ transform: [{ rotate: ve ? '90deg' : '0deg' }] }}><Icono n="chevron-right" s={19} c="#fff" /></View></Pressable>}
        {ve && <View style={{ backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 16, paddingTop: 12 }}><Tx t={15.5}>{t(fallos.length > 1 ? 'vuelveA' : 'vuelveUna')}</Tx>{fallos.map((id) => { const x = items.find((y) => y.id === id)!; return <View key={id} style={s.leccion}>{x.f === 'senal' ? <View style={{ marginBottom: 6 }}><Senal id={x.senal} s={62} /></View> : <>{x.f === 'texto' && x.raya && <View style={{ marginBottom: 8, alignSelf: 'flex-start' }}><Raya encima k={x.raya} w={150} h={62} /></View>}<Enunciado it={x} i={i} /></>}<Respuesta it={x} i={i} t={16.5} /><Tx t={15}>{porque(x, i)}</Tx></View>; })}</View>}
      </ScrollView>
      {invita ? <Invita e={e} hoy={hoy} cambiar={cambiar} /> : <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}><View testID={puso && e.avisos ? 'aviso-puesto' : undefined} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 7 }}>{puso && e.avisos && <Icono n="bell" s={18} c={C.ambar} />}<Tx t={15} p="m" c={puso && e.avisos ? '#fff' : '#CFE6DA'}>{puso && e.avisos ? t('avisoPuesto', { h: t(`hora${e.hora ?? 19}`) }) : t('sigue')}</Tx></View><Boton grande tono="claro" id="otra" t={titulo} sub={sub} icono="arrow-right" alTocar={firme(() => seguir(paso))} /><Pressable testID="listo" accessibilityRole="button" onPress={firme(alSalir)} style={{ minHeight: 50, justifyContent: 'center' }}><Tx t={16.5} p="m" c="#fff" centro>{t('aInicio')}</Tx></Pressable></View>}
    </View>
  );
}
const s = StyleSheet.create({
  encima: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  panel: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 14, borderTopWidth: 5, boxShadow: '0px -6px 20px rgba(10,20,15,.14)' },
  leccion: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea },
});
