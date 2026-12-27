import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import Overpass_400Regular from './assets/letras/Overpass_400Regular.ttf';
import Overpass_600SemiBold from './assets/letras/Overpass_600SemiBold.ttf';
import Overpass_800ExtraBold from './assets/letras/Overpass_800ExtraBold.ttf';
import { cerrarEncima } from './src/atras.ts';
import { alTocarAviso, programar } from './src/avisos';
import type { Item } from './src/data/tipos.ts';
import { alCalmar } from './src/calma.ts';
import { debe, guardar, leer, rondaDe, ultimaNota, type Estado, type Mazo, type Ronda } from './src/guardado.ts';
import { MiLicencia } from './src/ui/Autos.tsx';
import { alSeguir, APARTE, armarExamen, azar, esFicha, FICHAS, hecha, hojasDe, item, numDia, paraMemorizar, revolver, siguientePaso, tanda, vistas, type HojaLista, type Paso } from './src/motor.ts';
import { diasPara, metaHoy } from './src/plan.ts';
import { activarSonido } from './src/sonido.ts';
import { ANCHO, C } from './src/tema.ts';
import { Ajustes, Fuentes } from './src/pantallas/Ajustes.tsx';
import { AlInicio } from './src/ui/Base.tsx';
import { tx } from './src/textos.ts';
import { Examen } from './src/pantallas/Examen.tsx';
import { Guantera, type Parte } from './src/pantallas/Guantera.tsx';
import { Inicio, Mas, Temas, type Ir } from './src/pantallas/Inicio.tsx';
import { Licencias } from './src/pantallas/Licencias.tsx';
import { Memorizar } from './src/pantallas/Memorizar.tsx';
import { Leer } from './src/pantallas/Leer.tsx';
import { PideLicencia, Portada } from './src/pantallas/Portada.tsx';
import { Privacidad } from './src/pantallas/Privacidad.tsx';
import { Senales } from './src/pantallas/Senales.tsx';
import { Vuelta } from './src/pantallas/Vuelta.tsx';
SplashScreen.preventAutoHideAsync().catch(() => {});
type Donde = { p: 'temas'; vengo?: string } | { p: 'inicio' | 'mas' | 'senales' | 'licencia' | 'ajustes' | 'privacidad' | 'licencias' | 'portada' } | { p: 'examen'; de?: 'temas'; /** abre en el último resultado */ ver?: true } | { p: 'fuentes'; de: 'mas' | 'ajustes' } | { p: 'vuelta'; de?: 'senales'; clave?: string; ronda?: Ronda; /** viene de las tarjetas */ tras?: true; items: Item[]; hoja?: HojaLista; k: number } | { p: 'memorizar'; /** se abrió desde la lectura del tema: atrás regresa ahí */ deLeer?: true; /** sigue las que quedaron a medias */ mazo?: Mazo; items: Item[]; van: Item[]; hoja?: HojaLista; k: number } | { p: 'leer'; h: HojaLista; de: 'inicio' | 'temas'; /** abre en la última tarjeta */ fin?: true } | { p: 'guantera'; hoja: Parte; de: 'inicio' | 'mas' };

