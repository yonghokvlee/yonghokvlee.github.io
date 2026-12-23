import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, Share, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Faja, Papelitos } from '../Adornos';
import { useHayPremio, verPorPremio } from '../anuncios';
import { Avance } from '../Avance';
import { Camioneta } from '../Camioneta';
import { Bus, Calle, Canasto, Casas, ESCENAS, Persona, Plaza, Tejido, Tranca } from '../Gente';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { retoHecho } from '../logic/hoy';
import type { Juego } from '../logic/juego';
import { numeroDe, semanaDe } from '../logic/reto';
import { figuraDe, META_SEMANA, sumarSemana, type Figura } from '../logic/semana';
import { atorado, CANASTO, conPaso, ESTRENOS, estrellasDe, gano, leerPartida, llamar, nivelDe, nueva, puede, repetir, solucion, TRANCA, type Partida } from '../logic/subir';
import { pideCalma } from '../quieto';
import { sonar } from '../sonido';
import { C, F, ROPA, RUTAS, TIENDA } from '../tema';
import { Chepe } from '../Chepe';
import { Atras, Boton, Letrero, Pantalla, T } from '../ui';
import type { Festejo } from './Fiesta';
import type { Destino } from './Inicio';
import { Estrellas } from './Vuelta';

type Modo = 'libre' | 'dia' | 'dificil';
type P = { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego, mas?: Festejo[]) => void; festejar: (luego: () => void) => void; seguido: (luego: () => void) => void; ir: (d: Destino) => void };
const claveDe = (m: Modo, nivel: number, hoy: number) => (m === 'libre' ? `n${nivel}` : m === 'dia' ? `d${hoy}` : `x${hoy}`);

/** ¡Suban, suban!: niveles uno tras otro, el rompecabezas del día y, para quien quiera más, su versión difícil. */
export function Subir({ datos, cambiar, salir, terminada, festejar, seguido, ir, modoInicial }: P & { modoInicial: Modo }) {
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
    terminar={terminar} otra={() => seguido(() => jugar('libre'))} salir={() => festejar(salir)} />;
}

