import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { Faja } from '../Adornos';
import { useHayPremio, verPorPremio } from '../anuncios';
import { Avance } from '../Avance';
import { Camioneta } from '../Camioneta';
import { Bus, BUS, Canasto, Persona, Tejido } from '../Gente';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { retoHecho } from '../logic/hoy';
import type { Juego } from '../logic/juego';
import { numeroDe, semanaDe } from '../logic/reto';
import { figuraDe, META_SEMANA, sumarSemana, type Figura } from '../logic/semana';
import { ASIENTOS, atorado, CANASTO, conPaso, estrellasDe, gano, leerPartida, nivelDe, nueva, pasos, repetir, tocar, VACIO, type Partida } from '../logic/subir';
import { pideCalma } from '../quieto';
import { sonar } from '../sonido';
import { C, F, RUTAS, TIENDA } from '../tema';
import { Atras, Boton, Letrero, Pantalla, T } from '../ui';
import type { Festejo } from './Fiesta';
import type { Destino } from './Inicio';
import { Estrellas } from './Vuelta';

type Modo = 'libre' | 'dia' | 'dificil';
type P = { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego, mas?: Festejo[]) => void; festejar: (luego: () => void) => void; ir: (d: Destino) => void };
const claveDe = (m: Modo, nivel: number, hoy: number) => (m === 'libre' ? `n${nivel}` : m === 'dia' ? `d${hoy}` : `x${hoy}`);

/** ¡Suban, suban!: niveles uno tras otro, el rompecabezas del día y, para quien quiera más, su versión difícil. */
export function Subir({ datos, cambiar, salir, terminada, festejar, ir, modoInicial }: P & { modoInicial: Modo }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const [modo, setModo] = useState(modoInicial), [clave, setClave] = useState(() => claveDe(modoInicial, datos.nivel, hoy));
  const [listo, setListo] = useState(0); // estrellas del nivel que se acaba de pasar
  const [llegada, setLlegada] = useState(modoInicial === 'dia' && datos.diaHecho === hoy);
  const [version, setVersion] = useState(0);
  const campo = modo === 'libre' ? 'partida' : 'partidaDia', n = useMemo(() => nivelDe(clave), [clave]);
  const guardar = (p: Partida) => cambiar({ [campo]: JSON.stringify(p) });
  const jugar = (m: Modo) => { setModo(m); setClave(claveDe(m, datos.nivel, hoy)); setListo(0); setLlegada(false); setVersion((v) => v + 1); };
  const terminar = (p: Partida) => {
    const est = estrellasDe(p), gente = datos.gente + n.g.filter((c) => c >= 0).length; let mas: Festejo[] = [];
    if (modo === 'libre') cambiar({ nivel: datos.nivel + 1, partida: '', gente });
    else if (modo === 'dificil') cambiar({ dificilHecho: hoy, partidaDia: '', gente });
    else { const s = sumarSemana(datos, semanaDe(hoy)); if (s.gano) mas = [`semana-${s.id}`]; cambiar({ diaHecho: hoy, diaEstrellas: est, diarios: datos.diarios + 1, partidaDia: '', gente, ...s.guarda }); }
    sonar('fin'); terminada('subir', mas);
    setListo(est); if (modo !== 'libre') setLlegada(true);
  };
  if (llegada) return <Llegada datos={datos} hoy={hoy} dificil={modo === 'dificil'} estrellas={modo === 'dificil' ? listo : datos.diaEstrellas} salir={() => festejar(salir)} libre={() => festejar(() => jugar('libre'))}
    probarDificil={modo === 'dia' && datos.dificilHecho !== hoy ? () => festejar(() => jugar('dificil')) : undefined} aReto={retoHecho(datos, hoy) ? undefined : () => festejar(() => ir('reto'))} />;
  return <Tablero key={`${clave}-${version}`} clave={clave} modo={modo} inicial={listo ? nueva(clave) : leerPartida(datos[campo], clave)} listo={listo} sillas={datos.sillas} figura={modo === 'dia' ? figuraDe(semanaDe(hoy)) : undefined}
    guardar={guardar} rehacer={(p) => { guardar(p); setVersion((v) => v + 1); }} gastar={() => cambiar({ sillas: datos.sillas - 1 })}
    terminar={terminar} otra={() => festejar(() => jugar('libre'))} salir={() => festejar(salir)} />;
}

