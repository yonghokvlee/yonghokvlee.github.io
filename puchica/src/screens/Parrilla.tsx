import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useHayPremio, verPorPremio } from '../anuncios';
import { Avance } from '../Avance';
import { Chepe } from '../Chepe';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { acabado, BULTOS, cabe, cambiar as cambiarBultos, ESTRELLAS_CARGA, estrellasCarga, hayLugar, jugar, LADO, leerViaje, MANO, nuevoViaje, parada, PARADAS, tanda, tandaDelDia, TANDAS_DIA, type Viaje } from '../logic/parrilla';
import { conSemilla, numeroDe } from '../logic/reto';
import type { Juego } from '../logic/ruta';
import { cargaHecha, retoHecho } from '../logic/hoy';
import type { Destino } from './Inicio';
import { sonar } from '../sonido';
import { C, F, RUTAS, TIENDA } from '../tema';
import { Boton, Pantalla, Reglas, T } from '../ui';
import type { Festejo } from './Fiesta';
import { Estrellas } from './Vuelta';

const COLOR = RUTAS.parrilla.color, LEVANTA = 64;
const TELA = ['', '#C8201A', '#17479E', '#E94F8A', '#1F8A5B', '#D9730D', '#7A3FA0'];

/** Un cuadro de bulto: tela de colores amarrada con lazo. */
const Cuadro = memo(function Cuadro({ color, lado, claro }: { color: number; lado: number; claro?: boolean }) {
  return <View style={{ width: lado, height: lado, padding: 1 }}><View style={{ flex: 1, borderRadius: lado * 0.18, backgroundColor: TELA[color], opacity: claro ? 0.45 : 1, overflow: 'hidden', justifyContent: 'center' }}>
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

export function Parrilla({ datos, cambiar, salir, terminada, festejar, ir, directo }: P & { directo?: boolean }) {
  const [hoy] = useState(() => numeroDe(new Date()));
  const delDia = useMemo(() => tandaDelDia(conSemilla(hoy * 97 + 13)), [hoy]);
  const [modo, setModo] = useState<Modo | null>(null);
  const [fin, setFin] = useState<{ modo: Modo; v: Viaje; antes: number } | null>(null);
  const pendiente = leerViaje(datos.viaje), cargaHoy = datos.cargaDia === hoy, carga = cargaHoy ? leerViaje(datos.carga) : null, cargaLista = cargaHecha(datos, hoy);

  const desde = useRef(0);
  const arrancar = (m: Modo) => {
    desde.current = m === 'libre' ? pendiente?.pts ?? 0 : carga?.pts ?? 0;
    // Un viaje a medias se sigue donde quedó; el del día solo se hace una vez.
    if (m === 'libre' && !pendiente) cambiar({ viaje: JSON.stringify(nuevoViaje(tanda([]), datos.regalos)), regalos: 0, viajePremio: false });
    if (m === 'dia' && !carga) cambiar({ cargaDia: hoy, cargaFin: false, carga: JSON.stringify({ ...nuevoViaje(delDia[0]), cambios: 0 }) });
    setFin(null); setModo(m);
  };
  // Desde la placa de la pantalla de inicio se entra de una vez a la carga de hoy.
  useEffect(() => { if (!directo) return; if (cargaLista && carga) setFin({ modo: 'dia', v: carga, antes: datos.recordViaje }); else arrancar('dia'); }, []);
  const terminar = (m: Modo, v: Viaje) => {
    const antes = datos.recordViaje;
    cambiar({ ...(m === 'libre' ? { viaje: '', recordViaje: Math.max(antes, v.pts) } : { cargaFin: true, cargas: datos.cargas + 1, carga: JSON.stringify(v) }), filas: datos.filas + v.filas });
    sonar('fin'); terminada('parrilla'); setModo(null); setFin({ modo: m, v, antes });
  };

  const v = modo === 'dia' ? carga : modo === 'libre' ? pendiente : null;
  if (modo && v) return <Tablero key={modo} v={v} modo={modo} record={datos.recordViaje} salir={() => setModo(null)}
    premio={modo === 'libre' && !datos.viajePremio} premiar={(x) => cambiar({ viaje: JSON.stringify(x), viajePremio: true })}
    repartir={(g, n) => (modo === 'dia' ? delDia[n] ?? null : tanda(g, Math.random, n))}
    guardar={(x) => {
      cambiar(modo === 'dia' ? { carga: JSON.stringify(x) } : { viaje: JSON.stringify(x) });
      if (datos.rachaUltimo < hoy && x.pts - desde.current >= CUENTA && !acabado(x)) terminada('parrilla', [], true);
    }} terminar={(x) => terminar(modo, x)} />;
  if (fin) return <Llegada {...fin} hoy={hoy} datos={datos} otra={() => festejar(() => arrancar('libre'))} salir={() => festejar(salir)} aReto={retoHecho(datos, hoy) ? undefined : () => festejar(() => ir('reto'))} />;

  return <Pantalla color={COLOR} titulo={tr(RUTAS.parrilla.nombre)} salir={() => festejar(salir)} centrado pie={<>
    <Boton texto={pendiente ? tr('Seguir el viaje') : tr('¡Dale, dale!')} testID="arrancar" onPress={() => arrancar('libre')} />
    <Boton tono="borde" texto={cargaLista ? tr('Carga de hoy: {n} puntos', { n: carga?.pts ?? 0 }) : tr('Carga de hoy, igual para todos')} testID="carga-hoy" onPress={() => (cargaLista && carga ? setFin({ modo: 'dia', v: carga, antes: datos.recordViaje }) : arrancar('dia'))} />
  </>}>
    <Ejemplo />
    <Reglas juego="parrilla" sabe={datos.sabe} />
    {datos.regalos && !pendiente ? <T testID="regalos" style={{ color: C.blanco, fontFamily: F.fuerte, fontSize: 19, lineHeight: 26, textAlign: 'center', marginTop: 18 }}>{tr('Cambios de bultos para este viaje: {n}', { n: datos.regalos + 1 })}</T> : null}
    {datos.recordViaje ? <T style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 21, lineHeight: 28, textAlign: 'center', marginTop: 18 }}>{tr('Tu récord: {n} puntos, hasta {t}', { n: datos.recordViaje, t: PARADAS[parada(datos.recordViaje)].t })}</T> : null}
  </Pantalla>;
}

