import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as StoreReview from 'expo-store-review';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Share, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { mostrarCorte, prepararAnuncios } from './src/anuncios';
import { HAY_AVISOS, pedirAvisos, programarAvisos } from './src/avisos';
import type { Materia } from './src/data/tipos.ts';
import { aMedias, apartar, clase, sigueEspera, useDatos, type EnCurso, type SimAbierto, vaEnSerio } from './src/guardado.ts';
import { idiomaDelTelefono, ponerIdioma, tr } from './src/idioma.ts';
import { conSemilla } from './src/logic/azar.ts';
import { anotarCorte, tocaCorte } from './src/logic/cortes.ts';
import { diasPara, marcarDia, numDia, verRacha } from './src/logic/dias.ts';
import { contar, tira } from './src/logic/alcance.ts';
import { clave, descansar, FOCO, otraDeUbicar, practica, repasos, siguientes, trasTema, peorDe } from './src/logic/camino.ts';
import { deTema, existe, POR_TEMA, responder } from './src/logic/repaso.ts';
import { nuevoRitmo } from './src/logic/ritmo.ts';
import { Bienvenida } from './src/screens/Bienvenida.tsx';
import { Inicio, type Ir, type Lista } from './src/screens/Inicio.tsx';
import { Simulacro } from './src/screens/Juegos.tsx';
import { Ajustes, PantallaTema, type Tema } from './src/screens/Mas.tsx';
import { Resumen, Subida } from './src/screens/Subida.tsx';
import { activarSonido } from './src/sonido.ts';
import { C, TIENDA } from './src/tema.ts';

SplashScreen.preventAutoHideAsync().catch(() => {});
type Fin = { curso: NonNullable<EnCurso>; mal: { id: string; s: number }[] };