type Punto = [number, number];
/** Quien camina va cuadra por cuadra, siempre al mismo paso, con un vaivén. */
function Camina({ pts, alFinal, salta, children }: { pts: Punto[]; alFinal: () => void; salta: boolean; children: React.ReactNode }) {
  const t = useMemo(() => new Animated.Value(0), [pts]), [brinca] = useState(() => new Animated.Value(0)), fin = useRef(alFinal); fin.current = alFinal;
  const { en, total } = useMemo(() => { let d = 0; const a = pts.map((p, i) => (d += i ? Math.max(0.01, Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0)); return { en: a, total: d }; }, [pts]);
  useEffect(() => {
    if (pts.length < 2) return;
    if (pideCalma()) { t.setValue(1); fin.current(); return; }
    const a = Animated.timing(t, { toValue: 1, duration: Math.min(620, 90 + total / 0.75), easing: Easing.linear, useNativeDriver: true });
    a.start(({ finished }) => { if (finished) fin.current(); });
    return () => a.stop();
  }, [pts]);
  useEffect(() => {
    if (!salta || pideCalma()) return;
    const a = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(brinca, { toValue, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }))));
    a.start(); return () => { a.stop(); brinca.setValue(0); };
  }, [salta]);
  const r = en.map((x) => x / (total || 1)), anda = pts.length > 1;
  const x = anda ? t.interpolate({ inputRange: r, outputRange: pts.map((p) => p[0]) }) : pts[0][0], y = anda ? t.interpolate({ inputRange: r, outputRange: pts.map((p) => p[1]) }) : pts[0][1];
  const giro = t.interpolate({ inputRange: [0, 0.15, 0.4, 0.65, 0.9, 1], outputRange: ['0deg', '6deg', '-6deg', '6deg', '-6deg', '0deg'] });
  return <Animated.View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top: 0, zIndex: anda ? 5 : 1, transform: [{ translateX: x }, { translateY: y }, { rotate: anda ? giro : '0deg' }, { translateY: brinca.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }] }}>{children}</Animated.View>;
}
/** Una camioneta que llega por la izquierda, espera y se va por la derecha. */
function Entra({ estado, desde, hasta, listo, children }: { estado: 'esta' | 'llega' | 'sale'; desde: number; hasta: number; listo: () => void; children: React.ReactNode }) {
  const [x] = useState(() => new Animated.Value(estado === 'llega' && !pideCalma() ? desde : 0));
  useEffect(() => {
    if (estado === 'esta') return;
    if (pideCalma()) { x.setValue(estado === 'sale' ? hasta : 0); listo(); return; }
    const a = Animated.timing(x, { toValue: estado === 'sale' ? hasta : 0, duration: 380, easing: estado === 'sale' ? Easing.in(Easing.quad) : Easing.out(Easing.cubic), useNativeDriver: true });
    a.start(({ finished }) => { if (finished) listo(); }); return () => a.stop();
  }, [estado]);
  return <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: x }] }}>{children}</Animated.View>;
}

