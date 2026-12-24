import '@expo/metro-runtime';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Barrilete } from './src/Barrilete';
import { Ajustes, textoEdad } from './src/Ajustes';
import { Boton, Ficha, T } from './src/base';
import { useAgenda, usePrefs } from './src/datos';
import { Idiomas } from './src/Idiomas';
import { Intro } from './src/Intro';
import { Inicio3 } from './src/Inicio3';
import { Eventos } from './src/Eventos';
import { porVenir } from './src/agenda';
import { elegir, evaluar, MEMORIA, otroDia, semana, type Contexto, type Plan } from './src/elegir';
import { anunciosDe, hoyGuate, periodoEn, proxima, sumar } from './src/logica';
import { Espacio } from './src/Patrocinio';
import { Semana } from './src/Semana';
import { inicial, Tarjeta } from './src/Tarjeta';
import { C, dibujoDe, F, fondoDe } from './src/tema';
import { fechaCorta, horario, nombreDia, precioDe, TEXTOS } from './src/textos';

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

const NOCHE = 19 * 60; // desde las siete ya no se sale con peques: lo útil es el plan de mañana
const TANDA = 10; // cuántos planes más se dibujan por vez: en teléfonos lentos, sesenta de golpe se traban
type Vista = 'hoy' | 'eventos' | 'guardados';
function Inicio() {
  const m = useSafeAreaInsets(), { hoy, ahora } = useAhora(), agenda = useAgenda(), { prefs, cambiar } = usePrefs();
  const [elegida, setElegida] = useState<string | null>(null), [vista, setVista] = useState<Vista>('hoy'), [lluvia, setLluvia] = useState(false), [ajustes, setAjustes] = useState(false), [abierto, setAbierto] = useState(''), [hasta, setHasta] = useState(TANDA); // qué se desplegó, y de qué día
  const noche = ahora >= NOCHE, base = noche ? sumar(hoy, 1) : hoy, fecha = elegida && elegida >= hoy ? elegida : base;
  const { tres, mas, otro, pagados } = useMemo(() => {
    if (!prefs) return { tres: [], mas: [], otro: null, pagados: false };
    const c: Contexto = { ...prefs, fecha, hoy, ahora, lluvia }, gratis = elegir(agenda.eventos, c), pagados = c.gratis && !gratis.length,
      // Si nada gratis sirve ese día, mejor mostrar lo que cuesta (y decirlo) que una pantalla vacía.
      tres = pagados ? elegir(agenda.eventos, { ...c, gratis: false }) : gratis, van = new Set(tres.map((x) => x.evento.id));
    const mas = agenda.eventos.map((e) => evaluar(e, c)).filter((x): x is Plan => !!x && !van.has(x.evento.id)).sort((a, b) => b.puntos - a.puntos);
    return { tres, mas, otro: tres.length < 3 ? otroDia(agenda.eventos, c) : null, pagados: pagados && tres.length > 0 };
  }, [prefs, agenda, fecha, hoy, ahora, lluvia]);
  // Anota lo que salió hoy, y lo guarda un mes, para que mañana aparezca algo distinto.
  useEffect(() => {
    if (!prefs || fecha !== base) return;
    const ya = prefs.vistos[fecha] ?? [], faltan = tres.map((x) => x.evento.id).filter((id) => !ya.includes(id));
    if (faltan.length) cambiar({ vistos: { ...Object.fromEntries(Object.entries(prefs.vistos).filter(([d]) => d >= sumar(hoy, -MEMORIA))), [fecha]: [...ya, ...faltan] } });
  }, [tres, fecha, base, hoy, prefs]);
  // «Atrás» en Android regresa a los planes de hoy antes de cerrar la app.
  useEffect(() => {
    if (vista === 'hoy' && fecha === base) return;
    const a = BackHandler.addEventListener('hardwareBackPress', () => { setVista('hoy'); setElegida(null); return true; });
    return () => a.remove();
  }, [vista, fecha, base]);
  if (!prefs) return <View style={{ flex: 1, backgroundColor: C.blanco }} />;
  const i = prefs.idioma, t = TEXTOS[i], fondo = fondoDe(fecha);
  if (prefs.paso < 0) return <View style={{ flex: 1 }} testID="listo"><StatusBar style="light" /><Intro paso={prefs.paso} ir={(paso) => cambiar({ paso })} fondo={fondo} i={i} alIdioma={(idioma) => cambiar({ idioma })} t={t} /></View>;
  const ir = (v: Vista) => { setVista(v); setAbierto(''); };
  const tarjeta = (plan: Plan, f: string, numero?: number) => {
    const id = plan.evento.id, si = prefs.guardados.includes(id);
    return <Tarjeta key={id} justo={prefs.paso < 3} plan={plan} numero={numero} fecha={f} hoy={hoy} i={i} t={t} guardado={si} alGuardar={() => cambiar({ guardados: si ? prefs.guardados.filter((x) => x !== id) : [...prefs.guardados, id] })} />;
  };
  const perfil = [prefs.edad !== null && textoEdad(prefs.edad, t), prefs.zona?.replace('Zona ', 'Z').replace('Carretera a', 'Carr.'), prefs.siesta && t.r.siesta].filter(Boolean).join(' · ');
  const guard = agenda.eventos.filter((e) => prefs.guardados.includes(e.id)).flatMap((e) => { const f = proxima(e, hoy); return f ? [{ e, f }] : []; }).sort((a, b) => a.f.localeCompare(b.f));
  const dias = semana(agenda.eventos, { ...prefs, fecha: base, hoy: base, ahora: noche ? 0 : ahora, lluvia: false });
  const agendados = porVenir(agenda.eventos, prefs, hoy, ahora), pronto = agendados.filter((x) => !x.largo && x.fecha > fecha && !tres.some((y) => y.evento.id === x.plan.evento.id)).slice(0, 4);
  const [primero, ...resto] = tres;
  const verMas = abierto === `mas ${fecha}`, verSemana = abierto === `semana ${fecha}` && fecha === base;
  const [ad1, ad2] = anunciosDe(agenda, hoy, 2);
  const cuando = fecha === hoy ? '' : nombreDia(fecha, i);
  return <View style={{ flex: 1, backgroundColor: C.blanco }} testID="listo">
    <StatusBar style="light" />
    <View testID="cabeza" style={[s.cabeza, { paddingTop: m.top, backgroundColor: fondo }]}><View style={[s.ancho, s.fila, { flexWrap: 'wrap' }]}>
      <T role="heading" numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T>
      <Idiomas i={i} alElegir={(idioma) => cambiar({ idioma })} />
    </View></View>
    <ScrollView key={vista} contentContainerStyle={{ paddingBottom: 28, alignItems: 'center' }}><View style={[s.ancho, { paddingHorizontal: 16 }]}>
      {vista === 'guardados' ? <View>
        <T role="heading" style={s.titulo}>{t.guardados}</T>
        {guard.map(({ e, f }, n) => <View key={e.id}>{guard[n - 1]?.f === f ? null : <T style={s.fecha}>{nombreDia(f, i)}, {fechaCorta(f, i)}</T>}{tarjeta({ evento: e, periodo: periodoEn(e, f)!, razones: [], puntos: 0 }, f)}</View>)}
        {!guard.length ? <View style={s.vacio}>
          <View style={{ flexDirection: 'row', gap: 14 }}>{tres.map((x) => <Barrilete key={x.evento.id} semilla={x.evento.id} cual={dibujoDe(x.evento)} lado={84} />)}</View>
          <T style={{ lineHeight: 25, marginVertical: 14 }}>{t.vacioG}</T>
          <View style={{ flexDirection: 'row' }}><Boton testID="a-planes" fuerte texto={t.verPlanes} onPress={() => ir('hoy')} /></View>
        </View> : null}
      </View> : vista === 'eventos' ? <Eventos eventos={agenda.eventos} lista={agendados} hoy={hoy} ahora={ahora} prefs={prefs} cambiar={cambiar} tarjeta={tarjeta} i={i} t={t} /> : <View>
        <View testID="campo" style={[s.campo, { backgroundColor: fondo }]}>
        {prefs.paso < 3 ? <T role="heading" testID="lema" style={s.lema}>{t.lema}</T> : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias}>
          {Array.from({ length: 10 }, (_, n) => sumar(hoy, n)).map((f, n) => { const si = f === fecha; return <Pressable key={f} testID={`dia-${f}`} accessibilityRole="button" accessibilityLabel={`${nombreDia(f, i)}, ${fechaCorta(f, i)}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => { setElegida(f); setLluvia(false); }} style={[s.dia, si && { borderBottomColor: C.amarillo }]}>
            <T style={s.diaT}>{n === 0 ? t.hoy : inicial(f, i)}</T><T style={[s.diaN, si && { color: C.blanco }]}>{+f.slice(8)}</T>
          </Pressable>; })}
        </ScrollView>}
        {prefs.paso > 2 ? <View style={[s.fila, { gap: 6 }]}>
          <Pressable testID="perfil" accessibilityRole="button" accessibilityLabel={t.personalizar} onPress={() => setAjustes(true)} style={s.perfil}><T numberOfLines={2} style={{ fontFamily: F.medio, fontSize: 14, lineHeight: 18, color: C.blanco, textDecorationLine: 'underline' }}>{perfil || t.tuPeque}</T></Pressable>
          <Ficha claro testID="gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
          <Ficha claro testID="lluvia" texto={t.llueve} activa={lluvia} onPress={() => setLluvia(!lluvia)} />
        </View> : null}
        <Inicio3 prefs={prefs} cambiar={cambiar} t={t} />
        {pagados ? <T testID="pagados" style={{ marginBottom: 4, color: C.blanco }}>{t.sinGratisHay}</T> : null}
        {!tres.length ? null : <T role="heading" testID="titulo-dia" style={s.sobre}>{tres.length === 3 && fecha === sumar(hoy, 1) && prefs.edad !== null ? `${t.manana}: ${prefs.edad ? t.para(textoEdad(prefs.edad, t)) : t.paraBebe}` : tres.length === 3 ? (cuando ? t.tresDia(cuando) : prefs.edad === null ? t.tres : prefs.edad ? t.para(textoEdad(prefs.edad, t)) : t.paraBebe) : cuando ? t.pocosDia(cuando) : tres.length && prefs.edad !== null ? t.hayPara(tres.length, prefs.edad ? textoEdad(prefs.edad, t) : null) : t.pocos}</T>}
        {primero ? tarjeta(primero, fecha, 1) : null}
        {!tres.length ? <T style={{ fontSize: 16, lineHeight: 25, paddingVertical: 12, color: C.blanco }} testID="vacio">{cuando ? t.nada : t.nadaHoy}</T> : null}
        </View>
        {resto.map((x, n) => tarjeta(x, fecha, n + 2))}
        {otro ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="otro-dia" fuerte texto={t.mejor(nombreDia(otro, i), fechaCorta(otro, i))} onPress={() => setElegida(otro)} /></View> : null}
        {tres.length < 3 && prefs.gratis && !pagados ? <Boton testID="sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /> : null}
        {tres.length ? <Espacio p={ad1} i={i} t={t} lugar="tres" /> : null}
        {fecha === base && pronto.length ? <View testID="vienen" style={{ marginTop: 20 }}><T role="heading" style={s.h}>{t.vienen}</T>
          {pronto.map(({ fecha: f, plan: { evento: e, periodo: p } }) => <Pressable key={e.id} testID={`viene-${e.id}`} accessibilityRole="button" onPress={() => setElegida(f)} style={s.viene}>
            <T style={s.margen}>{inicial(f, i)} {+f.slice(8)}</T><View style={{ flex: 1 }}><T numberOfLines={1} style={{ fontFamily: F.medio }}>{e.titulo[i]}</T><T numberOfLines={1} style={{ fontSize: 14, lineHeight: 20, color: C.gris }}>{horario(p, e, t)} · {precioDe(e, t)} · {e.lugar.split(',')[0]}</T></View></Pressable>)}
        </View> : null}
        {agendados.length ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="todos-eventos" fuerte texto={t.verEventos(agendados.length)} onPress={() => ir('eventos')} /></View> : null}
        <View style={{ flexDirection: 'row', gap: 24, marginTop: 6 }}>
          {mas.length && !verMas ? <Boton testID="ver-mas" texto={`${t.verMas} (${mas.length})`} onPress={() => { setHasta(TANDA); setAbierto(`mas ${fecha}`); }} /> : null}
          {fecha === base && dias.length > 2 && !verSemana ? <Boton testID="ver-semana" texto={t.semanaVer} onPress={() => setAbierto(`semana ${fecha}`)} /> : null}
        </View>
        {verSemana ? <Semana dias={dias} alElegir={setElegida} i={i} t={t} /> : null}
        {mas.length && verMas ? <T role="heading" style={[s.h, { marginTop: 16 }]}>{t.mas}</T> : null}
        {verMas && mas.slice(0, hasta).map((x, n) => <Fragment key={x.evento.id}>{n === 6 ? <Espacio p={ad2} i={i} t={t} lugar="mas" /> : null}{tarjeta(x, fecha)}</Fragment>)}
        {verMas && mas.length > hasta ? <Boton testID="otra-tanda" texto={`${t.verMas} (${mas.length - hasta})`} onPress={() => setHasta(hasta + TANDA)} /> : null}
        <T style={s.aviso}>{t.actualizada} {fechaCorta(agenda.actualizado, i)}. {t.aviso}</T>
      </View>}
    </View></ScrollView>
    <View testID="barra" style={[s.barra, { paddingBottom: m.bottom }]}>
      {([['hoy', t.hoy], ['eventos', t.eventos], ['guardados', t.guardados]] as [Vista, string][]).map(([v, n]) => <Pressable key={v} testID={v === 'guardados' ? v : `ver-${v}`} accessibilityRole="tab" accessibilityState={{ selected: v === vista }} aria-selected={v === vista} onPress={() => ir(v)} style={[s.pestana, v === vista && { borderTopColor: C.rosa }]}><T numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 16, fontFamily: v === vista ? F.fuerte : F.texto, color: v === vista ? C.tinta : C.gris }}>{n}</T></Pressable>)}
    </View>
    <Ajustes visible={ajustes} cerrar={() => setAjustes(false)} prefs={prefs} cambiar={cambiar} t={t} />
  </View>;
}

export default function App() {
  const [listas] = useFonts({
    [F.texto]: require('@expo-google-fonts/archivo/400Regular/Archivo_400Regular.ttf'),
    [F.medio]: require('@expo-google-fonts/archivo/600SemiBold/Archivo_600SemiBold.ttf'),
    [F.fuerte]: require('@expo-google-fonts/archivo/700Bold/Archivo_700Bold.ttf'),
  });
  return <SafeAreaProvider>{listas ? <Inicio /> : <View style={{ flex: 1, backgroundColor: C.blanco }} />}</SafeAreaProvider>;
}

const s = StyleSheet.create({
  ancho: { width: '100%', maxWidth: 560 },
  cabeza: { paddingHorizontal: 16, alignItems: 'center' },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  marca: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 44, letterSpacing: -0.4, color: C.blanco },
  campo: { marginHorizontal: -16, paddingHorizontal: 16, overflow: 'hidden' },
  lema: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, color: C.blanco, marginTop: 6, marginBottom: 10 },
  sobre: { fontFamily: F.medio, fontSize: 16, lineHeight: 22, color: C.blanco, marginTop: 4 },
  dias: { gap: 4, paddingTop: 0, paddingBottom: 6 },
  dia: { width: 46, height: 48, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  diaT: { fontSize: 14, lineHeight: 17, color: C.blanco },
  diaN: { fontSize: 20, lineHeight: 24, fontFamily: F.medio, color: C.blanco },
  perfil: { flex: 1, minHeight: 44, justifyContent: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, letterSpacing: -0.5, marginTop: 16, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, marginBottom: 6 },
  fecha: { fontFamily: F.medio, fontSize: 16, color: C.rosa, marginTop: 12 },
  viene: { flexDirection: 'row', minHeight: 56, paddingVertical: 6, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.linea },
  vacio: { backgroundColor: C.niebla, borderRadius: 4, padding: 20 },
  margen: { width: 66, fontFamily: F.medio, color: C.rosa },
  barra: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.blanco },
  pestana: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderTopWidth: 3, borderTopColor: 'transparent', marginTop: -1 },
  aviso: { fontSize: 14, lineHeight: 19, color: C.gris, marginTop: 24 },
});