/** Tres filas de muestra: la de abajo está por llenarse. */
function Ejemplo() {
  const f = [[0, 0, 0, 0, 3, 0], [2, 2, 0, 0, 3, 4], [1, 1, 6, 6, 3, 4]], l = 32;
  return <View accessible accessibilityLabel={tr('Una fila llena se vacía')} style={{ alignSelf: 'center', backgroundColor: C.crema, borderRadius: 12, padding: 6, borderWidth: 3, borderColor: C.sol, marginBottom: 6 }}>
    {f.map((x, i) => <View key={i} style={{ flexDirection: 'row', backgroundColor: i === 2 ? C.sol : 'transparent', borderRadius: 6 }}>{x.map((c, k) => (c ? <Cuadro key={k} color={c} lado={l} /> : <View key={k} style={{ width: l, height: l }} />))}</View>)}
  </View>;
}

function Tablero({ v, modo, record, repartir, guardar, terminar, salir, premio, premiar }: { premio: boolean; premiar: (v: Viaje) => void; v: Viaje; modo: Modo; record: number; repartir: (g: number[], n: number) => number[] | null; guardar: (v: Viaje) => void; terminar: (v: Viaje) => void; salir: () => void }) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const lado = Math.floor(Math.min(width - 36, 460, height - m.top - m.bottom - 330) / LADO), chico = Math.min(26, Math.floor((Math.min(width, 496) - 40) / 3 / 5));
  const tablero = useRef<React.ComponentRef<typeof View>>(null), origen = useRef({ x: 0, y: 0 });
  const xy = useRef(new Animated.ValueXY()).current;
  const [lleva, setLleva] = useState<number | null>(null);   // el bulto que va en el dedo
  const [elegido, setElegido] = useState<number | null>(null); // o el que se tocó, para ponerlo con otro toque
  const [sombra, setSombra] = useState<{ x: number; y: number } | null>(null);
  const [brillo, setBrillo] = useState<{ g: number[]; van: Set<number>; gana: number; filas: number } | null>(null);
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
  const ocupado = useRef(false), p = parada(v.pts), sig = PARADAS[p + 1];

  const poner = (i: number, x: number, y: number) => {
    if (ocupado.current) return;
    const r = jugar(v, i, x, y, repartir);
    setElegido(null); setSombra(null);
    if (!r) return;
    guardar(r.v);
    sonar(r.filas ? 'cabal' : 'tic');
    if (parada(r.v.pts) > p) sonar('bocina');
    const seguir = () => { ocupado.current = false; setBrillo(null); if (acabado(r.v) && !r.v.cambios && !puede.current) terminar(r.v); else if (acabado(r.v)) { setPide(!r.v.cambios); sonar('bocina'); } };
    if (!r.filas && !acabado(r.v)) return;
    // Un respiro para ver lo que se vació, o que ya no cabe nada.
    ocupado.current = true;
    if (r.filas) setBrillo({ g: r.lleno, van: new Set(r.van), gana: r.gana, filas: r.filas });
    setTimeout(seguir, r.filas ? (acabado(r.v) ? 900 : 380) : 700);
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
            <T style={{ ...dato, fontFamily: F.fuerte }}>{PARADAS[p].t}</T>
            <T testID="falta" style={dato}>{modo === 'dia' ? tr('Tanda {a} de {b}', { a: v.tandas, b: TANDAS_DIA }) : v.pts > record && record ? tr('¡Récord nuevo!') : sig ? tr('{n} para {t}', { n: sig.pts - v.pts, t: sig.t }) : tr('¡Llegaste a la frontera!')}</T>
          </View>
        </View>
        <View ref={tablero} testID="tablero" accessible accessibilityLabel={tr('Parrilla de la camioneta')} onStartShouldSetResponder={() => elegido !== null} onResponderRelease={(x) => tocar(x.nativeEvent.pageX - origen.current.x, x.nativeEvent.pageY - origen.current.y)}
          onLayout={() => tablero.current?.measureInWindow((x, y) => { origen.current = { x, y }; })}
          style={{ width: lado * LADO, height: lado * LADO, flexDirection: 'row', flexWrap: 'wrap', backgroundColor: C.crema, borderRadius: 8, outlineWidth: 4, outlineColor: elegido !== null ? C.sol : C.letrero, outlineStyle: 'solid', marginVertical: 6 }}>
          {g.map((c, i) => <View key={i} testID={c ? 'lleno' : undefined} style={{ width: lado, height: lado, borderWidth: 0.5, borderColor: '#D8C394', backgroundColor: brillo?.van.has(i) ? C.sol : (Math.floor(i / LADO / 2) + Math.floor((i % LADO) / 2)) % 2 ? '#F7E9C6' : C.crema }}>
            {c && !brillo?.van.has(i) ? <Cuadro color={c} lado={lado - 1} /> : bajo.has(i) && forma !== null ? <Cuadro color={BULTOS[forma].color} lado={lado - 1} claro /> : null}
          </View>)}
          {brillo ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ backgroundColor: C.letrero, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 8 }}><T testID="gana" style={{ fontFamily: F.grande, fontSize: 28, lineHeight: 38, color: C.sol }}>{`${brillo.filas > 1 ? '¡Púchica! ' : ''}+${brillo.gana}`}</T></View>
          </View> : null}
        </View>
        {empuje ? <View testID="empuje" style={{ width: '100%', maxWidth: 456, minHeight: chico * 5 + 22, gap: 8 }}>
          <T style={{ ...dato, fontFamily: F.fuerte, textAlign: 'center' }}>{tr('Ya no cabe nada. ¿Un empujón?')}</T>
          <Boton texto={tr('Ver un anuncio y seguir')} testID="mirar" onPress={mirar} /><Boton tono="borde" texto={tr('Terminar el viaje')} testID="terminar" onPress={() => { if (!viendo) terminar(v); }} />
        </View> : atorado ? <View testID="atorado" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', maxWidth: 456, height: chico * 5 + 22 }}>
          <Chepe cara="grita" lado={84} /><View style={{ flex: 1, gap: 6 }}><T style={{ ...dato, fontFamily: F.fuerte }}>{v.cambios > 1 ? tr('Ya no cabe nada. Tenés {n} cambios de bultos.', { n: v.cambios }) : tr('Ya no cabe nada. Te cambio los bultos, pero solo una vez.')}</T><Boton texto={tr('¡Cambialos!')} testID="cambiar" onPress={() => { sonar('cabal'); guardar(cambiarBultos(v)); }} /></View>
        </View> : <View style={{ flexDirection: 'row', width: '100%', maxWidth: 456, marginTop: 8 }}>
          {v.mano.map((q, i) => {
            const w = q >= 0 ? medida(q) : { w: 1, h: 1 }, no = q >= 0 && !hayLugar(v.g, q);
            return <View key={i} testID={`bulto-${i}`} accessible={q >= 0} accessibilityRole={q >= 0 ? 'button' : undefined} accessibilityState={{ selected: elegido === i, disabled: no }}
              accessibilityLabel={q >= 0 ? tr('Bulto {n}: {a} de ancho y {b} de alto', { n: i + 1, a: w.w, b: w.h }) : undefined} {...manos[i].panHandlers}
              style={{ flex: 1, height: chico * 5 + 8, margin: 3, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: elegido === i ? C.sol : 'transparent', backgroundColor: 'rgba(0,0,0,0.22)', ...(Platform.OS === 'web' ? { touchAction: 'none', cursor: 'pointer', userSelect: 'none' } as object : null) }}>
              {q >= 0 && lleva !== i ? <View pointerEvents="none" style={{ width: w.w * chico, height: w.h * chico, opacity: no ? 0.35 : 1 }}><Dibujo p={q} lado={chico} /></View> : null}
            </View>;
          })}
        </View>}
        <T testID="consejo" style={{ ...dato, textAlign: 'center', marginTop: 6 }}>{elegido !== null ? tr('Ahora tocá dónde va.') : v.pts === 0 ? tr('Arrastrá un bulto, o tocalo y tocá dónde va.') : v.combo > 1 ? tr('Cadena de {n}: seguí vaciando.', { n: v.combo }) : ' '}</T>
      </View>
    </Pantalla>
    {lleva !== null && v.mano[lleva] >= 0 ? <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: xy.getTranslateTransform() }}><Dibujo p={v.mano[lleva]} lado={lado} /></Animated.View> : null}
  </View>;
}
const dato = { fontSize: 17, lineHeight: 23, color: C.blanco } as const;