const COLORES = ['rojo', 'azul', 'morado', 'verde', 'rosado', 'anaranjado'];
const PIE = 132;
function Tablero({ clave, modo, inicial, listo, sillas, figura, guardar, rehacer, gastar, terminar, otra, salir }: {
  clave: string; modo: Modo; inicial: Partida; listo: number; sillas: number; figura?: Figura; guardar: (p: Partida) => void; rehacer: (p: Partida) => void; gastar: () => void; terminar: (p: Partida) => void; otra: () => void; salir: () => void;
}) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions(), n = nivelDe(clave), num = Number(clave.slice(1));
  const [p0] = useState(inicial), [e0] = useState(() => repetir(n, p0)!);
  const partida = useRef(p0), e = useRef(e0), [, setToques] = useState(0), [dice, setDice] = useState('');
  // Medidas: cielo con la camioneta, la parada y la fila.
  const W = Math.min(width, 520), alto = height - m.top - m.bottom - 60 - PIE, cielo = Math.max(150, Math.min(alto * 0.36, 230)), filas = n.g.length / n.C;
  const lado = Math.min(64, (W - 12) / n.C, (alto - cielo - 72) / filas), pt = Math.min(62, (W - 16) / e0.w.length), quien = Math.min(lado * 1.16, 70), ancho = Math.min(W * 0.66, ((cielo - 46) * BUS.w) / BUS.h), bx = (W - ancho) / 2, by = cielo - (ancho * BUS.h) / BUS.w - 2;
  const arriba = cielo + 72 + Math.max(0, (alto - cielo - 72 - lado * filas) * 0.35);
  const casa = (i: number): Punto => [W / 2 + ((i % n.C) - (n.C - 1) / 2) * lado, arriba + (Math.floor(i / n.C) + 0.5) * lado], lugar = (h: number): Punto => [W / 2 + (h - (e0.w.length - 1) / 2) * pt, cielo + 40];
  const puerta: Punto[] = [[bx + ancho * 0.84, cielo + 6], [bx + ancho * 0.8, by + ancho * 0.24]];
  const [pos, setPos] = useState<Record<number, Punto[]>>(() => ({ ...Object.fromEntries(e0.g.flatMap((c, i) => (c >= 0 ? [[i, [casa(i)]]] : []))), ...Object.fromEntries(e0.w.flatMap((i, h) => (i >= 0 ? [[i, [lugar(h)]]] : []))) }));
  const [buses, setBuses] = useState<{ b: number; est: 'esta' | 'llega' | 'sale'; van: number }[]>(() => (e0.b < n.buses.length ? [{ b: e0.b, est: 'esta', van: e0.s }] : []));
  // Lo que se ve va detrás de lo que se tocó: nadie se sube antes de que llegue su camioneta.
  const vivo = useRef(true), van = useRef<Record<number, number>>({ [e0.b]: e0.s }), caminan = useRef<Record<number, () => void>>({}), llegadas = useRef<Record<number, { p: Promise<void>; ya: () => void }>>({}), cola = useRef<Record<number, Promise<void>>>({});
  const llega = (b: number) => (llegadas.current[b] ??= (() => { let ya = () => {}; const p = new Promise<void>((r) => { ya = r; }); return { p, ya }; })());
  useEffect(() => { vivo.current = true; llega(e0.b).ya(); if (gano(n, e0) && !listo) terminar(p0); return () => { vivo.current = false; }; }, []);
  const caminar = (i: number, pts: Punto[]) => new Promise<void>((r) => { caminan.current[i] = r; setPos((x) => ({ ...x, [i]: pts })); });
  const abordar = async (i: number, b: number, pts: Punto[], antes?: Promise<void>) => {
    await antes; await llega(b).p; if (!vivo.current) return;
    await caminar(i, [...pts, ...puerta]); if (!vivo.current) return;
    const ya = (van.current[b] = (van.current[b] ?? 0) + 1);
    setPos((x) => { const y = { ...x }; delete y[i]; return y; }); setBuses((l) => l.map((x) => (x.b === b ? { ...x, van: ya } : x))); sonar('bulto');
    if (ya < ASIENTOS) return;
    await new Promise((r) => setTimeout(r, 160)); if (!vivo.current) return;
    sonar('bocina'); const sigue = b + 1 < n.buses.length;
    setBuses((l) => [...l.filter((x) => x.b === b).map((x) => ({ ...x, est: 'sale' as const })), ...(sigue ? [{ b: b + 1, est: 'llega' as const, van: 0 }] : [])]);
    if (!sigue) { await new Promise((r) => setTimeout(r, 420)); if (vivo.current) terminar(partida.current); }
  };
  const tocarA = (i: number) => {
    if (listo || lleno) return;
    const antes = e.current, de = pasos(antes.g, n.C), x = tocar(n, antes, i);
    if (!x) { sonar('paso'); setDice(tr('Ahí no puede salir. Primero, los de adelante.')); return; }
    const camino: Punto[] = []; for (let j = i; j !== -1; j = de[j]) camino.push(casa(j));
    e.current = x.e; partida.current = { ...partida.current, t: [...partida.current.t, i] }; guardar(partida.current); sonar('tic'); setDice('');
    for (const q of x.pasos) {
      if (q.q === 'espera') cola.current[i] = caminar(i, [...camino, lugar(q.h)]);
      else if (q.h >= 0) abordar(q.i, q.b, [lugar(q.h)], cola.current[q.i]);
      else abordar(i, q.b, camino);
    }
    setToques((k) => k + 1);
  };
  const est = e.current, sueltos = new Set(conPaso(n, est)), lleno = atorado(n, est), toques = partida.current.t.length, quedan = est.w.filter((x) => x === VACIO).length;
  const atras = () => { if (toques) rehacer({ ...partida.current, t: partida.current.t.slice(0, -1), u: partida.current.u + 1 }); };
  // Un lugar más en la parada: lo guarda Chepe por un día redondo, o a cambio de un anuncio.
  const hay = useHayPremio(), [viendo, setViendo] = useState(false), conSilla = () => { sonar('cabal'); rehacer({ ...partida.current, s: 1 }); };
  const mirar = async () => { if (viendo) return; setViendo(true); const si = await verPorPremio(); setViendo(false); if (si) conSilla(); };
  useEffect(() => { if (!lleno) return; const t = setTimeout(() => sonar('paso'), 400); return () => clearTimeout(t); }, [lleno]);
  const guia = modo === 'libre' && num === 0 ? (!toques ? tr('Tocá a quien va del mismo color que la camioneta.') : tr('Con tres arriba, arranca.'))
    : quedan === 1 ? tr('Cuidado: a la parada le queda un lugar.')
    : modo === 'libre' && num === 1 && toques < 3 ? tr('Quien no sube espera en la parada.')
    : modo === 'libre' && num === 5 && !toques ? tr('Los canastos no se mueven. Hay que rodearlos.')
    : modo === 'libre' && num === 8 && !toques ? tr('Bajo la sombrilla no se sabe quién es, hasta que tenga paso.')
    : toques ? '' : n.dificil || modo === 'dificil' ? tr('Este es difícil. Pensalo antes de tocar.') : tr('Tres por camioneta, y cada quien en la de su color.');
  const titulo = modo === 'dia' ? tr('Rompecabezas de hoy') : modo === 'dificil' ? tr('El difícil de hoy') : tr('Nivel {n}', { n: num + 1 });
  return <View testID="tablero" style={{ flex: 1, backgroundColor: C.vino, overflow: 'hidden' }}>
    <View style={{ paddingTop: m.top + 8, height: m.top + 60, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: C.sol }}>
      <Atras onPress={salir} tinta={C.vino} /><View style={{ flex: 1, alignItems: 'center' }}><Letrero chico tinta={C.vino}>{titulo}</Letrero></View><View style={{ width: 44 }} />
    </View>
    <View style={{ flex: 1, alignSelf: 'center', width: W }}>
      <View pointerEvents="none" style={{ position: 'absolute', left: (W - width) / 2, width, height: cielo, backgroundColor: C.sol, overflow: 'hidden' }}>
        <Svg style={{ position: 'absolute', bottom: 0 }} width="100%" height={cielo} viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice">
          {figura ? null : <Circle cx={330} cy={60} r={28} fill={C.luz} />}<Path d="M-20 200 C70 176 100 120 136 72 Q144 62 152 72 C190 122 230 180 320 200 Z" fill={C.cerro} /><Path d="M-400 200 V166 Q-120 130 60 160 Q190 180 280 152 Q360 130 460 160 Q600 180 800 150 V200 Z" fill={C.loma} />
        </Svg>
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: (W - width) / 2, width, top: cielo - 4, height: 20, overflow: 'hidden', backgroundColor: C.vino }}><Faja alto={16} /></View>
      <View testID="siguientes" accessible accessibilityLabel={tr('Después vienen: {l}', { l: n.buses.slice(est.b + 1, est.b + 4).map((c) => tr(COLORES[c])).join(', ') })} style={{ position: 'absolute', left: 16, top: 2, height: 32, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {n.buses.slice(est.b + 1, est.b + 4).map((c, k) => <Bus key={`${est.b + k}`} c={c} van={0} ancho={48} />)}{est.b + 1 < n.buses.length ? <T style={{ fontFamily: F.medio, fontSize: 16, lineHeight: 22 }}>{tr('Siguen')}</T> : null}
      </View>
      {figura ? <View pointerEvents="none" style={{ position: 'absolute', right: 14, top: 2 }}><Tejido figura={figura} lado={48} /></View> : null}
      <View testID="camioneta" pointerEvents="none" style={{ position: 'absolute', left: bx, top: by }}>
        {buses.map((b) => <Entra key={b.b} estado={b.est} desde={-bx - ancho - 60} hasta={W + 80} listo={() => { if (b.est === 'llega') llega(b.b).ya(); }}><Bus c={n.buses[b.b]} van={b.van} ancho={ancho} /></Entra>)}
      </View>
      {est.w.map((_, h) => <Svg key={h} style={{ position: 'absolute', left: lugar(h)[0] - 26, top: lugar(h)[1] + 12 }} width={52} height={20} viewBox="0 0 52 20"><Ellipse cx={26} cy={10} rx={24} ry={8} fill={C.hondo} stroke={C.sol} strokeOpacity={0.6} strokeWidth={1.5} /></Svg>)}
      {n.g.map((c, i) => (c === CANASTO ? <View key={i} testID="canasto" style={{ position: 'absolute', left: casa(i)[0] - lado * 0.4, top: casa(i)[1] - lado * 0.36 }}><Canasto lado={lado * 0.8} /></View> : null))}
      {n.g.map((c, i) => {
        const pts = pos[i]; if (c < 0 || !pts) return null;
        const fila = est.g[i] >= 0, paso = sueltos.has(i), tapado = fila && !paso && n.tapados.includes(i), w = Math.max(44, Math.min(lado, 64)), h = Math.max(44, Math.min(lado, quien));
        return <Camina key={i} pts={pts} salta={fila && paso && !toques && num === 0 && modo === 'libre' && c === n.buses[est.b]} alFinal={() => caminan.current[i]?.()}>
          <Pressable testID={`gente-${i}`} accessibilityRole={fila ? 'button' : undefined} accessibilityLabel={`${tapado ? tr('Alguien con sombrilla') : tr('Persona de {c}', { c: tr(COLORES[c]) })}. ${fila ? paso ? tr('Tiene paso') : tr('No tiene paso') : tr('En la parada')}`} disabled={!fila} onPress={() => tocarA(i)}
            style={({ pressed }) => ({ position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, alignItems: 'center', justifyContent: 'center', opacity: fila && !paso ? 0.5 : 1, transform: [{ scale: pressed ? 0.92 : 1 }] })}><Persona c={c} alto={quien} tapado={tapado} /></Pressable>
        </Camina>;
      })}
    </View>
    <View style={{ height: PIE + m.bottom, paddingBottom: m.bottom + 10, paddingHorizontal: 20, justifyContent: 'flex-end', alignSelf: 'center', width: W }}>
      {listo ? <View style={{ gap: 8 }}><View testID="logrado" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}><T style={{ fontFamily: F.fuerte, fontSize: 26, lineHeight: 36, color: C.sol }}>{tr('¡Todos arriba!')}</T><Estrellas n={listo} lado={26} /></View><Boton texto={tr('Siguiente nivel')} testID="otra" onPress={otra} /></View>
        : lleno ? <View testID="lleno" style={{ gap: 4 }}><T style={{ ...linea, textAlign: 'center' }}>{tr('Se llenó la parada.')}</T><Boton texto={tr('Regresar una jugada')} testID="deshacer" onPress={atras} />
          {partida.current.s ? null : sillas ? <Boton tono="borde" style={{ minHeight: 46 }} texto={tr('Usar el lugar que guardó Chepe')} testID="silla" onPress={() => { gastar(); conSilla(); }} /> : hay ? <Boton tono="borde" style={{ minHeight: 46 }} texto={tr('Ver un anuncio y tener un lugar más')} testID="mirar" onPress={mirar} /> : null}</View>
        : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 72 }}><T testID="consejo" style={{ ...linea, flex: 1 }}>{dice || guia || ' '}</T>
          {toques ? <><Boton tono="borde" style={corto} texto={tr('Regresar')} testID="deshacer" onPress={atras} /><Boton tono="borde" style={corto} texto={tr('Reiniciar')} testID="reiniciar" onPress={() => rehacer({ ...partida.current, t: [], u: partida.current.u + 1 })} /></> : null}</View>}
    </View>
  </View>;
}
const linea = { fontSize: 18, lineHeight: 25, color: C.blanco } as const, corto = { alignSelf: 'auto', minHeight: 48, paddingHorizontal: 10 } as const;

