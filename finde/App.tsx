import '@expo/metro-runtime';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ajustes } from './src/Ajustes';
import { useAtras } from './src/atras';
import { Boton, Ficha, T } from './src/base';
import { copia, useAgenda, usePrefs, type Copia } from './src/datos';
import { Portada } from './src/Portada';
import { textoEdad } from './src/Edades';
import { Detalle } from './src/Detalle';
import { Rejilla } from './src/Rejilla';
import { Eventos, Vieja } from './src/Eventos';
import { porVenir } from './src/agenda';
import { elegirDia, finde, km, MEMORIA, otroDia, type Contexto, type Plan } from './src/elegir';
import { agendaVieja, anunciosDe, diaSemana, diasEntre, paso, hoyGuate, periodoEn, proximaVez, sinDatosDelDia, sumar, type Evento, desdeEdad } from './src/logica';
import { Dibujo } from './src/Dibujo';
import { Espacio } from './src/Patrocinio';
import { inicial, Tarjeta, type Opciones } from './src/Tarjeta';
import { C, F, repetidas, tieneFoto } from './src/tema';
import { fechaCorta, fechaLarga, nombreDia, TEXTOS } from './src/textos';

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
type Vista = 'hoy' | 'eventos' | 'guardados';
function Inicio() {
  const m = useSafeAreaInsets(), { hoy, ahora } = useAhora(), agenda = useAgenda(), { prefs, cambiar } = usePrefs();
  const [elegida, setElegida] = useState<string | null>(null), [vista, setVista] = useState<Vista>('hoy'), [lluvia, setLluvia] = useState(false), [ajustes, setAjustes] = useState(false), [previos, setPrevios] = useState<string[]>([]), [quitado, setQuitado] = useState<{ id: string; copia?: Copia; fecha?: string } | null>(null), tira = useRef<ComponentRef<typeof ScrollView>>(null), [detalle, setDetalle] = useState<{ plan: Plan; fecha: string } | null>(null), { width } = useWindowDimensions();
  const noche = ahora >= NOCHE, base = noche ? sumar(hoy, 1) : hoy, fecha = elegida && elegida >= hoy ? elegida : base;
  const vieja = agendaVieja(agenda, hoy), recomendables = useMemo(() => (vieja ? agenda.eventos.filter((e) => e.fijo) : agenda.eventos), [agenda, vieja]);
  const { tres, otro, pagados, sabados } = useMemo(() => {
    if (!prefs) return { tres: [], otro: null, pagados: false, sabados: [] };
    const c: Contexto = { ...prefs, fecha, hoy, ahora, lluvia }, gratis = elegirDia(recomendables, c, base), pagados = c.gratis && !gratis.length,
      // Si nada gratis sirve ese día, mejor mostrar lo que cuesta (y decirlo) que una pantalla vacía.
      tres = pagados ? elegirDia(recomendables, { ...c, gratis: false }, base) : gratis;
    return { tres, otro: tres.length < 3 ? otroDia(recomendables, c) : null, pagados: pagados && tres.length > 0, sabados: fecha === base ? finde(recomendables, c, base) : [] };
  }, [prefs, recomendables, fecha, base, hoy, ahora, lluvia]);
  // Anota lo que salió hoy, y lo guarda un mes, para que mañana aparezca algo distinto.
  useEffect(() => {
    if (!prefs || fecha !== base) return;
    const ya = prefs.vistos[fecha] ?? [], faltan = tres.map((x) => x.evento.id).filter((id) => !ya.includes(id));
    // Lo propuesto para el fin de semana se guarda para que el sábado siga siendo lo mismo.
    const nuevos = sabados.filter((x) => prefs.prometidos[x.fecha] !== x.plan.evento.id);
    if (nuevos.length) cambiar({ prometidos: Object.fromEntries(sabados.map((x) => [x.fecha, x.plan.evento.id]).concat(Object.entries(prefs.prometidos).filter(([f]) => f === fecha))) });
    if (faltan.length) cambiar({ vistos: { ...Object.fromEntries(Object.entries(prefs.vistos).filter(([d]) => d >= sumar(hoy, -MEMORIA))), [fecha]: [...ya, ...faltan] } });
  }, [tres, sabados, fecha, base, hoy, prefs]);
  // «Atrás» cierra la hoja y después regresa a los planes de hoy, antes de salir de la app.
  useAtras([(vista !== 'hoy' || fecha !== base) && (() => { setVista('hoy'); setElegida(null); setQuitado(null); }), ajustes && (() => setAjustes(false)), !!detalle && (() => setDetalle(null))]);
  // El día elegido siempre queda a la vista en la tira.
  useEffect(() => { tira.current?.scrollTo({ x: Math.max(0, diasEntre(hoy, fecha) * 50 - width / 2 + 40), animated: false }); }, [fecha, hoy, width, vista, !prefs, prefs?.paso]);
  if (!prefs) return <View style={{ flex: 1, backgroundColor: C.blanco }} />;
  const i = prefs.idioma, t = TEXTOS[i];
  if (prefs.paso < 3) return <View style={{ flex: 1 }} testID="listo"><StatusBar style="dark" /><Portada prefs={prefs} cambiar={cambiar} t={t} /></View>;
  const aparta = (id: string, dias: number) => { const { [id]: _, ...fuera } = prefs.fuera; cambiar({ fuera: dias ? { ...fuera, [id]: sumar(hoy, dias) } : fuera }); };
  /** Pasa al siguiente por una semana; tras una docena se vuelve a empezar, para no quedarse sin nada. */
  const otra = (id: string) => { const cortas = Object.entries(prefs.fuera).filter(([, d]) => d <= sumar(hoy, 7)); cambiar({ fuera: { ...(cortas.length < 12 ? prefs.fuera : Object.fromEntries(Object.entries(prefs.fuera).filter(([, d]) => d > sumar(hoy, 7)))), [id]: sumar(hoy, 7) } }); setPrevios([...previos.filter((x) => x !== id), id]); };
  const previo = previos.filter((id) => prefs.fuera[id]).at(-1), volver = () => { if (previo) { aparta(previo, 0); setPrevios(previos.slice(0, previos.indexOf(previo))); } };
  const guarda = (id: string, dia?: string) => { const si = prefs.guardados.includes(id); return { guardado: si, alGuardar: () => { const { [id]: era, ...copias } = prefs.copias, { [id]: cual, ...fechas } = prefs.fechas, e = agenda.eventos.find((x) => x.id === id); cambiar({ guardados: si ? prefs.guardados.filter((x) => x !== id) : [...prefs.guardados, id], copias: si || !e ? copias : { ...copias, [id]: copia(e) }, fechas: si || !dia ? fechas : { ...fechas, [id]: dia } }); setQuitado(si && vista === 'guardados' ? { id, copia: era, fecha: cual } : null); } }; };
  const lejosDe = (e: Evento) => { const d = prefs.zona ? km(prefs.zona, e.zona) : null; return d === null ? undefined : Math.round(d); };
  /** El día para el que lo guardaron, mientras no pase; después, el próximo que abra. */
  const suDia = (e: Evento) => { const f = prefs.fechas[e.id], p = f && f >= hoy ? periodoEn(e, f) : null; return f && p && !(f === hoy && paso(e, p, ahora)) ? f : proximaVez(e, hoy, ahora); };
  const guard = agenda.eventos.filter((e) => prefs.guardados.includes(e.id)).flatMap((e) => { const f = suDia(e); return f ? [{ e, f }] : []; }).sort((a, b) => a.f.localeCompare(b.f));
  // Un plan guardado nunca desaparece sin decir por qué, y si cambió de fecha se avisa hasta que lo abran.
  const idos = prefs.guardados.filter((id) => !guard.some((x) => x.e.id === id)).map((id) => ({ id, c: prefs.copias[id] ?? agenda.eventos.find((e) => e.id === id) })), cita = (x: Copia) => { const e = { cuando: x.cuando } as Evento, f = proximaVez(e, hoy, ahora), p = f ? periodoEn(e, f) : null; return `${f} ${p?.de} ${p?.a} ${x.lugar}`; }, cambio = (e: Evento) => !e.fijo && !!prefs.copias[e.id] && cita(prefs.copias[e.id]) !== cita(e);
  /** Si la fuente nunca dijo cuándo termina, tampoco decimos que terminó. */
  const pie = (id: string, fin: string) => { const e = agenda.eventos.find((x) => x.id === id); return e && (e.dudoso || e.fijo) ? t.sinSaber : fin && fin <= hoy ? t.termino : t.seFue; };
  const tarjeta = (plan: Plan, f: string, o: Opciones = {}) => <Tarjeta key={plan.evento.id} {...o} {...guarda(plan.evento.id, f)} plan={plan} fecha={f} hoy={hoy} ahora={ahora} edad={prefs.edad} i={i} t={t} alAbrir={() => { setDetalle({ plan, fecha: f }); if (cambio(plan.evento)) cambiar({ copias: { ...prefs.copias, [plan.evento.id]: copia(plan.evento) } }); }} />;
  const perfil = [prefs.edad !== null && textoEdad(prefs.edad, t), prefs.zona && (CORTAS[prefs.zona] ?? prefs.zona.replace('Zona ', 'Z'))].filter(Boolean).join(' · ');
  const agendados = porVenir(agenda.eventos, prefs, hoy, ahora), pronto = agendados.filter((x) => !vieja && !x.largo && x.fecha > fecha && !(prefs.edad !== null && prefs.edad < desdeEdad(x.plan.evento)) && !tres.some((y) => y.evento.id === x.plan.evento.id)).slice(0, 3), delFinde = pronto.length < 3 ? sabados.filter((x) => !tres.some((y) => y.evento.id === x.plan.evento.id)) : [], sinFoto = repetidas([...tres.map((x) => x.evento), ...delFinde.map((x) => x.plan.evento), ...pronto.map((x) => x.plan.evento)]);
  const [primero, ...resto] = tres;
  // Si llega una agenda nueva con la hoja abierta, la hoja muestra lo nuevo; si el plan ya no está, se cierra.
  const actual = detalle && agenda.eventos.find((e) => e.id === detalle.plan.evento.id), dia = actual && detalle ? (periodoEn(actual, detalle.fecha) ? detalle.fecha : proximaVez(actual, hoy, ahora)) : null, abierto = detalle && actual && dia ? { plan: { ...detalle.plan, evento: actual, periodo: periodoEn(actual, dia)! }, fecha: dia } : null;
  const agotado = (!primero || pagados) && Object.entries(prefs.fuera).some(([id, d]) => d <= sumar(hoy, 7) && agenda.eventos.some((e) => e.id === id && periodoEn(e, fecha)));
  const [ad] = anunciosDe(agenda, hoy, 1);
  const amplio = { maxWidth: width >= 1100 && vista !== 'hoy' ? 1040 : width >= 680 ? 760 : 560 }; // en pantallas anchas la lista usa más columnas
  const cuando = fecha === hoy ? null : fecha === sumar(hoy, 1) ? t.manana : nombreDia(fecha, i);
  return <View style={{ flex: 1, backgroundColor: C.blanco }} testID="listo">
    <StatusBar style="dark" />
    <View testID="cabeza" style={[s.cabeza, { paddingTop: m.top }]}><View style={[s.ancho, s.fila, { maxWidth: amplio.maxWidth - 32 }]}>
      <T role="heading" numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T>
      <Pressable testID="perfil" accessibilityRole="button" accessibilityLabel={`${t.personalizar}: ${perfil || t.tuPeque}`} onPress={() => setAjustes(true)} style={({ pressed }) => [s.perfil, pressed && { opacity: 0.6 }]}><T numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontFamily: F.medio, fontSize: 15, flexShrink: 1 }}>{perfil || t.tuPeque}</T><T maxFontSizeMultiplier={1.2} style={{ color: C.gris, fontSize: 15 }}>▾</T></Pressable>
    </View></View>
    <ScrollView key={vista} contentContainerStyle={{ paddingBottom: 28, alignItems: 'center' }}><View style={[s.ancho, amplio, { paddingHorizontal: 16 }]}>
      {vista === 'guardados' ? <View>
        <T role="heading" style={s.titulo}>{t.guardados}</T>
        {[...new Set(guard.map((x) => x.f))].map((d) => <View key={d}><T role="heading" style={s.fecha}>{fechaLarga(d, i)}</T><Rejilla lista={guard.filter((x) => x.f === d)} conFoto={(x) => tieneFoto(x.e)} dibujar={({ e, f }, o) => <Fragment key={e.id}>{cambio(e) ? <T testID={`cambio-${e.id}`} style={{ fontFamily: F.medio, marginTop: 8 }}>{t.cambio}</T> : null}{tarjeta({ evento: e, periodo: periodoEn(e, f)!, razones: [], puntos: 0, lejos: lejosDe(e) }, f, o)}</Fragment>} /></View>)}
        {idos.map(({ id, c }) => { const fin = c?.cuando.reduce((m, p) => (p.hasta > m ? p.hasta : m), '') ?? ''; return <View key={id} testID={`ido-${id}`} style={s.ido}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte, fontSize: 16 }}>{c?.titulo[i] ?? '—'}</T>{fin ? <T style={{ fontSize: 14, color: C.gris }}>{`${c!.lugar.split(',')[0]} · ${fechaCorta(fin, i, hoy)}`}</T> : null}<T style={{ marginTop: 2 }}>{pie(id, fin)}</T></View><Boton chico borde testID={`quitar-${id}`} texto={t.quitarlo} etiqueta={`${t.quitarlo}: ${c?.titulo[i] ?? ''}`} onPress={guarda(id).alGuardar} /></View>; })}
        {quitado ? <View testID="quitado" accessibilityLiveRegion="polite" style={[s.ido, { borderTopWidth: 0 }]}><T style={{ flex: 1 }}>{t.quitado(agenda.eventos.find((e) => e.id === quitado.id)?.titulo[i] ?? quitado.copia?.titulo[i] ?? '')}</T><Boton chico borde testID="deshacer" texto={t.deshacer} onPress={() => { const { id, copia: c, fecha: f } = quitado; cambiar({ guardados: [...prefs.guardados, id], copias: c ? { ...prefs.copias, [id]: c } : prefs.copias, fechas: f ? { ...prefs.fechas, [id]: f } : prefs.fechas }); setQuitado(null); }} /></View> : null}
        {!guard.length && !idos.length ? <View style={[s.vacio, quitado && { marginTop: 14 }]}>
          <T style={{ lineHeight: 25, marginBottom: 16 }}>{t.vacioG}</T>
          <View style={{ flexDirection: 'row' }}><Boton testID="a-planes" fuerte texto={t.verPlanes} onPress={() => setVista('hoy')} /></View>
        </View> : null}
      </View> : vista === 'eventos' ? <Eventos eventos={agenda.eventos} lista={agendados} vieja={vieja ? agenda.actualizado : null} hoy={hoy} ahora={ahora} prefs={prefs} cambiar={cambiar} tarjeta={tarjeta} i={i} t={t} /> : <View>
        <ScrollView ref={tira} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias}>
          {Array.from({ length: 10 }, (_, n) => sumar(hoy, n)).map((f, n) => { const si = f === fecha; return <Pressable key={f} testID={`dia-${f}`} accessibilityRole="button" accessibilityLabel={`${nombreDia(f, i)}, ${fechaCorta(f, i)}`} accessibilityState={{ selected: si }} aria-pressed={si} onPress={() => { setElegida(f); setPrevios([]); }} style={[s.dia, si && { backgroundColor: C.verde }]}>
            <T style={[s.diaT, si && { color: C.blanco }]}>{n === 0 ? t.hoy : inicial(f, i)}</T><T style={[s.diaN, si && { color: C.blanco }]}>{+f.slice(8)}</T>
          </Pressable>; })}
        </ScrollView>
        <T role="heading" testID="titulo-dia" style={s.sobre}>{prefs.edad === 0 ? t.tituloBebe(cuando) : t.titulo(cuando, prefs.edad === null ? null : textoEdad(prefs.edad, t))}</T>
        {vieja ? <Vieja f={agenda.actualizado} hoy={hoy} i={i} t={t} /> : null}
        <View style={s.filtros}>
          <Ficha testID="gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
          <Ficha testID="lluvia" texto={t.llueve} activa={lluvia} onPress={() => setLluvia(!lluvia)} />
          {agotado ? <Ficha testID="de-nuevo" texto={t.deNuevo} activa={false} onPress={() => { cambiar({ fuera: Object.fromEntries(Object.entries(prefs.fuera).filter(([, d]) => d > sumar(hoy, 7))) }); setPrevios([]); }} /> : null}
        </View>
        {pagados ? <T testID="pagados" style={{ marginBottom: 8 }}>{agotado ? t.agotadoGratis : t.sinGratisHay}</T> : null}
        {primero ? tarjeta(primero, fecha, { forma: 'grande', numero: 1, alOtra: () => otra(primero.evento.id), alVolver: previo ? volver : undefined }) : <T style={{ fontSize: 16, lineHeight: 25, paddingVertical: 12 }} testID="vacio">{agotado ? t.agotado : lluvia ? t.nadaLluvia : sinDatosDelDia(agenda.eventos, fecha) ? t.feriado : cuando ? t.nada : t.nadaHoy}</T>}
        {!primero && previo ? <View style={s.filtros}><Ficha testID="previo" texto={t.volver} activa={false} onPress={volver} /></View> : null}
        <Rejilla fija lista={resto} conFoto={(x) => tieneFoto(x.evento)} dibujar={(x, o) => tarjeta(x, fecha, { ...o, alto: 0.7, numero: 2, sinFoto: sinFoto.has(x.evento.id) })} />
        {otro ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="otro-dia" fuerte texto={t.mejor(nombreDia(otro, i), fechaCorta(otro, i))} onPress={() => setElegida(otro)} /></View> : null}
        {tres.length < 3 && prefs.gratis && !pagados ? <Boton testID="sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /> : null}
        {tres.length ? <Espacio p={ad} i={i} t={t} lugar="tres" /> : null}
        {delFinde.length ? <View testID="finde" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{delFinde.some((x) => diaSemana(x.fecha) === 6) ? t.finde : t.domingo}</T>
          {delFinde.map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) }))}
        </View> : null}
        {fecha === base && pronto.length ? <View testID="vienen" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{t.vienen}</T>
          {pronto.map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) }))}
        </View> : null}
        <Boton renglon testID="todos-eventos" texto={t.verTodo} onPress={() => setVista('eventos')} />
        <T style={s.aviso}>{t.actualizada} {fechaCorta(agenda.actualizado, i, hoy)}. {t.aviso} {t.ambientes}</T>
      </View>}
    </View></ScrollView>
    <View testID="barra" style={[s.barra, { paddingBottom: m.bottom }]}><View style={[s.ancho, { flexDirection: 'row' }]}>
      {([['hoy', t.hoy], ['eventos', t.eventos], ['guardados', t.guardados]] as [Vista, string][]).map(([v, n]) => <Pressable key={v} testID={v === 'guardados' ? v : `ver-${v}`} accessibilityRole="tab" accessibilityState={{ selected: v === vista }} aria-selected={v === vista} onPress={() => { setVista(v); setQuitado(null); }} style={s.pestana}><Dibujo cual={v === vista ? `${v}Lleno` : v} lado={24} color={v === vista ? C.verde : C.gris} /><T numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontSize: 13, lineHeight: 17, fontFamily: v === vista ? F.fuerte : F.texto, color: v === vista ? C.verde : C.gris }}>{n}</T></Pressable>)}
    </View></View>
    {abierto ? <Detalle {...abierto} edad={prefs.edad} {...guarda(abierto.plan.evento.id, abierto.fecha)} apartado={(prefs.fuera[abierto.plan.evento.id] ?? '') >= sumar(hoy, 8)} alApartar={(n) => aparta(abierto.plan.evento.id, n)} hoy={hoy} i={i} t={t} cerrar={() => setDetalle(null)} /> : null}
    <Ajustes visible={ajustes} cerrar={() => setAjustes(false)} prefs={prefs} cambiar={cambiar} t={t} />
  </View>;
}
/** Los nombres largos no caben junto al de la app. */
const CORTAS: Record<string, string> = { 'Carretera a El Salvador': 'Carr. Salvador', 'Antigua Guatemala': 'Antigua', 'San Lucas Sacatepéquez': 'San Lucas', 'San Miguel Petapa': 'Petapa' };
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
  sobre: { fontFamily: F.fuerte, fontSize: 22, lineHeight: 27, letterSpacing: -0.6, color: C.verde, marginTop: 8, marginBottom: 10 },
  dias: { gap: 4, paddingBottom: 8 },
  dia: { width: 46, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  diaT: { fontSize: 14, lineHeight: 18, color: C.gris },
  diaN: { fontSize: 18, lineHeight: 23, fontFamily: F.medio },
  perfil: { flexDirection: 'row', gap: 6, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', flexShrink: 1, paddingLeft: 12 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, letterSpacing: -0.7, color: C.verde, marginTop: 12, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, color: C.verde, marginBottom: 6 },
  fecha: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.verde, marginTop: 16, marginBottom: 10 },
  ido: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 14, marginTop: 8 },
  vacio: { backgroundColor: C.hoja, borderRadius: 12, padding: 20 },
  barra: { alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.blanco },
  pestana: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  aviso: { fontSize: 14, lineHeight: 19, color: C.gris, marginTop: 24 },
});
