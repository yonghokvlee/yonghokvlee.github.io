import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { SUBTEMAS } from '../data/alcance.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos, Sim, SimAbierto } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { SUBTEMA } from '../logic/alcance.ts';
import { conSemilla } from '../logic/azar.ts';
import { avance } from '../logic/camino.ts';
import { existe, simulacro } from '../logic/repaso.ts';
import { abrir, Hoja } from '../Pregunta.tsx';
import { sonar } from '../sonido.ts';
import { C, F } from '../tema.ts';
import { Renglon, type Tema } from './Mas.tsx';
import { Falladas } from './Subida.tsx';
import { Barra, Boton, H, Pantalla, T, useAtras } from '../ui.tsx';

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** Segundos que faltan, con la hora real: si la app se va al fondo, el tiempo igual corre. */
function useReloj(seg: number, corre: boolean, fin: () => void) {
  const [q, setQ] = useState(seg), f = useRef(fin); f.current = fin;
  useEffect(() => { if (!corre) return; const meta = Date.now() + seg * 1000; setQ(seg); const t = setInterval(() => { const x = Math.max(0, Math.ceil((meta - Date.now()) / 1000)); setQ(x); if (!x) { clearInterval(t); f.current(); } }, 250); return () => clearInterval(t); }, [corre, seg]);
  return q;
}
const MIN = 25;
export function Simulacro({ datos, salir, acabar, fin, tema, de, guardar }: { /** El simulacro sin terminar, en cada paso. */ guardar: (s: SimAbierto) => void; /** Prueba escogida desde el inicio. */ de: Materia; tema: (x: Tema) => void; datos: Datos; salir: () => void; acabar: () => void; fin: (m: Materia, nota: number, res: { id: string; bien: boolean }[], sim: Sim) => void }) {
  const [m, setM] = useState<Materia | null>(null), [i, setI] = useState(0), [r, setR] = useState<(number | null)[]>([]), [tope, setTope] = useState(0), [seg, setSeg] = useState(MIN * 60), [previo, setPrevio] = useState<SimAbierto>(null), [tarde, setTarde] = useState(false), [nota, setNota] = useState(-1), [seguro, setS] = useState(false), [falta, setFalta] = useState(false), [solo, setSolo] = useState(false), [sabia] = useState(datos.mem);
  const base = useMemo(() => previo?.semilla ?? Date.now() % 1e6, [m]), ids = useMemo(() => previo?.ids ?? (m ? simulacro(m, conSemilla(base), sabia) : []), [m, base]), ps = useMemo(() => ids.map((x, k) => abrir(x, base + k)), [ids, base]);
  const abierto = datos.simu?.m === de && datos.simu.ids.every(existe) ? datos.simu : null;
  const cerrar = (sinTiempo = false) => { if (!m || nota >= 0) return; setTarde(sinTiempo); const b = ps.map((p, k) => ({ id: p.id, bien: p.op[r[k] ?? -1] === p.ok })), n = Math.round((100 * b.filter((x) => x.bien).length) / ps.length); setNota(n); sonar('fin'); /* Las que no alcanzó a ver bajan la nota, pero no son preguntas falladas. */ fin(m, n, b.filter((_, k) => k <= tope), { ids, semilla: base, r: ps.map((_, k) => r[k] ?? null) }); };
  const q = useReloj(seg, !!m && nota < 0, () => cerrar(true)), pasar = (k: number, y = r) => { const t = Math.max(tope, k); setI(k); setTope(t); if (m) guardar({ m, ids, semilla: base, r: ps.map((_, j) => y[j] ?? null), i: k, tope: t, seg: q }); }, pedir = () => { if (m && nota < 0 && !seguro) setS(true); else salir(); }; useAtras(falta ? () => setFalta(false) : pedir);
  const antes = datos.sims[de], erradas = (x: Sim) => x.ids.flatMap((id, k) => { if (!existe(id)) return []; const p = abrir(id, x.semilla + k), puso = p.op[x.r[k] ?? -1]; return puso === p.ok ? [] : [{ id, s: x.semilla + k, puso }]; });
  const notas = datos.notas.filter((y) => y.m === de).map((y) => y.n);
  if (!m) return <Pantalla titulo={`${tr('Simulacro')}: ${tr(MATERIAS[de].nombre)}`} salir={salir} pie={<>{abierto ? <Boton testID="retomar-sim" texto={tr('Seguir donde ibas')} detalle={tr('Pregunta {a} de {b}, quedan {t}', { a: abierto.i + 1, b: abierto.ids.length, t: reloj(abierto.seg) })} onPress={() => { setPrevio(abierto); setR(abierto.r); setI(abierto.i); setTope(abierto.tope); setSeg(Math.max(1, abierto.seg)); setM(de); }} /> : null}<Boton testID="empezar-sim" tono={abierto ? 'texto' : undefined} texto={tr(abierto ? 'Empezar otro' : 'Empezar')} onPress={() => setM(de)} /></>} banda={<H style={{ color: C.nube, fontSize: 34, lineHeight: 38, marginTop: 8 }}>{tr('20 preguntas, {n} minutos, sin pistas', { n: MIN })}</H>}><T style={{ marginTop: 10, marginBottom: 16 }}>{tr('Al final ves tu nota. En la prueba real necesitás 61 o más. El SUN no publica cuántas preguntas trae ni cuánto dura, así que esto es solo para practicar.')}</T>{notas.length ? <T testID="notas" style={{ fontFamily: F.m }}>{tr('Tus notas: {x}', { x: notas.slice(-6).join(', ') })}</T> : null}{antes ? <Falladas l={erradas(antes)} titulo={tr('Lo que no te salió la última vez')} /> : null}</Pantalla>;
  if (nota >= 0) {
    const todos = avance(datos.mem, datos.hechos, m).flat(), cuantos = todos.length, vistos = todos.filter(Boolean).length;
    const temas = MATERIAS[m].temas.map((t, k) => { const l = ps.map((p, j) => ({ p, j })).filter((x) => x.p.t === k); return { t, k, n: l.length, b: l.filter((x) => x.p.op[r[x.j] ?? -1] === x.p.ok).length }; }).filter((x) => x.n).sort((a, b) => (b.n - b.b) - (a.n - a.b) || a.b / a.n - b.b / b.n), pasa = nota >= 61, vacias = ps.filter((_, k) => (r[k] ?? null) === null).length;
    // Lo que más ayuda ahora: el tema de la primera que falló en la unidad donde más falló: una sola pregunta mala no dice que esa sea la floja.
    const peor = temas[0].b < temas[0].n ? ps.find((p, j) => p.t === temas[0].k && p.op[r[j] ?? -1] !== p.ok) : undefined, [, , ps3] = peor ? (SUBTEMA.get(peor.id) ?? '').split('-') : [], va: Tema | null = peor ? { m, t: temas[0].k, ...(ps3 === undefined ? {} : { s: +ps3 }) } : null;
    return <Pantalla titulo={tr(MATERIAS[m].nombre)} salir={salir} pie={<>{va ? <Boton testID="practicar-peor" texto={tr('Aprender lo que falló')} detalle={va.s === undefined ? tr(MATERIAS[m].temas[va.t]) : SUBTEMAS[m][va.t][va.s]} onPress={() => tema(va)} /> : null}<Boton testID="listo" tono={va ? 'texto' : undefined} texto={tr('Listo')} onPress={acabar} /></>} banda={<><View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}><T testID="nota" style={{ fontFamily: F.g, fontSize: 88, lineHeight: 92, color: C.nube }}>{nota}</T><T style={{ fontSize: 22, lineHeight: 28, color: C.nube }}>{tr('de 100')}</T></View><View style={{ height: 26, marginBottom: 4, justifyContent: 'center' }}><View style={{ height: 10, borderRadius: 10, backgroundColor: '#2C5E68', overflow: 'hidden' }}><View style={{ height: 10, borderRadius: 10, width: `${Math.max(2, nota)}%`, backgroundColor: C.maiz }} /></View><View style={{ position: 'absolute', left: '61%', width: 3, height: 26, backgroundColor: C.nube }} /></View><T style={{ fontFamily: F.m, color: pasa ? C.maiz : C.nube, fontSize: 20 }}>{tr(pasa ? 'Llegaste a 61 o más' : 'Todavía no llegás a 61')}</T></>}>{vacias ? <T testID="vacias" style={{ marginTop: 10, fontFamily: F.m }}>{tarde ? `${tr('Se acabó el tiempo.')} ` : ''}{tr(vacias === 1 ? 'Dejaste 1 pregunta sin contestar.' : 'Dejaste {n} preguntas sin contestar.', { n: vacias })}</T> : null}<T style={{ marginTop: 10 }}>{tr(pasa && vistos < cuantos / 2 ? 'Buena señal, pero apenas viste {a} de {b} temas, y otras 20 preguntas pueden dar unos 15 puntos menos. Seguí con los que faltan.' : nota < 46 ? 'Es tu punto de partida. Aprendé lo que falló y hacé otro en unos días.' : 'Con 20 preguntas la nota puede variar unos 15 puntos: hacé varios antes de confiarte.', { a: vistos, b: cuantos })}</T>
      <View style={{ marginTop: 14 }}>{temas.map((x) => <Renglon key={x.t} id={`${m}-${x.k}`} nombre={tr(x.t)} v={x.b / x.n} color={C.tinta} dato={`${x.b}/${x.n}`} tocar={() => tema({ m, t: x.k })} />)}</View>
      <Falladas l={erradas({ ids, semilla: base, r: ps.map((_, k) => r[k] ?? null) })} titulo={tr('Las que no te salieron')} /></Pantalla>;
  }
  if (seguro) return <Pantalla titulo={tr('Simulacro')} salir={() => setS(false)} pie={<><Boton testID="quedarme" texto={tr('Seguir el simulacro')} onPress={() => setS(false)} /><Boton testID="dejar" tono="texto" texto={tr('Dejarlo')} onPress={salir} /></>}><H>{tr('¿Querés dejar el simulacro?')}</H><T style={{ marginTop: 8 }}>{tr('Podés seguirlo después, con el tiempo que te queda.')}</T></Pantalla>;
  const ultima = i === ps.length - 1, blancas = ps.flatMap((_, k) => ((r[k] ?? null) === null ? [k] : []));
  const entrega = solo ? !blancas.some((k) => k > i) : ultima;
  if (falta && blancas.length) return <Pantalla titulo={tr('Simulacro')} salir={() => setFalta(false)} pie={<><Boton testID="contestar-faltan" texto={tr('Contestarlas')} onPress={() => { setFalta(false); setSolo(true); pasar(blancas[0]); }} /><Boton testID="entregar-asi" tono="texto" texto={tr('Entregar así')} onPress={() => cerrar()} /></>}><H>{tr(blancas.length === 1 ? 'Te falta 1 pregunta' : 'Te faltan {n} preguntas', { n: blancas.length })}</H><T style={{ marginTop: 8 }}>{tr('Sin contestar: {x}. En blanco cuentan como malas. Todavía te quedan {t}.', { x: blancas.map((k) => k + 1).join(', '), t: reloj(q) })}</T></Pantalla>;
  return <Pantalla salir={pedir} vista={`${i}`} cabeza={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Barra v={(i + 1) / ps.length} alto={8} /></View><T testID="reloj" style={{ fontFamily: F.g, fontSize: 20, width: 62, textAlign: 'right' }}>{reloj(q)}</T></View>}
    pie={<View style={{ flexDirection: 'row', gap: 8 }}>{i ? <Boton testID="antes" tono="claro" style={{ flex: 1 }} texto={tr('Anterior')} onPress={() => pasar(i - 1)} /> : null}<Boton testID="seguir" style={{ flex: 2 }} tono={entrega || (r[i] ?? null) !== null ? 'lava' : 'claro'} texto={tr(entrega ? 'Entregar' : (r[i] ?? null) === null ? 'Saltar' : 'Siguiente')} onPress={() => (solo ? (blancas.some((k) => k > i) ? pasar(blancas.find((k) => k > i)!) : blancas.length ? setFalta(true) : cerrar()) : !ultima ? pasar(i + 1) : blancas.length ? setFalta(true) : cerrar())} /></View>}>
    <Hoja key={i} p={ps[i]} elegida={r[i] ?? -1} onElegir={(k) => { const n = [...r]; n[i] = k; setR(n); pasar(i, n); }} muda sello={`${i + 1}/${ps.length}`} />
  </Pantalla>;
}