function Llegada({ datos, hoy, dificil, estrellas, salir, libre, probarDificil, aReto }: { datos: Datos; hoy: number; dificil: boolean; estrellas: number; salir: () => void; libre: () => void; probarDificil?: () => void; aReto?: () => void }) {
  const [aviso, setAviso] = useState(''), figura = figuraDe(semanaDe(hoy)), ya = datos.semanas.includes(figura.id), van = Math.min(META_SEMANA, datos.diasSemana);
  const compartir = async () => {
    const texto = `${dificil ? tr('¡Púchica! Pasé el difícil del día {n}', { n: hoy }) : tr('¡Púchica! Rompecabezas {n}', { n: hoy })}\n${'★'.repeat(estrellas)}${'☆'.repeat(3 - estrellas)}\n${tr('¿Y vos cuántas estrellas sacás?')}\n${TIENDA}`;
    try {
      if (Platform.OS === 'web') { await navigator.clipboard.writeText(texto); setAviso(tr('Copiado. Pegalo en el grupo de la familia.')); } else await Share.share({ message: texto });
    } catch { setAviso(tr('No se pudo compartir. Probá con una captura de pantalla.')); }
  };
  return <Pantalla color={C.vino} titulo={dificil ? tr('El difícil de hoy') : tr('Rompecabezas de hoy')} salir={salir} centrado cielo={<Camioneta color={RUTAS.subir.color} ancho={250} />} pie={<>
    {aReto ? <Boton texto={tr('Falta el reto de hoy')} testID="a-reto" onPress={aReto} /> : <Boton texto={tr('Seguir con los niveles')} testID="otra" onPress={libre} />}
    {probarDificil ? <Boton tono="borde" texto={tr('Probar uno más difícil')} testID="dificil" onPress={probarDificil} /> : null}
    <Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>}>
    <View testID="total" style={{ alignItems: 'center', gap: 6 }}>
      <Estrellas n={estrellas} lado={48} />
      <T style={{ fontFamily: F.fuerte, fontSize: 28, lineHeight: 38, color: C.sol, textAlign: 'center' }}>{tr('¡Todos arriba!')}</T>
      <T testID="falta-poco" style={{ fontSize: 19, lineHeight: 26, color: C.blanco, textAlign: 'center' }}>{estrellas < 3 ? tr('Sin regresar jugadas son tres estrellas.') : tr('Mañana hay otro, igual para todos.')}</T>
      {dificil ? null : <View testID="semana" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 }}><View style={{ opacity: ya ? 1 : 0.55 }}><Tejido figura={figura} lado={72} /></View>
        <View style={{ flexShrink: 1 }}><T style={{ fontFamily: F.fuerte, fontSize: 19, lineHeight: 26, color: C.sol }}>{tr(figura.nombre)}</T><T style={{ color: C.blanco }}>{ya ? tr('Este tejido ya es tuyo.') : tr('{a} de {b} días para ganar el tejido', { a: van, b: META_SEMANA })}</T></View></View>}
    </View>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} />
  </Pantalla>;
}