function Llegada({ modo, v, antes, hoy, datos, otra, salir, aReto }: { aReto?: () => void; modo: Modo; v: Viaje; antes: number; hoy: number; datos: Datos; otra: () => void; salir: () => void }) {
  const [aviso, setAviso] = useState(''), p = parada(v.pts), sig = PARADAS[p + 1], est = estrellasCarga(v.pts), nuevo = modo === 'libre' && antes > 0 && v.pts > antes;
  const compartir = async () => {
    const texto = `${modo === 'dia' ? tr('¡Púchica! Carga {n}: {p} puntos', { n: hoy, p: v.pts }) : tr('¡Púchica! Llegué hasta {t} con {p} puntos', { t: PARADAS[p].t, p: v.pts })}\n${modo === 'dia' ? '⭐'.repeat(est) : '🧺'.repeat(Math.min(10, p + 1))}🚌\n${tr('¿Y vos hasta dónde llegás?')}\n${TIENDA}`;
    try {
      if (Platform.OS === 'web') { await navigator.clipboard.writeText(texto); setAviso(tr('Copiado. Pegalo en el grupo de la familia.')); } else await Share.share({ message: texto });
    } catch { setAviso(tr('No se pudo compartir. Probá con una captura de pantalla.')); }
  };
  const falta = modo === 'dia' ? est < 3 ? tr('Te faltaron {n} para otra estrella. Mañana hay carga nueva.', { n: ESTRELLAS_CARGA[est] - v.pts }) : tr('Mañana hay otra carga, igual para todos.') : nuevo ? tr('Le ganaste a tu récord por {n}.', { n: v.pts - antes }) : antes - v.pts > 0 ? tr('Te faltaron {n} para tu récord.', { n: antes - v.pts }) : sig ? tr('Te faltaron {n} para llegar a {t}.', { n: sig.pts - v.pts, t: sig.t }) : '';
  return <Pantalla color={COLOR} titulo={modo === 'dia' ? tr('Carga de hoy') : tr('Fin del viaje')} salir={salir} centrado pie={<>
    {modo === 'dia' && aReto ? <Boton texto={tr('Falta el reto de hoy')} testID="a-reto" onPress={aReto} /> : <Boton texto={modo === 'dia' ? tr('Seguir en viaje libre') : tr('Otro viaje')} testID="otra" onPress={otra} />}
    <Boton tono="borde" texto={tr('Retar al grupo')} testID="compartir" onPress={compartir} /></>}>
    <View style={{ alignItems: 'center' }}>
      <Svg width={92} height={64} viewBox="0 0 92 64"><Path d="M46 4 Q66 4 66 22 Q66 36 46 54 Q26 36 26 22 Q26 4 46 4 Z" fill={C.rojo} stroke={C.crema} strokeWidth={3} /><Circle cx={46} cy={22} r={8} fill={C.crema} /><Rect x={16} y={56} width={60} height={5} rx={2.5} fill={C.sol} /></Svg>
      {modo === 'dia' ? <Estrellas n={est} lado={48} /> : null}
      {nuevo ? <T testID="record" style={{ fontFamily: F.fuerte, fontSize: 24, lineHeight: 32, color: C.sol }}>{tr('¡Récord nuevo!')}</T> : null}
      <T testID="total" style={{ fontFamily: F.grande, fontSize: 56, lineHeight: 76, color: C.sol }}>{v.pts}</T>
      <T style={{ fontFamily: F.grande, fontSize: 24, lineHeight: 34, color: C.blanco, textAlign: 'center' }}>{tr('Llegaste a {t}', { t: PARADAS[p].t })}</T>
      {falta ? <T testID="falta-poco" style={{ fontSize: 20, lineHeight: 28, color: C.blanco, textAlign: 'center', marginTop: 6 }}>{falta}</T> : null}
    </View>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} juego="parrilla" />
  </Pantalla>;
}
