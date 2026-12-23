import { useEffect, useRef, useState } from 'react';
import { Pressable, View, type ScrollViewInstance } from 'react-native';
import { Avance } from '../Avance';
import { Chepe } from '../Chepe';
import { Camioneta } from '../Camioneta';
import { DEPTOS, POR_DEPTO, VIAJES } from '../data/deptos';
import { PREGUNTAS } from '../data/trivia';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { marcar, sacar } from '../logic/mazo';
import { reservadas } from '../logic/reservadas';
import type { Juego } from '../logic/ruta';
import { armarViaje, CON_GLOSA, estrellas, PALABRAS_POR_VIAJE, PREGUNTAS_POR_VIAJE, type Paso } from '../logic/viaje';
import { sonar } from '../sonido';
import { C, F, RUTAS } from '../tema';
import { Boton, Ficha, Pantalla, Pasos, T } from '../ui';
import { Estrella } from '../Calco';
import type { Festejo } from './Fiesta';
import { Pregunta, Trivia } from './Trivia';

const COLOR = RUTAS.trivia.color;
type P = { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego, mas?: Festejo[]) => void; festejar: (luego: () => void) => void };

/** El bus azul: la vuelta a Guate, o diez preguntas rápidas con reloj. */
export function Solo(p: P) {
  const [rapido, setRapido] = useState(false);
  return rapido ? <Trivia {...p} salir={() => setRapido(false)} /> : <Vuelta {...p} rapido={() => setRapido(true)} />;
}

/** La vuelta a Guate: 22 departamentos, tres viajes en cada uno. */
function Vuelta({ datos, cambiar, salir, terminada, festejar, rapido }: P & { rapido: () => void }) {
  const [pasos, setPasos] = useState<Paso[] | null>(null);
  const [fin, setFin] = useState<number | null>(null);
  const [cual, setCual] = useState(0);
  const arrancar = (v = datos.vuelta) => {
    const r = reservadas();
    const q = sacar(PREGUNTAS.map((p) => p.q).filter((x) => !r.has(x)), datos.vistasTrivia, PREGUNTAS_POR_VIAJE).cartas, w = sacar(CON_GLOSA, datos.vistasPalabras, PALABRAS_POR_VIAJE).cartas;
    cambiar({ vistasTrivia: marcar(datos.vistasTrivia, q), vistasPalabras: marcar(datos.vistasPalabras, w) });
    setCual(v); setFin(null); setPasos(armarViaje(q, w));
  };
  if (pasos && fin === null) return <Viaje pasos={pasos} salir={() => setPasos(null)} fin={(errores) => {
    const e = estrellas(errores), i = cual % VIAJES, lista = [...datos.estrellas];
    lista[i] = Math.max(lista[i] ?? 0, e);
    cambiar({ estrellas: lista, vuelta: Math.max(datos.vuelta, cual + 1) });
    sonar('fin'); setFin(errores); terminada('viaje', cual + 1 > datos.vuelta && (i + 1) % POR_DEPTO === 0 ? [`postal-${Math.floor(i / POR_DEPTO)}`] : []);
  }} />;
  if (pasos && fin !== null) {
    const e = estrellas(fin), i = cual % VIAJES, deja = POR_DEPTO - 1 - (i % POR_DEPTO), dep = DEPTOS[Math.floor(i / POR_DEPTO)].n;
    return <Pantalla color={COLOR} titulo={dep} salir={() => festejar(() => setPasos(null))}
      pie={<><Boton texto={tr('Siguiente viaje')} testID="otra" onPress={() => festejar(() => arrancar(Math.max(datos.vuelta, cual + 1)))} /><Boton tono="borde" texto={tr('Ver el mapa')} testID="a-mapa" onPress={() => festejar(() => setPasos(null))} /></>}>
      <View style={{ alignItems: 'center', marginTop: 6 }}><Chepe cara={e === 3 ? 'grita' : 'feliz'} lado={130} /></View>
      <Estrellas n={e} lado={54} />
      <T testID="viaje-fin" style={{ color: C.sol, fontFamily: F.grande, fontSize: 30, lineHeight: 42, textAlign: 'center' }}>{e === 3 ? tr('¡Sin un solo error!') : tr('¡Llegaste!')}</T>
      <T style={{ color: C.blanco, fontSize: 21, lineHeight: 29, textAlign: 'center', marginTop: 6 }}>{deja ? deja === 1 ? tr('Te falta 1 viaje para la postal de {d}.', { d: dep }) : tr('Te faltan {n} viajes para la postal de {d}.', { n: deja, d: dep }) : tr('Ganaste la postal de {d}.', { d: dep })}</T>
      <Avance datos={datos} juego="viaje" />
    </Pantalla>;
  }
  return <Mapa datos={datos} salir={salir} viajar={arrancar} rapido={rapido} />;
}

