import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Camioneta } from '../Camioneta';
import { sonar } from '../sonido';
import { C, F, RUTAS, type Ruta } from '../tema';
import { T } from '../ui';

export function Inicio({ ir, sonido, cambiarSonido }: { ir: (r: Ruta | 'ayuda') => void; sonido: boolean; cambiarSonido: () => void }) {
  const { width, height } = useWindowDimensions();
  const m = useSafeAreaInsets();
  const ancho = Math.min(width - 28, 460, (height - m.top - 215) / 3 / 0.46);
  const [x] = useState(() => [0, 1, 2].map(() => new Animated.Value(0)));
  const saliendo = useRef(false);
  const quieto = useRef(false);

  useEffect(() => {
    let vivo = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((r) => {
      if (!vivo || !r) return;
      quieto.current = true;
    });
    return () => { vivo = false; };
  }, []);

  const subir = (r: Ruta, i: number) => {
    if (saliendo.current) return;
    saliendo.current = true;
    sonar('bocina');
    if (quieto.current) return ir(r);
    Animated.timing(x[i], { toValue: width, duration: 380, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => ir(r));
  };

  return <View style={{ flex: 1, backgroundColor: C.sol }}>
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: m.top + 6, paddingBottom: m.bottom + 12, alignItems: 'center' }}>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={sonido ? 'Quitar sonido' : 'Poner sonido'} testID="sonido" onPress={cambiarSonido} style={ico}>
          <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M3 9 H7 L12 5 V19 L7 15 H3 Z" fill={C.tinta} />
            <Path d={sonido ? 'M15 9 Q17 12 15 15 M18 6.5 Q21.5 12 18 17.5' : 'M16 9 L22 15 M22 9 L16 15'} stroke={C.tinta} strokeWidth={2.2} fill="none" strokeLinecap="round" /></Svg>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Cómo se juega" testID="ayuda" onPress={() => ir('ayuda')} style={ico}>
          <T style={{ fontFamily: F.grande, fontSize: 24, lineHeight: 32 }}>?</T>
        </Pressable>
      </View>
      <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: Math.min(54, width * 0.135), lineHeight: Math.min(70, width * 0.175), color: C.rojo, marginTop: -14 }}>¡Púchica!</T>
      <T style={{ fontFamily: F.medio, fontSize: 19, color: C.tinta }}>Subite, que ya nos vamos</T>
      <View style={{ flex: 1, justifyContent: 'space-evenly', gap: 10, paddingTop: 10 }}>
        {(Object.keys(RUTAS) as Ruta[]).map((r, i) => {
          const k = ancho / 360, d = RUTAS[r];
          return <Pressable key={r} accessibilityRole="button" accessibilityLabel={`${d.nombre}. ${d.lema}`} testID={`ruta-${r}`} onPress={() => subir(r, i)}>
            <Animated.View style={{ transform: [{ translateX: x[i] }] }}>
              <Camioneta color={d.color} ancho={ancho} />
              <View style={{ position: 'absolute', left: 101 * k, width: 165 * k, top: 80 * k, height: 30 * k, justifyContent: 'center' }}>
                <T numberOfLines={1} style={{ fontFamily: F.grande, fontSize: 15 * k, lineHeight: 26 * k, color: C.blanco, textAlign: 'center' }}>{d.nombre}</T>
              </View>
            </Animated.View>
            <T style={{ fontFamily: F.medio, fontSize: 16, lineHeight: 20, textAlign: 'center', color: C.tinta }}>{d.lema}</T>
          </Pressable>;
        })}
      </View>
    </ScrollView>
  </View>;
}
const ico = { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' } as const;
