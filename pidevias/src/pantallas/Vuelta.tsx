import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item, Licencia } from '../data/tipos.ts';
import { anotar, NOTA_MINIMA, notaEstimada, sumarDia } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { Vehiculo } from '../ui/Autos.tsx';
import { BotonCasa, Boton, Dejar, Elige, Icono, Tx } from '../ui/Base.tsx';
import { FranjaViaje } from '../ui/Viaje.tsx';
import { kmPor, llegadas, miAuto, SEGUIDOS, siguiente } from '../viaje.ts';
import { Camino } from '../ui/Camino.tsx';
import { correcta, enunciado, porque, Pregunta, type Dicho } from '../ui/Pregunta.tsx';

/** El avance es una calle: las rayas son las preguntas y el carro va por donde vas. */
export function Avance({ w, n, de, prende, auto, alSalir }: { auto: string; w: number; n: number; de: number; prende: boolean; alSalir: () => void }) {
  const largo = w - 58 - 16, x = useRef(new Animated.Value(0)).current, mio = miAuto(auto), paso = (largo - 46) / de;
  useEffect(() => { Animated.timing(x, { toValue: n * paso, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [n, paso, x]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 54 }}>
      <BotonCasa alTocar={alSalir} />
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: de, now: n }} style={{ width: largo, height: 30, borderRadius: 6, backgroundColor: C.asfalto, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: 9, gap: 7 }}>{Array.from({ length: de }, (_, i) => <View key={i} style={{ flex: 1, height: 3, backgroundColor: i < n ? C.ambar : 'rgba(255,255,255,.6)' }} />)}</View>
        <Animated.View style={{ position: 'absolute', left: 2, width: 42, height: 30, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { rotate: '90deg' }] }}><Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.48 : 0.72} prende={prende} /></Animated.View>
      </View>
    </View>
  );
}
/** La flecha del pidevías: parpadea cuando acertás. */
const Pide = ({ prende }: { prende: boolean }) => <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: prende ? C.ambar : '#0A4A30', alignItems: 'center', justifyContent: 'center' }}><Icono n="arrow-right" s={21} c={prende ? '#3A2600' : '#4D7D67'} g={3.4} /></View>;

