import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as StoreReview from 'expo-store-review';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Share, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { hayAnuncioDePremio, mostrarCorte, mostrarPremio, prepararAnuncios } from './src/anuncios';
import { HAY_AVISOS, pedirAvisos, programarAvisos } from './src/avisos';
import type { Materia } from './src/data/tipos.ts';
import { useDatos, type EnCurso } from './src/guardado.ts';
import { idiomaDelTelefono, ponerIdioma, tr } from './src/idioma.ts';
import { conSemilla } from './src/logic/azar.ts';
import { anotarCorte, tocaCorte } from './src/logic/cortes.ts';
import { MAX_CARPAS, marcarDia, numDia, verRacha } from './src/logic/dias.ts';
import { armar, deTema, existe, responder } from './src/logic/repaso.ts';
import { contar, DE_SUBTEMA, tira } from './src/logic/alcance.ts';
import { diagnostico, llaveDe, primeros, puntos } from './src/logic/punto.ts';
import { recoger } from './src/logic/hallazgos.ts';
import { metasDe } from './src/logic/metas.ts';
import { cuantasCaben, EXTRA_SEG, nuevoLargo, nuevoRitmo } from './src/logic/ritmo.ts';
import { Bienvenida } from './src/screens/Bienvenida.tsx';
import { Inicio, type Ir } from './src/screens/Inicio.tsx';
import { Rafaga, Reto, Simulacro } from './src/screens/Juegos.tsx';
import { Ajustes, Hallado, PantallaTema, type Tema } from './src/screens/Mas.tsx';
import { Resumen, Subida } from './src/screens/Subida.tsx';
import { activarSonido } from './src/sonido.ts';
import { C, TIENDA } from './src/tema.ts';

SplashScreen.preventAutoHideAsync().catch(() => {});
type Fin = { curso: NonNullable<EnCurso> & { rescatadas: string[] }; gano: boolean } & Omit<ReturnType<typeof recoger>, 'morral'>;

