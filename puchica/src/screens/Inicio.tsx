import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Camioneta } from '../Camioneta';
import type { Datos } from '../guardado';
import { Chepe } from '../Chepe';
import { DEPTOS, POR_DEPTO, VIAJES } from '../data/deptos';
import { Barra } from '../Avance';
import { tr } from '../idioma';
import { Calco } from '../Calco';
import { leerViaje } from '../logic/parrilla';
import { CALCOMANIAS, ganadas } from '../logic/calcomanias';
import { KM_META, nivel, NIVELES } from '../logic/ruta';
import { retoHecho } from '../logic/hoy';
import { numeroDe, POR_DIA } from '../logic/reto';
import { sonar } from '../sonido';
import { C, F, RUTAS, type Ruta } from '../tema';
import { T } from '../ui';

export type Destino = Ruta | 'ayuda' | 'reto' | 'calcomanias' | 'idioma' | 'carga';

export function Inicio({ ir, datos, cambiarSonido }: { ir: (r: Destino) => void; datos: Datos; cambiarSonido: () => void }) {
  const sonido = datos.sonido;
  const hoy = numeroDe(new Date());
  const hecho = retoHecho(datos, hoy);
  const carga = datos.cargaDia === hoy && datos.cargaFin ? leerViaje(datos.carga) : null;
  // La racha solo se enseña mientras sigue viva.
  const racha = hoy - datos.rachaUltimo <= 2 ? datos.racha : 0;
  const kmHoy = datos.kmDia === hoy ? datos.kmHoy : 0, nv = nivel(datos.km);
  const { width, height } = useWindowDimensions();
  const m = useSafeAreaInsets();
  const bajo = height - m.top - m.bottom < 720;
  const ancho = Math.max(214, Math.min(width - 28, 460, (height - m.top - m.bottom - (bajo ? 292 : 350)) / 4 / 0.43));
  const [x] = useState(() => [0, 1, 2, 3].map(() => new Animated.Value(0)));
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
        <Pressable accessibilityRole="button" accessibilityLabel={sonido ? tr('Quitar sonido') : tr('Poner sonido')} testID="sonido" onPress={cambiarSonido} style={ico}>
          <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M3 9 H7 L12 5 V19 L7 15 H3 Z" fill={C.tinta} />
            <Path d={sonido ? 'M15 9 Q17 12 15 15 M18 6.5 Q21.5 12 18 17.5' : 'M16 9 L22 15 M22 9 L16 15'} stroke={C.tinta} strokeWidth={2.2} fill="none" strokeLinecap="round" /></Svg>
        </Pressable>
        <View style={{ flexDirection: 'row' }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${tr('Calcomanías')}. ${tr('{a} de {b}', { a: ganadas(datos).length, b: CALCOMANIAS.length })}`} testID="calcomanias" onPress={() => { sonar('tic'); ir('calcomanias'); }} style={[ico, { width: 82, flexDirection: 'row', gap: 4 }]}>
          <Calco id="corona" lado={34} ganada /><T style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 }}>{`${ganadas(datos).length}/${CALCOMANIAS.length}`}</T>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Idioma / Language / 언어" testID="idioma" onPress={() => ir('idioma')} style={ico}>
          <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M12 3 Q7 7.5 7 12 T12 21 M12 3 Q17 7.5 17 12 T12 21 M3.5 9 H20.5 M3.5 15 H20.5" stroke={C.tinta} strokeWidth={1.9} fill="none" /></Svg>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={tr('Cómo se juega')} testID="ayuda" onPress={() => ir('ayuda')} style={ico}>
          <T style={{ fontFamily: F.grande, fontSize: 24, lineHeight: 32 }}>?</T>
        </Pressable></View>
      </View>
      <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: Math.min(54, width * 0.135), lineHeight: Math.min(70, width * 0.175), color: C.rojo, marginTop: -14 }}>¡Púchica!</T>
      {bajo ? null : <T style={{ fontFamily: F.medio, fontSize: 19, color: C.tinta }}>{tr('Subite, que ya nos vamos')}</T>}
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginTop: 8, width: '100%', maxWidth: 500 }}>
        <Placa testID="reto" listo={hecho} t={hecho ? tr('Reto cumplido') : tr('Reto de hoy')} d={hecho ? tr('{a} de {b}', { a: [...datos.retoRes].filter((c) => c === '1').length, b: POR_DIA }) : tr('5 preguntas')} onPress={() => { sonar('tic'); ir('reto'); }} />
        <Placa testID="carga" listo={!!carga} t={carga ? tr('Carga cumplida') : tr('Carga de hoy')} d={carga ? tr('{n} puntos', { n: carga.pts }) : tr('36 bultos')} onPress={() => { sonar('tic'); ir('carga'); }} />
      </View>
      <View testID="ruta-diaria" style={{ paddingHorizontal: 18, marginTop: 8, width: '100%', maxWidth: 500, gap: 3 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <T style={kmT}>{hecho && carga ? tr('¡Día redondo! Mañana hay más.') : kmHoy >= KM_META ? tr('¡Ruta de hoy cumplida!') : !kmHoy ? tr('Jugá para avanzar: {b} km hoy', { b: KM_META }) : tr('Ruta de hoy: {a} de {b} km', { a: kmHoy, b: KM_META })}</T><T testID="racha-inicio" style={{ ...kmT, fontFamily: F.fuerte }}>{racha ? tr('Racha: {n}', { n: racha }) : tr(NIVELES[nv].t)}</T>
        </View>
        <Barra parte={kmHoy / KM_META} fondo={C.crema} alto={8} />
      </View>
      <View style={{ flex: 1, justifyContent: 'space-evenly', gap: 10, paddingTop: 10 }}>
        {(Object.keys(RUTAS) as Ruta[]).map((r, i) => {
          const k = ancho / 360, d = RUTAS[r];
          return <Pressable key={r} accessibilityRole="button" accessibilityLabel={`${tr(d.nombre)}. ${tr(d.lema)}`} testID={`ruta-${r}`} onPress={() => subir(r, i)}>
            <Animated.View style={{ transform: [{ translateX: x[i] }] }}>
              {i === 0 ? <View style={{ position: 'absolute', left: 254 * k, top: 8 * k }}><Chepe cara="grita" lado={74 * k} /></View> : null}
              <Camioneta color={d.color} ancho={ancho} />
              <View style={{ position: 'absolute', left: 101 * k, width: 165 * k, top: 80 * k, height: 30 * k, justifyContent: 'center' }} testID="rotulo">
                <T numberOfLines={1} style={{ fontFamily: F.grande, fontSize: 15 * k, lineHeight: 26 * k, color: C.blanco, textAlign: 'center' }}>{tr(d.nombre)}</T>
              </View>
            </Animated.View>
            <T style={{ fontSize: 17, lineHeight: 21, textAlign: 'center' }}><T style={{ fontFamily: F.fuerte, fontSize: 17, lineHeight: 21 }}>{`${tr(d.nombre)}  `}</T>{r === 'trivia' ? tr('Siguiente: {d}', { d: DEPTOS[Math.floor((datos.vuelta % VIAJES) / POR_DEPTO)].n }) : tr(d.lema)}</T>
          </Pressable>;
        })}
      </View>
    </ScrollView>
  </View>;
}
function Placa({ t, d, onPress, testID, listo }: { listo: boolean; t: string; d: string; onPress: () => void; testID: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`${t}. ${d}`} testID={testID} onPress={onPress}
    style={({ pressed }) => ({ flex: 1, minHeight: 58, borderRadius: 12, backgroundColor: listo ? C.verde : C.letrero, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, paddingVertical: 6, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
    <T style={{ fontFamily: F.grande, fontSize: 16, lineHeight: 23, color: C.sol, textAlign: 'center' }}>{t}</T>
    <T style={{ fontFamily: F.medio, fontSize: 16, lineHeight: 21, color: C.blanco, textAlign: 'center' }}>{d}</T>
  </Pressable>;
}
const kmT = { fontFamily: F.medio, fontSize: 16, lineHeight: 21, color: C.tinta } as const;
const ico = { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' } as const;
