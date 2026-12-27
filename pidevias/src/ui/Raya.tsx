import { memo, useContext } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Raya as K } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { MIO, MiLicencia, Vehiculo } from './Autos.tsx';
const AMARILLO = '#F2B51D';
/** Un pedazo de calle visto desde arriba con la marca de la que habla la pregunta. El vehículo rojo sos vos: carro, moto, pickup o bus, según la licencia. */
export const Raya = memo(function Raya({ k, w, h, encima }: { /** el carro parado sobre la cebra, como dice la pregunta */ encima?: boolean; k: K; w: number; h: number }) {
  const mio = MIO[useContext(MiLicencia)], medio = h / 2, cruce = k === 'alto' || k === 'cebra' || k === 'cruce', x = w * 0.6, color = k.startsWith('amarilla') || k === 'rojo' || k === 'azul' ? AMARILLO : C.pintura, dos = { doble: ['', ''], dobleD: ['30 24', '30 24'], mixta: ['30 24', ''], mixtaD: ['', '30 24'] }[k as string], cortada = k.endsWith('D') || k === 'rojo' || k === 'azul' || k === 'flecha', e = Math.min(1.15, h / 118), /* en dibujos chicos la acera es más angosta, para que el carro quepa en su carril */ ac = h < 90 ? 6 : 12, orilla = ac + 6, franja = (h - 2 * orilla - 4) / 7, sep = h < 90 ? 3.5 : 5;
  return (
    <View style={{ width: w, height: h, borderRadius: 10, overflow: 'hidden' }}>
      <Svg width={w} height={h}>
        <Defs><LinearGradient id="sombra" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#000" stopOpacity="0.16" /><Stop offset="0.3" stopColor="#000" stopOpacity="0" /><Stop offset="0.7" stopColor="#000" stopOpacity="0" /><Stop offset="1" stopColor="#000" stopOpacity="0.16" /></LinearGradient></Defs>
        <Rect width={w} height={h} fill={C.acera} /><Rect y={ac} width={w} height={h - 2 * ac} fill={C.asfalto} /><Rect y={ac} width={w} height={h - 2 * ac} fill="url(#sombra)" />
        <Path d={`M0 ${orilla}H${w}M0 ${h - orilla}H${w}`} stroke={C.pintura} strokeWidth="2.500" />
        {k === 'alto' && <><Rect x={x + 30} y="0" width={w - x} height={h} fill={C.asfalto} /><Path d={`M0 ${medio}H${x}`} stroke={AMARILLO} strokeWidth="4" /><Rect x={x + 2} y={medio + 4} width="8" height={medio - orilla - 6} fill={C.pintura} /></>}
        {k === 'cebra' && <><Path d={`M0 ${medio}H${x - 8}M${x + 74} ${medio}H${w}`} stroke={AMARILLO} strokeWidth="4" />{Array.from({ length: 7 }, (_, i) => <Rect key={i} x={x} y={orilla + 2 + i * franja + franja * 0.2} width="64" height={franja * 0.6} fill={C.pintura} />)}</>}
        {k === 'rojo' && <Path d={`M0 ${h - ac / 2}H${w}`} stroke="#D3202A" strokeWidth={ac} />}
        {k === 'azul' && <Path d={`M${w * 0.52} ${medio + 7}V${h - orilla}H${w * 0.88}V${medio + 7}Z`} fill="#1B5FAA" stroke="#fff" strokeWidth="3" />}
        {k === 'cruce' && (() => { const a = x - 6, b = Math.min(w - 8, a + (h - 2 * ac)), y = ac, z = h - ac, n = 4, dx = (b - a) / n, dy = (z - y) / n; return <><Rect x={a} y="0" width={b - a} height={h} fill={C.asfalto} /><Path d={`M0 ${medio}H${a - 8}M${b + 6} ${medio}H${w}`} stroke={AMARILLO} strokeWidth="4" /><Path d={`M${a} ${y}H${b}V${z}H${a}Z${Array.from({ length: n - 1 }, (_, i) => i + 1).map((i) => `M${a + i * dx} ${y}L${a} ${y + i * dy}M${b} ${y + i * dy}L${a + i * dx} ${z}M${a + i * dx} ${y}L${b} ${z - i * dy}M${a} ${z - i * dy}L${a + i * dx} ${z}`).join('')}M${a} ${z}L${b} ${y}M${a} ${y}L${b} ${z}`} stroke={AMARILLO} strokeWidth="2.500" fill="none" /></>; })()}
        {k === 'flecha' && <Path d={`M${w * 0.55} ${medio + (medio - orilla) * 0.36}h${w * 0.14}q7 0 7 7v5m-8 -1l8 9l8 -9`} stroke={C.pintura} strokeWidth="5" fill="none" />}
        {/* La línea de abajo es la del lado del carro rojo. */}
        {dos && dos.map((t, i) => <Path key={i} d={`M${t ? 6 : 0} ${medio + (i ? sep : -sep)}H${w}`} stroke={AMARILLO} strokeWidth={h < 90 ? 3 : 4} strokeDasharray={t || undefined} />)}
        {k === 'chevron' && <><Path d={`M0 ${medio}H${w}`} stroke={C.pintura} strokeWidth="3" strokeDasharray="30 24" />{[0.52, 0.68, 0.84].map((q) => <Path key={q} d={`M${w * q} ${medio + (medio - 14) / 2 - 11}l13 11l-13 11`} stroke={C.pintura} strokeWidth="6" fill="none" />)}</>}
        {!cruce && !dos && k !== 'chevron' && <Path d={`M${cortada ? 6 : 0} ${medio}H${w}`} stroke={color} strokeWidth="5" strokeDasharray={cortada ? '30 24' : undefined} />}
      </Svg>
      <View style={{ position: 'absolute', left: (encima && k === 'cebra' ? x + 32 : w * (cruce ? 0.34 : 0.3)) - 40, top: medio + (dos ? sep + 2 : 2) / 2 + (medio - orilla) / 2 - 40, width: 80, height: 80, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '90deg' }] }}><Vehiculo k={mio.k} color={mio.color} escala={e * { carro: 1, moto: 1.4, pickup: 0.92, bus: 0.72 }[mio.k as string]!} /></View>
    </View>
  );
});