type Punto = [number, number];
const COLORES = ['rojo', 'azul', 'morado', 'verde', 'rosado', 'anaranjado'];
/** Alguien de la gente: quieto hasta que le toca, y entonces corre a su camioneta. */
const Quien = memo(function Quien({ c, x, y, alto, paso, tapado, sueno, corre, alLlegar }: { tapado: boolean; sueno: number; c: number; x: number; y: number; alto: number; paso: boolean; corre?: { en: number; pts: Punto[] }; alLlegar: () => void }) {
  const [t] = useState(() => new Animated.Value(0)), w = (alto * 42) / 60, fin = useRef(alLlegar); fin.current = alLlegar;
  const via = useMemo(() => { if (!corre) return null; let d = 0; const l = corre.pts.map((p, i) => (d += i ? Math.max(1, Math.hypot(p[0] - corre.pts[i - 1][0], p[1] - corre.pts[i - 1][1])) : 0)); return { l: l.map((v) => v / d), d }; }, [corre]);
  useEffect(() => {
    if (!corre || !via) return;
    if (pideCalma()) { fin.current(); return; }
    const a = Animated.timing(t, { toValue: 1, delay: corre.en, duration: Math.min(560, 130 + via.d * 0.85), easing: Easing.linear, useNativeDriver: true });
    a.start(({ finished }) => { if (finished) fin.current(); }); return () => a.stop();
  }, [corre]);
  const de = (k: 0 | 1) => (via && corre ? t.interpolate({ inputRange: via.l, outputRange: corre.pts.map((p) => p[k]) }) : k ? y : x);
  const giro = t.interpolate({ inputRange: [0, 0.2, 0.4, 0.6, 0.8, 1], outputRange: ['0deg', '9deg', '-9deg', '9deg', '-9deg', '0deg'] });
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -w / 2, top: -alto / 2, width: w, height: alto, zIndex: corre ? 5 : 1, opacity: paso || corre ? 1 : 0.6, transform: [{ translateX: de(0) }, { translateY: de(1) }, { rotate: giro }] }}><Persona c={c} alto={alto} tapado={tapado && !corre} sueno={sueno} /></Animated.View>;
});
/** Una camioneta en la calle: entra desde su fila, espera y se va por la derecha. */
function EnCalle({ v, x, y, ancho, W, alSalir }: { v: Viva; x: number; y: number; ancho: number; W: number; alSalir: () => void }) {
  const [llega] = useState(() => new Animated.Value(v.desde && !pideCalma() ? 0 : 1)), [sale] = useState(() => new Animated.Value(0)), [bota] = useState(() => new Animated.Value(0));
  useEffect(() => { if (v.desde) Animated.timing(llega, { toValue: 1, duration: 170, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }, []);
  // Cada quien que se sube la hace brincar un poquito.
  useEffect(() => { if (!v.van || pideCalma()) return; bota.setValue(1); Animated.timing(bota, { toValue: 0, duration: 130, useNativeDriver: true }).start(); }, [v.van]);
  useEffect(() => {
    if (!v.sale) return; if (pideCalma()) { alSalir(); return; }
    Animated.timing(sale, { toValue: 1, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => alSalir());
  }, [v.sale]);
  const [dx, dy] = v.desde ?? [x, y];
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width: ancho, height: ancho, zIndex: v.sale ? 8 : 6, transform: [
    { translateX: Animated.add(llega.interpolate({ inputRange: [0, 1], outputRange: [dx - x, 0] }), sale.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, -10, W - x + 40] })) },
    { translateY: Animated.add(llega.interpolate({ inputRange: [0, 1], outputRange: [dy - y, 0] }), bota.interpolate({ inputRange: [0, 1], outputRange: [0, -5] })) },
    { rotate: sale.interpolate({ inputRange: [0, 0.3, 1], outputRange: ['0deg', '-9deg', '7deg'] }) }] }}>
    {v.sale ? [0, 1, 2].map((k) => <Animated.View key={k} style={{ position: 'absolute', left: -6 - k * 13, bottom: 2 + k * 5, width: 24, height: 24, borderRadius: 12, backgroundColor: C.raya, opacity: sale.interpolate({ inputRange: [0, 0.15 + k * 0.1, 1], outputRange: [0, 0.9, 0] }), transform: [{ scale: sale.interpolate({ inputRange: [0, 1], outputRange: [0.4, 2.1 - k * 0.3] }) }] }} />) : null}
    <Bus c={v.c} faltan={v.n - v.van} ancho={ancho} /></Animated.View>;
}
type Viva = { id: number; c: number; n: number; van: number; h: number; desde?: Punto; sale?: boolean };
const JUNTAS = ['', '', '¡Dos de un jalón!', '¡Tres de un jalón!', '¡Cuatro de un jalón!', '¡Cinco de un jalón!'];
/** En qué milisegundo sale cada uno: empiezan de uno en uno y terminan en tropel. */
const turno = (k: number) => { let t = 0; for (let i = 0; i < k; i++) t += Math.max(26, 66 - i * 3); return t; };

