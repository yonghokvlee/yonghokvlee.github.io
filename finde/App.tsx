import '@expo/metro-runtime';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ajustes, textoEdad } from './src/Ajustes';
import { Boton, Ficha, T } from './src/base';
import { useAgenda, usePrefs } from './src/datos';
import { Idiomas } from './src/Idiomas';
import { Portada } from './src/Portada';
import { Detalle } from './src/Detalle';
import { Rejilla } from './src/Rejilla';
import { Eventos } from './src/Eventos';
import { porVenir } from './src/agenda';
import { elegir, evaluar, MEMORIA, otroDia, semana, type Contexto, type Plan } from './src/elegir';
import { anunciosDe, hoyGuate, periodoEn, proxima, sumar } from './src/logica';
import { Espacio } from './src/Patrocinio';
import { Semana } from './src/Semana';
import { inicial, Tarjeta, type Opciones } from './src/Tarjeta';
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

const NOCHE = 19 * 60; // desde las siete ya no se sale con peques: lo útil es el plan de mañana
const TANDA = 10; // cuántos planes más se dibujan por vez: en teléfonos lentos, sesenta de golpe se traban
type Vista = 'hoy' | 'eventos' | 'guardados';
function Inicio() {
  const m = useSafeAreaInsets(), { hoy, ahora } = useAhora(), agenda = useAgenda(), { prefs, cambiar } = usePrefs();
  const [elegida, setElegida] = useState<string | null>(null), [vista, setVista] = useState<Vista>('hoy'), [lluvia, setLluvia] = useState(false), [ajustes, setAjustes] = useState(false), [abierto, setAbierto] = useState(''), [detalle, setDetalle] = useState<{ plan: Plan; fecha: string } | null>(null), { width } = useWindowDimensions(), [hasta, setHasta] = useState(TANDA); // qué se desplegó, y de qué día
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
  const i = prefs.idioma, t = TEXTOS[i];
  if (prefs.paso < 3) return <View style={{ flex: 1 }} testID="listo"><StatusBar style="dark" /><Portada prefs={prefs} cambiar={cambiar} t={t} /></View>;
  const ir = (v: Vista) => { setVista(v); setAbierto(''); };
  const guarda = (id: string) => { const si = prefs.guardados.includes(id); return { guardado: si, alGuardar: () => cambiar({ guardados: si ? prefs.guardados.filter((x) => x !== id) : [...prefs.guardados, id] }) }; };
  const tarjeta = (plan: Plan, f: string, o: Opciones = {}) => <Tarjeta key={plan.evento.id} {...o} {...guarda(plan.evento.id)} plan={plan} fecha={f} hoy={hoy} i={i} t={t} alAbrir={() => setDetalle({ plan, fecha: f })} />;
  const perfil = [prefs.edad !== null && textoEdad(prefs.edad, t), prefs.zona?.replace('Zona ', 'Z').replace('Carretera a', 'Carr.'), prefs.siesta && t.r.siesta].filter(Boolean).join(' · ');
  const guard = agenda.eventos.filter((e) => prefs.guardados.includes(e.id)).flatMap((e) => { const f = proxima(e, hoy); return f ? [{ e, f }] : []; }).sort((a, b) => a.f.localeCompare(b.f));
  const dias = semana(agenda.eventos, { ...prefs, fecha: base, hoy: base, ahora: noche ? 0 : ahora, lluvia: false });
  const agendados = porVenir(agenda.eventos, prefs, hoy, ahora), pronto = agendados.filter((x) => !x.largo && x.fecha > fecha && !tres.some((y) => y.evento.id === x.plan.evento.id)).slice(0, 4);
  const [primero, ...resto] = tres;
  const verMas = abierto === `mas ${fecha}`, verSemana = abierto === `semana ${fecha}` && fecha === base;
  const [ad1, ad2] = anunciosDe(agenda, hoy, 2);
  const amplio = vista !== 'hoy' && width >= 680 ? { maxWidth: 1040 } : { maxWidth: 560 }; // en pantallas anchas la lista usa más columnas
  const cuando = fecha === hoy ? '' : nombreDia(fecha, i);
  return <View style={{ flex: 1, backgroundColor: C.blanco }} testID="listo">
    <StatusBar style="dark" />
    <View testID="cabeza" style={[s.cabeza, { paddingTop: m.top }]}><View style={[s.ancho, s.fila, { flexWrap: 'wrap', maxWidth: amplio.maxWidth - 32 }]}>
      <T role="heading" numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T>
      <Idiomas i={i} alElegir={(idioma) => cambiar({ idioma })} />
    </View></View>
    <ScrollView key={vista} contentContainerStyle={{ paddingBottom: 28, alignItems: 'center' }}><View style={[s.ancho, amplio, { paddingHorizontal: 16 }]}>
      {vista === 'guardados' ? <View>
        <T role="heading" style={s.titulo}>{t.guardados}</T>
        {[...new Set(guard.map((x) => x.f))].map((d) => <View key={d}><T role="heading" style={s.fecha}>{nombreDia(d, i)}, {fechaCorta(d, i)}</T><Rejilla lista={guard.filter((x) => x.f === d)} dibujar={({ e, f }, o) => tarjeta({ evento: e, periodo: periodoEn(e, f)!, razones: [], puntos: 0 }, f, o)} /></View>)}
        {!guard.length ? <View style={s.vacio}>
          <T style={{ lineHeight: 25, marginVertical: 14 }}>{t.vacioG}</T>
          <View style={{ flexDirection: 'row' }}><Boton testID="a-planes" fuerte texto={t.verPlanes} onPress={() => ir('hoy')} /></View>
        </View> : null}
      </View> : vista === 'eventos' ? <Eventos eventos={agenda.eventos} lista={agendados} hoy={hoy} ahora={ahora} prefs={prefs} cambiar={cambiar} tarjeta={tarjeta} i={i} t={t} /> : <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias}>
          {Array.from({ length: 10 }, (_, n) => sumar(hoy, n)).map((f, n) => { const si = f === fecha; return <Pressable key={f} testID={`dia-${f}`} accessibilityRole="button" accessibilityLabel={`${nombreDia(f, i)}, ${fechaCorta(f, i)}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => { setElegida(f); setLluvia(false); }} style={[s.dia, si && { backgroundColor: C.verde }]}>
            <T style={[s.diaT, si && { color: C.blanco }]}>{n === 0 ? t.hoy : inicial(f, i)}</T><T style={[s.diaN, si && { color: C.blanco }]}>{+f.slice(8)}</T>
          </Pressable>; })}
        </ScrollView>
        <View style={[s.fila, { gap: 8 }]}>
          <Pressable testID="perfil" accessibilityRole="button" accessibilityLabel={t.personalizar} onPress={() => setAjustes(true)} style={s.perfil}><T numberOfLines={2} style={{ fontFamily: F.medio, fontSize: 15, lineHeight: 19, textDecorationLine: 'underline' }}>{perfil || t.tuPeque}</T></Pressable>
          <Ficha testID="gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
          <Ficha testID="lluvia" texto={t.llueve} activa={lluvia} onPress={() => setLluvia(!lluvia)} />
        </View>
        {pagados ? <T testID="pagados" style={{ marginTop: 8 }}>{t.sinGratisHay}</T> : null}
        {!tres.length ? null : <T role="heading" testID="titulo-dia" style={s.sobre}>{tres.length === 3 && fecha === sumar(hoy, 1) && prefs.edad !== null ? `${t.manana}: ${prefs.edad ? t.para(textoEdad(prefs.edad, t)) : t.paraBebe}` : tres.length === 3 ? (cuando ? t.tresDia(cuando) : prefs.edad === null ? t.tres : prefs.edad ? t.para(textoEdad(prefs.edad, t)) : t.paraBebe) : cuando ? t.pocosDia(cuando) : tres.length && prefs.edad !== null ? t.hayPara(tres.length, prefs.edad ? textoEdad(prefs.edad, t) : null) : t.pocos}</T>}
        {primero ? tarjeta(primero, fecha, { forma: 'grande', numero: 1 }) : null}
        {!tres.length ? <T style={{ fontSize: 16, lineHeight: 25, paddingVertical: 12 }} testID="vacio">{cuando ? t.nada : t.nadaHoy}</T> : null}
        <Rejilla fija lista={resto} dibujar={(x, o) => tarjeta(x, fecha, { ...o, alto: 0.6, numero: 2 })} />
        {otro ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="otro-dia" fuerte texto={t.mejor(nombreDia(otro, i), fechaCorta(otro, i))} onPress={() => setElegida(otro)} /></View> : null}
        {tres.length < 3 && prefs.gratis && !pagados ? <Boton testID="sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /> : null}
        {tres.length ? <Espacio p={ad1} i={i} t={t} lugar="tres" /> : null}
        {fecha === base && pronto.length ? <View testID="vienen" style={{ marginTop: 20 }}><T role="heading" style={s.h}>{t.vienen}</T>
          {pronto.map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true }))}
        </View> : null}
        {agendados.length ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="todos-eventos" fuerte texto={t.verEventos(agendados.length)} onPress={() => ir('eventos')} /></View> : null}
        <View style={{ flexDirection: 'row', gap: 24, marginTop: 6 }}>
          {mas.length && !verMas ? <Boton testID="ver-mas" texto={`${t.verMas} (${mas.length})`} onPress={() => { setHasta(TANDA); setAbierto(`mas ${fecha}`); }} /> : null}
          {fecha === base && dias.length > 2 && !verSemana ? <Boton testID="ver-semana" texto={t.semanaVer} onPress={() => setAbierto(`semana ${fecha}`)} /> : null}
        </View>
        {verSemana ? <Semana dias={dias} alElegir={setElegida} i={i} t={t} /> : null}
        {mas.length && verMas ? <T role="heading" style={[s.h, { marginTop: 16 }]}>{t.mas}</T> : null}
        {verMas && mas.slice(0, hasta).map((x, n) => <Fragment key={x.evento.id}>{n === 6 ? <Espacio p={ad2} i={i} t={t} lugar="mas" /> : null}{tarjeta(x, fecha, { forma: 'fila' })}</Fragment>)}
        {verMas && mas.length > hasta ? <Boton testID="otra-tanda" texto={`${t.verMas} (${mas.length - hasta})`} onPress={() => setHasta(hasta + TANDA)} /> : null}
        <T style={s.aviso}>{t.actualizada} {fechaCorta(agenda.actualizado, i)}. {t.aviso} {t.ambientes}</T>
      </View>}
    </View></ScrollView>
    <View testID="barra" style={[s.barra, { paddingBottom: m.bottom }]}><View style={[s.ancho, { flexDirection: 'row' }]}>
      {([['hoy', t.hoy], ['eventos', t.eventos], ['guardados', t.guardados]] as [Vista, string][]).map(([v, n]) => <Pressable key={v} testID={v === 'guardados' ? v : `ver-${v}`} accessibilityRole="tab" accessibilityState={{ selected: v === vista }} aria-selected={v === vista} onPress={() => ir(v)} style={[s.pestana, v === vista && { borderTopColor: C.verde }]}><T numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 15, fontFamily: v === vista ? F.fuerte : F.texto, color: v === vista ? C.verde : C.gris }}>{n}</T></Pressable>)}
    </View></View>
    {detalle ? <Detalle {...detalle} {...guarda(detalle.plan.evento.id)} hoy={hoy} i={i} t={t} cerrar={() => setDetalle(null)} /> : null}
    <Ajustes visible={ajustes} cerrar={() => setAjustes(false)} prefs={prefs} cambiar={cambiar} t={t} />
  </View>;
}

export default function App() {
  const [listas] = useFonts({
    [F.texto]: require('@expo-google-fonts/instrument-sans/400Regular/InstrumentSans_400Regular.ttf'),
    [F.medio]: require('@expo-google-fonts/instrument-sans/500Medium/InstrumentSans_500Medium.ttf'),
    [F.fuerte]: require('@expo-google-fonts/instrument-sans/600SemiBold/InstrumentSans_600SemiBold.ttf'),
  });
  return <SafeAreaProvider>{listas ? <Inicio /> : <View style={{ flex: 1, backgroundColor: C.blanco }} />}</SafeAreaProvider>;
}

const s = StyleSheet.create({
  ancho: { width: '100%', maxWidth: 560 },
  cabeza: { paddingHorizontal: 16, alignItems: 'center' },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  marca: { fontFamily: F.fuerte, fontSize: 19, lineHeight: 44, letterSpacing: -0.4, color: C.verde },
  sobre: { fontFamily: F.fuerte, fontSize: 22, lineHeight: 27, letterSpacing: -0.6, color: C.verde, marginTop: 8, marginBottom: 8 },
  dias: { gap: 4, paddingBottom: 8 },
  dia: { width: 46, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  diaT: { fontSize: 14, lineHeight: 18, color: C.gris },
  diaN: { fontSize: 18, lineHeight: 23, fontFamily: F.medio },
  perfil: { flex: 1, minHeight: 44, justifyContent: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, letterSpacing: -0.7, color: C.verde, marginTop: 12, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, color: C.verde, marginBottom: 6 },
  fecha: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.verde, marginTop: 16, marginBottom: 10 },
  vacio: { backgroundColor: C.hoja, borderRadius: 12, padding: 20 },
  barra: { alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.blanco },
  pestana: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', borderTopWidth: 2, borderTopColor: 'transparent', marginTop: -1 },
  aviso: { fontSize: 14, lineHeight: 19, color: C.gris, marginTop: 24 },
});
