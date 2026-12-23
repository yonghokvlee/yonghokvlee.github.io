import { useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { Faja } from './Adornos';
import { Camioneta, Llanta, LLANTAS } from './Camioneta';
import { Chepe } from './Chepe';
import { pideCalma } from './quieto';
import { C, F } from './tema';
import { T } from './ui';

// La camioneta llega una vez por cada apertura de la app; al volver al inicio ya está parqueada.
let yaLlego = false;

/** La portada: la camioneta llega con Chepe colgado de la puerta y se para a esperarte. */
export function Paisaje({ ancho, alto, dice, contento, seVa, grande, color = C.rojo }: { ancho: number; alto: number; dice: string; contento?: boolean; seVa?: () => void; grande?: boolean; color?: string }) {
  // En la primera pantalla la camioneta es más grande que el teléfono: se ve la trompa, y Chepe de cerca.
  const bus = grande ? Math.min(ancho * 1.45, (alto - 120) / 0.4167, 760) : Math.min(ancho * 0.84, (alto - 72) / 0.4167, 460);
  const busAlto = bus * 0.4167, u = bus / 360, izq = grande ? ancho - bus * 1.02 : (ancho - bus) / 2 - bus * 0.03;
  const [llega] = useState(() => new Animated.Value(yaLlego || pideCalma() ? 1 : 0)), [va] = useState(() => new Animated.Value(0)), [grita] = useState(() => new Animated.Value(0)), [humo] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (pideCalma()) return;
    const saluda = Animated.sequence([1, 0, 1, 0, 1, 0].map((toValue) => Animated.timing(grita, { toValue, duration: 170, easing: Easing.inOut(Easing.quad), useNativeDriver: true })));
    const a = yaLlego ? saluda : Animated.parallel([Animated.timing(humo, { toValue: 1, duration: 4200, easing: Easing.out(Easing.quad), useNativeDriver: true }), Animated.sequence([Animated.timing(llega, { toValue: 1, duration: 1500, easing: Easing.out(Easing.cubic), useNativeDriver: true }), saluda])]);
    yaLlego = true; a.start();
    return () => a.stop();
  }, []);
  useEffect(() => {
    if (!seVa) return;
    if (pideCalma()) return seVa();
    Animated.timing(va, { toValue: 1, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => seVa());
  }, [!!seVa]);
  const corre = (n: number) => llega.interpolate({ inputRange: [0, 1], outputRange: [0, -n] });
  const x = Animated.add(llega.interpolate({ inputRange: [0, 1], outputRange: [-bus - izq, 0] }), va.interpolate({ inputRange: [0, 1], outputRange: [0, ancho] }));
  const gira = Animated.add(llega, va).interpolate({ inputRange: [0, 1, 2], outputRange: ['0deg', '900deg', '1500deg'] });
  const lado = bus * 0.31, W = ancho * 1.25, lejos = alto * 0.98, cerros = grande ? Math.min(2, (1.5 * alto) / ancho) : Math.min(1, alto / 215);
  return <View accessible={false} style={{ width: ancho, height: alto, overflow: 'hidden' }}>
    <Animated.View style={{ position: 'absolute', left: 0, bottom: 26, transform: [{ translateX: corre(W - ancho) }] }}>
      <Svg width={W} height={lejos} viewBox={`0 0 500 ${(500 * lejos) / W}`}><G transform={`translate(${160 - 160 * cerros} ${(500 * lejos) / W - 220 * cerros}) scale(${cerros})`}>
        <Circle cx={218} cy={62} r={30} fill={C.luz} />
        <Path d="M-10 220 C70 190 110 110 150 58 Q158 50 166 57 L176 54 Q214 122 250 150 C290 180 360 210 420 220 Z" fill={C.cerro} />
        <Path d="M190 220 C260 196 300 146 330 104 Q337 97 345 104 C376 148 430 200 520 220 Z" fill={C.loma} />
      </G></Svg>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={{ position: 'absolute', left: W * (0.3 + i * 0.022), bottom: (W * (166 * cerros + i * 13)) / 500, width: W * (0.034 + i * 0.012), height: W * (0.034 + i * 0.012), borderRadius: 99, backgroundColor: C.crema, opacity: humo.interpolate({ inputRange: [0, 0.2 + i * 0.2, 1], outputRange: [i ? 0.35 : 0.85, 0.95 - i * 0.2, 0.85 - i * 0.2] }), transform: [{ translateY: humo.interpolate({ inputRange: [0, 1], outputRange: [10 + i * 6, 0] }) }] }} />)}
    </Animated.View>
    <Animated.View style={{ position: 'absolute', left: 0, bottom: 26, transform: [{ translateX: corre(ancho * 0.6) }] }}>
      <Svg width={ancho * 1.6} height={alto * 0.26} viewBox="0 0 640 90" preserveAspectRatio="none"><Path d="M0 90 V52 Q60 22 120 46 Q180 70 250 38 Q330 6 400 44 Q470 74 540 40 Q600 18 640 44 V90 Z" fill={C.milpa} /></Svg>
    </Animated.View>
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 28, backgroundColor: C.vino }}><Faja alto={24} /></View>
    <Animated.View style={{ position: 'absolute', left: izq, bottom: 25, width: bus, height: busAlto, transform: [{ translateX: x }] }}>
      <Camioneta color={color} ancho={bus} sinLlantas />
      {LLANTAS.map((k) => <Animated.View key={k} style={{ position: 'absolute', left: (k - 22) * u, top: 104 * u, transform: [{ rotate: gira }] }}><Llanta lado={44 * u} /></Animated.View>)}
      <Animated.View style={{ position: 'absolute', left: 283 * u - lado / 2, top: 15 * u, transform: [{ translateY: grita.interpolate({ inputRange: [0, 1], outputRange: [0, -7 * u] }) }, { rotate: grita.interpolate({ inputRange: [0, 1], outputRange: ['5deg', '-4deg'] }) }] }}><Chepe cara={contento ? 'feliz' : 'grita'} lado={lado} /></Animated.View>
    </Animated.View>
    <Animated.View style={{ position: 'absolute', right: Math.max(12, izq - 8), bottom: 25 + busAlto + 6, alignItems: 'flex-end', opacity: Animated.subtract(llega.interpolate({ inputRange: [0, 0.96, 1], outputRange: [0, 0, 1] }), va) }}>
      <View style={{ backgroundColor: C.crema, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 }}><T testID="hoy-dice" style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 25 }}>{dice}</T></View>
      <Svg width={20} height={12} viewBox="0 0 20 12" style={{ marginRight: bus * 0.16, marginTop: -1 }}><Path d="M0 0 H20 L6 12 Z" fill={C.crema} /></Svg>
    </Animated.View>
  </View>;
}