export function Estrellas({ n, lado = 22 }: { n: number; lado?: number }) {
  return <View accessible accessibilityLabel={tr('{n} estrellas', { n })} style={{ flexDirection: 'row', justifyContent: 'center', gap: lado / 8 }}>{[1, 2, 3].map((k) => <Estrella key={k} lado={lado} llena={k <= n} />)}</View>;
}

const ALTO = 104;
function Mapa({ datos, salir, viajar, rapido }: { datos: Datos; salir: () => void; viajar: (v?: number) => void; rapido: () => void }) {
  const v = datos.vuelta % VIAJES, aqui = Math.floor(v / POR_DEPTO), dio = datos.vuelta >= VIAJES;
  const [ayuda, setAyuda] = useState(datos.vuelta === 0);
  const lista = useRef<ScrollViewInstance>(null);
  useEffect(() => { const t = setTimeout(() => lista.current?.scrollTo({ y: Math.max(0, aqui * ALTO - 60), animated: false }), 50); return () => clearTimeout(t); }, [aqui]);
  return <Pantalla color={COLOR} titulo={tr(RUTAS.trivia.nombre)} salir={salir} lista={lista}
    pie={<><Boton texto={tr('{d}: viaje {n}', { d: DEPTOS[aqui].n, n: (v % POR_DEPTO) + 1 })} testID="viaje" onPress={() => viajar()} /><Boton tono="borde" texto={tr('10 preguntas con reloj')} testID="rapido" onPress={rapido} /></>}>
    {ayuda ? <Pasos juego="trivia" /> : <View style={{ flexDirection: 'row' }}><Ficha testID="ver-reglas" texto={tr('¿Cómo se juega?')} activa={false} onPress={() => setAyuda(true)} /></View>}
    <View style={{ marginTop: 14 }}>
      <View style={{ position: 'absolute', left: 25, top: 30, bottom: 60, width: 6, backgroundColor: C.sol }} />
      {DEPTOS.map((d, i) => {
        const hecho = dio || i < aqui, es = i === aqui, mias = [0, 1, 2].map((k) => datos.estrellas[i * POR_DEPTO + k] ?? 0);
        return <View key={d.n} testID={es ? 'depto-aqui' : hecho ? 'depto-hecho' : 'depto'} style={{ height: ALTO, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 56, alignItems: 'center' }}>{es ? <Camioneta color={C.rojo} ancho={56} /> : <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 4, borderColor: C.sol, backgroundColor: hecho ? C.sol : COLOR }} />}</View>
          <View style={{ flex: 1, minHeight: 84, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8, justifyContent: 'center', backgroundColor: hecho || es ? C.crema : 'rgba(0,0,0,0.25)' }}>
            <T style={{ fontFamily: F.fuerte, fontSize: 20, lineHeight: 26, color: hecho || es ? C.tinta : C.blanco }}>{d.n}</T>
            {hecho ? <T style={{ fontSize: 17, lineHeight: 22 }}>{tr('Postal: {l}', { l: d.lugar })}</T> : es ? <T style={{ fontSize: 17, lineHeight: 22 }}>{tr('{a} de {b} viajes', { a: v % POR_DEPTO, b: POR_DEPTO })}</T> : null}
            {hecho || (es && v % POR_DEPTO) ? <View style={{ flexDirection: 'row', gap: 6, marginTop: 2 }}>{mias.map((n, k) => {
              const w = i * POR_DEPTO + k, ya = dio || w < v;
              return ya ? <Pressable key={k} accessibilityRole="button" accessibilityLabel={tr('Repetir viaje {n} de {d}', { n: k + 1, d: d.n })} testID={`repetir-${w}`} onPress={() => viajar(w)} style={{ minWidth: 56, minHeight: 44, justifyContent: 'center' }}><Estrellas n={n} lado={18} /></Pressable> : null;
            })}</View> : null}
          </View>
        </View>;
      })}
    </View>
  </Pantalla>;
}

