import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Platform, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHayPremio, verPorPremio } from '../anuncios';
import { Avance } from '../Avance';
import { Camioneta } from '../Camioneta';
import { Chepe } from '../Chepe';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { acabado, acomodar, BULTOS, cabe, cambiar as cambiarBultos, ESTRELLAS_CARGA, estrellasCarga, hayLugar, jugar, LADO, leerViaje, MANO, marcaCarga, nuevoViaje, parada, PARADAS, primerViaje, tanda, cargaDelDia, TANDAS_DIA, type Viaje } from '../logic/parrilla';
import { conSemilla, numeroDe, semanaDe } from '../logic/reto';
import type { Juego } from '../logic/juego';
import { cargaHecha, retoHecho } from '../logic/hoy';
import type { Destino } from './Inicio';
import { pideCalma } from '../quieto';
import { sonar } from '../sonido';
import { C, F, RUTAS, TIENDA } from '../tema';
import { Boton, Pantalla, T } from '../ui';
import type { Festejo } from './Fiesta';
import { Estrellas } from './Vuelta';

const COLOR = C.vino, LEVANTA = 64;
// Hilos de huipil: apagados para que el amarillo del premio sea lo que brilla.
const TELA = ['', '#B3261E', '#24427C', '#D4577F', '#2F7D55', '#DD8A22', '#2C8C99'];

/** Un cuadro de bulto: tela de colores amarrada con lazo. */
const Cuadro = memo(function Cuadro({ color, lado, claro }: { color: number; lado: number; claro?: boolean }) {
  return <View style={{ width: lado, height: lado, padding: 1 }}><View style={{ flex: 1, borderRadius: lado * 0.08, backgroundColor: TELA[color], opacity: claro ? 0.45 : 1, overflow: 'hidden', justifyContent: 'center' }}>
    <View style={{ height: lado * 0.2, backgroundColor: 'rgba(255,255,255,0.38)' }} />
    <View style={{ position: 'absolute', left: '42%', top: 0, bottom: 0, width: lado * 0.12, backgroundColor: 'rgba(28,21,18,0.28)' }} />
  </View></View>;
});
function Dibujo({ p, lado }: { p: number; lado: number }) {
  return <>{BULTOS[p].c.map(([x, y]) => <View key={`${x}-${y}`} style={{ position: 'absolute', left: x * lado, top: y * lado }}><Cuadro color={BULTOS[p].color} lado={lado} /></View>)}</>;
}
const medida = (p: number) => ({ w: Math.max(...BULTOS[p].c.map(([x]) => x)) + 1, h: Math.max(...BULTOS[p].c.map(([, y]) => y)) + 1 });

type Modo = 'libre' | 'dia';
type P = { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego, mas?: Festejo[], aMedias?: boolean) => void; festejar: (luego: () => void) => void; ir: (d: Destino) => void };

/** Con estos puntos en una sentada el día ya cuenta, aunque el viaje quede a medias: son unas diez jugadas. */
export const CUENTA = 60;

