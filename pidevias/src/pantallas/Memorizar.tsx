import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { Estado, Mazo } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { calmar } from '../calma.ts';
import { useLeible } from '../voz.ts';
import { Escucha } from '../ui/Escucha.tsx';
import { MANDA, senal } from '../data/senales.ts';
import { DIAS_FICHA } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, BotonCasa, Icono, Tx } from '../ui/Base.tsx';
import { correcta, enunciado, porque } from '../ui/Pregunta.tsx';
import { Truco } from '../ui/Piezas.tsx';
import { Raya } from '../ui/Raya.tsx';
import { Otro, Senal } from '../ui/Senal.tsx';
/** En cuántos días distintos se ha recordado: con tres se queda. */
const Dias = ({ n, t, c = C.verde }: { n: number; t: string; c?: string }) => <View accessibilityLabel={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>{Array.from({ length: DIAS_FICHA }, (_, k) => <View key={k} style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: c, backgroundColor: k < n ? c : 'transparent' }} />)}<Tx t={14} p="m" c={c} style={{ marginLeft: 3 }}>{t}</Tx></View>;
/** Tarjetas para memorizar: se ve la pregunta, se piensa la respuesta y se toca para comprobarla. Lo que no salió vuelve tres tarjetas después.
 *  Aquí no se ganan puntos, porque cada quien se califica solo: al final se contestan las mismas como en el examen. */