export function Vuelta({ e, items, w, h, prende, hoy, cambiar, alSalir, otra, alVolante }: { alVolante: () => void; e: Estado; items: Item[]; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; otra: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const [cola, setCola] = useState(items), [n, setN] = useState(0), [dicho, setDicho] = useState<Dicho>(null), [bien, setBien] = useState(false), [quiere, setQuiere] = useState(false), [fin, setFin] = useState(false), [primera] = useState(!Object.keys(e.mem).length);
  const antes = useRef(Object.keys(e.mem).length ? notaEstimada(e.mem, e.lic, hoy) : 28), fallos = useRef<string[]>([]), kmAntes = useRef(e.km), seguidos = useRef(0), [gano, setGano] = useState(0), sube = useRef(new Animated.Value(0)).current;
  const it = cola[n], vez = useMemo(() => (e.mem[it.id]?.n ?? 0) + (n >= items.length ? 1 : 0), [it.id, n]);
  const decir = (d: Dicho, ok: boolean) => {
    if (dicho !== null) return;
    setDicho(d); setBien(ok); sonar(ok ? 'bien' : 'mal');
    // Lo que se falla vuelve una vez más al final de la vuelta.
    if (!ok && !fallos.current.includes(it.id)) { fallos.current.push(it.id); setCola((c) => [...c, it]); }
    // Solo suma lo que se acierta a la primera; del tercero seguido en adelante vale más.
    seguidos.current = ok ? seguidos.current + 1 : 0; const km = ok && n < items.length ? kmPor(seguidos.current) : 0; setGano(km);
    if (n < items.length) cambiar((x) => ({ ...x, km: x.km + km, mem: anotar(x.mem, it.id, ok, hoy) }));
    sube.setValue(0); Animated.timing(sube, { toValue: 1, duration: 280, delay: it.f === 'cruce' || it.f === 'calle' ? 350 : 60, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start();
  };
  const seguir = () => { if (n + 1 < cola.length) { setN(n + 1); setDicho(null); return; } cambiar((x) => ({ ...x, racha: sumarDia(x.racha, hoy) })); sonar('fin'); setFin(true); };
  if (fin) return <Fin kmAntes={kmAntes.current} alVolante={alVolante} e={e} items={items} fallos={fallos.current} antes={antes.current} w={w} h={h} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={alSalir} otra={otra} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Avance w={w} n={n + (dicho !== null ? 1 : 0)} de={cola.length} prende={prende} auto={e.auto} alSalir={() => (n === 0 && dicho === null ? alSalir() : setQuiere(true))} />
      {primera && n === 0 && <Tx t={15} p="m" c={C.verde} style={{ paddingHorizontal: 20, paddingTop: 4 }}>{t('calienta')}</Tx>}
      <View style={{ flex: 1 }}><Pregunta key={`${it.id}-${n}`} it={it} vez={vez} idioma={i} w={w} h={h} prende={prende} dicho={dicho} alDecir={decir} /></View>
      {dicho !== null && <Animated.View style={[s.panel, { backgroundColor: bien ? C.verde : '#fff', borderTopColor: bien ? C.verde : C.rojo, transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [320, 0] }) }] }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 6 }}>{bien && <Pide prende={prende} />}<Tx t={23} p="g" c={bien ? '#fff' : C.rojo} style={{ paddingTop: 3, flexShrink: 1 }}>{bien ? t('cabal') : t('casi')}</Tx>{gano > 0 && <View style={{ flex: 1, alignItems: 'flex-end' }}><Tx testID="suma-km" t={19} p="g" c={C.ambar} style={{ lineHeight: 23, paddingTop: 2 }}>{t('sumaKm', { n: gano })}</Tx>{seguidos.current >= SEGUIDOS && <Tx t={13.5} p="m" c="#fff">{t('seguidas', { n: seguidos.current })}</Tx>}</View>}</View>
        {(it.f === 'cruce' || (!bien && it.f !== 'calle')) && <Tx t={16.5} p="m" c={bien ? '#fff' : C.tinta}>{correcta(it, i)}</Tx>}
        <Tx t={16} c={bien ? '#EAF5EF' : C.tinta}>{porque(it, i)}</Tx>
        <Tx t={13} c={bien ? '#B7D6C6' : C.gris} style={{ marginTop: 5, marginBottom: 13 }}>{fuente(i, it.a)}</Tx>
        <Boton id="seguir" t={t('seguir')} tono={bien ? 'claro' : 'verde'} alTocar={seguir} />
      </Animated.View>}
      {quiere && <Dejar titulo={t('salirQ')} sub={t('salirSub')} seguir={t('quedarme')} salir={t('salir')} alSeguir={() => setQuiere(false)} alSalir={alSalir} />}
    </View>
  );
}
function Fin({ kmAntes, alVolante, e, items, fallos, antes, w, h, prende, hoy, cambiar, alSalir, otra }: { kmAntes: number; alVolante: () => void; e: Estado; items: Item[]; fallos: string[]; antes: number; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; otra: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), nota = notaEstimada(e.mem, e.lic, hoy), meta = NOTA_MINIMA[e.lic], a = items.length - fallos.length;
  // Se celebra una sola vez, al cruzar la meta con respuestas suficientes para que la estimación valga algo.
  const [cruzo] = useState(!e.cruzo && nota >= meta && Object.keys(e.mem).length >= 24);
  useEffect(() => { if (cruzo) cambiar((x) => ({ ...x, cruzo: true })); }, []);
  const manana = Object.values(e.mem).filter((m) => m.v <= hoy + 1).length, [pide] = useState(!e.eligioLic);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <Camino w={w} h={Math.max(280, h * 0.42)} nota={nota} antes={antes} meta={meta} idioma={i} prende={prende} rotulo={t('pasa', { n: meta })} auto={e.auto} />
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          {cruzo && <><Tx t={34} p="g" c={C.verde} testID="cruzaste">{t('cruzaste', { n: meta })}</Tx><Tx t={17} style={{ marginBottom: 16 }}>{t('cruzasteSub')}</Tx></>}
          <Tx t={cruzo ? 20 : 27} p="g" testID="fin">{fallos.length ? t('finBien', { a, n: items.length }) : t('perfecta')}</Tx>
          <Tx t={16.5} c={C.gris}>{[nota > antes && antes > 28 ? `${t('sube', { n: nota - antes })}.` : '', e.racha.n > 1 ? `${t('diasSeg', { n: e.racha.n })}.` : '', manana ? t('manana', { n: Math.min(8, manana) }) : ''].filter(Boolean).join(' ')}</Tx>
          <View style={{ marginTop: 18 }}><FranjaViaje e={e} antes={kmAntes} gano={e.km - kmAntes} w={w - 40} /></View>
          {pide && <View style={{ marginTop: 20, gap: 10 }}><Tx t={18} p="g">{t('licTitulo')}</Tx><Elige<Licencia> id="lic" v={e.eligioLic ? e.lic : null} ops={[['C', t('licC')], ['M', t('licM')], ['B', t('licB')]]} alElegir={(lic) => cambiar((x) => ({ ...x, lic, eligioLic: true }))} /></View>}
          {fallos.length > 0 && <View style={{ marginTop: 22 }}><Tx t={18} p="g" style={{ marginBottom: 2 }}>{t('yaSabes')}</Tx>{fallos.slice(0, 4).map((id) => { const x = items.find((y) => y.id === id)!; return <View key={id} style={s.leccion}><Tx t={15} c={C.gris}>{enunciado(x, i)}</Tx><Tx t={16.5} p="m">{porque(x, i)}</Tx></View>; })}</View>}
        </View>
      </ScrollView>
      <View style={s.pie}><Boton id="otra" t={t('otra')} sub={llegadas(e.kmVisto, e.km)[0] ? t('llegaste', { p: llegadas(e.kmVisto, e.km)[0].n }) : siguiente(e.km) ? t('faltanKm', { n: siguiente(e.km)!.km - e.km, p: siguiente(e.km)!.n }) : undefined} icono="arrow-right" alTocar={otra} /><View style={{ flexDirection: 'row' }}><Pressable testID="a-volante" accessibilityRole="button" onPress={alVolante} style={s.enlace}><Tx t={16.5} p="m" c={C.verde} centro>{t('manejar')}</Tx></Pressable><Pressable testID="listo" accessibilityRole="button" onPress={alSalir} style={s.enlace}><Tx t={16.5} p="m" c={C.verde} centro>{t('aInicio')}</Tx></Pressable></View></View>
    </View>
  );
}
const s = StyleSheet.create({
  enlace: { flex: 1, minHeight: 50, justifyContent: 'center' },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18, borderTopWidth: 5 },
  leccion: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea }, pie: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: C.linea },
});