export function Parrilla({ datos, cambiar, salir, terminada, festejar, ir, modoInicial }: P & { modoInicial: Modo }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const delDia = useMemo(() => cargaDelDia(conSemilla(hoy * 97 + 13)), [hoy]);
  const [modo, setModo] = useState<Modo | null>(null);
  const [fin, setFin] = useState<{ modo: Modo; v: Viaje; antes: number; semana?: boolean } | null>(null);
  const pendiente = leerViaje(datos.viaje), cargaHoy = datos.cargaDia === hoy, carga = cargaHoy ? leerViaje(datos.carga) : null, cargaLista = cargaHecha(datos, hoy);

  const desde = useRef(0);
  const arrancar = (m: Modo) => {
    desde.current = m === 'libre' ? pendiente?.pts ?? 0 : carga?.pts ?? 0;
    // Un viaje a medias se sigue donde quedó; el del día solo se hace una vez.
    if (m === 'libre' && !pendiente) cambiar({ viaje: JSON.stringify(datos.filas || datos.recordViaje ? nuevoViaje(tanda([]), datos.regalos) : primerViaje()), regalos: 0, viajePremio: false });
    if (m === 'dia' && !carga) cambiar({ cargaDia: hoy, cargaFin: false, carga: JSON.stringify(delDia.v) });
    setFin(null); setModo(m);
  };
  // Se entra de una vez a jugar: lo que hay que saber lo dice el tablero.
  useEffect(() => { if (modoInicial === 'dia' && cargaLista && carga) setFin({ modo: 'dia', v: carga, antes: datos.recordCarga }); else arrancar(modoInicial); }, []);
  const terminar = (m: Modo, v: Viaje) => {
    const antes = m === 'dia' ? datos.recordCarga : datos.recordViaje, { marca, ...semana } = marcaCarga(v.pts, datos.recordCarga, datos, semanaDe(hoy));
    cambiar({ ...(m === 'libre' ? { viaje: '', recordViaje: Math.max(antes, v.pts) } : { cargaFin: true, cargas: datos.cargas + 1, recordCarga: Math.max(antes, v.pts), carga: JSON.stringify(v), ...semana }), filas: datos.filas + v.filas });
    sonar('fin'); terminada('parrilla'); setModo(null); setFin({ modo: m, v, antes, semana: m === 'dia' && marca === 'semana' });
  };

  const v = modo === 'dia' ? carga : modo === 'libre' ? pendiente : null;
  if (modo && v) return <Tablero key={modo} v={v} modo={modo} record={datos.recordViaje} salir={() => festejar(salir)}
    premio={modo === 'libre' && !datos.viajePremio} premiar={(x) => cambiar({ viaje: JSON.stringify(x), viajePremio: true })}
    repartir={(g, n) => (modo === 'dia' ? delDia.manos[n] ?? null : tanda(g, Math.random, n))}
    guardar={(x) => {
      cambiar(modo === 'dia' ? { carga: JSON.stringify(x) } : { viaje: JSON.stringify(x) });
      if (datos.rachaUltimo < hoy && x.pts - desde.current >= CUENTA && !acabado(x)) terminada('parrilla', [], true);
    }} terminar={(x) => terminar(modo, x)} />;
  if (fin) return <Llegada {...fin} hoy={hoy} datos={datos} otra={() => festejar(() => arrancar('libre'))} salir={() => festejar(salir)} aReto={retoHecho(datos, hoy) ? undefined : () => festejar(() => ir('reto'))} />;

  return <View style={{ flex: 1, backgroundColor: COLOR }} />;
}

/** Lo que grita Chepe al vaciar: entre más larga la cadena, más se emociona. Son palabras de aquí y no se traducen. */
const GRITOS = ['', '¡Chilero! ', '¡Nítido! ', '¡Qué chispudo! ', '¡A todo mecate! '];
const grito = (filas: number, combo: number, limpia: boolean) => (limpia ? '¡Quedó limpia! ' : filas > 1 ? '¡Púchica! ' : GRITOS[Math.min(combo, GRITOS.length) - 1] ?? '');
/** El letrero del premio, que aparece con un saltito. */
function Salta({ children }: { children: React.ReactNode }) {
  const [x] = useState(() => new Animated.Value(1));
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().catch(() => true).then((quieto) => { if (quieto) return; x.setValue(0.6); Animated.spring(x, { toValue: 1, speed: 40, bounciness: 14, useNativeDriver: true }).start(); }); }, []);
  return <Animated.View style={{ backgroundColor: C.vino, borderRadius: 8, paddingHorizontal: 18, paddingVertical: 8, transform: [{ scale: x }] }}>{children}</Animated.View>;
}

/** Un cuadro que se vacía: la fila se recoge de un lado al otro, no se apaga de golpe. */
function Vacia({ x, turno }: { x: Animated.Value; turno: number }) {
  return <Animated.View style={{ flex: 1, backgroundColor: C.sol, transform: [{ scale: x.interpolate({ inputRange: [0, 0.35 + turno * 0.4, 0.6 + turno * 0.4, 1.01], outputRange: [1, 1, 0, 0] }) }] }} />;
}

