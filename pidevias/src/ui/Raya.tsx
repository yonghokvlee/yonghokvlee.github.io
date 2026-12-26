import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Raya as K } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { Vehiculo } from './Autos.tsx';
const AMARILLO = '#F2B51D';
/** Un pedazo de calle visto desde arriba con la marca de la que habla la pregunta. El carro rojo sos vos. */
export const Raya = memo(function Raya({ k, w, h }: { k: K; w: number; h: number }) {
  const medio = h / 2, cruce = k === 'alto' || k === 'cebra', x = w * 0.6, color = k.startsWith('amarilla') ? AMARILLO : C.pintura, dos = { doble: ['', ''], dobleD: ['30 24', '30 24'], mixta: ['30 24', ''], mixtaD: ['', '30 24'] }[k as string], cortada = k.endsWith('D'), e = Math.min(1.15, h / 118), franja = (h - 40) / 7;
  return (
    <View style={{ width: w, height: h, borderRadius: 10, overflow: 'hidden' }}>
      <Svg width={w} height={h}>
        <Defs><LinearGradient id="sombra" x1="0" x2="0" y1="0" y2="1"><Stop offset="0" stopColor="#000" stopOpacity="0.16" /><Stop offset="0.3" stopColor="#000" stopOpacity="0" /><Stop offset="0.7" stopColor="#000" stopOpacity="0" /><Stop offset="1" stopColor="#000" stopOpacity="0.16" /></LinearGradient></Defs>
        <Rect width={w} height={h} fill={C.acera} /><Rect y="12" width={w} height={h - 24} fill={C.asfalto} /><Rect y="12" width={w} height={h - 24} fill="url(#sombra)" />
        <Path d={`M0 18H${w}M0 ${h - 18}H${w}`} stroke={C.pintura} strokeWidth="2.500" />
        {k === 'alto' && <><Rect x={x + 30} y="0" width={w - x} height={h} fill={C.asfalto} /><Path d={`M0 ${medio}H${x}`} stroke={AMARILLO} strokeWidth="4" /><Rect x={x + 2} y={medio + 4} width="8" height={medio - 24} fill={C.pintura} /></>}
        {k === 'cebra' && <><Path d={`M0 ${medio}H${x - 8}M${x + 74} ${medio}H${w}`} stroke={AMARILLO} strokeWidth="4" />{Array.from({ length: 7 }, (_, i) => <Rect key={i} x={x} y={20 + i * franja + franja * 0.2} width="64" height={franja * 0.6} fill={C.pintura} />)}</>}
        {/* La línea de abajo es la del lado del carro rojo. */}
        {dos && dos.map((t, i) => <Path key={i} d={`M${t ? 6 : 0} ${medio + (i ? 5 : -5)}H${w}`} stroke={AMARILLO} strokeWidth="4" strokeDasharray={t || undefined} />)}
        {k === 'chevron' && <><Path d={`M0 ${medio}H${w}`} stroke={C.pintura} strokeWidth="3" strokeDasharray="30 24" />{[0.52, 0.68, 0.84].map((q) => <Path key={q} d={`M${w * q} ${medio + (medio - 14) / 2 - 11}l13 11l-13 11`} stroke={C.pintura} strokeWidth="6" fill="none" />)}</>}
        {!cruce && !dos && k !== 'chevron' && <Path d={`M${cortada ? 6 : 0} ${medio}H${w}`} stroke={color} strokeWidth="5" strokeDasharray={cortada ? '30 24' : undefined} />}
      </Svg>
      <View style={{ position: 'absolute', left: w * (cruce ? 0.34 : 0.3) - 40, top: medio + (medio - 14) / 2 - 40, width: 80, height: 80, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '90deg' }] }}><Vehiculo k="carro" color="#C8322B" escala={e} /></View>
    </View>
  );
});
