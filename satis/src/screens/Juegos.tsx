import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Datos, Sim } from '../guardado.ts';
import { tr } from '../idioma.ts';
import { conSemilla } from '../logic/azar.ts';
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
export function Simulacro({ datos, salir, acabar, fin, tema, de }: { /** Prueba escogida desde el inicio. */ de: Materia; tema: (x: Tema) => void; datos: Datos; salir: () => void; acabar: () => void; fin: (m: Materia, nota: number, res: { id: string; bien: boolean }[], sim: Sim) => void }) {
  const [m, setM] = useState<Materia | null>(null), [i, setI] = useState(0), [r, setR] = useState<number[]>([]), [nota, setNota] = useState(-1), [seguro, setS] = useState(false), [sabia] = useState(datos.mem);
  const base = useMemo(() => Date.now() % 1e6, [m]), ids = useMemo(() => (m ? simulacro(m, conSemilla(base), sabia) : []), [m, base]), ps = useMemo(() => ids.map((x, k) => abrir(x, base + k)), [ids, base]);
  const cerrar = () => { if (!m || nota >= 0) return; const b = ps.map((p, k) => ({ id: p.id, bien: p.op[r[k] ?? -1] === p.ok })), n = Math.round((100 * b.filter((x) => x.bien).length) / ps.length); setNota(n); sonar('fin'); fin(m, n, b, { ids, semilla: base, r: ps.map((_, k) => r[k] ?? null) }); };
  const q = useReloj(MIN * 60, !!m && nota < 0, cerrar), pedir = () => { if (m && nota < 0 && !seguro) setS(true); else salir(); }; useAtras(pedir);
  const antes = datos.sims[de], erradas = (x: Sim) => x.ids.flatMap((id, k) => { if (!existe(id)) return []; const p = abrir(id, x.semilla + k), puso = p.op[x.r[k] ?? -1]; return puso === p.ok ? [] : [{ id, s: x.semilla + k, puso }]; });
  const notas = datos.notas.filter((y) => y.m === de).map((y) => y.n);
  if (!m) return <Pantalla titulo={`${tr('Simulacro')}: ${tr(MATERIAS[de].nombre)}`} salir={salir} pie={<Boton testID="empezar-sim" texto={tr('Empezar')} onPress={() => setM(de)} />} banda={<H style={{ color: C.nube, fontSize: 34, lineHeight: 38, marginTop: 8 }}>{tr('20 preguntas, {n} minutos, sin pistas', { n: MIN })}</H>}><T style={{ marginTop: 10, marginBottom: 16 }}>{tr('Al final ves tu nota. En la prueba real necesitás 61 o más. El SUN no publica cuántas preguntas trae ni cuánto dura, así que esto es solo para practicar.')}</T>{notas.length ? <T testID="notas" style={{ fontFamily: F.m }}>{tr('Tus notas: {x}', { x: notas.slice(-6).join(', ') })}</T> : null}{antes ? <Falladas l={erradas(antes)} titulo={tr('Lo que no te salió la última vez')} /> : null}</Pantalla>;
  if (nota >= 0) {
    const temas = MATERIAS[m].temas.map((t, k) => { const l = ps.map((p, j) => ({ p, j })).filter((x) => x.p.t === k); return { t, k, n: l.length, b: l.filter((x) => x.p.op[r[x.j] ?? -1] === x.p.ok).length }; }).filter((x) => x.n).sort((a, b) => a.b / a.n - b.b / b.n), pasa = nota >= 61;
    return <Pantalla titulo={tr(MATERIAS[m].nombre)} salir={salir} pie={<Boton testID="listo" texto={tr('Listo')} onPress={acabar} />} banda={<><T testID="nota" style={{ fontFamily: F.g, fontSize: 88, lineHeight: 92, color: C.nube }}>{nota}</T><T style={{ fontFamily: F.m, color: pasa ? C.maiz : C.nube, fontSize: 20 }}>{tr(pasa ? 'Con esta nota pasarías' : 'Todavía no llegás a 61')}</T></>}><T style={{ marginTop: 10 }}>{tr('Con 20 preguntas la nota puede variar unos 15 puntos de un simulacro a otro. Hacé varios antes de confiarte.')}</T>
      <View style={{ marginTop: 14 }}>{temas.map((x) => <Renglon key={x.t} id={`${m}-${x.k}`} nombre={tr(x.t)} v={x.b / x.n} color={C.tinta} dato={`${x.b}/${x.n}`} tocar={() => tema({ m, t: x.k })} />)}</View>
      <Falladas l={erradas({ ids, semilla: base, r: ps.map((_, k) => r[k] ?? null) })} titulo={tr('Las que no te salieron')} /></Pantalla>;
  }
  if (seguro) return <Pantalla titulo={tr('Simulacro')} salir={() => setS(false)} pie={<><Boton testID="quedarme" texto={tr('Seguir el simulacro')} onPress={() => setS(false)} /><Boton testID="dejar" tono="texto" texto={tr('Dejarlo')} onPress={salir} /></>}><H>{tr('¿Querés dejar el simulacro?')}</H><T style={{ marginTop: 8 }}>{tr('No se va a guardar la nota.')}</T></Pantalla>;
  const ultima = i === ps.length - 1;
  return <Pantalla salir={pedir} vista={`${i}`} cabeza={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><Barra v={(i + 1) / ps.length} alto={8} /></View><T testID="reloj" style={{ fontFamily: F.g, fontSize: 20, width: 62, textAlign: 'right' }}>{reloj(q)}</T></View>}
    pie={<View style={{ flexDirection: 'row', gap: 8 }}>{i ? <Boton testID="antes" tono="claro" style={{ flex: 1 }} texto={tr('Anterior')} onPress={() => setI(i - 1)} /> : null}<Boton testID="seguir" style={{ flex: 2 }} tono={ultima || r[i] !== undefined ? 'lava' : 'claro'} texto={tr(ultima ? 'Entregar' : r[i] === undefined ? 'Saltar' : 'Siguiente')} onPress={() => (ultima ? cerrar() : setI(i + 1))} /></View>}>
    <Hoja key={i} p={ps[i]} elegida={r[i] ?? -1} onElegir={(k) => { const n = [...r]; n[i] = k; setR(n); }} muda sello={`${i + 1}/${ps.length}`} />
  </Pantalla>;
}