function Tablero({ v, modo, record, repartir, guardar, terminar, salir, premio, premiar }: { premio: boolean; premiar: (v: Viaje) => void; v: Viaje; modo: Modo; record: number; repartir: (g: number[], n: number) => number[] | null; guardar: (v: Viaje) => void; terminar: (v: Viaje) => void; salir: () => void }) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const lado = Math.floor(Math.min(width - 36, 460, height - m.top - m.bottom - 330) / LADO), chico = Math.min(26, Math.floor((Math.min(width, 496) - 40) / 3 / 5));
  const tablero = useRef<React.ComponentRef<typeof View>>(null), origen = useRef({ x: 0, y: 0 });
  const xy = useRef(new Animated.ValueXY()).current;
  const [lleva, setLleva] = useState<number | null>(null);   // el bulto que va en el dedo
  const [elegido, setElegido] = useState<number | null>(null); // o el que se tocó, para ponerlo con otro toque
  const [sombra, setSombra] = useState<{ x: number; y: number } | null>(null);
  const [brillo, setBrillo] = useState<{ g: number[]; van: Set<number>; gana: number; grito: string } | null>(null);
  // Atorado, pero Chepe todavía puede cambiar los bultos.
  const atorado = !brillo && acabado(v) && v.cambios > 0;
  // Si la app se cerró justo al perder, al volver se va directo al resultado.
  useEffect(() => { if (acabado(v) && !v.cambios) terminar(v); }, []);
  // Sin cambios, pero todavía puede seguir una vez si quiere ver un anuncio.
  const hay = useHayPremio(), ofrece = premio && hay, [viendo, setViendo] = useState(false), [pide, setPide] = useState(false);
  const empuje = !brillo && acabado(v) && !v.cambios && pide, puede = useRef(ofrece); puede.current = ofrece;
  const mirar = async () => {
    if (viendo) return; setViendo(true);
    const gano = await verPorPremio(); setViendo(false);
    if (gano) { sonar('cabal'); premiar(cambiarBultos({ ...v, cambios: 1 })); }
  };
  const [vacio] = useState(() => new Animated.Value(0));
  const ocupado = useRef(false), p = parada(v.pts), sig = PARADAS[p + 1], est = estrellasCarga(v.pts);

  const poner = (i: number, x: number, y: number) => {
    if (ocupado.current) return;
    const r = jugar(v, i, x, y, repartir);
    setElegido(null); setSombra(null);
    if (!r) return;
    guardar(r.v);
    sonar(r.filas ? 'cabal' : 'tic', r.v.combo - 1);
    if (parada(r.v.pts) > p) sonar('bocina');
    const seguir = () => { ocupado.current = false; setBrillo(null); if (acabado(r.v) && !r.v.cambios && !puede.current) terminar(r.v); else if (acabado(r.v)) { setPide(!r.v.cambios); sonar('bocina'); } };
    if (!r.filas && !acabado(r.v)) return;
    // Un respiro para ver lo que se vació, o que ya no cabe nada.
    ocupado.current = true;
    if (r.filas) { vacio.setValue(0); if (!pideCalma()) Animated.timing(vacio, { toValue: 1, duration: 420, useNativeDriver: true }).start(); }
    if (r.filas) setBrillo({ g: r.lleno, van: new Set(r.van), gana: r.gana, grito: grito(r.filas, r.v.combo, !r.v.g.some(Boolean)) });
    setTimeout(seguir, r.filas ? (acabado(r.v) ? 900 : 440) : 700);
  };
  /** El lugar libre más cercano, a menos de cuadro y medio. */
  const cerca = (pieza: number, fx: number, fy: number, tope: number) => {
    let mejor: { x: number; y: number } | null = null, d = tope;
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) { const q = Math.hypot(x - fx, y - fy); if (q < d && cabe(v.g, pieza, x, y)) { d = q; mejor = { x, y }; } }
    return mejor;
  };
  const estado = useRef({ v, poner, cerca, lado }); estado.current = { v, poner, cerca, lado };
  const ultima = useRef<{ x: number; y: number } | null>(null);
  const manos = useMemo(() => Array.from({ length: MANO }, (_, i) => {
    let movio = false;
    const lugar = (gx: number, gy: number) => {
      const { v, cerca, lado } = estado.current, w = medida(v.mano[i]);
      return { px: gx - (w.w * lado) / 2, py: gy - LEVANTA - w.h * lado, s: cerca(v.mano[i], (gx - (w.w * lado) / 2 - origen.current.x) / lado, (gy - LEVANTA - w.h * lado - origen.current.y) / lado, 1.2) };
    };
    const soltar = () => { setLleva(null); setSombra(null); ultima.current = null; };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => estado.current.v.mano[i] >= 0 && !ocupado.current,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { movio = false; tablero.current?.measureInWindow((x, y) => { origen.current = { x, y }; }); },
      onPanResponderMove: (_, g) => {
        if (!movio && Math.hypot(g.dx, g.dy) < 6) return;
        if (estado.current.v.mano[i] < 0) return;
        const l = lugar(g.moveX, g.moveY); xy.setValue({ x: l.px, y: l.py });
        if (!movio) { movio = true; setElegido(null); setLleva(i); }
        if (l.s?.x !== ultima.current?.x || l.s?.y !== ultima.current?.y) { ultima.current = l.s; setSombra(l.s); }
      },
      onPanResponderRelease: () => {
        if (!movio) { sonar('tic'); setElegido((e) => (e === i ? null : i)); return; }
        const s = ultima.current; soltar();
        if (s) estado.current.poner(i, s.x, s.y); else sonar('paso');
      },
      onPanResponderTerminate: soltar,
    });
  }), []);

  const g = brillo ? brillo.g : v.g, activo = lleva ?? elegido, forma = activo !== null && v.mano[activo] >= 0 ? v.mano[activo] : null;
  const bajo = new Set(sombra && forma !== null ? BULTOS[forma].c.map(([x, y]) => (sombra.y + y) * LADO + sombra.x + x) : []);
  // Lo que se va a vaciar si se suelta aquí ya se ve amarillo: soltar es solo confirmar.
  const iba = useMemo(() => new Set(sombra && forma !== null ? acomodar(v.g, forma, sombra.x, sombra.y).van : []), [v.g, forma, sombra]);
  const tocar = (lx: number, ly: number) => {
    if (elegido === null) return;
    const q = v.mano[elegido], w = medida(q), s = cerca(q, lx / lado - w.w / 2, ly / lado - w.h / 2, 1.8);
    if (s) poner(elegido, s.x, s.y); else sonar('paso');
  };
  return <View style={{ flex: 1, backgroundColor: COLOR }}>
    <Pantalla fijo color={COLOR} titulo={modo === 'dia' ? tr('Carga de hoy') : tr(RUTAS.parrilla.nombre)} salir={salir}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: lado * LADO + 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <T testID="puntos" style={{ fontFamily: F.grande, fontSize: 34, lineHeight: 46, color: C.sol }}>{v.pts}</T>
          <View style={{ flexShrink: 1, alignItems: 'flex-end' }}>
            <T style={{ ...dato, fontFamily: F.fuerte }}>{modo === 'dia' ? tr('Tanda {a} de {b}', { a: v.tandas, b: TANDAS_DIA }) : PARADAS[p].t}</T>
            <T testID="falta" style={dato}>{modo === 'dia' ? est < 3 ? tr('{n} para otra estrella', { n: ESTRELLAS_CARGA[est] - v.pts }) : tr('¡Tres estrellas!') : v.pts > record && record ? tr('¡Récord nuevo!') : sig ? tr('{n} para {t}', { n: sig.pts - v.pts, t: sig.t }) : tr('¡Llegaste a la frontera!')}</T>
          </View>
        </View>
        <View ref={tablero} testID="tablero" accessible accessibilityLabel={tr('Parrilla de la camioneta')} onStartShouldSetResponder={() => elegido !== null} onResponderRelease={(x) => tocar(x.nativeEvent.pageX - origen.current.x, x.nativeEvent.pageY - origen.current.y)}
          onLayout={() => tablero.current?.measureInWindow((x, y) => { origen.current = { x, y }; })}
          style={{ width: lado * LADO, height: lado * LADO, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.crema, borderRadius: 8, outlineWidth: 4, outlineColor: elegido !== null ? C.sol : C.hondo, outlineStyle: 'solid', marginVertical: 6 }}>
          {g.map((c, i) => <View key={i} testID={iba.has(i) ? 'por-vaciar' : c ? 'lleno' : undefined} style={{ width: lado, height: lado, borderWidth: 0.5, borderColor: '#D8C394', backgroundColor: iba.has(i) ? C.sol : (Math.floor(i / LADO / 2) + Math.floor((i % LADO) / 2)) % 2 ? '#F7E9C6' : C.crema }}>
            {brillo?.van.has(i) ? <Vacia x={vacio} turno={((i % LADO) + Math.floor(i / LADO)) / (LADO * 2 - 2)} /> : c ? <Cuadro color={c} lado={lado - 1} claro={iba.has(i)} /> : bajo.has(i) && forma !== null ? <Cuadro color={BULTOS[forma].color} lado={lado - 1} claro /> : null}
          </View>)}
          {brillo ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Salta><T testID="gana" style={{ fontFamily: F.grande, fontSize: 28, lineHeight: 38, color: C.sol }}>{`${brillo.grito}+${brillo.gana}`}</T></Salta>
          </View> : null}
        </View>
        {empuje ? <View testID="empuje" style={{ width: '100%', maxWidth: 456, minHeight: chico * 5 + 22, gap: 8 }}>
          <T style={{ ...dato, fontFamily: F.fuerte, textAlign: 'center' }}>{tr('Ya no cabe nada. ¿Un empujón?')}</T>
          <Boton texto={tr('Ver un anuncio y seguir')} testID="mirar" onPress={mirar} /><Boton tono="borde" texto={tr('Terminar el viaje')} testID="terminar" onPress={() => { if (!viendo) terminar(v); }} />
        </View> : atorado ? <View testID="atorado" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', maxWidth: 456, height: chico * 5 + 22 }}>
          <Chepe cara="grita" lado={84} /><View style={{ flex: 1, gap: 6 }}><T style={{ ...dato, fontFamily: F.fuerte }}>{v.cambios > 1 ? tr('Ya no cabe nada. Tenés {n} cambios de bultos.', { n: v.cambios }) : tr('Ya no cabe nada. Te cambio los bultos, pero solo una vez.')}</T><Boton texto={tr('¡Cambialos!')} testID="cambiar" onPress={() => { sonar('cabal'); guardar(cambiarBultos(v, modo === 'dia' ? conSemilla(numeroDe(new Date())) : Math.random)); }} /></View>
        </View> : <View style={{ flexDirection: 'row', width: '100%', maxWidth: 456, marginTop: 8 }}>
          {v.mano.map((q, i) => {
            const w = q >= 0 ? medida(q) : { w: 1, h: 1 }, no = q >= 0 && !hayLugar(v.g, q);
            return <View key={i} testID={`bulto-${i}`} accessible={q >= 0} accessibilityRole={q >= 0 ? 'button' : undefined} accessibilityState={{ selected: elegido === i, disabled: no }}
              accessibilityLabel={q >= 0 ? tr('Bulto {n}: {a} de ancho y {b} de alto', { n: i + 1, a: w.w, b: w.h }) : undefined} {...manos[i].panHandlers}
              style={{ flex: 1, height: chico * 5 + 8, margin: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: elegido === i ? C.sol : 'transparent', backgroundColor: C.hondo, ...(Platform.OS === 'web' ? { touchAction: 'none', cursor: 'pointer', userSelect: 'none' } as object : null) }}>
              {q >= 0 && lleva !== i ? <View pointerEvents="none" style={{ width: w.w * chico, height: w.h * chico, opacity: no ? 0.35 : 1 }}><Dibujo p={q} lado={chico} /></View> : null}
            </View>;
          })}
        </View>}
        <T testID={v.pts === 0 && v.cambios > 1 ? 'regalos' : 'consejo'} style={{ ...dato, textAlign: 'center', marginTop: 6 }}>{elegido !== null ? tr('Ahora tocá dónde va.') : v.pts === 0 && v.cambios > 1 ? tr('Cambios de bultos para este viaje: {n}', { n: v.cambios }) : v.pts === 0 ? modo === 'libre' && v.g.some(Boolean) ? tr('Llevá el bulto cuadrado al hueco.') : tr('Arrastrá un bulto, o tocalo y tocá dónde va.') : !v.filas && !record ? tr('Fila o columna llena, se vacía y te da puntos.') : v.combo > 1 ? tr('Cadena de {n}: seguí vaciando.', { n: v.combo }) : ' '}</T>
      </View>
    </Pantalla>
    {lleva !== null && v.mano[lleva] >= 0 ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: xy.getTranslateTransform() }}><Dibujo p={v.mano[lleva]} lado={lado} /></Animated.View> : null}
  </View>;
}
const dato = { fontSize: 17, lineHeight: 23, color: C.blanco } as const;

