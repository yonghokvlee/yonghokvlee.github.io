import React from 'react';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as T } from 'react-native-svg';
import { PICTO } from '../data/iconos.ts';
import { F } from '../tema.ts';
// Dibujos propios, hechos según las formas y colores que describe el Manual del Conductor (págs. 125 y 126).
const N = '#15181A', R = '#C4161C', A = '#FFC629', Z = '#1B62AE';
const Pic = ({ n, x, y, s, c = N, voltear }: { n: string; x: number; y: number; s: number; c?: string; voltear?: boolean }) => { const p = PICTO[n], k = s / p.v; return <G transform={`translate(${voltear ? x + s : x} ${y}) scale(${voltear ? -k : k} ${k})`}>{p.d.map((d, i) => <Path key={i} d={d} fill={c} fillRule="evenodd" />)}</G>; };
const Letra = ({ x = 50, y, t, s, c = N }: { x?: number; y: number; t: string; s: number; c?: string }) => <T x={x} y={y} fontSize={s} fontFamily={F.g} fontWeight="800" fill={c} textAnchor="middle">{t}</T>;
const V = ({ d, w = 9, c = N, fin = 'butt' as const }: { d: string; w?: number; c?: string; fin?: 'butt' | 'round' }) => <Path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinejoin="miter" strokeLinecap={fin} />;
const Punta = ({ x, y, g, s = 11, c = N }: { x: number; y: number; g: number; s?: number; c?: string }) => <Polygon transform={`translate(${x} ${y}) rotate(${g})`} points={`0,${-s} ${s * 0.95},${s * 0.55} ${-s * 0.95},${s * 0.55}`} fill={c} />;
/** Reglamentación: placa blanca vertical con círculo rojo. */
const Regla = ({ t, no, children }: { t: string[]; no?: boolean; children: React.ReactNode }) => (
  <>
    <Rect x="19" y="2" width="62" height="96" rx="8" fill="#fff" stroke="#B9BFBB" strokeWidth="1" />
    <Rect x="22" y="5" width="56" height="90" rx="6" fill="none" stroke={N} strokeWidth="1.6" />
    {children}
    <Circle cx="50" cy="35" r="22" fill="none" stroke={R} strokeWidth="5.5" />
    {no && <Line x1="34.5" y1="19.5" x2="65.5" y2="50.5" stroke={R} strokeWidth="5.5" />}
    {t.map((x, i) => <Letra key={x} y={(t.length > 1 ? 72 : 78) + i * 11} t={x} s={Math.min(9.6, 50 / (x.length * 0.645))} />)}
  </>
);
const Peligro = ({ children }: { children: React.ReactNode }) => (
  <>
    <Rect x="16" y="16" width="68" height="68" rx="6" transform="rotate(45 50 50)" fill={A} />
    <Rect x="19" y="19" width="62" height="62" rx="4" transform="rotate(45 50 50)" fill="none" stroke={N} strokeWidth="1.8" />
    {children}
  </>
);
const Info = ({ children }: { children: React.ReactNode }) => (
  <>
    <Rect x="10" y="10" width="80" height="80" rx="9" fill={Z} />
    <Rect x="13.5" y="13.5" width="73" height="73" rx="6" fill="none" stroke="#fff" strokeWidth="1.8" />
    {children}
  </>
);
const inf = (n: string) => <Info><Pic n={n} x={25} y={25} s={50} c="#fff" /></Info>;
const DIBUJO: Record<string, () => React.ReactNode> = {
  alto: () => { const p = (r: number) => Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) * Math.PI) / 4; return `${50 + r * Math.cos(t)},${50 + r * Math.sin(t)}`; }).join(' '); return <><Polygon points={p(48)} fill={R} /><Polygon points={p(44.5)} fill="none" stroke="#fff" strokeWidth="2" /><Letra y={60} t="ALTO" s={28} c="#fff" /></>; },
  ceda: () => <><Path d="M7 12 H93 Q98 12 95.5 17 L53.5 89 Q50 94 46.5 89 L4.500 17 Q2 12 7 12Z" fill={R} /><Path d="M17 20 H83 L50 77Z" fill="#fff" /><Letra y={36} t="CEDA" s={14} /><Letra y={46} t="EL" s={8.5} /><Letra y={56} t="PASO" s={8.5} /></>,
  noEstacionar: () => <Regla t={['NO', 'ESTACIONAR']} no><Letra y={46} t="E" s={32} /></Regla>,
  horario: () => <Regla t={['9 A.M. A', '7 P.M.']}><Letra y={46} t="E" s={32} /></Regla>,
  silencio: () => <Regla t={['SILENCIO']} no><Path d="M35 31h9l14-7v22l-14-7h-9zM60 31h6v8h-6z" fill={N} /></Regla>,
  velMax: () => <Regla t={['VELOCIDAD', 'MÁXIMA']}><Letra y={39} t="35" s={21} /><Letra y={48} t="KPH" s={8} /></Regla>,
  pesoMax: () => <Regla t={['PESO', 'MÁXIMO']}><Letra y={39} t="10" s={21} /><Letra y={48} t="TONS" s={8} /></Regla>,
  alturaMax: () => <Regla t={['ALTURA', 'MÁXIMA']}><Letra y={40} t="3 m" s={14} /><Punta x={50} y={23} g={180} s={5.5} /><Punta x={50} y={48} g={0} s={5.5} /></Regla>,
  anchoMax: () => <Regla t={['ANCHO', 'MÁXIMO']}><Letra y={37} t="3.8" s={13} /><Letra y={45} t="m" s={8} /><Punta x={35.5} y={34} g={90} s={5} /><Punta x={64.500} y={34} g={270} s={5} /></Regla>,
  noDerecha: () => <Regla t={['NO VIRAR A', 'LA DERECHA']} no><V d="M43 49V33H55" w={6} /><Punta x={58} y={33} g={90} s={8} /></Regla>,
  noIzquierda: () => <Regla t={['NO VIRAR A', 'LA IZQUIERDA']} no><V d="M57 49V33H45" w={6} /><Punta x={42} y={33} g={270} s={8} /></Regla>,
  noVuelta: () => <Regla t={['NO VUELTA', 'EN U']} no><V d="M58 49V32a7.500 7.500 0 0 0 -15 0V40" w={5.5} /><Punta x={43} y={43} g={180} s={7.5} /></Regla>,
  noAdelantar: () => <Regla t={['NO', 'ADELANTAR']} no><Pic n="carro" x={33} y={29} s={15} /><Pic n="carro" x={52} y={23} s={15} /></Regla>,
  noCamiones: () => <Regla t={['NO', 'CAMIONES']} no><Pic n="camion" x={36} y={21} s={28} /></Regla>,
  noVehiculos: () => <Regla t={['NO VEHÍCULOS', 'AUTOMOTORES']} no><Pic n="carro" x={37} y={22} s={26} /></Regla>,
  noCarretas: () => <Regla t={['NO', 'CARRETAS']} no><Path d="M34 31h6l3 6h22v3H41l-3-6h-4zM45 27h19v8H45z" fill={N} /><Circle cx="54" cy="42" r="5" fill="none" stroke={N} strokeWidth="2.2" /></Regla>,
  noCiclistas: () => <Regla t={['NO', 'CICLISTAS']} no><Pic n="bicicleta" x={36.5} y={21.5} s={27} /></Regla>,
  noPeatones: () => <Regla t={['NO', 'PEATONES']} no><Pic n="peaton" x={36.5} y={21} s={27} /></Regla>,
  unaVia: () => <><Rect x="2" y="30" width="96" height="40" rx="6" fill={N} /><Rect x="5" y="33" width="90" height="34" rx="4" fill="none" stroke="#fff" strokeWidth="1.6" /><Path d="M12 42H70V36L89 50L70 64V58H12Z" fill="#fff" /><Letra x={43} y={54.500} t="UNA VÍA" s={11.5} /></>,
  dobleVia: () => <><Rect x="2" y="30" width="96" height="40" rx="6" fill={N} /><Rect x="5" y="33" width="90" height="34" rx="4" fill="none" stroke="#fff" strokeWidth="1.6" /><Path d="M9 50L25 36V42H75V36L91 50L75 64V58H25V64Z" fill="#fff" /><Letra x={50} y={54} t="DOBLE VÍA" s={10} /></>,
  destino: () => <><Rect x="2" y="29" width="96" height="42" rx="6" fill="#00623A" /><Rect x="5" y="32" width="90" height="36" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" /><Letra x={38} y={55} t="ANTIGUA" s={12.5} c="#fff" /><V d="M68 50H82" w={4.5} c="#fff" /><Punta x={84} y={50} g={90} s={7} c="#fff" /></>,
  kilometro: () => <><Rect x="46.5" y="70" width="7" height="28" fill="#8E9892" /><Rect x="33" y="3" width="34" height="74" rx="3" fill="#fff" stroke={N} strokeWidth="2.4" /><Letra y={21} t="km" s={14} /><Letra y={39} t="2" s={18} /><Letra y={55} t="4" s={18} /><Letra y={71} t="0" s={18} /></>,
  estrecho: () => <Peligro><V d="M36 70V56L43 44V30M64 70V56L57 44V30" w={6.5} /></Peligro>,
  puente: () => <Peligro><V d="M35 30Q42 36 42 42V58Q42 64 35 70M65 30Q58 36 58 42V58Q58 64 65 70" w={6.5} /></Peligro>,
  trenBarrera: () => <Peligro><Path d="M29 42h42v5H29zM29 55h42v5H29zM33 37l3-4 3 4v28h-6zM43 37l3-4 3 4v28h-6zM53 37l3-4 3 4v28h-6zM63 37l3-4 3 4v28h-6z" fill={N} /></Peligro>,
  tren: () => <Peligro><Pic n="tren" x={33} y={30} s={34} /></Peligro>,
  alturaProx: () => <Peligro><Letra y={56} t="3.8 m" s={15.5} /><Punta x={50} y={33} g={180} s={8} /><Punta x={50} y={69} g={0} s={8} /></Peligro>,
  anchoProx: () => <Peligro><Letra y={54} t="2.5" s={16} /><Letra y={64} t="m" s={10} /><Punta x={27} y={50} g={90} s={7.5} /><Punta x={73} y={50} g={270} s={7.5} /></Peligro>,
  curvaCerrada: () => <Peligro><V d="M42 71V44H58" /><Punta x={63} y={44} g={90} /></Peligro>,
  curva: () => <Peligro><V d="M42 71V62C42 50 46 46 55 41" /><Punta x={59} y={38} g={58} /></Peligro>,
  curvas: () => <Peligro><V d="M50 74V68C50 62 60 62 60 55S42 50 42 43C42 37 50 38 50 33" w={8} /><Punta x={50} y={30} g={0} s={10} /></Peligro>,
  curvasPron: () => <Peligro><V d="M42 72V54H57V36" w={8.500} /><Punta x={57} y={33} g={0} s={10.5} /></Peligro>,
  ye: () => <Peligro><V d="M50 72V52M50 54L35 36M50 54L65 36" /></Peligro>,
  te: () => <Peligro><V d="M50 72V40M31 40H69" /></Peligro>,
  cruce: () => <Peligro><V d="M50 73V27M27 50H73" /></Peligro>,
  lateral: () => <Peligro><V d="M44 73V27M44 50H68" /></Peligro>,
  lateralInc: () => <Peligro><V d="M44 73V27M44 58L62 38" /></Peligro>,
  resbaloso: () => <Peligro><Path d="M37 44l3-10q1-3 4-3h12q3 0 4 3l3 10v10h-5v-3H42v3h-5zM43 35l-2 7h18l-2-7z" fill={N} fillRule="evenodd" /><V d="M42 57q-5 4 0 8t0 8M58 57q-5 4 0 8t0 8" w={3.2} /></Peligro>,
  pendiente: () => <Peligro><Path d="M29 40V66H72Z" fill={N} /><G transform="translate(52 40) rotate(31)"><Path d="M-13 3v-5h4l4-6h9l4 6h5v5z" fill={N} /><Circle cx="-7" cy="4" r="3.4" fill={N} stroke={A} strokeWidth="1.2" /><Circle cx="7" cy="4" r="3.4" fill={N} stroke={A} strokeWidth="1.2" /></G></Peligro>,
  derrumbes: () => <Peligro><Pic n="rocas" x={30} y={29} s={38} /></Peligro>,
  peatones: () => <Peligro><Pic n="peaton" x={31} y={29} s={39} /></Peligro>,
  escuela: () => <><Path d="M50 6L91 42V90Q91 94 87 94H13Q9 94 9 90V42Z" fill={A} /><Path d="M50 11L87 43.500V88Q87 90 85 90H15Q13 90 13 88V43.500Z" fill="none" stroke={N} strokeWidth="1.8" /><Pic n="peaton" x={18} y={42} s={38} /><Pic n="peaton" x={46} y={36} s={44} /></>,
  ninos: () => <Peligro><Pic n="pelota" x={31} y={28} s={38} /></Peligro>,
  ganado: () => <Peligro><Pic n="vaca" x={29} y={28} s={42} /></Peligro>,
  gasolinera: () => inf('gasolina'), restaurante: () => inf('restaurante'), telefono: () => inf('telefono'), aeropuerto: () => inf('avion'), turicentro: () => inf('nadar'), silla: () => inf('silla'), parada: () => inf('bus'),
  primeros: () => inf('cruz'),
  mecanico: () => <Info><Path transform="translate(50 50) rotate(45)" d="M-5 28a5 5 0 0 0 10 0V-6A13 13 0 0 0 9-28V-17a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4V-28A13 13 0 0 0-5-6z" fill="#fff" /></Info>,
  hospital: () => <Info><G transform="translate(50 50)">{[0, 60, 120].map((g) => <Rect key={g} x="-7" y="-27" width="14" height="54" rx="1.5" transform={`rotate(${g})`} fill="#fff" />)}<V d="M0 18V-18M4-12q-8 2-8 6t8 5q0 6-7 8" w={2.6} c={Z} /></G></Info>,
};
export const Senal = ({ id, s = 100 }: { id: string; s?: number }) => <Svg width={s} height={s} viewBox="0 0 100 100">{DIBUJO[id]?.()}</Svg>;
export const TIENE_DIBUJO = (id: string) => id in DIBUJO;