/** Ocho ejercicios sin reloj. Lo que se falla vuelve a salir al final hasta que salga bien. */
function Viaje({ pasos, fin, salir }: { pasos: Paso[]; fin: (errores: number) => void; salir: () => void }) {
  const [cola, setCola] = useState(pasos.map((_, i) => i));
  const [hechos, setHechos] = useState(0);
  const [errores, setErrores] = useState(0);
  const [seguidas, setSeguidas] = useState(0);
  const [vez, setVez] = useState(0);
  const p = pasos[cola[0]], repaso = vez >= pasos.length;
  const seguir = (ok: boolean) => {
    const e = errores + (ok ? 0 : 1), resto = ok ? cola.slice(1) : [...cola.slice(1), cola[0]];
    if (!resto.length) return fin(e);
    setErrores(e); setHechos(hechos + (ok ? 1 : 0)); setSeguidas(ok ? seguidas + 1 : 0); setCola(resto); setVez(vez + 1);
  };
  const comun = { parte: hechos / pasos.length, seguidas, salir, seguir };
  if ('pares' in p) return <Pares key={vez} pares={p.pares} {...comun} />;
  return <Pregunta key={vez} n={hechos} total={pasos.length} t={p.t} sinReloj titulo={repaso ? tr('Otra vez') : p.titulo} {...comun} />;
}

function Pares({ pares, parte, salir, seguir }: { pares: [string, string][]; parte: number; salir: () => void; seguir: (ok: boolean) => void }) {
  const [derecha] = useState(() => pares.map((_, i) => i).sort(() => Math.random() - 0.5));
  const [izq, setIzq] = useState<number | null>(null);
  const [listos, setListos] = useState<number[]>([]);
  const [mal, setMal] = useState<number | null>(null);
  const fallos = useRef(0);
  useEffect(() => { if (mal === null) return; const t = setTimeout(() => setMal(null), 500); return () => clearTimeout(t); }, [mal]);
  const juntar = (k: number) => {
    if (izq === null || mal !== null) return;
    if (k === izq) { sonar('cabal'); setListos([...listos, k]); setIzq(null); } else { sonar('paso'); fallos.current++; setMal(k); }
  };
  const ficha = (texto: string, id: string, listo: boolean, fondo: string, tinta: string, onPress: () => void) => <Pressable key={id} testID={id} accessibilityRole="button" accessibilityLabel={texto} accessibilityState={{ disabled: listo }} disabled={listo} onPress={onPress}
    style={{ minHeight: 72, borderRadius: 14, padding: 10, justifyContent: 'center', backgroundColor: fondo }}><T style={{ fontFamily: F.medio, fontSize: 18, lineHeight: 23, textAlign: 'center', color: tinta }}>{texto}</T></Pressable>;
  const todo = listos.length === pares.length;
  return <Pantalla color={COLOR} titulo={tr('Juntá los pares')} salir={salir} parte={parte} pie={todo ? <Boton texto={tr('Siguiente')} testID="siguiente" onPress={() => seguir(fallos.current <= 1)} /> : <View style={{ minHeight: 58 }} />}>
    <T testID="pares" style={{ color: C.blanco, fontSize: 20, lineHeight: 28, marginTop: 10, marginBottom: 16 }}>{tr('Tocá una palabra y después lo que quiere decir.')}</T>
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ flex: 1, gap: 10 }}>{pares.map(([a], i) => { const l = listos.includes(i); return ficha(a, `izq-${i}`, l, l ? 'rgba(0,0,0,0.25)' : izq === i ? C.sol : C.crema, l ? C.blanco : C.tinta, () => setIzq(i)); })}</View>
      <View style={{ flex: 1, gap: 10 }}>{derecha.map((i) => { const l = listos.includes(i); return ficha(pares[i][1], `der-${i}`, l, l ? 'rgba(0,0,0,0.25)' : mal === i ? C.rojo : C.crema, l || mal === i ? C.blanco : C.tinta, () => juntar(i)); })}</View>
    </View>
  </Pantalla>;
}