function Llegada({ modo, v, antes, semana, hoy, datos, otra, salir, aReto }: { aReto?: () => void; modo: Modo; v: Viaje; antes: number; semana?: boolean; hoy: number; datos: Datos; otra: () => void; salir: () => void }) {
  const [aviso, setAviso] = useState(''), p = parada(v.pts), sig = PARADAS[p + 1], est = estrellasCarga(v.pts), nuevo = antes > 0 && v.pts > antes;
  const compartir = async () => {
    const texto = `${modo === 'dia' ? tr('¡Púchica! Carga {n}: {p} puntos', { n: hoy, p: v.pts }) : tr('¡Púchica! Llegué hasta {t} con {p} puntos', { t: PARADAS[p].t, p: v.pts })}\n${modo === 'dia' ? `${'★'.repeat(est)}${'☆'.repeat(3 - est)}\n` : ''}${tr('¿Y vos hasta dónde llegás?')}\n${TIENDA}`;
    try {
      if (Platform.OS === 'web') { await navigator.clipboard.writeText(texto); setAviso(tr('Copiado. Pegalo en el grupo de la familia.')); } else await Share.share({ message: texto });
    } catch { setAviso(tr('No se pudo compartir. Probá con una captura de pantalla.')); }
  };
  const falta = modo === 'dia' ? est < 3 ? tr('Te faltaron {n} para otra estrella. Mañana hay carga nueva.', { n: ESTRELLAS_CARGA[est] - v.pts }) : tr('Mañana hay otra carga, igual para todos.') : nuevo ? tr('Le ganaste a tu récord por {n}.', { n: v.pts - antes }) : antes - v.pts > 0 ? tr('Te faltaron {n} para tu récord.', { n: antes - v.pts }) : sig ? tr('Te faltaron {n} para llegar a {t}.', { n: sig.pts - v.pts, t: sig.t }) : '';
  return <Pantalla color={COLOR} titulo={modo === 'dia' ? tr('Carga de hoy') : tr('Fin del viaje')} salir={salir} centrado pie={<>
    {modo === 'dia' && aReto ? <Boton texto={tr('Falta el reto de hoy')} testID="a-reto" onPress={aReto} /> : <Boton texto={modo === 'dia' ? tr('Seguir en viaje libre') : tr('Otro viaje')} testID="otra" onPress={otra} />}
    <Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>}>
    <View style={{ alignItems: 'center' }}>
      <View style={{ marginBottom: 18 }}><Camioneta color={RUTAS.parrilla.color} ancho={210} /></View>
      {modo === 'dia' ? <Estrellas n={est} lado={48} /> : null}
      {nuevo || semana ? <T testID="record" style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, color: C.sol }}>{modo === 'dia' ? nuevo ? tr('¡Tu mejor carga!') : tr('Tu mejor carga de la semana') : tr('¡Récord nuevo!')}</T> : null}
      <T testID="total" style={{ fontFamily: F.grande, fontSize: 56, lineHeight: 76, color: C.sol }}>{v.pts}</T>
      {modo === 'libre' ? <T style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 34, color: C.blanco, textAlign: 'center' }}>{tr('Llegaste a {t}', { t: PARADAS[p].t })}</T> : null}
      {falta ? <T testID="falta-poco" style={{ fontSize: 20, lineHeight: 28, color: C.blanco, textAlign: 'center', marginTop: 6 }}>{falta}</T> : null}
    </View>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} />
  </Pantalla>;
}