const luz = (cual: 0 | 1 | 2) => ['#E4252B', '#FFB21A', '#1FA45B'].map((c, i) => <Circle key={c} cx="50" cy={24 + i * 26} r="10.5" fill={i === cual ? c : '#3B4246'} />);
export const Semaforo = ({ cual, s = 100, apagado }: { cual: 0 | 1 | 2; s?: number; apagado?: boolean }) => <Svg width={s} height={s} viewBox="0 0 100 100"><Rect x="33" y="5" width="34" height="90" rx="9" fill="#1C2124" />{luz(apagado ? (9 as 0) : cual)}</Svg>;
/** Otros dibujos que acompañan una pregunta. */
export function Otro({ id, s = 160, prende }: { id: string; s?: number; prende: boolean }) {
  if (id.startsWith('sem')) return <Semaforo s={s} cual={id.includes('Rojo') ? 0 : id.includes('Verde') ? 2 : 1} apagado={id.endsWith('Int') && !prende} />;
  if (id === 'lineaRoja') return (
    <Svg width={s * 1.7} height={s} viewBox="0 0 170 100"><Rect width="170" height="100" rx="8" fill="#3E4447" /><Path d="M0 0H162Q170 0 170 8V30H0V8Q0 0 8 0Z" fill="#D3D4CD" /><Path d="M0 15H170M42 0V30M85 0V30M128 0V30" stroke="#BFC1B9" strokeWidth="1" /><Rect y="30" width="170" height="8" fill="#C4161C" /><Path d="M8 88H36M54 88H82M100 88H128M146 88H166" stroke="#F4F4EF" strokeWidth="3" /></Svg>
  );
  // El carro visto de atrás, con el brazo del piloto por la ventana.
  const piel = '#B9773F', linea = (d: string) => <Path d={d} stroke={piel} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" fill="none" />, flecha = (d: string) => <Path d={d} stroke="#14201B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  const brazo = id === 'brazoAbajo' ? <>{linea('M46 43H22V66')}<Circle cx="22" cy="71" r="6.500" fill={piel} /></>
    : id === 'brazoFreno' ? <>{linea('M46 43H17')}<Circle cx="13" cy="43" r="6.500" fill={piel} />{flecha('M13 31V18M8 23L13 18L18 23M13 55V68M8 63L13 68L18 63')}</>
      : id === 'brazoAtras' ? <>{linea('M46 43H19')}<Rect x="6" y="34" width="14" height="17" rx="5" fill={piel} /><Path d="M10 34V25M14.500 34V23M19 35V26" stroke={piel} strokeWidth="3.600" strokeLinecap="round" /></>
        : <>{linea('M46 43H22V20')}<Circle cx="22" cy="15" r="6.500" fill={piel} /></>;
  return (
    <Svg width={s * 1.3} height={s} viewBox="0 0 130 100"><Path d="M40 48L48 26Q50 21 56 21H92Q98 21 100 26L108 48V84H40Z" fill="#1B5FAA" /><Path d="M49 46L54 30Q55 28 58 28H90Q93 28 94 30L99 46Z" fill="#CFE0EE" /><Rect x="44" y="82" width="12" height="11" rx="3" fill="#15181A" /><Rect x="92" y="82" width="12" height="11" rx="3" fill="#15181A" /><Rect x="43" y="54" width="13" height="9" rx="2" fill="#E4252B" /><Rect x="92" y="54" width="13" height="9" rx="2" fill="#E4252B" /><Rect x="62" y="64" width="24" height="10" rx="1.500" fill="#fff" />{brazo}<Path d="M47 43H36" stroke="#F4F4EF" strokeWidth="9.500" /></Svg>
  );
}