/** Las tarjetas que tocan: lo flojo de lo ya visto. Si no hay, las del tema que sigue; quien toca «Memorizar» quiere tarjetas, aunque no lo haya leído. */
function fichas(e: Estado, hoy: number, primera?: Item): Donde {
  const ya = paraMemorizar(e.mem, e.lic, hoy, e.fichas).filter((x) => x.id !== primera?.id); if (primera) return { p: 'memorizar', items: [primera, ...ya].slice(0, FICHAS), van: [primera, ...ya].slice(0, FICHAS), k: Date.now() };
  const z = e.mazo; if (z && z.d === hoy && z.lic === e.lic && z.n < z.cola.length && [...z.ids, ...z.van].every((x) => item(x))) return { p: 'memorizar', mazo: z, items: z.ids.map(item), van: z.van.map(item), hoja: hojasDe(e.lic).find((x) => x.id === z.hoja), k: Date.now() };
  if (ya.length > 4) return { p: 'memorizar', items: ya, van: ya, k: Date.now() };
  // Las que hoy ya se supieron no se repiten: se sigue con las demás del tema o con las del que viene.
  const sin = hojasDe(e.lic).filter((x) => x.preguntas.some((y) => !e.mem[y.id])), de = (x: HojaLista) => tanda(x.preguntas.filter((y) => !e.mem[y.id])), tocan = (x: HojaLista) => de(x).filter((y) => esFicha(y) && e.fichas?.[y.id]?.[0] !== hoy), h = sin.find((x) => tocan(x).length > 2) ?? sin[0]; if (!h) { const x = revolver(hojasDe(e.lic).flatMap((y) => y.preguntas).filter(esFicha), azar(Date.now())).slice(0, FICHAS); return { p: 'memorizar', items: x, van: x, k: Date.now() }; }
  const van = de(h), x = tocan(h); return x.length > 2 ? { p: 'memorizar', items: x, van, hoja: h, k: Date.now() } : { p: 'leer', h, de: 'inicio' };
}
function Adentro() {
  const v = useWindowDimensions(), m = useSafeAreaInsets(), w = Math.min(ANCHO, v.width), h = v.height - m.bottom;
  const [e, setE] = useState<Estado | null>(null), [d, setD] = useState<Donde>({ p: 'inicio' }), [prende, setPrende] = useState(true), [hoy, setHoy] = useState(() => numDia(new Date()));
  const [cargadas, falla] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_800ExtraBold });
  // Si la letra no carga, la app abre igual con la del teléfono.
  const letras = cargadas || !!falla;
  useEffect(() => { leer().then(setE); const id = setInterval(() => { setPrende((x) => !x); setHoy(numDia(new Date())); }, 430); return () => clearInterval(id); }, []);
  useEffect(() => { if (e && letras) SplashScreen.hideAsync().catch(() => {}); }, [e, letras]);
  useEffect(() => { if (e) { activarSonido(e.sonido); guardar(e); } }, [e]);
  // Al cambiar de pantalla, el segundo toque de un toque doble no aprieta lo que acaba de salir en ese lugar.
  const [quieto, setQuieto] = useState(false), reloj = useRef<ReturnType<typeof setTimeout>>(undefined); useLayoutEffect(() => { const f = (ms: number) => { setQuieto(true); clearTimeout(reloj.current); reloj.current = setTimeout(() => setQuieto(false), ms); }; alCalmar(f); f(350); }, [d]);
  const inicio = useCallback(() => setD({ p: 'inicio' }), []), cambiar = useCallback((f: (x: Estado) => Estado) => setE((x) => (x ? f(x) : x)), []);
  // Los avisos se vuelven a programar cuando cambia algo que los mueve.
  const ultimo = e?.racha.ultimo;
  useEffect(() => { if (e) programar(e, ultimo === hoy); }, [e?.avisos, e?.hora, e?.vence, e?.examen, e?.idioma, e?.lic, ultimo, hoy, d.p === 'inicio']);
  // La meta se fija al empezar el día y solo cambia si se mueve la fecha del examen, no al cambiar de licencia.
  const fijo = useRef(''), fecha = useRef<string | null | undefined>(undefined); useEffect(() => { if (!e) return; const k = `${hoy}${e.examen}${e.lic}`; if (e.dia?.d === hoy && (!fijo.current || fijo.current === k)) { fijo.current = k; fecha.current = e.examen; return; } const soloLic = e.dia?.d === hoy && fecha.current === e.examen; fijo.current = k; fecha.current = e.examen; if (soloLic) return; cambiar((x) => ({ ...x, dia: { d: hoy, meta: metaHoy(x, hoy) } })); }, [hoy, e?.examen, e?.lic, !!e]);
  // Tocar un aviso abre las tarjetas con esa pregunta de primera.
  const dato = useRef(e); dato.current = e; const lista = !!e;
  useEffect(() => (lista ? alTocarAviso((id) => { const x = dato.current!, q = item(id); if (q) setD(fichas(x, numDia(new Date()), q)); }) : undefined), [lista]);
  const atras = useCallback(() => { if (d.p === 'guantera') { if (d.hoja === 'guantera' || d.hoja === 'fecha' || d.hoja === 'pasos') setD({ p: d.de }); else setD({ p: 'guantera', hoja: 'guantera', de: 'mas' }); } else if (d.p === 'leer') setD(d.de === 'temas' ? { p: 'temas', vengo: d.h.id } : { p: 'inicio' }); else if (d.p === 'memorizar' && d.deLeer && d.hoja) setD({ p: 'leer', h: d.hoja, de: 'inicio', fin: true }); else if (d.p === 'fuentes') setD({ p: d.de }); else if (d.p === 'privacidad' || d.p === 'licencias' || d.p === 'portada') setD({ p: 'ajustes' }); else if (d.p === 'examen' && d.de) setD({ p: 'temas' }); else if (d.p === 'vuelta' && d.de) setD({ p: 'senales' }); else inicio(); }, [d, inicio]);
  // En el navegador, el botón de atrás hace lo mismo que en el teléfono.
  const vuelve = useRef(atras); vuelve.current = atras; const adentro = d.p !== 'inicio';
  // Se registra una sola vez: si se registrara de nuevo en cada cambio, quedaría encima de las pantallas que atienden el botón ellas mismas (las tarjetas de un tema).
  const dentro = useRef(adentro); dentro.current = adentro;
  useEffect(() => { const s = BackHandler.addEventListener('hardwareBackPress', () => { if (!dentro.current) return false; vuelve.current(); return true; }); return () => s.remove(); }, []);
  useEffect(() => { if (Platform.OS !== 'web') return; const f = () => { if (cerrarEncima()) { try { window.history.pushState(null, ''); } catch { /* marco sin historial */ } } else vuelve.current(); }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, []);
  useEffect(() => { if (Platform.OS === 'web' && adentro) try { window.history.pushState(null, ''); } catch { /* marco sin historial */ } }, [adentro, d]);
  const toca = useMemo(() => (e ? siguientePaso(e.mem, e.lic, hoy, azar(Date.now()), diasPara(e.examen, hoy), ultimaNota(e)?.d === hoy) : null), [e?.mem, e?.lic, e?.examen, e?.notas, hoy]);
  // Si hoy se dejó un tema a medias, ese es el que sigue, aunque no sea el primero de la lista.
  const paso = useMemo<Paso | null>(() => { if (!e || toca?.k !== 'hoja') return toca; const de = (id: string) => hojasDe(e.lic).find((x) => x.id === id), /** la ronda más reciente, si viene de las tarjetas y el tema no se ha leído */ suelta = Object.values(e.rondas ?? {}).filter((x) => x.lic === e.lic).at(-1)?.h, h = [...(suelta && rondaDe(e, suelta, hoy) && !e.leidos?.includes(suelta) ? [suelta] : []), ...[...(e.leidos ?? [])].reverse(), ...Object.values(e.rondas ?? {}).map((x) => x.h).filter((x) => rondaDe(e, x, hoy)).reverse()].map(de).find((x) => x && (!hecha(e.mem, x) || debe(e, x.id, hoy)) && vistas(e.mem, x)); return h ? { k: 'hoja', h } : toca; }, [toca, e?.rondas, e?.leidos, e?.mem, e?.lic, hoy]);
  if (!e || !letras || !paso) return <View style={{ flex: 1, backgroundColor: C.verde }} />;
  const ir = (a: Ir) => { const de = d.p === 'mas' ? 'mas' : 'inicio'; setD(a === 'guantera' || a === 'fecha' || a === 'pasos' ? { p: 'guantera', hoja: a, de } : a === 'fuentes' ? { p: a, de: 'mas' } : a === 'ultimo' ? { p: 'examen', ver: true } : a === 'examen' ? { p: a, de: d.p === 'temas' ? 'temas' : undefined } : { p: a }); };
  /** Sigue la parte que quedó a medias, en la misma pregunta. */
  const deRonda = (id: string) => { const r = rondaDe(e, id, hoy); return r && r.cola.every((x) => item(x)) ? r : undefined; }, aMedias = (h: HojaLista) => deRonda(h.id), deSenales = (c: string) => deRonda(`sen-${c}`), vanEn = (r: Ronda) => tx(e.idioma, 'rondaVan', { a: new Set(r.cola.slice(0, r.n + 1)).size, b: r.ids.length }), retoma = (h: HojaLista, r: Ronda) => setD({ p: 'vuelta', ronda: r, tras: r.tras, items: r.ids.map(item), hoja: h, k: Date.now() });
  const seguir = (paso: Paso) => { const r = paso.k === 'hoja' && aMedias(paso.h); if (r && paso.k === 'hoja') return retoma(paso.h, r); setD(paso.k === 'hoja' ? (vistas(e.mem, paso.h) && e.leidos?.includes(paso.h.id) ? { p: 'vuelta', items: alSeguir(e.mem, paso.h, hoy), hoja: paso.h, k: Date.now() } : { p: 'leer', h: paso.h, de: 'inicio' }) : paso.k === 'repaso' ? { p: 'vuelta', items: paso.items, k: Date.now() } : { p: 'examen' }); };
  const nuevo = !e.eligioLic && !Object.keys(e.mem).length, alto = h - m.top, lleno = d.p === 'inicio' || d.p === 'portada' || d.p === 'licencia';
  return (
    <AlInicio.Provider value={{ ir: inicio, nombre: tx(e.idioma, 'aInicio') }}><MiLicencia.Provider value={e.lic}><View style={{ flex: 1, backgroundColor: lleno ? C.verde : '#fff', alignItems: 'center' }}>
      <StatusBar style={lleno ? 'light' : 'dark'} />
      <View pointerEvents={quieto ? 'none' : 'auto'} style={{ width: w, flex: 1, paddingTop: lleno ? 0 : m.top, paddingBottom: m.bottom }}>
        {d.p === 'inicio' && (nuevo ? <Portada e={e} w={w} h={h} arriba={m.top} alEmpezar={() => setD({ p: 'licencia' })} alIdioma={(idioma) => cambiar((x) => ({ ...x, idioma }))} />
          : <Inicio e={e} w={w} h={h} arriba={m.top} prende={prende} hoy={hoy} paso={paso} seguir={() => seguir(paso)} memorizar={() => setD(fichas(e, hoy))} ir={ir} />)}
        {d.p === 'temas' && <Temas vengo={d.vengo} e={e} hoy={hoy} paso={paso} abrir={(x) => setD({ p: 'leer', h: x, de: 'temas' })} ir={ir} alSalir={inicio} />}
        {d.p === 'mas' && <Mas e={e} hoy={hoy} ir={ir} alSalir={inicio} />}
        {d.p === 'senales' && <Senales e={e} w={w} hoy={hoy} alSalir={inicio} retoma={(c) => { const r = deSenales(c); return r && vanEn(r); }} practicar={(items, c) => { const r = deSenales(c); setD({ p: 'vuelta', de: 'senales', clave: `sen-${c}`, ronda: r, items: r ? r.ids.map(item) : items, k: Date.now() }); }} />}
        {d.p === 'fuentes' && <Fuentes i={e.idioma} alSalir={atras} />}
        {d.p === 'leer' && <Leer key={d.h.id} fin={d.fin} e={e} h={d.h} w={w} alto={alto} alSalir={atras} alLeer={() => cambiar((x) => ({ ...x, leidos: [...(x.leidos ?? []).filter((y) => y !== d.h.id), d.h.id] }))} alPasar={(n) => cambiar((x) => { const { [d.h.id]: va, ...otros } = x.lee ?? {}; return va === n || (!va && !n) ? x : { ...x, lee: n ? { ...otros, [d.h.id]: n } : otros }; })} sigue={(() => { const r = aMedias(d.h); return r && vanEn(r); })()} contestar={(items) => { const r = aMedias(d.h); if (r) retoma(d.h, r); else setD({ p: 'vuelta', items, hoja: d.h, k: Date.now() }); }} memorizar={(items, van) => setD({ p: 'memorizar', deLeer: true, items, van, hoja: d.h, k: Date.now() })} />}
        {d.p === 'memorizar' && <Memorizar key={d.k} mazo={d.mazo} van={d.van} hoja={d.hoja?.id} e={e} items={d.items} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} contestar={() => setD({ p: 'vuelta', tras: true, items: revolver(d.van, azar(Date.now())), hoja: d.hoja, k: Date.now() })} />}
        {d.p === 'vuelta' && <Vuelta key={d.k} ronda={d.ronda} clave={d.clave} tras={d.tras} e={e} items={d.items} hoja={d.hoja} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={inicio} paso={paso} seguir={seguir} />}
        {d.p === 'examen' && <Examen resultado={d.ver} e={e} armar={(aparte) => (aparte ? revolver(APARTE, azar(Date.now())) : armarExamen(e.lic, azar(Date.now())))} w={w} h={alto} prende={prende} hoy={hoy} cambiar={cambiar} alSalir={atras} repasar={(items) => setD({ p: 'vuelta', items, k: Date.now() })} verTemas={() => setD({ p: 'temas' })} leer={(x) => setD({ p: 'leer', h: x, de: 'temas' })} />}
        {d.p === 'guantera' && <Guantera e={e} hoja={d.hoja} ir={(hoja) => setD({ p: 'guantera', hoja, de: 'mas' })} hoy={hoy} cambiar={cambiar} alSalir={atras} />}
        {d.p === 'ajustes' && <Ajustes e={e} hoy={hoy} cambiar={cambiar} alSalir={inicio} verPrivacidad={() => setD({ p: 'privacidad' })} verPortada={() => setD({ p: 'portada' })} verLicencias={() => setD({ p: 'licencias' })} verFuentes={() => setD({ p: 'fuentes', de: 'ajustes' })} />}
        {d.p === 'portada' && <Portada e={e} w={w} h={h} arriba={m.top} alSalir={atras} alEmpezar={inicio} />}
        {d.p === 'licencia' && <PideLicencia e={e} w={w} h={h} arriba={m.top} prende={prende} alSalir={inicio} alEscoger={(lic) => { cambiar((x) => ({ ...x, lic, eligioLic: true })); inicio(); }} />}
        {d.p === 'licencias' && <Licencias idioma={e.idioma} alSalir={atras} />}
        {d.p === 'privacidad' && <Privacidad idioma={e.idioma} alSalir={atras} />}
      </View>
    </View></MiLicencia.Provider></AlInicio.Provider>
  );
}
// En la web, dos toques seguidos pintaban el texto de la pantalla que sigue. En el teléfono no pasa.
if (typeof document !== 'undefined') document.documentElement.style.setProperty('-webkit-user-select', 'none'), document.documentElement.style.setProperty('user-select', 'none');
export default function App() { return <SafeAreaProvider><Adentro /></SafeAreaProvider>; }