export function Memorizar({ e, items, mazo, van: siguen, hoja, w, h, prende, hoy, cambiar, alSalir, contestar }: { e: Estado; items: Item[]; w: number; h: number; prende: boolean; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void; contestar: () => void; /** las que quedaron a medias */ mazo?: Mazo; /** las preguntas que vienen después */ van: Item[]; hoja?: string }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [cola, setCola] = useState(() => (mazo ? mazo.cola.flatMap((x) => items.find((y) => y.id === x) ?? []) : items)), [n, setN] = useState(mazo?.n ?? 0), [ve, setVe] = useState(false), [malas, setMalas] = useState<string[]>(mazo?.malas ?? []), [trad, setTrad] = useState(false), /** la respuesta no cabe: se aprieta en vez de obligar a bajar */ [junta, setJunta] = useState(false), alto = useRef(0), sube = useRef(new Animated.Value(0)).current;
  const it = cola[n], /** las que ya no van a volver */ van = items.length - new Set(cola.slice(n).map((x) => x.id)).size, [novato] = useState(!Object.keys(e.fichas ?? {}).length), /** un segundo toque seguido no abre la respuesta de la que sigue */ paso = useRef(0), abierta = useRef(0), /** cómo estaba todo antes de la última, por si se tocó sin querer */ [previa, setPrevia] = useState<{ cola: Item[]; malas: string[]; n: number; fichas: Estado['fichas'] } | null>(null), abrir = () => { if (!ve && Date.now() - paso.current > 350) { abierta.current = Date.now(); setVe(true); sube.setValue(0); Animated.timing(sube, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); } };
  const sigue = (si: boolean) => {
    // El segundo toque de «Ver la respuesta» cae donde aparece «La sabía»: no califica una respuesta que nadie leyó.
    if (Date.now() - abierta.current < 450) return;
    setPrevia({ cola, malas, n, fichas: e.fichas });
    const mal = si || malas.includes(it.id) ? malas : [...malas, it.id], orden = si || cola.filter((x) => x.id === it.id).length > 2 ? cola : [...cola.slice(0, n + 4), it, ...cola.slice(n + 4)], ids = (x: Item[]) => x.map((y) => y.id);
    if (si) sonar('bien'); setMalas(mal); setCola(orden);
    // Se guarda en qué tarjeta va, para seguir ahí si se sale.
    cambiar((x) => { const [u, c] = x.fichas?.[it.id] ?? [-1, 0], va = { ...x, mazo: n + 1 < orden.length ? { d: hoy, lic: x.lic, ids: ids(items), van: ids(siguen), hoja, cola: ids(orden), n: n + 1, malas: mal } : undefined }; return !si || u === hoy ? va : { ...va, fichas: { ...x.fichas, [it.id]: [hoy, Math.min(DIAS_FICHA, c + 1)] } }; });
    paso.current = Date.now(); setVe(false); setTrad(false); setJunta(false); setN(n + 1);
  };
  const deshace = () => {
    if (!previa) return; const a = previa, ids = (x: Item[]) => x.map((y) => y.id); setPrevia(null); setCola(a.cola); setMalas(a.malas); setN(a.n); setTrad(false); setJunta(false); abierta.current = Date.now(); sube.setValue(1); setVe(true);
    cambiar((x) => ({ ...x, fichas: a.fichas, mazo: { d: hoy, lic: x.lic, ids: ids(items), van: ids(siguen), hoja, cola: ids(a.cola), n: a.n, malas: a.malas } }));
  };
  useLeible(!it ? [] : ve ? [correcta(it, 'es'), porque(it, 'es')] : [it.f === 'senal' ? tx('es', MANDA[it.senal] ? 'queManda' : 'queSenal') : enunciado(it, 'es')]);
  const fin = n >= cola.length; useEffect(() => { if (fin) { sonar('fin'); calmar(700); } }, [fin]);
  if (fin) return (
    <View style={{ flex: 1, backgroundColor: C.verde }}>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20 }}>
        <View style={{ alignSelf: 'flex-start', borderRadius: 14, padding: 14, backgroundColor: '#fff', marginBottom: 18 }}><Icono n="cards" s={50} c={C.verde} g={2.1} /></View>
        <Tx testID="fichas-fin" t={w < 380 ? 38 : 44} p="g" c={C.ambar} style={{ letterSpacing: -1 }}>{t(malas.length > items.length * 0.6 ? 'fichasVuelven' : malas.length > items.length / 3 ? 'fichasCasi' : 'fichasFin')}</Tx>
        <Tx t={18} p="m" c="#fff" style={{ marginTop: 8 }}>{t('fichasA', { a: items.length - malas.length, b: items.length })}</Tx>
        <Tx t={16.5} c="#fff" style={{ marginTop: 18 }}>{t('fichasAhora')}</Tx><Tx t={15.5} c="#CFE6DA" style={{ marginTop: 10 }}>{t('fichasOtroDia')}</Tx>
      </View>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}><Boton grande tono="claro" id="contestar" t={t('contestar', { n: siguen.length })} icono="arrow-right" alTocar={contestar} /><Pressable testID="listo" accessibilityRole="button" onPress={alSalir} style={{ minHeight: 50, justifyContent: 'center' }}><Tx t={16.5} p="m" c="#fff" centro>{t('aInicio')}</Tx></Pressable></View>
    </View>
  );
  // La primera vez sale con traducción; cuando vuelve otro día, solo en español, como en el examen.
  const dias = e.fichas?.[it.id]?.[1] ?? 0, ex = i === 'es' ? null : i, img = it.f === 'texto' ? it.img : null, raya = it.f === 'texto' ? it.raya : null, s = it.f === 'senal' ? it.senal : null, /** su nombre ya está escrito en la placa: se pregunta qué manda */ manda = s && MANDA[s], dice = it.f === 'senal' ? tx('es', manda ? 'queManda' : 'queSenal') : enunciado(it, 'es'), dice2 = ex && (it.f === 'senal' ? tx(ex, manda ? 'queManda' : 'queSenal') : enunciado(it, ex));
  const bien = s && !manda ? senal(s).n.es : correcta(it, 'es'), bien2 = ex && (s && !manda ? senal(s).n[ex] : correcta(it, ex)), corta = bien.length <= 14, bajo = h < 640, medio = h < 860, g = junta ? 18 : s ? (ve ? 20 : 25) : dice.length > 90 || (ve && medio) ? 21 : dice.length < 60 && !img && !raya && !ve && !bajo ? 31 : bajo ? 22 : 25;
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><BotonCasa alTocar={alSalir} /><Tx t={17} p="g" style={{ flex: 1, paddingTop: 2 }}>{w < 350 && previa && !ve ? '' : t('memorizar')}</Tx>{previa && !ve && <Pressable testID="deshacer" accessibilityRole="button" onPress={deshace} style={{ height: 48, justifyContent: 'center', paddingHorizontal: 14 }}><Tx t={16} p="m" c={C.verde} style={{ paddingTop: 2 }}>{t('deshaz')}</Tx></Pressable>}<Escucha i={i} /><Tx testID="cuenta" t={17} p="m" c={C.gris} style={{ paddingRight: 18, paddingLeft: 4, paddingTop: 2 }}>{`${van} / ${items.length}`}</Tx></View>
      <View style={{ height: 3, backgroundColor: C.linea }}><View style={{ height: 3, width: `${(100 * van) / items.length}%`, backgroundColor: C.verde }} /></View>
      <Pressable testID="ficha" accessibilityRole="button" accessibilityLabel={ve ? bien : t('verRespuesta')} onPress={abrir} style={{ flex: 1 }}>
        <ScrollView key={`${n}${ve}`} onLayout={(ev) => { alto.current = ev.nativeEvent.layout.height; }} onContentSizeChange={(_, y) => { if (ve && alto.current && y > alto.current + 1) setJunta(true); }} showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View style={[x.rotulo, s && { backgroundColor: '#DCE8EC' }, ve && { flexGrow: 0 }]}><View style={[x.filo, { paddingVertical: junta ? 8 : ve || bajo ? 13 : 20 }, s && { borderColor: 'transparent' }]}>
            {s && <View style={{ alignItems: 'center', marginBottom: 14 }}><Senal id={s} s={Math.min(ve ? 110 : 200, h * (ve ? 0.16 : 0.29))} /></View>}
            {img && <View style={x.dibujo}><Otro id={img} s={Math.min(ve ? 80 : 130, h * (ve ? 0.12 : 0.19))} prende={prende} /></View>}{raya && <View style={{ marginBottom: 14, alignSelf: 'center' }}><Raya encima k={raya} w={Math.min(w - 76, 380)} h={Math.min(ve ? 90 : 140, h * (ve ? 0.13 : 0.19))} /></View>}
            <Tx t={g} p="g" c={s ? C.tinta : '#fff'} centro={!!s}>{dice}</Tx>{it.f === 'velo' && <Tx t={16} p="m" c="#CFE6DA">{tx('es', 'limite')}</Tx>}{dice2 && (ve || trad || dias === 0) && <Tx t={15.5} c={s ? C.gris : '#fff'} centro={!!s}>{dice2}</Tx>}
          </View></View>
          {!ve ? novato && n === 0 ? <Tx t={15.5} p="m" c={C.gris} style={{ marginHorizontal: 20, marginTop: 12 }}>{t('fichasPista')}</Tx> : dias > 0 && <View style={{ alignItems: 'center', paddingTop: 16, paddingBottom: 10 }}><Dias n={dias} t={t('quedan3', { n: dias })} c={C.gris} />{ex && <Pressable testID="traducir" accessibilityRole="button" onPress={() => setTrad(!trad)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}><Tx t={15.5} p="m" c={C.verde}>{t(trad ? 'quitaTrad' : 'verTrad')}</Tx></Pressable>}</View>
            : <Animated.View style={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingTop: medio ? 10 : 16, paddingBottom: medio ? 4 : 12, opacity: sube, transform: [{ translateY: sube.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
              <Tx testID="respuesta" t={corta ? (medio ? 44 : 60) : bajo || junta ? 22 : bien.length > 48 || medio ? 25 : 34} p="g" c={C.verde} style={{ letterSpacing: corta ? -1 : -0.3 }}>{bien}</Tx>{bien2 && bien2 !== bien && <Tx t={18} p="m" c={C.verde}>{bien2}</Tx>}
              <Truco id={it.id} i={i} st={{ marginTop: junta ? 5 : medio ? 8 : 12 }} /><Tx t={junta ? 15.5 : medio ? 16 : 17.5} style={{ marginTop: junta ? 5 : medio ? 9 : 14 }}>{porque(it, i)}</Tx>
            </Animated.View>}
        </ScrollView>
      </Pressable>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, minHeight: 86 }}>
        {ve ? <View style={{ flexDirection: 'row', gap: 12 }}><Pressable testID="no-sabia" accessibilityRole="button" onPress={() => sigue(false)} style={({ pressed }) => [x.mitad, { borderWidth: 2, borderColor: C.verde, opacity: pressed ? 0.6 : 1 }]}><Tx t={18} p="g" c={C.verde} centro style={{ lineHeight: 23, paddingTop: 2 }}>{t('noSabia')}</Tx></Pressable><Pressable testID="si-sabia" accessibilityRole="button" onPress={() => sigue(true)} style={({ pressed }) => [x.mitad, { backgroundColor: C.verde, opacity: pressed ? 0.8 : 1 }]}><Tx t={18} p="g" c="#fff" centro style={{ lineHeight: 23, paddingTop: 2 }}>{t('siSabia')}</Tx></Pressable></View>
          : <Boton id="ver-respuesta" grande t={t('verRespuesta')} alTocar={abrir} />}
      </View>
    </View>
  );
}
const x = StyleSheet.create({
  rotulo: { flexGrow: 1, margin: 8, marginTop: 11, marginBottom: 0, backgroundColor: C.verde, borderRadius: 14, padding: 5 }, filo: { flexGrow: 1, borderWidth: 2, borderColor: 'rgba(255,255,255,.92)', borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' }, dibujo: { alignItems: 'center', alignSelf: 'center', backgroundColor: '#EEF2EF', borderRadius: 10, paddingHorizontal: 22, paddingVertical: 10, marginBottom: 14 },
  mitad: { flex: 1, minHeight: 66, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
