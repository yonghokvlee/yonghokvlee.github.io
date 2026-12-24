import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item, Licencia } from '../data/tipos.ts';
import { anotar, cuantasSabe, LARGO, nivel, sumarDia } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { MIO, Vehiculo } from '../ui/Autos.tsx';
import { BotonCasa, Boton, Dejar, Icono, Tx } from '../ui/Base.tsx';
import { cuentas, Marcador } from '../ui/Marcador.tsx';
import { correcta, enunciado, porque, Pregunta, type Dicho } from '../ui/Pregunta.tsx';
import { Senal } from '../ui/Senal.tsx';

/** El avance es una calle: las rayas son las preguntas y el carro va por donde vas. */
export function Avance({ w, n, de, prende, lic, alSalir }: { lic: Licencia; w: number; n: number; de: number; prende: boolean; alSalir: () => void }) {
  const largo = w - 58 - 16, x = useRef(new Animated.Value(0)).current, mio = MIO[lic], paso = (largo - 46) / de;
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

export function Vuelta({ e, items, w, h, prende, hoy, cambiar, alSalir, otra, examen }: { examen: () => void; e: Estado; items: Item[]; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; otra: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  const [cola, setCola] = useState(items), [n, setN] = useState(0), [dicho, setDicho] = useState<Dicho>(null), [bien, setBien] = useState(false), [quiere, setQuiere] = useState(false), [fin, setFin] = useState(false), [primera] = useState(!Object.keys(e.mem).length);
  // Cómo venía cada una antes de esta respuesta, para decir si ya quedó memorizada.
  const antes = useRef(cuantasSabe(e.mem, e.lic, hoy)), fallos = useRef<string[]>([]), [paso, setPaso] = useState<'nueva' | 'casi' | null>(null), sube = useRef(new Animated.Value(0)).current;
  const it = cola[n], vez = useMemo(() => (e.mem[it.id]?.n ?? 0) + (n >= items.length ? 1 : 0), [it.id, n]);
  const decir = (d: Dicho, ok: boolean) => {
    if (dicho !== null) return;
    setDicho(d); setBien(ok); sonar(ok ? 'bien' : 'mal');
    // Lo que se falla vuelve una vez más al final de la vuelta.
    if (!ok && !fallos.current.includes(it.id)) { fallos.current.push(it.id); setCola((c) => [...c, it]); }
    const mem = anotar(e.mem, it.id, ok, hoy), era = nivel(e.mem, it.id, hoy), queda = nivel(mem, it.id, hoy);
    setPaso(!ok ? null : queda !== 'sabida' ? 'casi' : era !== 'sabida' ? 'nueva' : null); cambiar((x) => ({ ...x, mem: anotar(x.mem, it.id, ok, hoy) }));
    sube.setValue(0); Animated.timing(sube, { toValue: 1, duration: 280, delay: it.f === 'cruce' || it.f === 'calle' ? 350 : 60, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start();
  };
  const seguir = () => { if (n + 1 < cola.length) { setN(n + 1); setDicho(null); return; } cambiar((x) => ({ ...x, racha: sumarDia(x.racha, hoy) })); sonar('fin'); setFin(true); };
  if (fin) return <Fin examen={examen} e={e} items={items} fallos={fallos.current} antes={antes.current} w={w} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={alSalir} otra={otra} />;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Avance w={w} n={n + (dicho !== null ? 1 : 0)} de={cola.length} prende={prende} lic={e.lic} alSalir={() => (n === 0 && dicho === null ? alSalir() : setQuiere(true))} />
      {primera && n === 0 && <Tx t={15} p="m" c={C.verde} style={{ paddingHorizontal: 20, paddingTop: 4 }}>{t('calienta')}</Tx>}
      <View style={{ flex: 1 }}><Pregunta key={`${it.id}-${n}`} it={it} vez={vez} idioma={i} w={w} h={h} prende={prende} dicho={dicho} alDecir={decir} /></View>
      {dicho !== null && <Animated.View style={[s.panel, { backgroundColor: bien ? C.verde : '#fff', borderTopColor: bien ? C.verde : C.rojo, transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [320, 0] }) }] }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 6 }}>{bien && <Pide prende={prende} />}<Tx t={23} p="g" c={bien ? '#fff' : C.rojo} style={{ paddingTop: 3, flexShrink: 1 }}>{bien ? t('cabal') : t('casi')}</Tx>{paso && <Tx testID="paso" t={16} p="g" c={C.ambar} style={{ flex: 1, textAlign: 'right', lineHeight: 20, paddingTop: 2 }}>{t(paso === 'nueva' ? 'masUna' : 'otraVez')}</Tx>}</View>
        {(it.f === 'cruce' || (!bien && it.f !== 'calle')) && <Tx t={16.5} p="m" c={bien ? '#fff' : C.tinta}>{correcta(it, i)}</Tx>}
        <Tx t={16} c={bien ? '#EAF5EF' : C.tinta}>{porque(it, i)}</Tx>
        <Tx t={13} c={bien ? '#B7D6C6' : C.gris} style={{ marginTop: 5, marginBottom: 13 }}>{fuente(i, it.a)}</Tx>
        <Boton id="seguir" t={t('seguir')} tono={bien ? 'claro' : 'verde'} alTocar={seguir} />
      </Animated.View>}
      {quiere && <Dejar titulo={t('salirQ')} sub={t('salirSub')} seguir={t('quedarme')} salir={t('salir')} alSeguir={() => setQuiere(false)} alSalir={alSalir} />}
    </View>
  );
}
function Fin({ examen, e, items, fallos, antes, w, prende, hoy, cambiar, alSalir, otra }: { examen: () => void; e: Estado; items: Item[]; fallos: string[]; antes: number; w: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; otra: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), { n, de, faltan } = cuentas(e.mem, e.lic, hoy), mas = n - antes, a = items.length - fallos.length;
  // Se celebra una sola vez, al cruzar la línea.
  const [cruzo] = useState(!e.cruzo && faltan === 0);
  useEffect(() => { if (cruzo) cambiar((x) => ({ ...x, cruzo: true })); }, []);
  const manana = Object.values(e.mem).filter((m) => m.v <= hoy + 1).length, quedan = de - n;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ backgroundColor: C.verde, paddingTop: 2, paddingBottom: 2 }}><Marcador m={e.mem} lic={e.lic} hoy={hoy} idioma={i} w={w} prende={prende} antes={antes} cabeza={<Tx testID="fin" t={25} p="g" c={C.ambar} style={{ lineHeight: 31 }}>{mas > 1 ? t('sumaste', { n: mas }) : mas === 1 ? t('sumasteUna') : t('ninguna')}</Tx>} /></View>
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          {cruzo && <View style={{ marginBottom: 18 }}><Tx t={32} p="g" c={C.verde} testID="cruzaste">{t('cruzaste')}</Tx><Tx t={17} style={{ marginBottom: 12 }}>{t('cruzasteSub')}</Tx><Boton id="a-examen" tono="claro" t={t('examen')} icono="clipboard-check" alTocar={examen} /></View>}
          <Tx t={21} p="g">{fallos.length ? t('finBien', { a, n: items.length }) : t('perfecta')}</Tx>
          <Tx t={16} c={C.gris}>{[e.racha.n > 1 ? `${t('diasSeg', { n: e.racha.n })}.` : '', manana ? t('manana', { n: manana }) : ''].filter(Boolean).join(' ')}</Tx>
          {fallos.length > 0 && <View style={{ marginTop: 20 }}><Tx t={18} p="g" style={{ marginBottom: 2 }}>{t('yaSabes')}</Tx>{fallos.map((id) => { const x = items.find((y) => y.id === id)!; return <View key={id} style={s.leccion}>{x.f === 'senal' ? <View style={{ marginBottom: 6 }}><Senal id={x.senal} s={62} /></View> : <Tx t={15} c={C.gris}>{enunciado(x, i)}</Tx>}<Tx t={16.5} p="m">{correcta(x, i)}</Tx><Tx t={15}>{porque(x, i)}</Tx></View>; })}</View>}
        </View>
      </ScrollView>
      <View style={s.pie}><Boton id="otra" t={quedan ? t('memorizarMas', { n: LARGO }) : t('repasarHoy', { n: LARGO })} icono="arrow-right" alTocar={otra} /><Pressable testID="listo" accessibilityRole="button" onPress={alSalir} style={{ minHeight: 50, justifyContent: 'center' }}><Tx t={16.5} p="m" c={C.verde} centro>{t('aInicio')}</Tx></Pressable></View>
    </View>
  );
}
const s = StyleSheet.create({
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18, borderTopWidth: 5 },
  leccion: { paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea }, pie: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 6, borderTopWidth: 1, borderTopColor: C.linea },
});