export default function App() {
  const [letras, error] = useFonts({ Bar: require('./assets/letras/Barlow_400Regular.ttf'), BarM: require('./assets/letras/Barlow_600SemiBold.ttf'), BarG: require('./assets/letras/BarlowCondensed_700Bold.ttf') });
  const { datos, cambiar } = useDatos(), [donde, setDonde] = useState<Ir | 'inicio' | 'fin' | 'tema' | 'simulacro'>('inicio'), [tema, setTema] = useState<Tema>({ m: 'len', t: 0 }), [prueba, setPrueba] = useState<Materia>('len'), [dia, setDia] = useState(() => numDia(new Date())), [fin, setFin] = useState<Fin | null>(null);
  const /** A qué resultado vuelve la flecha de un tema abierto desde ahí. */ [vuelve, setVuelve] = useState<'' | 'simulacro' | 'fin'>(''), listo = (letras || !!error) && !!datos, lista = useRef<Lista>({ abierta: null, y: 0 }).current, /** Hasta dónde había bajado en un resultado: al volver de un tema sigue ahí. */ lugar = useRef(0);
  useEffect(() => { if (listo) { SplashScreen.hideAsync().catch(() => {}); if (datos!.racha.hechos >= 1) void prepararAnuncios(); } }, [listo]);
  useEffect(() => { activarSonido(datos?.sonido ?? true); }, [datos?.sonido]);
  // Si la app amanece abierta, el día cambia solo.
  useEffect(() => { const s = AppState.addEventListener('change', (x) => { if (x === 'active') setDia(numDia(new Date())); }); return () => s.remove(); }, []);
  const hoyHecho = !!datos && verRacha(datos.racha, dia).hoyHecho;
  useEffect(() => { if (datos && HAY_AVISOS) void programarAvisos(datos.avisos, verRacha(datos.racha, dia).viva, hoyHecho); }, [datos?.avisos, datos?.racha, dia]);
  if (!listo || !datos) return <View style={{ flex: 1, backgroundColor: C.noche }} />;
  const idioma = datos.idioma || idiomaDelTelefono(); ponerIdioma(idioma);

  const inicio = () => { setVuelve(''); if (donde !== 'fin') setFin(null); setDia(numDia(new Date())); setDonde('inicio'); };
  /** Salida de un resultado: el único lugar donde puede aparecer un anuncio de pantalla completa. */
  const cortar = async (sigue?: Ir) => { const a = Date.now(); if (tocaCorte(datos.cortes, dia, a, datos.racha.hechos) && await mostrarCorte()) cambiar({ cortes: anotarCorte(datos.cortes, dia, a) }); inicio(); if (sigue) setDonde(sigue); };
  const verTema = (x: Tema) => { setTema(x); setDonde('tema'); };
  const poner = (c: Pick<NonNullable<EnCurso>, 'ids' | 'propias' | 'por' | 'tema' | 'diag' | 'sim'>, semilla: number) => { const curso = { ...c, dia: numDia(new Date()), i: 0, fallas: [], bien: 0, semilla, seg: 0 }; cambiar((d) => ({ curso, espera: apartar(d, curso) })); lista.vuelve = false; setDonde('subida'); };
  /** Vuelve a lo que estaba en espera. */
  const retomar = (c: NonNullable<EnCurso>) => { setDia(numDia(new Date())); cambiar((d) => ({ curso: { ...c, dia: numDia(new Date()) }, espera: apartar(d, c) })); setDonde('subida'); };
  /** Las primeras preguntas de una prueba. Se escogen de una en una, según lo que va contestando. */
  const ubicar = (m: Materia) => { const c = [datos.curso, ...datos.espera].find((x) => x?.diag === m && x.ids.every(existe)); if (c) { retomar(c); return; } const semilla = Date.now() % 1e6, id = otraDeUbicar(datos.mem, m, [], Math.random); setDia(numDia(new Date())); if (id) poner({ ids: [id], propias: 0, diag: m }, semilla); };
  /** Seguir lo que quedó a medias; si no hay nada, un repaso. */
  const repasar = () => { const hoy = numDia(new Date()), semilla = Date.now() % 1e6; const lo = repasos(datos.mem, datos.mats, hoy, conSemilla(semilla), datos.hechos); if (!lo.ids.length) return; setDia(hoy); poner({ ...lo, propias: 0 }, semilla); };
  const seguir = () => {
    const hoy = numDia(new Date()), c = datos.curso; setDia(hoy);
    if (c && (c.dia === hoy || aMedias(c)) && c.ids.every(existe) && c.fallas.every(existe) && (c.i < c.ids.length || c.fallas.length)) { retomar(c); return; }
    repasar();
  };
  const enPausa = (x: Tema) => (x.s === undefined ? undefined : [datos.curso, ...datos.espera].find((c) => c && aMedias(c) && !c.diag && clase(c) === clave({ ...x, s: x.s! }) && c.ids.every(existe) && c.fallas.every(existe))) ?? undefined;
  /** Sale sin terminar. Si no contestó ni una, no queda como empezado: abrir otra prueba para ver no debe tapar lo que tenía. */
  const dejar = () => { const c = datos.curso; if (c && !c.i && c.puso === undefined && (datos.espera.length || Object.keys(datos.mem).length)) cambiar(sigueEspera); const nada = !!c && !c.i && c.puso === undefined; if (nada) lista.vuelve = true; inicio(); /* De la primera pregunta se vuelve a la lección, de donde venía. */ if (nada && c?.tema && tema.s === c.tema.s && tema.t === c.tema.t && tema.m === c.tema.m) setDonde('tema'); else if (nada && c?.sim && datos.sims[c.sim]) { setPrueba(c.sim); setVuelve('simulacro'); setDonde('simulacro'); } };
  /** Si es el tema que dejó a medias, sigue donde iba en vez de empezar de cero. */
  const practicar = (x: Tema) => { setVuelve(''); const semilla = Date.now() % 1e6, { s } = x, c = enPausa(x); if (c) { retomar(c); return; } if (s === undefined) { const ids = deTema(datos.mem, x.m, x.t, dia, conSemilla(semilla)); poner({ ids, propias: ids.length }, semilla); } else { const y = { ...x, s }; poner({ ...practica(datos.mem, y, datos.mats, dia, conSemilla(semilla), datos.hechos), tema: y }, semilla); } };
  const ir = (x: Ir) => (x === 'subida' ? seguir() : setDonde(x));
  const terminar = (c: NonNullable<EnCurso>) => {
    lugar.current = 0;
    const hoy = numDia(new Date()), racha = marcarDia(datos.racha, hoy);
    // Lo que el inicio anunciaba como «Después» se cumple: antes la lista cambiaba al terminar y parecía otra app.
    const hecho = c.tema && clave(c.tema), [x, y, w] = c.tema || c.diag ? siguientes(datos.mem, c.diag ? [c.diag] : datos.mats, hoy, 4, datos.hechos, c.diag ? { m: c.diag, n: FOCO } : datos.foco, diasPara(datos.prueba, new Date())).filter((z) => clave(z) !== hecho).map(({ m, t, s, antes }) => ({ m, t, s, ya: true, ...(antes ? { antes } : {}) })) : [], sigue = { ...(x ? { x } : {}), ...(y && x && clave(y) !== clave(x) ? { y } : {}), ...(w ? { z: w } : {}) };
    cambiar({ racha, foco: c.diag ? (datos.foco.m && datos.foco.m !== c.diag && datos.foco.n > 0 && datos.foco.n < FOCO ? datos.foco : { m: c.diag, n: FOCO, ...sigue }) : c.tema ? { ...trasTema(datos.foco, datos.mem, datos.mats, datos.ubicadas, { ...datos.hechos, [clave(c.tema)]: hoy }, c.tema.m), ...sigue } : datos.foco, ...sigueEspera(datos), hechos: c.tema ? { ...datos.hechos, [clave(c.tema)]: hoy } : datos.hechos, ubicadas: c.diag && !datos.ubicadas.includes(c.diag) ? [...datos.ubicadas, c.diag] : datos.ubicadas, ritmo: nuevoRitmo(datos.ritmo, c.seg, c.ids.length) }); setFin({ curso: c, mal: (c.malas ?? []).map((id) => ({ id, s: c.semilla + c.ids.indexOf(id) })) }); setDonde('fin');
    if (racha.hechos === 5 && !Object.values(datos.hechos).includes(hoy) && Platform.OS !== 'web') setTimeout(() => { StoreReview.requestReview().catch(() => {}); }, 2500);
  };
  const compartir = async (texto: string) => { try { await Share.share({ message: `${texto}\n${TIENDA}` }); } catch { try { await (globalThis as { navigator?: { clipboard?: { writeText(s: string): Promise<void> } } }).navigator?.clipboard?.writeText(`${texto}\n${TIENDA}`); } catch { /* nada que hacer */ } } };
  const contesta = (id: string, bien: boolean) => { cambiar((d) => ({ /* Contestar una ya es haber estudiado: antes el día solo contaba al terminar, y quien iba de a pocos perdía la racha. */ racha: marcarDia(d.racha, dia), mem: descansar(responder(d.mem, id, bien, dia), d.curso?.por?.[id], dia) })); };
  /** Tocó sin querer: la respuesta se borra como si no hubiera pasado y la pregunta vuelve al final. En la ubicación entra otra en su lugar, porque ya vio la respuesta. */
  const deshacer = () => cambiar((d) => {
    const c = d.curso; if (!c || c.puso === undefined || !c.antes || c.i >= c.ids.length) return {};
    const id = c.ids[c.i], mem = { ...d.mem }; for (const [k, f] of Object.entries(c.antes)) { if (f) mem[k] = f; else delete mem[k]; }
    const base = { ...c, puso: undefined, ayuda: undefined, antes: undefined, malas: (c.malas ?? []).filter((x) => x !== id), deshechas: [...(c.deshechas ?? []), id] };
    if (c.diag) { const van = c.ids.slice(0, c.i); let x: string | undefined; for (let k = 0; k < 6 && (!x || x === id); k++) x = otraDeUbicar(mem, c.diag, van, Math.random); return { mem, curso: { ...base, ids: [...van, x ?? id], aviso: x && x !== id ? 'otra' as const : 'misma' as const } }; }
    const hasta = c.i < c.propias ? c.propias : c.ids.length, ids = [...c.ids.slice(0, c.i), ...c.ids.slice(c.i + 1, hasta), id, ...c.ids.slice(hasta)];
    /* Si ya no hay otra en medio, va a la segunda vuelta: repetirla enseguida, con la respuesta recién vista, contaba como acierto. */
    if (hasta - c.i <= 1) { const fallas = [...c.fallas, id]; return { mem, curso: { ...base, i: c.i + 1, fallas, aviso: c.i + 1 < c.ids.length || fallas.length > 1 ? 'final' as const : 'misma' as const } }; }
    return { mem, curso: { ...base, ids, aviso: 'final' as const } };
  });
  const avisos = async (v: boolean) => { cambiar({ avisos: v && await pedirAvisos(), preguntoAvisos: true }); };
  const p = { datos, salir: inicio };
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}><StatusBar style={!datos.mats.length || donde === 'inicio' || donde === 'fin' || donde === 'tema' ? 'light' : 'dark'} />
    {!datos.mats.length ? <Bienvenida guardada={{ carrera: datos.carrera, mats: datos.marcadas, agregadas: datos.agregadas }} escoger={(carrera, marcadas, agregadas) => cambiar({ carrera, marcadas, agregadas })} vista={datos.presentada} verla={() => cambiar({ presentada: true })} idioma={idioma} ponerIdioma={(i) => cambiar({ idioma: i })} empezar={(carrera, mats, m) => { cambiar({ carrera, mats }); ubicar(m); }} />
      : donde === 'subida' && datos.curso ? <Subida curso={datos.curso} otra={() => otraDeUbicar(datos.mem, datos.curso!.diag!, datos.curso!.ids, Math.random)} ya={(id) => !!datos.mem[id]?.e} guardar={(curso) => cambiar({ curso })} responde={contesta} mem={datos.mem} deshacer={deshacer} salir={dejar} terminar={terminar} />
      : donde === 'fin' && fin ? <Resumen lugar={lugar} curso={fin.curso} otra={(x) => { verTema(x); setVuelve('fin'); }} mal={fin.mal} datos={datos} sigue={siguientes(datos.mem, fin.curso.diag ? [fin.curso.diag] : datos.mats, dia, 3, datos.hechos, datos.foco, diasPara(datos.prueba, new Date()))} aviso={HAY_AVISOS && !datos.avisos && !datos.preguntoAvisos ? () => { void avisos(true); } : null} listo={() => { if (fin.curso.diag) Object.assign(lista, { abierta: fin.curso.diag, y: -1 }); void cortar(); }} empezar={(x) => { void cortar().then(() => { verTema(x); setVuelve('fin'); }); }}
          compartir={() => compartir((({ bien, medias, total }) => tr('Ya empecé {a} de los {b} temas de mi prueba para la U, con Satis. Días seguidos: {r}.', { a: bien + medias, b: total, r: datos.racha.racha }))(contar(tira(datos.mem, datos.mats))))} />
      : donde === 'simulacro' ? <Simulacro {...p} lugar={lugar} ver={vuelve === 'simulacro'} dia={dia} probar={(ids) => { const c = [datos.curso, ...datos.espera].find((x) => x?.sim === prueba && aMedias(x) && [...x.ids, ...x.fallas].every(existe) && (x.i < x.ids.length || x.fallas.length)); if (c) retomar(c); else poner({ ids, propias: 0, sim: prueba }, Date.now() % 1e6); }} de={prueba} guardar={(s) => { const n = (z?: SimAbierto) => z?.r.filter((v) => v !== null).length ?? 0; lista.vuelve = true; cambiar((d) => { const { [s!.m]: antes, ...simus } = d.simus; /* Abrirlo para verlo no lo deja como empezado. */ return !vaEnSerio(s) ? { simus } : { simus: { ...d.simus, [s!.m]: s! }, ...(n(s) > n(antes) ? { racha: marcarDia(d.racha, numDia(new Date())) } : {}) }; }); }} tema={(x) => { verTema(x); setVuelve('simulacro'); }} acabar={() => { lista.vuelve = false; lista.y = 0; void cortar(); }} fin={(m, n, res, sim) => cambiar((d) => { const { [m]: _, ...simus } = d.simus; /* Entregarlo todo en blanco no es haber estudiado: ni día ni nota. */ return sim.r.every((x) => x === null) ? { simus, /* Uno vacío no tapa los errores del último que sí contestó. */ sims: d.sims[m]?.r.some((x) => x !== null) ? d.sims : { ...d.sims, [m]: sim } } : ({ racha: marcarDia(d.racha, numDia(new Date())), foco: { m, n: FOCO, x: peorDe(m, res) }, simus, sims: { ...d.sims, [m]: sim }, notas: [...d.notas, { m, n, dia }].slice(-60), mem: res.reduce((a, x) => responder(a, x.id, x.bien, dia), d.mem) }); })} />
      : donde === 'tema' ? <PantallaTema key={`${tema.m}${tema.t}${tema.s}`} x={tema} pausa={!!enPausa(tema)} leida={tema.s !== undefined && datos.hechos[clave({ ...tema, s: tema.s })] !== undefined} salir={vuelve ? () => setDonde(vuelve) : inicio} cuantas={tema.s === undefined ? [POR_TEMA, 0] : (({ ids, propias }) => [propias, ids.length - propias] as [number, number])(practica(datos.mem, { ...tema, s: tema.s }, datos.mats, dia, conSemilla(1), datos.hechos))} practicar={() => practicar(tema)} /> : donde === 'ajustes' ? <Ajustes {...p} cambiar={cambiar} idioma={idioma} avisos={(v) => { void avisos(v); }} />
      : <Inicio repasar={repasar} retomar={retomar} key={dia} datos={datos} dia={dia} ir={ir} ubicar={ubicar} simulacro={(m) => { lista.vuelve = true; setVuelve(''); setPrueba(m); setDonde('simulacro'); }} abrirTema={(x) => { lista.vuelve = true; verTema(x); }} lista={lista} ponerMes={(prueba) => cambiar({ prueba })} />}
  </SafeAreaProvider>;
}
