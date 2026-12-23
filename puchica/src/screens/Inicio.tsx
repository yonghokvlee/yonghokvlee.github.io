import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Camioneta } from '../Camioneta';
import type { Datos } from '../guardado';
import { Faja } from '../Adornos';
import { Chepe } from '../Chepe';
import { DEPTOS, POR_DEPTO, VIAJES } from '../data/deptos';
import { tr } from '../idioma';
import { retoHecho } from '../logic/hoy';
import { leerViaje } from '../logic/parrilla';
import { numeroDe, POR_DIA } from '../logic/reto';
import { sonar } from '../sonido';
import { C, F, RUTAS, type Ruta } from '../tema';
import { T } from '../ui';

export type Destino = Ruta | 'ayuda' | 'reto' | 'calcomanias' | 'idioma' | 'carga';

/** Una sola cosa grande para hoy; abajo, los cuatro juegos. Lo demás vive en “Más”. */
export function Inicio({ ir, datos }: { ir: (r: Destino) => void; datos: Datos }) {
  const hoy = numeroDe(new Date());
  const reto = retoHecho(datos, hoy), carga = datos.cargaDia === hoy && datos.cargaFin ? leerViaje(datos.carga) : null;
  // La racha solo se enseña mientras sigue viva.
  const racha = hoy - datos.rachaUltimo <= 2 ? datos.racha : 0;
  const { width, height } = useWindowDimensions();
  const m = useSafeAreaInsets();
  const bajo = height - m.top - m.bottom < 700, caja = Math.min(width - 32, 460);
  const ancho = Math.min((caja - 12) / 2, (height - m.top - m.bottom - 460) / 2 / 0.43);
  const [x] = useState(() => [0, 1, 2, 3].map(() => new Animated.Value(0)));
  const saliendo = useRef(false), quieto = useRef(false);
  useEffect(() => { let vivo = true; AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((r) => { if (vivo && r) quieto.current = true; }); return () => { vivo = false; }; }, []);

  const subir = (r: Ruta, i: number) => {
    if (saliendo.current) return;
    saliendo.current = true;
    sonar('bocina');
    if (quieto.current) return ir(r);
    Animated.timing(x[i], { toValue: width, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => ir(r));
  };
  const tareas = [
    { id: 'reto' as const, listo: reto, t: tr('Reto de hoy'), d: reto ? tr('{a} de {b}', { a: [...datos.retoRes].filter((c) => c === '1').length, b: POR_DIA }) : tr('5 preguntas') },
    { id: 'carga' as const, listo: !!carga, t: tr('Carga de hoy'), d: carga ? tr('{n} puntos', { n: carga.pts }) : tr('3 minutos') },
  ];
  const toca = tareas.find((y) => !y.listo)?.id;

  return <View style={{ flex: 1, backgroundColor: C.sol }}>
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: m.top + 6, alignItems: 'center' }}>
      <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 18, paddingRight: 8, minHeight: 48 }}>
        <T testID="racha-inicio" style={{ fontFamily: F.fuerte, fontSize: 19, lineHeight: 26 }}>{racha ? tr('Racha: {n}', { n: racha }) : ' '}</T>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('Más')} testID="ayuda" onPress={() => { sonar('tic'); ir('ayuda'); }} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M4 6 H20 M4 12 H20 M4 18 H20" stroke={C.tinta} strokeWidth={2.4} strokeLinecap="round" /></Svg>
        </Pressable>
      </View>
      <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: Math.min(54, width * 0.135), lineHeight: Math.min(70, width * 0.175), color: C.vino, marginTop: bajo ? -14 : -4 }}>¡Púchica!</T>

      <View testID="hoy" style={{ width: caja, backgroundColor: C.vino, borderRadius: 8, padding: 14, marginTop: bajo ? 4 : 14, gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Chepe cara={toca ? 'grita' : 'feliz'} lado={64} />
          <T testID="hoy-dice" style={{ flex: 1, color: C.blanco, fontFamily: F.fuerte, fontSize: 20, lineHeight: 27 }}>{!toca ? tr('¡Día redondo! Mañana hay más.') : reto || carga ? tr('Te falta una.') : tr('Subite, que ya nos vamos')}</T>
        </View>
        {[...tareas].sort((a, b) => Number(b.id === toca) - Number(a.id === toca)).map((y) => {
          const grande = y.id === toca;
          return <Pressable key={y.id} testID={y.id} accessibilityRole="button" accessibilityLabel={`${y.t}. ${y.listo ? tr('Cumplido') : ''} ${y.d}`} onPress={() => { sonar('tic'); ir(y.id); }}
            style={({ pressed }) => ({ minHeight: grande ? 62 : 46, borderRadius: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: grande ? C.sol : 'transparent', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
            {grande ? null : <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M12 2 A10 10 0 1 0 12 22 A10 10 0 1 0 12 2 Z" fill={y.listo ? C.sol : 'none'} stroke={C.sol} strokeWidth={2} />{y.listo ? <Path d="M7 12.5 L10.5 16 L17 8.5" stroke={C.tinta} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}</Svg>}
            <T style={{ flex: 1, fontFamily: grande ? F.fuerte : F.medio, fontSize: grande ? 21 : 18, lineHeight: grande ? 29 : 25, color: grande ? C.tinta : C.blanco }}>{y.t}</T>
            <T style={{ fontFamily: F.medio, fontSize: 17, lineHeight: 23, color: grande ? C.tinta : C.blanco }}>{y.d}</T>
          </Pressable>;
        })}
      </View>

      <View style={{ flex: 1, width: caja, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'center', rowGap: bajo ? 12 : 30, paddingTop: 12 }}>
        {(Object.keys(RUTAS) as Ruta[]).map((r, i) => {
          const d = RUTAS[r];
          return <Pressable key={r} accessibilityRole="button" accessibilityLabel={`${tr(d.nombre)}. ${tr(d.lema)}`} testID={`ruta-${r}`} onPress={() => subir(r, i)} style={{ width: (caja - 12) / 2, alignItems: 'center' }}>
            <Animated.View style={{ transform: [{ translateX: x[i] }] }}><Camioneta color={d.color} ancho={ancho} /></Animated.View>
            <T style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, textAlign: 'center' }}>{tr(d.nombre)}</T>
            <T style={{ fontSize: 16, lineHeight: 21, textAlign: 'center' }}>{r === 'trivia' ? DEPTOS[Math.floor((datos.vuelta % VIAJES) / POR_DEPTO)].n : tr(d.lema)}</T>
          </Pressable>;
        })}
      </View>
      <View style={{ alignSelf: 'stretch', marginTop: 14, paddingBottom: m.bottom, backgroundColor: C.vino }}><Faja /></View>
    </ScrollView>
  </View>;
}