export default function App() {
  const [letras, error] = useFonts({ Bar: require('@expo-google-fonts/barlow/400Regular/Barlow_400Regular.ttf'), BarM: require('@expo-google-fonts/barlow/600SemiBold/Barlow_600SemiBold.ttf'), BarG: require('@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf') });
  const { datos, cambiar } = useDatos(), [donde, setDonde] = useState<Ir | 'inicio' | 'fin' | 'tema' | 'morral'>('inicio'), [tema, setTema] = useState<Tema>({ m: 'len', t: 0 }), [dia, setDia] = useState(() => numDia(new Date())), [fin, setFin] = useState<Fin | null>(null);
  const falladas = useRef<string[]>([]), listo = (letras || !!error) && !!datos;
  useEffect(() => { if (listo) { SplashScreen.hideAsync().catch(() => {}); if (datos!.racha.hechos >= 1) void prepararAnuncios(); } }, [listo]);
  useEffect(() => { activarSonido(datos?.sonido ?? true); }, [datos?.sonido]);
  // Si la app amanece abierta, el día cambia solo.
  useEffect(() => { const s = AppState.addEventListener('change', (x) => { if (x === 'active') setDia(numDia(new Date())); }); return () => s.remove(); }, []);
  const hoyHecho = !!datos && verRacha(datos.racha, dia).hoyHecho;
  useEffect(() => { if (datos && HAY_AVISOS) void programarAvisos(datos.avisos, verRacha(datos.racha, dia).viva, hoyHecho); }, [datos?.avisos, datos?.racha, dia]);
  // Al completar las tres de hoy se gana una carpa, una sola vez por día.
  useEffect(() => { if (!datos) return; const m = metasDe(datos, dia); if (m.n === 3 && !m.cobrada) cambiar((d) => ({ metas: { dia, rafaga: true, carpa: true }, racha: { ...d.racha, carpas: Math.min(MAX_CARPAS, d.racha.carpas + 1) } })); }, [datos?.metas, datos?.reto, datos?.racha, dia]);
  if (!listo || !datos) return <View style={{ flex: 1, backgroundColor: C.noche }} />;
  const idioma = datos.idioma || idiomaDelTelefono(); ponerIdioma(idioma);

  const inicio = () => { if (donde !== 'fin') setFin(null); setDia(numDia(new Date())); setDonde('inicio'); };
  /** Salida de un resultado: el único lugar donde puede aparecer un anuncio de pantalla completa. */
  const cortar = async (sigue?: Ir) => { const a = Date.now(); if (tocaCorte(datos.cortes, dia, a, datos.racha.hechos) && await mostrarCorte()) cambiar({ cortes: anotarCorte(datos.cortes, dia, a) }); inicio(); if (sigue) setDonde(sigue); };
  const verTema = (x: Tema) => { setTema(x); setDonde('tema'); };
  const abrirSubida = (extra: boolean, mats: Materia[] = datos.mats, solo?: Tema) => {
    const hoy = numDia(new Date()), c = datos.curso; setDia(hoy); void (datos.racha.hechos >= 1 && prepararAnuncios());
    if (!extra && c && c.dia === hoy && c.ids.every(existe) && c.fallas.every(existe) && (c.i < c.ids.length || c.fallas.length)) { falladas.current = [...c.fallas]; setDonde('subida'); return; }
    const semilla = Date.now() % 1e6, diag = !solo && !Object.keys(datos.mem).length; falladas.current = [];
    cambiar((d) => ({ curso: { dia: hoy, diag, ids: diag ? diagnostico(mats, conSemilla(semilla)) : solo ? deTema(d.mem, solo.m, solo.t, hoy, conSemilla(semilla), solo.s === undefined ? undefined : DE_SUBTEMA[solo.m][solo.t][solo.s]) : armar(d.mem, mats, hoy, conSemilla(semilla), cuantasCaben(d.ritmo, extra ? EXTRA_SEG : d.largo), new Set(primeros(d.mem, puntos(d.mem, mats)).map(llaveDe))), i: 0, fallas: [], bien: 0, semilla, extra, seg: 0, tira: tira(d.mem, mats) } })); setDonde('subida');
  };
  const ir = async (x: Ir) => { if (x === 'subida') abrirSubida(false); else if (x === 'extra') { if (hayAnuncioDePremio() && !(await mostrarPremio())) return; abrirSubida(true); } else setDonde(x); };
  const terminar = (c: NonNullable<EnCurso>) => {
    const hoy = numDia(new Date()), r = marcarDia(datos.racha, hoy), { gano, ...racha } = r, { morral, ...vio } = c.diag ? { morral: datos.morral, hallazgo: null, tema: null } : recoger(datos.morral, datos.mem, datos.mats, hoy);
    cambiar({ racha, morral, curso: null, ritmo: nuevoRitmo(datos.ritmo, c.seg, c.ids.length), largo: nuevoLargo(datos.largo, c.extra) }); if (c.diag) { inicio(); return; } setFin({ curso: { ...c, rescatadas: falladas.current }, gano, ...vio }); setDonde('fin');
    if (racha.hechos === 5 && !hoyHecho && Platform.OS !== 'web') setTimeout(() => { StoreReview.requestReview().catch(() => {}); }, 2500);
  };
  const manana = Object.entries(datos.mem).filter(([id, f]) => f.v <= dia + 1 && existe(id) && datos.mats.includes(id.slice(0, 3) as Materia)).length;
  const compartir = async (texto: string) => { try { await Share.share({ message: `${texto}\n${TIENDA}` }); } catch { try { await (globalThis as { navigator?: { clipboard?: { writeText(s: string): Promise<void> } } }).navigator?.clipboard?.writeText(`${texto}\n${TIENDA}`); } catch { /* nada que hacer */ } } };
  const contesta = (id: string, bien: boolean) => { cambiar((d) => ({ mem: responder(d.mem, id, bien, dia) })); };
  const avisos = async (v: boolean) => { cambiar({ avisos: v && await pedirAvisos(), preguntoAvisos: true }); };
  const p = { datos, salir: inicio };
  return <SafeAreaProvider initialMetrics={initialWindowMetrics}><StatusBar style={!datos.mats.length || donde === 'inicio' || donde === 'fin' || donde === 'tema' ? 'light' : 'dark'} />
    {!datos.mats.length ? <Bienvenida vista={datos.presentada} verla={() => cambiar({ presentada: true })} idioma={idioma} ponerIdioma={(i) => cambiar({ idioma: i })} empezar={(carrera, mats) => { cambiar({ carrera, mats }); abrirSubida(false, mats); }} />
      : donde === 'subida' && datos.curso ? <Subida curso={datos.curso} guardar={(curso) => cambiar({ curso })} responde={(id, bien) => { if (!bien) falladas.current = [...falladas.current, id]; else if (datos.mem[id]?.e) cambiar((d) => ({ curso: d.curso && { ...d.curso, ganadas: [...(d.curso.ganadas ?? []), id] } })); contesta(id, bien); }} salir={inicio} terminar={terminar} />
      : donde === 'fin' && fin ? <Resumen curso={fin.curso} hallazgo={fin.hallazgo} tema={fin.tema} datos={datos} gano={fin.gano} racha={datos.racha.racha} manana={Math.min(manana, cuantasCaben(datos.ritmo, datos.largo))} aviso={HAY_AVISOS && !datos.avisos && !datos.preguntoAvisos ? () => { void avisos(true); } : null} listo={() => { void cortar(); }} otra={() => { void cortar().then(() => ir('extra')); }} reto={metasDe(datos, dia).reto ? null : () => { void cortar('reto'); }}
          compartir={() => compartir((({ sabe, sigue, total }) => tr('Ya empecé {a} de los {b} temas de mi prueba para la U, con Satis. Días seguidos: {r}.', { a: sabe + sigue, b: total, r: datos.racha.racha }))(contar(tira(datos.mem, datos.mats))))} />
      : donde === 'rafaga' ? <Rafaga {...p} subir={() => { void ir('extra'); }} acabar={() => { void cortar(); }} fin={(n) => cambiar((d) => ({ rafaga: Math.max(d.rafaga, n), rafagas: d.rafagas + 1, metas: { dia, rafaga: true, carpa: d.metas.dia === dia && d.metas.carpa } }))} />
      : donde === 'reto' ? <Reto {...p} dia={dia} rafaga={metasDe(datos, dia).rafaga ? null : () => setDonde('rafaga')} responde={contesta} guardar={(res) => cambiar({ reto: { dia, res } })} compartir={(r) => compartir(`Satis ${new Date().getDate()}/${new Date().getMonth() + 1} · ${r.filter(Boolean).length}/5\n${r.map((x) => (x ? '🟩' : '🟥')).join('')}\n${tr('¿Me ganás?')}`)} />
      : donde === 'simulacro' ? <Simulacro {...p} tema={verTema} acabar={() => { void cortar(); }} fin={(m, n, res) => cambiar((d) => ({ notas: [...d.notas, { m, n, dia }].slice(-60), mem: res.reduce((a, x) => responder(a, x.id, x.bien, dia), d.mem) }))} />
      : donde === 'morral' ? <Hallado datos={datos} salir={inicio} /> : donde === 'tema' ? <PantallaTema x={tema} salir={inicio} practicar={() => abrirSubida(true, datos.mats, tema)} /> : donde === 'ajustes' ? <Ajustes {...p} cambiar={cambiar} idioma={idioma} avisos={(v) => { void avisos(v); }} />
      : <Inicio key={dia} datos={datos} dia={dia} ir={(x) => { void ir(x); }} abrirTema={verTema} antes={fin?.curso.tira} premio={hayAnuncioDePremio()} />}
  </SafeAreaProvider>;
}
