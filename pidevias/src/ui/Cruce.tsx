import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import type { Auto, Brazo, Escena, Idioma } from '../data/tipos.ts';
import { camino, enBrazo, LADO, TALLA } from '../geometria.ts';
import { C, F, NATIVO } from '../tema.ts';
import { PINTURA, Vehiculo } from './Autos.tsx';
import { Semaforo, Senal } from './Senal.tsx';

const BRAZOS: Brazo[] = ['S', 'O', 'N', 'E'], GRADO: Record<Brazo, number> = { S: 0, O: 90, N: 180, E: 270 };
/** Techos de lámina, terrazas con tinaco y árboles: lo que se ve desde arriba en una colonia de aquí. */
export const Techo = ({ x, y, w, h, c, lamina }: { x: number; y: number; w: number; h: number; c: string; lamina?: boolean }) => (
  <G>
    <Rect x={x + 4} y={y + 5} width={w} height={h} fill="rgba(20,30,25,.16)" /><Rect x={x} y={y} width={w} height={h} fill={c} />
    {lamina ? Array.from({ length: Math.floor(w / 7) }, (_, i) => <Line key={i} x1={x + 6 + i * 7} y1={y} x2={x + 6 + i * 7} y2={y + h} stroke="rgba(0,0,0,.11)" strokeWidth="1.500" />)
      : <><Rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.500" /><Circle cx={x + w - 14} cy={y + 14} r="7" fill="#23292C" /><Circle cx={x + w - 14} cy={y + 14} r="2.500" fill="#4A5357" /></>}
  </G>
);
export const Arbol = ({ x, y, r }: { x: number; y: number; r: number }) => <G><Circle cx={x + 2.5} cy={y + 3} r={r} fill="rgba(20,30,25,.16)" /><Circle cx={x} cy={y} r={r} fill="#5C8A54" /><Circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.6} fill="#72A066" /></G>;
const Manzanas = React.memo(() => (
  <>
    {([[0, 0], [240, 0], [0, 240], [240, 240]] as const).map(([x, y]) => <G key={`${x}${y}`}><Rect x={x ? 228 : -68} y={y ? 228 : -68} width="200" height="200" rx="14" fill={C.acera} /><Rect x={x ? 242 : -68} y={y ? 242 : -68} width="186" height="186" rx="6" fill="#C2CDB2" /></G>)}
    <Techo x={-60} y={-6} w={128} h={62} c="#C46A4A" lamina /><Arbol x={94} y={32} r={13} /><Arbol x={26} y={92} r={15} /><Techo x={56} y={76} w={48} h={40} c="#B8BDB9" />
    <Techo x={300} y={-6} w={124} h={52} c="#D9D2C1" /><Arbol x={266} y={96} r={15} /><Techo x={290} y={66} w={130} h={48} c="#8FA3AE" lamina />
    <Techo x={-60} y={296} w={134} h={70} c="#D3B25E" lamina /><Arbol x={92} y={332} r={15} /><Arbol x={28} y={266} r={13} />
    <Techo x={290} y={296} w={130} h={70} c="#C9CCC6" /><Arbol x={262} y={326} r={12} />
  </>
));
const Brazos = React.memo(function Brazos({ e }: { e: Escena }) {
  const tierra = (b: Brazo) => e.tierra === (b === 'N' || b === 'S' ? 'NS' : 'EO');
  return (
    <>
      <Path d="M132 -60V132H-60V228H132V420H228V228H420V132H228V-60Z" fill={C.asfalto} />
      {(['NS', 'EO'] as const).filter((x) => e.tierra === x).map((x) => <G key={x} transform={x === 'NS' ? 'rotate(90 180 180)' : undefined}><Rect x="-60" y="132" width="182" height="96" fill="#B08D62" /><Rect x="238" y="132" width="182" height="96" fill="#B08D62" /><Path d="M-60 150H118M-60 168H118M-60 192H118M-60 212H118M242 150H420M242 168H420M242 192H420M242 212H420" stroke="#9A784F" strokeWidth="3" strokeDasharray="26 9 14 12" /></G>)}
      {BRAZOS.map((b) => (
        <G key={b} transform={`rotate(${GRADO[b]} 180 180)`}>
          {e.privado === b && <><Rect x="132" y="234" width="96" height="190" fill="#A9ADA8" /><Path d="M132 236H228" stroke="#8D928C" strokeWidth="6" /></>}
          {!tierra(b) && e.privado !== b && <>
            {!e.glorieta && [138, 152, 166, 182, 196, 210].map((x) => <Rect key={x} x={x} y="234" width="8" height="17" fill={C.pintura} />)}
            <Rect x="183" y={e.glorieta ? 262 : 256} width="43" height="4" fill={C.pintura} />
            <Path d={`M178.300 ${e.glorieta ? 262 : 256}V420M181.700 ${e.glorieta ? 262 : 256}V420`} stroke={C.ambar} strokeWidth="1.700" />
          </>}
        </G>
      ))}
      {e.glorieta && <><Circle cx="180" cy="180" r="80" fill={C.asfalto} /><Circle cx="180" cy="180" r="31" fill={C.acera} /><Circle cx="180" cy="180" r="26" fill="#8FB07C" /><Arbol x={176} y={176} r={12} /><Arbol x={190} y={188} r={8} /><Circle cx="180" cy="180" r="78" fill="none" stroke={C.pintura} strokeWidth="1.500" strokeDasharray="7 7" opacity="0.55" /></>}
    </>
  );
});
const LETRERO = (x: 'NS' | 'EO', corta: number) => (x === 'NS' ? { left: '50%', top: 10 + corta } as const : { left: 8 + corta, top: '50%' } as const);
/** El cruce vacío, para el juego de dirigir el tránsito. */
export const Fondo = React.memo(({ lado, ancho }: { lado: number; ancho: number }) => { const k = lado / LADO; return <Svg width={ancho} height={lado} viewBox={`${(LADO - ancho / k) / 2} 0 ${ancho / k} ${LADO}`}><Manzanas /><Brazos e={VACIO} /></Svg>; });
const VACIO: Escena = { autos: [] };
export type EstadoCruce = 'espera' | 'bien' | 'mal';
export function CruceVivo({ e, orden, lado, ancho = lado, idioma, estado, toque, alTocar, prende, llama, numera, corta = 0 }: { /** en vez de letras, enseña en qué orden pasan */ numera?: boolean; /** lo que tapa el marco por cada lado */ corta?: number; e: Escena; orden: Auto['id'][]; lado: number; ancho?: number; idioma: Idioma; estado: EstadoCruce; toque: string | null; alTocar: (id: Auto['id']) => void; prende: boolean; llama?: boolean }) {
  const k = lado / LADO, rutas = useMemo(() => e.autos.map((v) => camino(e, v)), [e]);
  const avance = useRef(e.autos.map(() => new Animated.Value(0))).current, entra = useRef(new Animated.Value(0)).current, vuelve = useRef(new Animated.Value(1)).current;
  const [salio, setSalio] = useState(false);
  useEffect(() => { Animated.timing(entra, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [entra]);
  // Al contestar, la escena enseña la respuesta: cada quien pasa cuando le toca.
  useEffect(() => {
    if (estado === 'espera' || salio) return; setSalio(true);
    Animated.sequence([Animated.delay(estado === 'mal' ? 420 : 120), Animated.stagger(950, orden.map((id) => { const i = e.autos.findIndex((v) => v.id === id); return Animated.timing(avance[i], { toValue: 1, duration: e.autos[i].k === 'peaton' ? 1500 : 1900, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVO }); }))]).start(({ finished }) => {
      // Al terminar, los vehículos vuelven a su lugar para poder repasar la escena con calma.
      if (finished) Animated.sequence([Animated.delay(350), Animated.timing(vuelve, { toValue: 0, duration: 1, useNativeDriver: NATIVO }), ...avance.map((x) => Animated.timing(x, { toValue: 0, duration: 1, useNativeDriver: NATIVO })), Animated.timing(vuelve, { toValue: 1, duration: 350, useNativeDriver: NATIVO })]).start();
    });
  }, [estado, salio, avance, vuelve, orden, e]);
  return (
    <View style={{ width: ancho, height: lado, overflow: 'hidden', backgroundColor: C.acera }}><View style={{ width: lado, height: lado, marginLeft: (ancho - lado) / 2 }}>
      <Svg width={ancho} height={lado} viewBox={`${(LADO - ancho / k) / 2} 0 ${ancho / k} ${LADO}`} style={{ position: 'absolute', left: (lado - ancho) / 2 }}><Manzanas /><Brazos e={e} /></Svg>
      {e.agente && <View style={{ position: 'absolute', left: 160 * k, top: 160 * k }}><Svg width={40 * k} height={40 * k} viewBox="0 0 40 40"><Circle cx="20" cy="20" r="19" fill="#fff" opacity="0.9" /><Path d="M20 20L31 33" stroke="#C4D82E" strokeWidth="5" strokeLinecap="round" /><Path d="M20 20L7 20" stroke="#C4D82E" strokeWidth="5" strokeLinecap="round" /><Rect x="11" y="15" width="18" height="11" rx="5" fill="#C4D82E" /><Path d="M12 19H28" stroke="#fff" strokeWidth="2" /><Circle cx="20" cy="19" r="6" fill="#1B2A44" /><Path d="M14 22.500a6.500 4 0 0 0 12 0" fill="#0E1728" /></Svg></View>}
      {e.autos.map((v, i) => {
        const r = rutas[i], [, h] = TALLA[v.k], pasos = r.map((_, j) => j / (r.length - 1)), x = avance[i];
        const giro = (['S', 'O', 'N', 'E'].indexOf(v.a) - ['S', 'O', 'N', 'E'].indexOf(v.de) + 4) % 4, pide = v.k === 'peaton' || v.k === 'bici' || e.glorieta ? undefined : giro === 1 ? 'izq' : giro === 3 ? 'der' : undefined;
        const pasa = orden.indexOf(v.id), errado = estado === 'mal' && toque === v.id, bueno = numera ? pasa === 0 : estado !== 'espera' && orden[0] === v.id, dentro = Math.max(h, 46) * k, atras = enBrazo(v.de, 0, 60), sx = (atras.x - enBrazo(v.de, 0, 0).x) * k, sy = (atras.y - enBrazo(v.de, 0, 0).y) * k;
        // La zona que se toca llega solo hasta la mitad del camino al vecino: tocar uno nunca marca al de al lado.
        const m = dentro / 2 + 10, z = { l: m, r: m, t: m, b: m };
        rutas.forEach((o, j) => { if (j === i) return; const dx = (o[0].x - r[0].x) * k, dy = (o[0].y - r[0].y) * k; const [l, d] = Math.abs(dx) >= Math.abs(dy) ? [dx < 0 ? 'l' : 'r', Math.abs(dx)] as const : [dy < 0 ? 't' : 'b', Math.abs(dy)] as const; z[l] = Math.min(z[l], d / 2); });
        // Si hay alguien pegado, la letra de la bici, la moto o el peatón se corre hacia el otro lado para que no se encimen.
        const cerca = v.k === 'bici' || v.k === 'moto' || v.k === 'peaton' ? rutas.filter((_, j) => j !== i).map((o) => [r[0].x - o[0].x, r[0].y - o[0].y]).find(([a, b]) => Math.hypot(a, b) < 46) : undefined, lejos = cerca && Math.hypot(cerca[0], cerca[1]);
        const elegido = estado === 'espera' && toque === v.id, quieto = v.k === 'peaton' ? 0 : 1;
        return (
          <Animated.View key={v.id} pointerEvents="box-none" style={{ position: 'absolute', left: -dentro / 2, top: -dentro / 2, width: dentro, height: dentro, alignItems: 'center', justifyContent: 'center', opacity: vuelve, zIndex: v.k === 'peaton' ? 3 : 2, transform: [{ translateX: x.interpolate({ inputRange: pasos, outputRange: r.map((p) => p.x * k) }) }, { translateY: x.interpolate({ inputRange: pasos, outputRange: r.map((p) => p.y * k) }) }, { translateX: entra.interpolate({ inputRange: [0, 1], outputRange: [sx * quieto, 0] }) }, { translateY: entra.interpolate({ inputRange: [0, 1], outputRange: [sy * quieto, 0] }) }] }}>
            <View pointerEvents="none" style={{ width: dentro, height: dentro, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={{ transform: [{ rotate: x.interpolate({ inputRange: pasos, outputRange: r.map((p) => `${p.g}deg`) }) }] }}><Vehiculo k={v.k} color={v.color ?? (v.k === 'bus' ? PINTURA.A : PINTURA[v.id])} escala={k} pide={pide} prende={prende} sirena={v.k === 'ambulancia'} /></Animated.View>
              <View style={{ position: 'absolute', ...(cerca && lejos ? { left: dentro / 2 - 11.5 + (cerca[0] / lejos) * (12 * k + 13), top: dentro / 2 - 11.5 + (cerca[1] / lejos) * (12 * k + 13) } : numera || v.k === 'peaton' || v.k === 'bici' || v.k === 'moto' ? { left: dentro / 2 - 11 * k - 23 } : {}), width: 23, height: 23, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: errado ? C.rojo : bueno ? C.verde : elegido ? C.tinta : '#fff', borderWidth: 1.5, transform: [{ scale: llama && prende ? 1.22 : 1 }], borderColor: errado || bueno || elegido ? '#fff' : C.tinta }}><Text allowFontScaling={false} style={{ fontFamily: F.g, fontSize: 13, lineHeight: 17, color: errado || bueno || elegido ? '#fff' : C.tinta }}>{numera ? pasa + 1 : v.id}</Text></View>
            </View>
            <Pressable testID={`auto-${v.id}`} accessibilityRole="button" accessibilityLabel={v.id} disabled={estado !== 'espera'} onPress={() => alTocar(v.id)} style={{ position: 'absolute', left: dentro / 2 - z.l, top: dentro / 2 - z.t, width: z.l + z.r, height: z.t + z.b }} />
          </Animated.View>
        );
      })}
      {e.postes?.map((p) => { const q = enBrazo(p.b, 254, 284), s = 50 * k, sem = p.s !== 'alto' && p.s !== 'ceda'; return <View key={p.b} pointerEvents="none" style={{ position: 'absolute', left: q.x * k - s / 2, top: q.y * k - s / 2, zIndex: 4 }}>{sem ? <Semaforo s={s} cual={p.s.startsWith('rojo') ? 0 : p.s === 'verde' ? 2 : 1} apagado={p.s.endsWith('Int') && !prende} /> : <Senal id={p.s} s={s * 0.86} />}</View>; })}
      {(['NS', 'EO'] as const).map((x) => e.nombres?.[x] && <View key={x} pointerEvents="none" style={{ position: 'absolute', zIndex: 5, ...LETRERO(x, corta), transform: x === 'NS' ? [{ translateX: '-50%' }] : [{ translateY: '-50%' }], backgroundColor: C.verde, borderRadius: 4, padding: 2 }}><View style={{ borderWidth: 1, borderColor: '#fff', borderRadius: 3, paddingHorizontal: 6, paddingTop: 3, paddingBottom: 1 }}><Text allowFontScaling={false} style={{ fontFamily: F.g, fontSize: 11.5, lineHeight: 15, color: '#fff' }}>{e.nombres[x]![numera ? 'es' : idioma]}</Text></View></View>)}
    </View></View>
  );
}
