import '@expo/metro-runtime';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ajustes } from './src/Ajustes';
import { useAtras } from './src/atras';
import { Boton, Ficha, numero, rutas, T } from './src/base';
import { copia, useAgenda, usePrefs, type Copia, type Prefs } from './src/datos';
import { Portada } from './src/Portada';
import { textoEdad, textoEdades } from './src/Edades';
import { Detalle, precioLargo } from './src/Detalle';
import { Rejilla } from './src/Rejilla';
import { Eventos, LISTA, olvidarBusca, Vieja, type Lista } from './src/Eventos';
import { paraEllos, porVenir } from './src/agenda';
import { diasGuardados } from './src/guardados';
import { alcanza, aMano, AQUI, DEPTOS, elegir, elegirDia, evaluar, finde, FUERA, km, region, MEMORIA, otroDia, type Contexto, type Plan } from './src/elegir';
import { agendaVieja, alerta, avisoEnCasa, anunciosDe, diaSemana, hoyGuate, periodoEn, porConfirmar, prudente, proximaVez, sinDatosDelDia, sumar, type Evento, desdeEdad } from './src/logica';
import { Dibujo } from './src/Dibujo';
import { TiraDias } from './src/TiraDias';
import { Espacio } from './src/Patrocinio';
import { inicial, Tarjeta, type Opciones } from './src/Tarjeta';
import { C, F, repetidas, tieneFoto } from './src/tema';
import { diaFila, fechaCorta, fechaLarga, horario, nombreDia, TEXTOS, sitioEn } from './src/textos';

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
  const [elegida, setElegida] = useState<string | null>(null), [vista, setVista] = useState<Vista>('hoy'), [ajustes, setAjustes] = useState(false), [lluvia, setLluvia] = useState(false), [saltados, setSaltados] = useState<string[]>([]), [regreso, setRegreso] = useState<string | null>(null), [quitados, setQuitados] = useState<({ nombre: string } & Pick<Prefs, 'guardados' | 'copias' | 'fechas'>)[]>([]), [licencias, setLicencias] = useState(false), [lista, setLista] = useState<Lista>(LISTA), [detalle, setDetalle] = useState<{ plan: Plan; fecha: string } | null>(null), { width } = useWindowDimensions();
  const noche = ahora >= NOCHE, base = noche ? sumar(hoy, 1) : hoy, fecha = elegida && elegida >= hoy ? elegida : base;
  const vieja = agendaVieja(agenda, hoy), zona = prefs?.zona ?? null, recomendables = useMemo(() => aMano(vieja ? agenda.eventos.filter((e) => e.fijo) : agenda.eventos, zona), [agenda, vieja, zona]);
  const { tres, techoLejos, otro, pagados, sabados } = useMemo(() => {
    if (!prefs) return { tres: [], techoLejos: false, otro: null, pagados: false, sabados: [] };
    const p: Contexto = { ...prefs, fecha, hoy, ahora, lluvia }, c: Contexto = { ...p, fuera: { ...prefs.fuera, ...Object.fromEntries(saltados.map((id) => [id, fecha])) }, primero: regreso, saltos: saltados.slice(-2).flatMap((id) => agenda.eventos.find((e) => e.id === id)?.categoria ?? []) }, gratis = elegirDia(recomendables, c, base), pagados = c.gratis && !gratis.length,
      // Si nada gratis sirve ese día, mejor mostrar lo que cuesta (y decirlo) que una pantalla vacía.
      cerca = pagados ? elegirDia(recomendables, { ...c, gratis: false }, base) : gratis,
      // Con lluvia y nada techado cerca, por lo menos se dice cuál es el más cercano.
      lejano = lluvia && !cerca.length && !saltados.length && zona && zona in DEPTOS ? elegir(vieja ? agenda.eventos.filter((e) => e.fijo) : agenda.eventos, { ...c, vistos: {} }, 1).filter((x) => (x.lejos ?? 0) <= 120) : [], tres = cerca.length ? cerca : lejano;
    return { tres, techoLejos: lejano.length > 0, otro: tres.length < 3 ? otroDia(recomendables, c) : null, pagados: pagados && tres.length > 0, sabados: fecha === base ? finde(recomendables, p, base).filter((x) => !lluvia || x.plan.evento.techo) : [] };
  }, [prefs, recomendables, agenda, vieja, zona, fecha, base, hoy, ahora, lluvia, saltados, regreso]);
  // Lo que se saltó vale para esa búsqueda: con otro día, otro filtro u otra edad se empieza de nuevo.
  const busca = prefs ? [fecha, prefs.gratis, lluvia, prefs.edades.join('-'), prefs.zona, prefs.siesta].join() : '';
  useEffect(() => { setSaltados([]); setRegreso(null); }, [busca]);
  // El aviso para deshacer se quita solo.
  useEffect(() => { if (!quitados.length) return; const k = setTimeout(() => setQuitados([]), 10_000); return () => clearTimeout(k); }, [quitados]);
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
  const hoja = useRef<ComponentRef<typeof ScrollView>>(null);
  const volver = () => { setRegreso(saltados.at(-1) ?? null); setSaltados(saltados.slice(0, -1)); };
  /** Hoy y la lista siguen el mismo día; el de hoy, en la lista, es «Todo». */
  const irDia = (d: string | null) => { setElegida(d); setLista((x) => ({ ...x, dia: d === base ? null : d })); };
  useAtras([fecha !== base && (() => irDia(null)), ...saltados.map(() => volver), vista !== 'hoy' && (() => setVista('hoy')), ajustes && (() => setAjustes(false)), ajustes && licencias && (() => setLicencias(false)), !!detalle && (() => setDetalle(null))]);
  const ultimoGuardar = useRef({ id: '', t: 0 });
  if (!prefs) return <View style={{ flex: 1, backgroundColor: C.blanco }} />;
  const i = prefs.idioma, t = TEXTOS[i];
  if (prefs.paso < 3) return <View style={{ flex: 1 }} testID="listo"><StatusBar style="dark" /><Portada prefs={prefs} cambiar={cambiar} t={t} /></View>;
  const aparta = (id: string, dias: number) => { const { [id]: _, ...fuera } = prefs.fuera; cambiar({ fuera: dias ? { ...fuera, [id]: sumar(hoy, dias) } : fuera, fueron: [...prefs.fueron.filter((x) => x !== id), ...(dias === 60 ? [id] : [])] }); };
  /** La idea nueva se ve desde arriba, aunque hayan tocado el botón a media pantalla. */
  const arriba = () => hoja.current?.scrollTo({ y: 0, animated: false });
  const otra = (id: string) => { setSaltados([...saltados, id]); setRegreso(null); arriba(); };
  /** Desde Hoy se llega a la lista con el día que ya venían viendo. */
  const ir = (v: Vista) => { setQuitados([]); if (v === vista) { hoja.current?.scrollTo({ y: 0, animated: true }); if (v === 'hoy') irDia(null); } setVista(v); };
  /** El marcador vale para el día que dice la tarjeta; si lo guardaron para otro, se dice cuál. */
  const guarda = (id: string, dia?: string) => {
    const e = agenda.eventos.find((x) => x.id === id), dias = e && prefs.guardados.includes(id) ? diasGuardados(e, prefs.fechas, hoy, ahora) : [], uno = !!dia, si = uno ? dias.includes(dia) : prefs.guardados.includes(id);
    return { guardado: si, guardadoPara: dia && !si && dias.length ? dias.map((f) => diaFila(f, hoy, inicial(f, i), i)).join(', ') : undefined, alGuardar: () => {
      if (Date.now() - ultimoGuardar.current.t < 500 && ultimoGuardar.current.id === id + dia) return; ultimoGuardar.current = { id: id + dia, t: Date.now() }; // dos toques seguidos no lo guardan y lo quitan
      const { [id]: _, ...copias } = prefs.copias, { [id]: __, ...fechas } = prefs.fechas, quedan = si ? (uno ? dias.filter((f) => f !== dia) : []) : dia ? [...dias, dia] : dias, sigue = !si || quedan.length > 0;
      setQuitados(si ? [...quitados, { nombre: `${e?.titulo[i] ?? prefs.copias[id]?.titulo[i] ?? ''}${e ? `, ${e.zona}` : ''}${dia ? `, ${diaFila(dia, hoy, inicial(dia, i), i)}` : ''}`, guardados: prefs.guardados, copias: prefs.copias, fechas: prefs.fechas }] : []);
      cambiar({ guardados: [...prefs.guardados.filter((x) => x !== id), ...(sigue ? [id] : [])], copias: sigue && e ? { ...copias, [id]: prefs.copias[id] ?? copia(e) } : copias, fechas: quedan.length ? { ...fechas, [id]: quedan } : fechas });
    } };
  };
  /** Todo lo guardado para un día en un solo mensaje: cada lugar con su horario, su precio y cómo llegar. */
  const planDelDia = (l: Evento[], d: string) => [t.vamos, fechaLarga(d, i), ...l.map((e) => { const p = periodoEn(e, d)!, aviso = [alerta(e, hoy)?.[i], porConfirmar(e, hoy, p) ? e.duda?.[i] ?? t.confirma : ''].filter(Boolean).join('. '); return [`*${e.titulo[i]}*`, [horario(p, e, t, hoy), e.previa ? t.previa : ''].filter(Boolean).join(' · '), precioLargo(e, prefs.edades, i, t, prefs.adultos), sitioEn(`${e.lugar}, ${e.zona}`, i), e.telefono ? `${t.tel} ${numero(e.telefono)}` : '', aviso, rutas(`${e.lugar}, ${e.zona}`).maps].filter(Boolean).join('\n'); }), t.visto].join('\n\n');
  const lejosDe = (e: Evento) => { const d = prefs.zona ? km(prefs.zona, e.zona) : null; return d === null ? undefined : Math.round(d); };
  /** El mismo día va primero lo que cierra o empieza antes. */
  const orden = ({ e, f }: { e: Evento; f: string }) => { const p = periodoEn(e, f); return e.puntual ? p?.de ?? '99' : p?.a ?? p?.de ?? '99'; };
  const guard = agenda.eventos.filter((e) => prefs.guardados.includes(e.id)).flatMap((e) => diasGuardados(e, prefs.fechas, hoy, ahora).map((f) => ({ e, f }))).sort((a, b) => a.f.localeCompare(b.f) || orden(a).localeCompare(orden(b)));
  // Un plan guardado nunca desaparece sin decir por qué, y si cambió de fecha se avisa hasta que lo abran.
  const idos = prefs.guardados.filter((id) => !guard.some((x) => x.e.id === id)).map((id) => ({ id, c: prefs.copias[id] ?? agenda.eventos.find((e) => e.id === id) })), cita = (x: Copia) => { const e = { cuando: x.cuando } as Evento, f = proximaVez(e, hoy, ahora), p = f ? periodoEn(e, f) : null; return `${f} ${p?.de} ${p?.a} ${x.lugar}`; }, cambio = (e: Evento) => !e.fijo && !!prefs.copias[e.id] && cita(prefs.copias[e.id]) !== cita(e);
  /** Si la fuente nunca dijo cuándo termina, tampoco decimos que terminó. */
  const pie = (id: string, fin: string) => { const e = agenda.eventos.find((x) => x.id === id); return e && (e.dudoso || e.fijo) ? t.sinSaber : fin && fin <= hoy ? t.termino : t.seFue; };
  const tarjeta = (plan: Plan, f: string, o: Opciones = {}) => <Tarjeta key={plan.evento.id} {...o} {...guarda(plan.evento.id, f)} plan={plan} fecha={f} hoy={hoy} ahora={ahora} edad={prefs.edad} edades={prefs.edades} adultos={prefs.adultos} apartado={vista !== 'hoy' && prefs.fuera[plan.evento.id] > hoy ? (prefs.fueron.includes(plan.evento.id) ? t.yaFueron : t.apartadoCorto) : null} i={i} t={t} alAbrir={() => { setDetalle({ plan, fecha: f }); if (cambio(plan.evento)) cambiar({ copias: { ...prefs.copias, [plan.evento.id]: copia(plan.evento) } }); }} />;
  const perfil = [prefs.edades.length > 3 ? t.nPeques(prefs.edades.length) : prefs.edades.length > 0 && textoEdades(prefs.edades, t), prefs.zona && prefs.zona !== FUERA && (CORTAS[prefs.zona] ?? prefs.zona.replace('Zona ', 'Z'))].filter(Boolean).join(' · ');
  const donde = region(agenda.eventos.filter((e) => paraEllos(e, prefs) && !((prefs.fuera[e.id] ?? '') >= fecha)), prefs.zona, hoy, fecha), visibles = donde ? agenda.eventos : aMano(agenda.eventos, prefs.zona), cercano = donde && ![...tres.map((x) => x.evento.id), ...saltados].includes(donde.proximo.id) && !(prefs.fuera[donde.proximo.id] > hoy) && !(lluvia && !donde.proximo.techo) ? evaluar(donde.proximo, { ...prefs, fecha, hoy, ahora, lluvia, lista: true }) : null, agendados = porVenir(visibles, prefs, hoy, ahora), pronto = agendados.filter((x) => !vieja && recomendables.includes(x.plan.evento) && !x.largo && x.fecha > fecha && prudente(x.plan.evento, prefs.zona, hoy) && !(prefs.fuera[x.plan.evento.id] >= x.fecha) && !(lluvia && !x.plan.evento.techo) && (!prefs.siesta || alcanza(x.plan.evento, x.plan.periodo, { ...prefs, fecha: x.fecha, hoy, ahora, lluvia })) && !(prefs.edad !== null && prefs.edad < desdeEdad(x.plan.evento)) && !tres.some((y) => y.evento.id === x.plan.evento.id)).slice(0, 3), delFinde = pronto.length < 3 ? sabados.filter((x) => !tres.some((y) => y.evento.id === x.plan.evento.id)) : [], mismos = delFinde.length ? pronto.filter((x) => sabados.some((y) => y.fecha === x.fecha)) : [], esteFinde = [...delFinde, ...mismos].sort((a, b) => a.fecha.localeCompare(b.fecha)), vienen = pronto.filter((x) => !mismos.includes(x)), sinFoto = repetidas([...tres.map((x) => x.evento), ...delFinde.map((x) => x.plan.evento), ...pronto.map((x) => x.plan.evento)]);
  const [primero, ...resto] = tres;
  // Si llega una agenda nueva con la hoja abierta, la hoja muestra lo nuevo; si el plan ya no está, se cierra.
  const actual = detalle && agenda.eventos.find((e) => e.id === detalle.plan.evento.id), dia = actual && detalle ? (periodoEn(actual, detalle.fecha) ? detalle.fecha : proximaVez(actual, hoy, ahora)) : null, abierto = detalle && actual && dia ? { plan: { ...detalle.plan, evento: actual, periodo: periodoEn(actual, dia)! }, fecha: dia } : null;
  const sinHora = donde && !donde.cerca && donde.sinHora && !lluvia && !prefs.gratis ? evaluar(donde.sinHora, { ...prefs, fecha, hoy, ahora, lluvia, lista: true }) : null; // el aviso lo nombra: que se pueda abrir
  // Lo que hay ahí mismo ese día y no publica la hora no se recomienda, pero se dice que existe.
  const deAqui = donde && !lluvia && !prefs.gratis && !vieja ? agenda.eventos.filter((e) => !e.fijo && !e.cuando.some((p) => p.de) && paraEllos(e, prefs) && !((prefs.fuera[e.id] ?? '') >= fecha) && (km(prefs.zona!, e.zona) ?? Infinity) <= AQUI).flatMap((e) => evaluar(e, { ...prefs, fecha, hoy, ahora, lluvia, lista: true }) ?? []) : [], sinHoras = [...(sinHora ? [sinHora] : []), ...deAqui];
  const agotado = (!primero || pagados) && saltados.length > 0;
  const [ad] = anunciosDe(agenda, hoy, 1);
  const amplio = { maxWidth: width >= 1100 && vista !== 'hoy' ? 1040 : width >= 680 ? 760 : 560 }; // en pantallas anchas la lista usa más columnas
  const cuando = fecha === hoy ? null : fecha === sumar(hoy, 1) ? t.manana : nombreDia(fecha, i);
  return <View style={{ flex: 1, backgroundColor: C.blanco }} testID="listo">
    <StatusBar style="dark" />
    <View testID="cabeza" style={[s.cabeza, { paddingTop: m.top }]}><View style={[s.ancho, s.fila, { maxWidth: amplio.maxWidth - 32 }]}>
      <T role="heading" numberOfLines={1} maxFontSizeMultiplier={1} style={s.marca}>Finde Peque</T>
      <Pressable testID="perfil" accessibilityRole="button" accessibilityLabel={`${t.personalizar}: ${perfil || t.tuPeque}`} onPress={() => setAjustes(true)} style={({ pressed }) => [s.perfil, pressed && { opacity: 0.6 }]}><T numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontFamily: F.medio, fontSize: 15, flexShrink: 1 }}>{perfil || t.tuPeque}</T><T maxFontSizeMultiplier={1.2} style={{ color: C.gris, fontSize: 15 }}>▾</T></Pressable>
    </View></View>
    <ScrollView ref={hoja} key={vista} contentContainerStyle={{ paddingBottom: 28, alignItems: 'center' }}><View style={[s.ancho, amplio, { paddingHorizontal: 16 }]}>
      {vista === 'guardados' ? <View>
        <T role="heading" style={s.titulo}>{t.guardados}</T>
        {[...new Set(guard.map((x) => x.f))].map((d) => <View key={d}><T role="heading" style={s.fecha}>{fechaLarga(d, i)}</T><Rejilla lista={guard.filter((x) => x.f === d)} conFoto={(x) => tieneFoto(x.e)} dibujar={({ e, f }, o) => <Fragment key={e.id}>{cambio(e) ? <T testID={`cambio-${e.id}`} style={{ fontFamily: F.medio, marginTop: 8 }}>{t.cambio}</T> : null}{tarjeta({ evento: e, periodo: periodoEn(e, f)!, razones: [], puntos: 0, lejos: lejosDe(e) }, f, o)}</Fragment>} />
          {guard.some((x) => x.f === d) ? <Boton renglon testID={`mandar-${d}`} texto={t.mandarDia} etiqueta={`${t.mandarDia}: ${fechaLarga(d, i)}`} url={`https://wa.me/?text=${encodeURIComponent(planDelDia(guard.filter((x) => x.f === d).map((x) => x.e), d))}`} /> : null}</View>)}
        {idos.map(({ id, c }) => { const fin = c?.cuando.reduce((m, p) => (p.hasta > m ? p.hasta : m), '') ?? ''; return <View key={id} testID={`ido-${id}`} style={s.ido}><View style={{ flex: 1 }}><T style={{ fontFamily: F.fuerte, fontSize: 16 }}>{c?.titulo[i] ?? '—'}</T>{fin ? <T style={{ fontSize: 14, color: C.gris }}>{`${c!.lugar.split(',')[0]} · ${fechaCorta(fin, i, hoy)}`}</T> : null}<T style={{ marginTop: 2 }}>{pie(id, fin)}</T></View><Boton chico borde testID={`quitar-${id}`} texto={t.quitarlo} etiqueta={`${t.quitarlo}: ${c?.titulo[i] ?? ''}`} onPress={guarda(id).alGuardar} /></View>; })}
        {!guard.length && !idos.length ? <View style={s.vacio}>
          <T style={{ lineHeight: 25, marginBottom: 16 }}>{t.vacioG}</T>
          <View style={{ flexDirection: 'row' }}><Boton testID="a-planes" fuerte texto={t.verPlanes} onPress={() => { irDia(null); setVista('hoy'); }} /></View>
        </View> : null}
      </View> : vista === 'eventos' ? <Eventos todo={agenda.eventos} eventos={visibles} lista={agendados} vieja={vieja ? agenda.actualizado : null} hoy={hoy} ahora={ahora} prefs={prefs} cambiar={cambiar} tarjeta={tarjeta} estado={lista} alCambiar={(x) => setLista({ ...lista, ...x })} i={i} t={t} /> : <View>
        <TiraDias id="dia" hoy={hoy} elegido={fecha} alElegir={irDia} i={i} t={t} />
        <T role="heading" testID="titulo-dia" style={s.sobre}>{prefs.edades.length > 1 ? t.tituloVarios(cuando, textoEdades(prefs.edades, t)) : prefs.edad === 0 ? t.tituloBebe(cuando) : t.titulo(cuando, prefs.edad === null ? null : textoEdad(prefs.edad, t))}</T>
        {vieja ? <Vieja f={agenda.actualizado} hoy={hoy} i={i} t={t} /> : null}
        <View style={s.filtros}>
          <Ficha testID="gratis" texto={t.gratis} activa={prefs.gratis} onPress={() => cambiar({ gratis: !prefs.gratis })} />
          <Ficha testID="lluvia" texto={t.llueve} activa={lluvia} onPress={() => setLluvia(!lluvia)} />
          {!prefs.zona ? <Ficha testID="poner-zona" texto={t.ponerZona} activa={false} onPress={() => setAjustes(true)} /> : null}
          {agotado ? <Ficha testID="de-nuevo" texto={t.deNuevo} activa={false} onPress={() => setSaltados([])} /> : null}
        </View>
        {(donde || prefs.zona === FUERA) && (primero || (!saltados.length && !(donde && !donde.cerca && region(agenda.eventos, prefs.zona, hoy)?.cerca))) && !prefs.gratis && !lluvia ? <T testID="solo-capital" style={{ marginBottom: 8 }}>{!donde ? t.elegiCiudad : !donde.cerca && region(agenda.eventos, prefs.zona, hoy)?.cerca ? t.yaNo(prefs.zona!) : donde.cerca ? `${t.porAqui(prefs.zona!, donde.cerca)}${donde.abren < donde.cerca ? ` ${t.abrenEse(donde.abren)}` : ''}${donde.conAviso ? ` ${t.conAviso(donde.conAviso)}` : ''}` : donde.sinHora ? t.sinSuHora(prefs.zona!, donde.sinHora.titulo[i]) : t.aunNo(prefs.zona!)}{donde && alerta(donde.proximo, hoy) && !(primero && alerta(primero.evento, hoy)) ? ` ${alerta(donde.proximo, hoy)![i]}.` : ''}</T> : null}
        {techoLejos ? <T testID="techo-lejos" style={{ marginBottom: 8 }}>{t.techoLejos}</T> : null}
        {prefs.gratis && !pagados && !lluvia && donde && primero && (primero.lejos ?? 0) > AQUI ? <T testID="gratis-lejos" style={{ marginBottom: 8 }}>{t.gratisLejos}</T> : null}
        {pagados ? <T testID="pagados" style={{ marginBottom: 8 }}>{agotado ? (donde ? t.agotadoCerca : t.agotadoGratis) : lluvia ? t.sinGratisLluvia : donde ? t.sinGratisCerca : t.sinGratisHay}</T> : null}
        {primero && !vieja && fecha !== base && !prefs.gratis && !lluvia && !recomendables.some((e) => !e.fijo && periodoEn(e, fecha)) ? <T testID="sin-eventos-dia" style={{ marginBottom: 8 }}>{t.sinEventosDia}</T> : null}
        {primero ? tarjeta(primero, fecha, { forma: 'grande', numero: 1, alOtra: tres.length === 1 && !saltados.length && (!prefs.gratis || pagados) ? undefined : () => otra(primero.evento.id), alVolver: saltados.length ? volver : undefined }) : <T style={{ fontSize: 16, lineHeight: 25, paddingVertical: 12 }} testID="vacio">{agotado ? t.agotado : lluvia ? (zona && zona in DEPTOS ? t.nadaTecho : t.nadaLluvia) : sinDatosDelDia(agenda.eventos, fecha) ? t.feriado : donde ? t.nadaCerca : cuando ? t.nada : t.nadaHoy}</T>}
        {!primero && saltados.length ? <View style={s.filtros}><Ficha testID="previo" texto={t.volver} activa={false} onPress={volver} /></View> : null}
        {cercano ? <View testID="cercano" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{t.masCercano}</T>{tarjeta(cercano, fecha, { forma: 'fila' })}</View> : null}
        {sinHoras.length ? <View testID="sin-hora" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{t.r.tuZona}</T>{sinHoras.map((x) => tarjeta(x, fecha, { forma: 'fila' }))}</View> : null}
        <Rejilla fija lista={resto} conFoto={(x) => tieneFoto(x.evento)} dibujar={(x, o) => tarjeta(x, fecha, { ...o, alto: 0.7, numero: 2, sinFoto: sinFoto.has(x.evento.id) })} />
        {donde?.evitado ? <T testID="evitado" style={{ marginTop: 12 }}>{t.evitado(`${donde.evitado.titulo[i]}, ${donde.evitado.zona}`)}</T> : null}
        {otro ? <View style={{ flexDirection: 'row', marginTop: 12 }}><Boton testID="otro-dia" fuerte texto={t.mejor(nombreDia(otro, i), fechaCorta(otro, i))} onPress={() => irDia(otro)} /></View> : null}
        {tres.length < 3 && prefs.gratis && !pagados ? <Boton testID="sin-gratis" texto={t.sinGratis} onPress={() => cambiar({ gratis: false })} /> : null}
        {tres.length ? <Espacio p={ad} i={i} t={t} lugar="tres" /> : null}
        {esteFinde.length ? <View testID="finde" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{esteFinde.some((x) => diaSemana(x.fecha) === 6) ? t.finde : t.domingo}</T>
          {esteFinde.map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) }))}
        </View> : null}
        {fecha === base && vienen.length ? <View testID="vienen" style={{ marginTop: 16 }}><T role="heading" style={s.h}>{t.vienen}</T>
          {vienen.map((x) => tarjeta(x.plan, x.fecha, { forma: 'fila', conDia: true, sinFoto: sinFoto.has(x.plan.evento.id) }))}
        </View> : null}
        <Boton renglon testID="todos-eventos" texto={t.verTodo} onPress={() => { olvidarBusca(); setLista({ ...LISTA, dia: fecha === base ? null : fecha }); ir('eventos'); }} />
        <T style={s.aviso}>{t.actualizada} {fechaCorta(agenda.actualizado, i, hoy)}. {t.aviso} {t.ambientes}</T>
      </View>}
    </View></ScrollView>
    {quitados.length ? <View testID="quitado" accessibilityLiveRegion="polite" style={s.deshacer}><T numberOfLines={2} style={{ flex: 1, color: C.blanco, fontSize: 15 }}>{t.quitado(quitados.at(-1)!.nombre)}</T><Pressable testID="deshacer" accessibilityRole="button" onPress={() => { const { nombre: _, ...antes } = quitados.at(-1)!; cambiar(antes); setQuitados(quitados.slice(0, -1)); }} style={s.deshacerB}><T style={{ color: C.blanco, fontFamily: F.fuerte, textDecorationLine: 'underline' }}>{t.deshacer}</T></Pressable></View> : null}
    <View testID="barra" style={[s.barra, { paddingBottom: m.bottom }]}><View style={[s.ancho, { flexDirection: 'row' }]}>
      {([['hoy', t.hoy], ['eventos', t.eventos], ['guardados', t.guardados]] as [Vista, string][]).map(([v, n]) => <Pressable key={v} testID={v === 'guardados' ? v : `ver-${v}`} accessibilityRole="tab" accessibilityState={{ selected: v === vista }} aria-selected={v === vista} onPress={() => ir(v)} style={s.pestana}><Dibujo cual={v === vista ? `${v}Lleno` : v} lado={24} color={v === vista ? C.verde : C.gris} /><T numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ fontSize: 13, lineHeight: 17, fontFamily: v === vista ? F.fuerte : F.texto, color: v === vista ? C.verde : C.gris }}>{n}</T></Pressable>)}
    </View></View>
    {abierto ? <Detalle {...abierto} edades={prefs.edades} adultos={prefs.adultos} enCasa={avisoEnCasa(agenda.eventos, prefs.zona, hoy)} alVan={(adultos) => cambiar({ adultos })} {...guarda(abierto.plan.evento.id, abierto.fecha)} apartado={(prefs.fuera[abierto.plan.evento.id] ?? '') >= sumar(hoy, 8)} alApartar={(n) => aparta(abierto.plan.evento.id, n)} hoy={hoy} i={i} t={t} cerrar={() => setDetalle(null)} /> : null}
    <Ajustes licencias={licencias} setLicencias={setLicencias} visible={ajustes} cerrar={() => setAjustes(false)} prefs={prefs} cambiar={cambiar} t={t} />
  </View>;
}
/** Los nombres largos no caben junto al de la app. */
const CORTAS: Record<string, string> = { 'Carretera a El Salvador': 'Carr. Salvador', 'Antigua Guatemala': 'Antigua', 'San Lucas Sacatepéquez': 'San Lucas', 'San Miguel Petapa': 'Petapa', 'Santa Lucía Cotzumalguapa': 'Santa Lucía', 'Santa Cruz del Quiché': 'Quiché', 'Flores, Petén': 'Flores' };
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
  perfil: { flexDirection: 'row', gap: 6, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', flexShrink: 1, paddingLeft: 12 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  titulo: { fontFamily: F.fuerte, fontSize: 28, lineHeight: 34, letterSpacing: -0.7, color: C.verde, marginTop: 12, marginBottom: 8 },
  h: { fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, letterSpacing: -0.4, color: C.verde, marginBottom: 6 },
  fecha: { fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, color: C.verde, marginTop: 16, marginBottom: 10 },
  ido: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: C.linea, paddingVertical: 14, marginTop: 8 },
  vacio: { backgroundColor: C.hoja, borderRadius: 12, padding: 20 },
  barra: { alignItems: 'center', borderTopWidth: 1, borderTopColor: C.linea, backgroundColor: C.blanco },
  pestana: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 2 },
  deshacer: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'center', width: '94%', maxWidth: 560, minHeight: 56, paddingLeft: 16, paddingRight: 4, marginBottom: 8, borderRadius: 12, backgroundColor: C.tinta },
  deshacerB: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  aviso: { fontSize: 14, lineHeight: 19, color: C.gris, marginTop: 24 },
});
