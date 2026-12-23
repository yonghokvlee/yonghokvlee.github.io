import '@expo/metro-runtime';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tejido } from './src/Adornos';
import { Ajustes, textoEdad } from './src/Ajustes';
import { Boton, Ficha, T } from './src/base';
import { useAgenda, usePrefs } from './src/datos';
import { Album, Inicio3, Reto, Trivia } from './src/Diario';
import { elegir, evaluar, otroDia, semana, type Contexto, type Plan } from './src/elegir';
import { anunciosDe, hoyGuate, periodoEn, proxima, sumar } from './src/logica';
import { Espacio } from './src/Patrocinio';
import { Semana } from './src/Semana';
import { inicial, Tarjeta } from './src/Tarjeta';
import { C, F } from './src/tema';
import { fechaCorta, nombreDia, TEXTOS } from './src/textos';

const minutoGuate = () => { const d = new Date(Date.now() - 6 * 3_600_000); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
/** Fecha y hora de Guatemala, al día aunque la app quede abierta de noche. */
function useAhora() {
  const leer = () => ({ hoy: hoyGuate(), ahora: minutoGuate() });
  const [v, setV] = useState(leer);
  useEffect(() => {
    const ver = () => setV(leer()), t = setInterval(ver, 60_000), a = AppState.addEventListener('change', ver);
    return () => { clearInterval(t); a.remove(); };
  }, []);
  return v;
}

function Inicio() {
  const m = useSafeAreaInsets(), { hoy, ahora } = useAhora(), agenda = useAgenda(), { prefs, cambiar } = usePrefs();
  const [elegida, setElegida] = useState<string | null>(null), [guardados, setGuardados] = useState(false), [lluvia, setLluvia] = useState(false), [ajustes, setAjustes] = useState(false), [abierto, setAbierto] = useState(''); // qué se desplegó, y de qué día
  const fecha = elegida && elegida >= hoy ? elegida : hoy;
  const { tres, mas, otro, pagados } = useMemo(() => {
    if (!prefs) return { tres: [], mas: [], otro: null, pagados: false };
    const c: Contexto = { ...prefs, fecha, hoy, ahora, lluvia }, gratis = elegir(agenda.eventos, c), pagados = c.gratis && !gratis.length,
      // Si nada gratis sirve ese día, mejor mostrar lo que cuesta (y decirlo) que una pantalla vacía.
      tres = pagados ? elegir(agenda.eventos, { ...c, gratis: false }) : gratis, van = new Set(tres.map((x) => x.evento.id));
    const mas = agenda.eventos.map((e) => evaluar(e, c)).filter((x): x is Plan => !!x && !van.has(x.evento.id)).sort((a, b) => b.puntos - a.puntos);
    return { tres, mas, otro: tres.length < 3 ? otroDia(agenda.eventos, c) : null, pagados: pagados && tres.length > 0 };
  }, [prefs, agenda, fecha, hoy, ahora, lluvia]);
  // Anota lo que salió hoy, y guarda tres días, para que mañana aparezca algo distinto.
  useEffect(() => {
    if (!prefs || fecha !== hoy) return;
    const ya = prefs.vistos[hoy] ?? [], faltan = tres.map((x) => x.evento.id).filter((id) => !ya.includes(id));
    if (faltan.length) cambiar({ vistos: { ...Object.fromEntries(Object.entries(prefs.vistos).filter(([d]) => d >= sumar(hoy, -3))), [hoy]: [...ya, ...faltan] } });
  }, [tres, fecha, hoy, prefs]);
  if (!prefs) return <View style={{ flex: 1, backgroundColor: C.azul }} />;
  const i = prefs.idioma, t = TEXTOS[i];
  const hecho = prefs.hechos.includes(hoy) ? prefs.hechos : [...prefs.hechos, hoy];
  const tarjeta = (plan: Plan, f: string, numero?: number) => {
    const id = plan.evento.id, si = prefs.guardados.includes(id);
    return <Tarjeta key={id} plan={plan} numero={numero} fecha={f} hoy={hoy} i={i} t={t} guardado={si} alGuardar={() => cambiar({ guardados: si ? prefs.guardados.filter((x) => x !== id) : [...prefs.guardados, id] })} fuimos={prefs.sellos.includes(id)} alIr={() => cambiar(prefs.sellos.includes(id) ? { sellos: prefs.sellos.filter((x) => x !== id) } : { sellos: [...prefs.sellos, id], hechos: hecho })} />;
  };
  const perfil = [prefs.edad !== null && textoEdad(prefs.edad, t), prefs.zona?.replace('Zona ', 'Z').replace('Carretera a', 'Carr.'), prefs.siesta && t.r.siesta].filter(Boolean).join(' · ');
  const guard = agenda.eventos.filter((e) => prefs.guardados.includes(e.id)).flatMap((e) => { const f = proxima(e, hoy); return f ? [{ e, f }] : []; }).sort((a, b) => a.f.localeCompare(b.f));
  const dias = semana(agenda.eventos, { ...prefs, fecha: hoy, hoy, ahora, lluvia: false });
  // Lo mejor de mañana que no salió hoy: un adelanto para volver.
  const manana = elegir(agenda.eventos, { ...prefs, fecha: sumar(hoy, 1), hoy, ahora, lluvia: false }).find((x) => !tres.some((y) => y.evento.id === x.evento.id));
  const verMas = abierto === `mas ${fecha}`, verSemana = abierto === `semana ${hoy}` && fecha === hoy;
  const [ad1, ad2] = anunciosDe(agenda, hoy, 2);
  const cuando = fecha === hoy ? '' : ` ${i === 'es' ? nombreDia(fecha, i).toLowerCase() : nombreDia(fecha, i)}`;
  return <View style={{ flex: 1, backgroundColor: C.cielo }} testID="listo">
    <StatusBar style="light" />
    <View testID="cabeza" style={[s.cabeza, { paddingTop: m.top + 4 }]}><View style={[s.ancho, s.fila]}>
      <T role="heading" numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T>
      <View style={{ flexDirection: 'row' }}>
        {(['es', 'en', 'ko'] as const).map((x) => <Pressable key={x} testID={`idioma-${x}`} accessibilityRole="button" accessibilityLabel={{ es: 'Español', en: 'English', ko: '한국어' }[x]} accessibilityState={{ selected: x === i }} onPress={() => cambiar({ idioma: x })} style={s.idioma}>
          <T numberOfLines={1} maxFontSizeMultiplier={1} style={{ fontSize: 14, color: x === i ? C.sol : C.blanco, fontFamily: x === i ? F.fuerte : F.texto }}>{{ es: 'Español', en: 'English', ko: '한국어' }[x]}</T>
        </Pressable>)}
      </View>
    </View></View>
    <Tejido alto={14} />
    <ScrollView contentContainerStyle={{ paddingBottom: m.bottom + 32, alignItems: 'center' }}><View style={[s.ancho, { paddingHorizontal: 10 }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias}>
        {Array.from({ length: 10 }, (_, n) => sumar(hoy, n)).map((f, n) => { const si = f === fecha && !guardados; return <Pressable key={f} testID={`dia-${f}`} accessibilityRole="button" accessibilityLabel={`${nombreDia(f, i)}, ${fechaCorta(f, i)}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => { setElegida(f); setGuardados(false); }} style={[s.dia, si && s.diaSi]}>
          <T style={[s.diaT, si && { color: C.tinta }]}>{n === 0 ? t.hoy : inicial(f, i)}</T><T style={[s.diaN, si && { color: C.tinta }]}>{+f.slice(8)}</T>
        </Pressable>; })}
      </ScrollView>
      <View style={[s.fila, { gap: 6, marginBottom: 6 }]}>
        <Pressable testID="perfil" accessibilityRole="button" accessibilityLabel={t.personalizar} onPress={() => setAjustes(true)} style={[s.perfil, !perfil && prefs.paso > 2 && { backgroundColor: C.sol, borderStyle: 'solid' }]}><T numberOfLines={1} style={{ fontFamily: F.medio, fontSize: 15 }}>{perfil || `+ ${t.tuPeque}`}</T></Pressable>
        <Ficha testID="gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
        <Ficha testID="lluvia" texto={t.llueve} activa={lluvia} onPress={() => setLluvia(!lluvia)} />
        {guardados || prefs.guardados.length || prefs.sellos.length ? <Ficha testID="guardados" texto={`♥ ${prefs.guardados.length}`} activa={guardados} onPress={() => setGuardados(!guardados)} /> : null}
      </View>
      {guardados ? <View>
        {guard.map(({ e, f }) => <View key={e.id}><T style={s.h}>{nombreDia(f, i)}, {fechaCorta(f, i)}</T>{tarjeta({ evento: e, periodo: periodoEn(e, f)!, razones: [], puntos: 0 }, f)}</View>)}
        <Album eventos={agenda.eventos} sellos={prefs.sellos} i={i} t={t} />
        {!guard.length ? <T style={s.vacio}>{t.vacioG}</T> : null}
      </View> : <View>
        <Inicio3 prefs={prefs} cambiar={cambiar} t={t} />
        {pagados ? <T testID="pagados" style={{ marginBottom: 4 }}>{t.sinGratisHay}</T> : null}
        <T role="heading" testID="titulo-dia" style={s.h}>{tres.length === 3 ? (cuando ? t.tresDia + cuando : prefs.edad === null ? t.tres : prefs.edad ? t.para(textoEdad(prefs.edad, t)) : t.paraBebe) : cuando ? t.pocosDia + cuando : tres.length && prefs.edad !== null ? t.hayPara(tres.length, prefs.edad ? textoEdad(prefs.edad, t) : null) : t.pocos}</T>
        {tres.map((x, n) => tarjeta(x, fecha, n + 1))}
        {fecha === hoy ? <Reto hoy={hoy} edad={prefs.edad} hechos={prefs.hechos} alHacer={() => cambiar({ hechos: hecho })} i={i} t={t} /> : null}
        {fecha === hoy ? <Trivia hoy={hoy} edad={prefs.edad} dada={prefs.trivia} aciertos={prefs.aciertos} alResponder={(op, bien) => cambiar({ trivia: { dia: hoy, op }, aciertos: prefs.aciertos + +bien })} i={i} t={t} /> : null}
        {fecha === hoy && manana ? <Pressable testID="manana" accessibilityRole="button" onPress={() => setElegida(sumar(hoy, 1))} style={s.manana}><T style={{ fontSize: 14, lineHeight: 20, color: C.gris }}>{t.manana1}</T><T style={{ fontFamily: F.fuerte }}>{manana.evento.titulo[i]}</T>{manana.evento.gancho ? <T style={{ fontSize: 15 }}>{manana.evento.gancho[i]}</T> : null}</Pressable> : null}
        {tres.length ? <Espacio p={ad1} i={i} t={t} lugar="tres" /> : null}
        {!tres.length ? <T style={s.vacio} testID="vacio">{cuando ? t.nada : t.nadaHoy}</T> : null}
        {otro ? <Boton testID="otro-dia" fuerte texto={`${t.mejor}: ${nombreDia(otro, i)}, ${fechaCorta(otro, i)}`} onPress={() => setElegida(otro)} /> : null}
        {tres.length < 3 && prefs.gratis && !pagados ? <View style={{ marginTop: 8 }}><Boton testID="sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /></View> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4, marginBottom: 8 }}>
          {mas.length && !verMas ? <Boton testID="ver-mas" texto={`${t.verMas} (${mas.length})`} onPress={() => setAbierto(`mas ${fecha}`)} /> : null}
          {fecha === hoy && dias.length > 2 && !verSemana ? <Boton testID="ver-semana" texto={t.semanaVer} onPress={() => setAbierto(`semana ${fecha}`)} /> : null}
        </View>
        {verSemana ? <Semana dias={dias} alElegir={setElegida} i={i} t={t} /> : null}
        {mas.length && verMas ? <T role="heading" style={[s.h, { marginTop: 12 }]}>{t.mas}</T> : null}
        {verMas && mas.map((x, n) => <Fragment key={x.evento.id}>{n === 6 ? <Espacio p={ad2} i={i} t={t} lugar="mas" /> : null}{tarjeta(x, fecha)}</Fragment>)}
      </View>}
      <T style={s.aviso}>{t.actualizada} {fechaCorta(agenda.actualizado, i)}. {t.aviso}</T>
    </View></ScrollView>
    <Ajustes visible={ajustes} cerrar={() => setAjustes(false)} prefs={prefs} cambiar={cambiar} t={t} />
  </View>;
}

export default function App() {
  const [listas] = useFonts({
    [F.texto]: require('@expo-google-fonts/baloo-2/400Regular/Baloo2_400Regular.ttf'),
    [F.medio]: require('@expo-google-fonts/baloo-2/600SemiBold/Baloo2_600SemiBold.ttf'),
    [F.fuerte]: require('@expo-google-fonts/baloo-2/700Bold/Baloo2_700Bold.ttf'),
  });
  return <SafeAreaProvider>{listas ? <Inicio /> : <View style={{ flex: 1, backgroundColor: C.azul }} />}</SafeAreaProvider>;
}

const s = StyleSheet.create({
  manana: { backgroundColor: C.blanco, borderRadius: 18, padding: 12, marginBottom: 8, borderLeftWidth: 6, borderLeftColor: C.rosa },
  ancho: { width: '100%', maxWidth: 560 },
  cabeza: { backgroundColor: C.azul, paddingHorizontal: 12, paddingBottom: 2, alignItems: 'center' },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  marca: { fontFamily: F.fuerte, fontSize: 22, lineHeight: 34, color: C.blanco },
  idioma: { minWidth: 44, minHeight: 44, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  dias: { gap: 6, paddingVertical: 8 },
  dia: { width: 50, height: 50, borderRadius: 13, backgroundColor: C.blanco, alignItems: 'center', justifyContent: 'center' },
  diaSi: { backgroundColor: C.sol },
  diaT: { fontSize: 13, lineHeight: 17, fontFamily: F.medio, color: C.gris },
  diaN: { fontSize: 19, lineHeight: 23, fontFamily: F.fuerte },
  perfil: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1.5, borderColor: C.azul, borderStyle: 'dashed', backgroundColor: C.blanco, paddingHorizontal: 10, justifyContent: 'center' },
  h: { fontFamily: F.fuerte, fontSize: 21, lineHeight: 28, marginBottom: 4, marginTop: 2 },
  vacio: { textAlign: 'center', paddingVertical: 36, fontSize: 18 },
  aviso: { fontSize: 13, lineHeight: 19, color: C.gris, marginTop: 18 },
});
