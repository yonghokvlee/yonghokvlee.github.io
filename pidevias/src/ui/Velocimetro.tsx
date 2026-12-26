import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Text as T } from 'react-native-svg';
import { C, F, NATIVO } from '../tema.ts';
const MIN = 0, MAX = 120, A0 = -135, A1 = 135, ang = (v: number) => A0 + ((v - MIN) / (MAX - MIN)) * (A1 - A0);
const pt = (v: number, r: number) => { const t = ((ang(v) - 90) * Math.PI) / 180; return [160 + r * Math.cos(t), 150 + r * Math.sin(t)]; };
const arco = (a: number, b: number, r: number) => { const [x, y] = pt(a, r), [u, v] = pt(b, r); return `M${x} ${y}A${r} ${r} 0 ${ang(b) - ang(a) > 180 ? 1 : 0} 1 ${u} ${v}`; };
/** Empieza en cero, como un carro parado. Se arrastra o se toca para poner la aguja. Al contestar, la aguja va al límite correcto. */
export function Velocimetro({ ancho, valor, alMover, correcto }: { ancho: number; valor: number; alMover: (v: number) => void; correcto: number | null }) {
  const k = ancho / 320, giro = useRef(new Animated.Value(ang(valor))).current, [dedo, setDedo] = useState(false), ve = correcto ?? valor;
  useEffect(() => { Animated.timing(giro, { toValue: ang(ve), duration: dedo ? 90 : correcto ? 700 : 260, delay: correcto ? 200 : 0, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [ve, dedo, correcto, giro]);
  const lee = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent, x = locationX / k - 160, y = locationY / k - 150; if (Math.hypot(x, y) < 16) return;
    const g = (Math.atan2(x, -y) * 180) / Math.PI; alMover(Math.max(10, Math.min(MAX, Math.round((MIN + ((g - A0) / (A1 - A0)) * (MAX - MIN)) / 10) * 10)));
  };
  const marcas = Array.from({ length: 13 }, (_, i) => i * 10);
  return (
    <View style={{ width: ancho, height: 292 * k, overflow: 'hidden' }}>
      <Svg width={ancho} height={292 * k} viewBox="0 0 320 292" style={{ position: 'absolute' }}>
        <Circle cx="160" cy="150" r="138" fill="#1D2427" /><Circle cx="160" cy="150" r="131" fill="none" stroke="#3A4448" strokeWidth="2" />
        <Path d={arco(MIN, MAX, 122)} stroke="#39454A" strokeWidth="8" fill="none" /><Path d={arco(MIN, Math.max(ve, 1), 122)} stroke={correcto ? '#35C27F' : C.ambar} strokeWidth="8" fill="none" />
        {marcas.map((v) => { const [a, b] = pt(v, 114), [c, d] = pt(v, 104), [x, y] = pt(v, 86), si = v === ve; return <React.Fragment key={v}><Line x1={a} y1={b} x2={c} y2={d} stroke="#fff" strokeWidth={si ? 4 : 2} /><T x={x} y={y + 6} fontSize={si ? 21 : 14.500} fontFamily={F.g} fontWeight="800" fill={si ? '#fff' : '#9DABA7'} textAnchor="middle">{v}</T></React.Fragment>; })}
        {marcas.slice(0, -1).map((v) => { const [a, b] = pt(v + 5, 114), [c, d] = pt(v + 5, 109); return <Line key={v} x1={a} y1={b} x2={c} y2={d} stroke="#7E8C88" strokeWidth="1.500" />; })}
        <T x="160" y="232" fontSize="15" fontFamily={F.m} fill="#9DABA7" textAnchor="middle">km/h</T>
      </Svg>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: (150 - 160) * k, width: ancho, height: ancho, transform: [{ rotate: giro.interpolate({ inputRange: [-180, 180], outputRange: ['-180deg', '180deg'] }) }] }}>
        <Svg width={ancho} height={ancho} viewBox="0 0 320 320"><Polygon points="156,172 164,172 161.500,94 158.500,94" fill={correcto ? '#35C27F' : C.ambar} /><Circle cx="160" cy="160" r="13" fill="#0F1416" stroke="#4A565A" strokeWidth="3" /></Svg>
      </Animated.View>
      <View testID="velocimetro" accessibilityRole="adjustable" accessibilityValue={{ min: MIN, max: MAX, now: valor }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => alMover(Math.max(10, Math.min(MAX, valor + (e.nativeEvent.actionName === 'increment' ? 10 : -10))))} onStartShouldSetResponder={() => correcto === null} onMoveShouldSetResponder={() => correcto === null} onResponderGrant={(e) => { setDedo(true); lee(e); }} onResponderMove={lee} onResponderRelease={() => setDedo(false)} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} />
    </View>
  );
}