function Tablero({ clave, modo, inicial, listo, sillas, figura, guardar, rehacer, gastar, terminar, otra, salir }: {
  clave: string; modo: Modo; inicial: Partida; listo: number; sillas: number; figura?: Figura; guardar: (p: Partida) => void; rehacer: (p: Partida) => void; gastar: () => void; terminar: (p: Partida) => void; otra: () => void; salir: () => void;
}) {
  const m = useSafeAreaInsets(), { width, height } = useWindowDimensions(), n = nivelDe(clave), num = Number(clave.slice(1));
  const [p0] = useState(inicial), [r0] = useState(() => repetir(n, p0)!), e0 = r0.e;
  const partida = useRef(p0), e = useRef(e0), [, setToques] = useState(0), [dice, setDice] = useState('');
  // De arriba abajo: la gente, la calle y las camionetas que se pueden llamar.
  const W = Math.min(width, 520), alto = height - m.top - m.bottom - 56, filas = n.g.length / n.C, vistas = Math.min(height < 720 ? 2 : 3, Math.max(...n.filas.map((f) => f.length)));
  const calle = Math.min(104, (W - 16) / e0.p.length + 8), bus = Math.min(calle - 12, (W - 16) / e0.p.length - 6), grande = Math.min(height < 720 ? 84 : 104, (W - 32) / Math.max(3, n.filas.length) - 8), chica = grande * 0.62, abajo = grande + 14 + (vistas - 1) * chica * 0.72 + 58;
  const lado = Math.min(54, (W - 12) / n.C, (alto - calle - abajo - 54) / filas), quien = Math.min(lado * 1.28, 62), pisoY = alto - calle - abajo, techo = pisoY - filas * lado, cielo = Math.max(18, techo * 0.62), medio = Math.max(12, (techo - cielo) / 2);
  const casa = (i: number): Punto => [W / 2 + ((i % n.C) - (n.C - 1) / 2) * lado, pisoY - medio - (Math.floor(i / n.C) + 0.5) * lado + 3];
  const hueco = (W - 16) / e0.p.length, bahia = (h: number) => W / 2 + (h - (e0.p.length - 1) / 2) * hueco - bus / 2, busY = pisoY + (calle - bus) / 2;
  const filaX = (f: number) => W / 2 + (f - (n.filas.length - 1) / 2) * (grande + 10) - grande / 2, filaY = pisoY + calle + 10;
  const [vivas, setVivas] = useState<Viva[]>(() => e0.p.flatMap((x, h) => (x ? [{ ...x, h }] : [])));
  const [corren, setCorren] = useState<Record<number, { en: number; pts: Punto[]; bus: number }>>({}), [idos, setIdos] = useState<Record<number, boolean>>(() => Object.fromEntries(e0.g.flatMap((c, i) => (c < 0 ? [[i, true]] : []))));
  const [grito, setGrito] = useState(0), [g] = useState(() => new Animated.Value(0)), [tiembla] = useState(() => new Animated.Value(0)), gritando = useRef<Animated.CompositeAnimation | null>(null), vivo = useRef(true), libre = useRef(0), relojes = useRef<ReturnType<typeof setTimeout>[]>([]), van = useRef<Record<number, number>>({});
  const luego = (f: () => void, ms: number) => { relojes.current.push(setTimeout(() => { if (vivo.current) f(); }, ms)); };
  useEffect(() => { vivo.current = true; if (gano(e0) && !listo) terminar(p0); return () => { vivo.current = false; relojes.current.forEach(clearTimeout); }; }, []);
  const sacudir = (cuanto: number) => { if (pideCalma()) return; tiembla.setValue(0); Animated.timing(tiembla, { toValue: cuanto, duration: 240, easing: Easing.linear, useNativeDriver: true }).start(() => tiembla.setValue(0)); };
  const gritar = () => {
    gritando.current?.stop(); g.setValue(pideCalma() ? 1 : 0);
    if (pideCalma()) { luego(() => setGrito(0), 900); return; }
    gritando.current = Animated.sequence([Animated.timing(g, { toValue: 1, duration: 170, easing: Easing.out(Easing.back(2.2)), useNativeDriver: true }), Animated.delay(480), Animated.timing(g, { toValue: 0, duration: 160, useNativeDriver: true })]);
    gritando.current.start(({ finished }) => { if (finished) setGrito(0); });
  };
  const llamarA = (f: number) => {
    if (listo || atorado(n, e.current) || !(e.current.k[f] < n.filas[f].length)) return;
    if (!puede(n, e.current, f)) { sonar('paso'); setDice(tr('La calle está llena.')); return; }
    const antes = e.current, x = llamar(n, antes, f)!, id = antes.id, b = x.e.p[x.h] ?? { ...n.filas[f][antes.k[f]], van: 0, id };
    e.current = x.e; partida.current = { ...partida.current, t: [...partida.current.t, f] }; guardar(partida.current); setDice(''); sonar('tic');
    // Lo que se ve sigue a lo que ya pasó en las reglas. Si se toca rápido, lo nuevo espera a que termine lo anterior.
    const ahora = Date.now(), t0 = Math.max(0, libre.current - ahora), en: Record<number, { en: number; pts: Punto[]; bus: number }> = {}, ids: Record<number, number> = { ...Object.fromEntries(antes.p.flatMap((q, h) => (q ? [[h, q.id]] : []))), [x.h]: id };
    luego(() => setVivas((l) => [...l, { ...b, van: 0, id, h: x.h, desde: [filaX(f), filaY] }]), t0);
    const ultimo: Record<number, number> = {}; let final = t0 + 200;
    for (const q of x.pasos) {
      const cuando = t0 + 150 + turno(q.r);
      if (q.q === 'sube') { const pts: Punto[] = [...q.camino.map(casa), [bahia(q.h) + bus / 2, busY + bus * 0.35]]; en[q.i] = { en: cuando, pts, bus: ids[q.h] }; let d = 0; for (let k = 1; k < pts.length; k++) d += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); ultimo[q.h] = Math.max(ultimo[q.h] ?? 0, cuando + Math.min(560, 130 + d * 0.85)); final = Math.max(final, ultimo[q.h]); }
      else {
        const quienSale = ids[q.h], t = Math.max(ultimo[q.h] + 70, (ultimo[-1] ?? 0) + 230); ultimo[-1] = t; final = Math.max(final, t + 120);
        luego(() => { sonar('bocina', q.cadena - 1); setSonadas((k) => k + 1); if (q.abre.length) { sonar('fin'); setAbiertas((l) => [...l, ...q.abre]); } setVivas((l) => l.map((v) => (v.id === quienSale ? { ...v, sale: true } : v))); setLograda((k) => Math.max(k, q.cadena)); if (q.cadena > 1) { sonar('cabal', q.cadena); setGrito(q.cadena); sacudir(q.cadena); gritar(); } }, t);
      }
    }
    libre.current = ahora + final; setCorren((c) => ({ ...c, ...en })); setToques((k) => k + 1);
    if (gano(x.e)) luego(() => terminar(partida.current), final + (x.cadena > 1 ? 840 : 420));
    else if (atorado(n, x.e)) luego(() => { sonar('paso'); sacudir(4); setAtrapado(true); }, final + 150);
  };
  const [sonadas, setSonadas] = useState(e0.van), [abiertas, setAbiertas] = useState<number[]>(() => n.g.flatMap((c, i) => (c === TRANCA && e0.g[i] !== TRANCA ? [i] : [])));
  const [atrapado, setAtrapado] = useState(() => atorado(n, e0));
  const subio = (i: number, b: number) => { const k = (van.current[b] = (van.current[b] ?? 0) + 1); setIdos((x) => ({ ...x, [i]: true })); setVivas((l) => l.map((v) => (v.id === b ? { ...v, van: v.van + 1 } : v))); if (k % 2) sonar('bulto', k); };
  const [cadenaDe, setLograda] = useState(r0.cadena), [aviso, setAviso] = useState(0);
  const est = e.current, pasa = useMemo(() => conPaso(n, est.g), [est]), toques = partida.current.t.length, faltan = est.g.filter((c) => c >= 0).length, libres = est.p.filter((x) => !x).length;
  // Regresa hasta donde todavía se podía ganar, no solo una llamada.
  const regresar = () => { let t = partida.current.t; do t = t.slice(0, -1); while (t.length && !solucion(n, repetir(n, { ...partida.current, t })!.e)); rehacer({ ...partida.current, t, u: partida.current.u + 1 }); }, reiniciar = () => rehacer({ ...partida.current, t: [], u: 0, s: 0 });
  const hay = useHayPremio(), [viendo, setViendo] = useState(false), conSilla = () => { sonar('cabal'); rehacer({ ...partida.current, s: 1 }); };
  const mirar = async () => { if (viendo) return; setViendo(true); const si = await verPorPremio(); setViendo(false); if (si) conSilla(); };
  const nuevo = modo === 'libre' && toques < 2 ? num : -1;
  const guia = modo === 'libre' && num === 0 ? [tr('Tocá la camioneta.'), tr('Solo suben los que tienen paso.'), tr('Ahora sí. Tocala y mirá.')][toques] ?? ''
    : libres === 1 && !atrapado ? tr('Queda un lugar en la calle.')
    : nuevo === 1 ? tr('¿A cuál llamás primero?') : nuevo === 2 ? tr('Buscá quién abre el paso.')
    : nuevo === ESTRENOS.sombrillas ? tr('¿Quién va bajo la sombrilla?') : nuevo === ESTRENOS.canastos ? tr('Los canastos no se mueven.')
    : nuevo === ESTRENOS.ocultas ? tr('Unas camionetas vienen tapadas.') : nuevo === ESTRENOS.duermen ? tr('Cada bocina les quita una zeta.')
    : nuevo === ESTRENOS.tranca ? tr('Con {n} bocinas se abre la tranca.', { n: 2 }) : toques ? '' : n.dificil || modo === 'dificil' ? tr('Este sí está bravo.') : '';
  const trancas = n.g.flatMap((c, i) => (c === TRANCA && i % n.C === 0 && !abiertas.includes(i) ? [i] : []));
  const escena = modo === 'libre' ? Math.floor(num / 5) : num, cielos = ESCENAS[((escena % ESCENAS.length) + ESCENAS.length) % ESCENAS.length];
  const titulo = modo === 'dia' ? tr('Rompecabezas de hoy') : modo === 'dificil' ? tr('El difícil de hoy') : tr('Nivel {n}', { n: num + 1 });
  return <View testID="tablero" style={{ flex: 1, backgroundColor: cielos.cielo, overflow: 'hidden' }}>
    <View style={{ paddingTop: m.top + 6, height: m.top + 56, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' }}>
      <Atras onPress={salir} tinta={C.vino} /><View style={{ flex: 1, alignItems: 'center' }}><Letrero chico tinta={C.vino}>{titulo}</Letrero>{modo === 'libre' && num < 1 ? null : <T testID="meta" style={{ fontFamily: F.medio, fontSize: 16, lineHeight: 20, color: C.vino }}>{cadenaDe >= n.mejor ? tr('¡{n} de un jalón! ★', { n: cadenaDe }) : tr('Meta: que salgan {n} juntas', { n: n.mejor })}</T>}</View>
      <View style={{ width: 44, alignItems: 'flex-end' }}>{toques && !atrapado && !listo ? <Pressable testID="reiniciar" accessibilityRole="button" accessibilityLabel={tr('Reiniciar')} onPress={reiniciar} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M19 12 a7 7 0 1 1 -2 -5 M17 2 V7 H12" stroke={C.vino} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable> : figura ? <Tejido figura={figura} lado={40} /> : null}</View>
    </View>
    <Animated.View style={{ flex: 1, alignSelf: 'center', width: W, transform: [{ translateX: tiembla.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5], outputRange: [0, 5, -5, 5, -6, 6, -7, 7, -7, 0] }) }] }}>
      <View style={{ position: 'absolute', left: (W - width) / 2, width, top: 0, bottom: -m.bottom }}>
        <Casas ancho={width} alto={cielo} escena={ESCENAS.indexOf(cielos)} /><Plaza ancho={width} alto={pisoY - cielo} />
        <Calle ancho={width} alto={alto + m.bottom - pisoY} corte={calle} parqueos={est.p.map((_, h) => bahia(h)).concat(bahia(est.p.length)).map((x) => x + (width - W) / 2 - (hueco - bus) / 2)} carriles={listo || atrapado ? [] : n.filas.slice(1).map((_, f) => filaX(f + 1) - 5 + (width - W) / 2)} ultimo={libres === 1 && !atrapado} />
        {/* Tocar donde no es también contesta: las camionetas que sí se tocan dan un brinco. */}
        <Pressable accessible={false} onPress={() => { if (!listo && !atrapado) { sonar('paso'); setAviso((k) => k + 1); } }} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
      </View>
      <View testID="calle" pointerEvents="none" accessible accessibilityLabel={tr('En la calle hay {n} lugares libres', { n: libres })} style={{ position: 'absolute', left: (W - width) / 2, width, top: pisoY, height: calle }} />
      <View pointerEvents="none" style={{ position: 'absolute', left: (W - width) / 2, width, top: pisoY - 10, height: 14, overflow: 'hidden' }}><Faja alto={14} /></View>
      {n.g.map((c, i) => (c === CANASTO && !listo ? <View key={i} testID="canasto" pointerEvents="none" style={{ position: 'absolute', left: casa(i)[0] - lado * 0.42, top: casa(i)[1] - lado * 0.4 }}><Canasto lado={lado * 0.84} /></View> : null))}
      {n.g.map((c, i) => (c < 0 || idos[i] ? null : <Quien key={i} c={c} x={casa(i)[0]} y={casa(i)[1]} alto={quien} paso={pasa.has(i)} tapado={n.tapados.includes(i) && !pasa.has(i)} sueno={c >= 0 ? Math.max(0, (n.oyen[i] ?? 0) - sonadas) : 0} corre={corren[i]} alLlegar={() => subio(i, corren[i].bus)} />))}
      {trancas.map((i) => <View key={i} testID="tranca" pointerEvents="none" style={{ position: 'absolute', zIndex: 3, left: 6, top: casa(i)[1] - 17 }}><Tranca ancho={W - 12} faltan={Math.max(1, (n.oyen[i] ?? 0) - sonadas)} /></View>)}
      {vivas.map((v) => <EnCalle key={v.id} v={v} x={bahia(v.h)} y={busY} ancho={bus} W={W} alSalir={() => setVivas((l) => l.filter((o) => o.id !== v.id))} />)}
      {listo || atrapado ? null : n.filas.map((f, k) => { const l = f.slice(est.k[k], est.k[k] + vistas); return <View key={k} style={{ position: 'absolute', left: filaX(k), top: filaY, width: grande, alignItems: 'center' }}>
        {l.length ? <Llamable testID={`llamar-${k}`} etiqueta={tr('Llamar a la camioneta de {c}. Lleva a {n}.', { c: tr(COLORES[l[0].c]), n: l[0].n })} onPress={() => llamarA(k)} aviso={aviso} salta={modo === 'libre' && num === 0 && toques < 3} key={est.k[k]}><Bus c={l[0].c} faltan={l[0].n} ancho={grande} /></Llamable> : <View style={{ height: grande }} />}
        {l.slice(1).map((b, j) => <View key={est.k[k] + j} pointerEvents="none" style={{ marginTop: j ? -chica * 0.28 : 4, zIndex: -j, opacity: j ? 0.75 : 1 }}><Bus c={b.c} faltan={b.n} ancho={chica} oculta={n.ocultas.includes(`${k}.${est.k[k] + 1 + j}`)} /></View>)}
      </View>; })}
      {grito > 1 && !listo ? <Animated.View testID="grito" pointerEvents="none" style={{ position: 'absolute', zIndex: 20, left: 0, right: 0, top: Math.max(-8, cielo - 62), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', opacity: g.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ scale: g.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.86 + grito * 0.07] }) }, { rotate: '-4deg' }] }}>
        <Chepe cara="grita" lado={64} /><View style={{ backgroundColor: C.vino, borderWidth: 2, borderColor: C.crema, paddingHorizontal: 16, paddingVertical: 2, borderRadius: 8, marginLeft: -8 }}><T style={{ fontFamily: F.grande, fontSize: 23, lineHeight: 33, color: C.sol }}>{tr(JUNTAS[Math.min(5, grito)])}</T></View></Animated.View> : null}
      {atrapado && !listo ? <View pointerEvents="none" style={{ position: 'absolute', zIndex: 12, left: 0, right: 0, top: pisoY - 128, alignItems: 'center' }}><Chepe cara="ay" lado={140} /></View> : null}
      {listo ? <View testID="logrado" style={{ position: 'absolute', zIndex: 9, left: 24, right: 24, top: cielo, height: pisoY - cielo - 10, alignItems: 'center', justifyContent: 'center' }}><View style={{ zIndex: 1, marginBottom: -20 }}><Chepe cara="feliz" lado={Math.min(170, (pisoY - cielo) * 0.44)} /></View><View style={{ width: '100%', maxWidth: 340, alignItems: 'center', gap: 8, backgroundColor: C.vino, borderRadius: 16, paddingHorizontal: 18, paddingTop: 24, paddingBottom: 18 }}><T style={{ fontFamily: F.fuerte, fontSize: 32, lineHeight: 42, color: C.sol }}>{tr('¡Todos arriba!')}</T><Estrellas n={listo} lado={42} />
        <T style={{ color: C.blanco, fontSize: 17, lineHeight: 23, textAlign: 'center' }}>{listo === 3 ? tr('Perfecto: sin regresar y {n} de un jalón.', { n: Math.max(1, repetir(n, partida.current)?.cadena ?? 1) }) : tr('Para tres estrellas: sin regresar y {n} de un jalón.', { n: n.mejor })}</T></View></View> : null}
      {listo ? <Paseo color={ROPA[n.filas[0][0].c]} W={W} y={pisoY + calle * 0.2} /> : null}
      {listo === 3 ? <Papelitos /> : null}
    </Animated.View>
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: m.bottom + 12, paddingHorizontal: 20, gap: 8 }}>
      {listo ? <Boton texto={tr('Siguiente nivel')} testID="otra" onPress={otra} />
        : atrapado ? <View testID="lleno" style={{ gap: 8 }}><T style={{ fontFamily: F.fuerte, fontSize: 21, lineHeight: 28, color: C.crema, textAlign: 'center' }}>{faltan === 1 ? tr('¡Trabados! Faltaba una persona.') : tr('¡Trabados! Faltaban {n}.', { n: faltan })}</T>
          {partida.current.u ? <Boton texto={tr('Empezar de nuevo')} testID="reiniciar" onPress={reiniciar} /> : <Boton texto={tr('Regresar a donde había paso')} testID="deshacer" onPress={regresar} />}
          {partida.current.s ? null : sillas ? <Boton tono="crema" texto={tr('Usar el lugar que guardó Chepe')} testID="silla" onPress={() => { gastar(); conSilla(); }} /> : hay ? <Boton tono="crema" texto={tr('Ver un anuncio y tener un lugar más')} testID="mirar" onPress={mirar} /> : partida.current.u ? null : <Boton tono="crema" texto={tr('Empezar de nuevo')} testID="reiniciar" onPress={reiniciar} />}</View>
        : <T testID="consejo" style={{ fontFamily: F.medio, fontSize: 18, lineHeight: 25, color: C.crema, textAlign: 'center' }}>{dice || guia || ' '}</T>}
    </View>
  </View>;
}
/** Al ganar pasa una camioneta llena por la calle y se queda a la vista. */
function Paseo({ color, W, y }: { color: string; W: number; y: number }) {
  const [t] = useState(() => new Animated.Value(pideCalma() ? 1 : 0)), ancho = Math.min(270, W * 0.7);
  useEffect(() => { Animated.timing(t, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: (W - ancho) / 2, top: y, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-W, 0] }) }] }}><Camioneta color={color} ancho={ancho} /></Animated.View>;
}
/** La camioneta de adelante de una fila: se hunde al tocarla. */
function Llamable({ children, onPress, etiqueta, testID, salta, aviso }: { /** Cada vez que cambia, da un brinco: «es aquí». */ aviso: number; children: React.ReactNode; onPress: () => void; etiqueta: string; testID: string; salta: boolean }) {
  const [y] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!salta || pideCalma()) return;
    const a = Animated.loop(Animated.sequence([Animated.delay(500), ...[1, 0].map((toValue) => Animated.timing(y, { toValue, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }))]));
    a.start(); return () => a.stop();
  }, [salta]);
  useEffect(() => { if (aviso && !salta && !pideCalma()) { y.setValue(0); Animated.sequence([1, 0].map((toValue) => Animated.timing(y, { toValue, duration: 120, useNativeDriver: true }))).start(); } }, [aviso]);
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.9 : 1 }] })}><Animated.View style={{ transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, -9] }) }] }}>{children}</Animated.View></Pressable>;
}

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
      <T testID="falta-poco" style={{ fontSize: 19, lineHeight: 26, color: C.blanco, textAlign: 'center' }}>{estrellas < 3 ? tr('Para tres estrellas: sin regresar y {n} de un jalón.', { n: nivelDe(`${dificil ? 'x' : 'd'}${hoy}`).mejor }) : tr('Mañana hay otro, igual para todos.')}</T>
      {dificil ? null : <View testID="semana" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 }}><View style={{ opacity: ya ? 1 : 0.55 }}><Tejido figura={figura} lado={72} /></View>
        <View style={{ flexShrink: 1 }}><T style={{ fontFamily: F.fuerte, fontSize: 19, lineHeight: 26, color: C.sol }}>{tr(figura.nombre)}</T><T style={{ color: C.blanco }}>{ya ? tr('Este tejido ya es tuyo.') : tr('{a} de {b} días para ganar el tejido', { a: van, b: META_SEMANA })}</T></View></View>}
    </View>
    {aviso ? <T style={{ color: C.sol, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} />
  </Pantalla>;
}
