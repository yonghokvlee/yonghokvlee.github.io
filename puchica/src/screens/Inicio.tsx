import { useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Camioneta } from '../Camioneta';
import type { Datos } from '../guardado';
import { DEPTOS, POR_DEPTO, VIAJES } from '../data/deptos';
import { tr } from '../idioma';
import { diarioHecho, retoHecho } from '../logic/hoy';
import { numeroDe, POR_DIA, semanaDe } from '../logic/reto';
import { FIESTAS, figuraDe } from '../logic/semana';
import { Paisaje } from '../Paisaje';
import { sonar } from '../sonido';
import { C, F, RUTAS, type Ruta } from '../tema';
import { T } from '../ui';

export type Destino = Ruta | 'ayuda' | 'reto' | 'calcomanias' | 'idioma' | 'diario';

/** Una sola cosa grande para hoy; abajo, los cuatro juegos. Lo demás vive en “Más”. */
export function Inicio({ ir, datos }: { ir: (r: Destino) => void; datos: Datos }) {
  const hoy = numeroDe(new Date());
  const reto = retoHecho(datos, hoy), diario = diarioHecho(datos, hoy), figura = figuraDe(semanaDe(hoy));
  // La racha solo se enseña mientras sigue viva.
  const racha = hoy - datos.rachaUltimo <= 2 ? datos.racha : 0;
  const { width, height } = useWindowDimensions();
  const m = useSafeAreaInsets();
  const util = height - m.top - m.bottom, bajo = util < 700, caja = Math.min(width - 32, 460);
  // Lo que no ocupan el título, lo de hoy y los juegos es para el paisaje.
  const paisaje = Math.max(150, Math.min(util - (bajo ? 466 : 508), 380));
  const [sale, setSale] = useState<Ruta | null>(null), saliendo = useRef(false);
  const subir = (r: Ruta) => {
    if (saliendo.current) return;
    saliendo.current = true; sonar('bocina'); setSale(r);
  };
  const tareas = [
    { id: 'reto' as const, listo: reto, t: tr('Reto de hoy'), d: reto ? tr('{a} de {b}', { a: [...datos.retoRes].filter((c) => c === '1').length, b: POR_DIA }) : tr('5 preguntas') },
    { id: 'diario' as const, listo: diario, t: tr('Rompecabezas de hoy'), d: diario ? '★'.repeat(datos.diaEstrellas) : tr('2 minutos') },
  ];
  const toca = tareas.find((y) => !y.listo)?.id;

  return <View style={{ flex: 1, backgroundColor: C.vino }}>
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <View style={{ backgroundColor: C.sol, paddingTop: m.top + 4, alignItems: 'center' }}>
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 18, paddingRight: 8, minHeight: 48 }}>
          <T testID="racha-inicio" style={{ fontFamily: F.fuerte, fontSize: 19, lineHeight: 26 }}>{racha ? tr('Racha: {n}', { n: racha }) : ' '}</T>
          <Pressable accessibilityRole="button" accessibilityLabel={tr('Más')} testID="ayuda" onPress={() => { sonar('tic'); ir('ayuda'); }} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={28} height={28} viewBox="0 0 24 24"><Path d="M4 6 H20 M4 12 H20 M4 18 H20" stroke={C.tinta} strokeWidth={2.4} strokeLinecap="round" /></Svg>
          </Pressable>
        </View>
        <T accessibilityRole="header" style={{ fontFamily: F.grande, fontSize: bajo ? 42 : Math.min(58, width * 0.142), lineHeight: bajo ? 54 : Math.min(74, width * 0.18), color: C.vino, marginTop: bajo ? -48 : -6, marginBottom: bajo ? 0 : -12 }}>¡Púchica!</T>
        <Paisaje ancho={width} alto={paisaje} contento={!toca} dice={!toca ? tr('¡Día redondo! Mañana hay más.') : reto || diario ? tr('Te falta una.') : FIESTAS.includes(figura) ? `¡${tr(figura.nombre)}!` : tr('Subite, que ya nos vamos')} seVa={sale ? () => ir(sale) : undefined} />
      </View>
      <View style={{ flex: 1, width: caja, alignSelf: 'center', justifyContent: 'space-evenly', paddingBottom: m.bottom + 10, paddingTop: 8 }}>
        <View testID="hoy">
          {[...tareas].sort((a, b) => Number(b.id === toca) - Number(a.id === toca)).map((y) => {
            const grande = y.id === toca;
            return <Pressable key={y.id} testID={y.id} accessibilityRole="button" accessibilityLabel={`${y.t}. ${y.listo ? tr('Cumplido') : ''} ${y.d}`} onPress={() => { sonar('tic'); ir(y.id); }}
              style={({ pressed }) => ({ minHeight: grande ? 62 : 48, borderRadius: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: grande ? C.sol : 'transparent', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              {grande ? null : <Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M12 2 A10 10 0 1 0 12 22 A10 10 0 1 0 12 2 Z" fill={y.listo ? C.sol : 'none'} stroke={C.sol} strokeWidth={2} />{y.listo ? <Path d="M7 12.5 L10.5 16 L17 8.5" stroke={C.tinta} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}</Svg>}
              <T style={{ flex: 1, fontFamily: grande ? F.fuerte : F.medio, fontSize: grande ? 21 : 18, lineHeight: grande ? 29 : 25, color: grande ? C.tinta : C.blanco }}>{y.t}</T>
              <T style={{ fontFamily: F.medio, fontSize: 17, lineHeight: 23, color: grande ? C.tinta : C.blanco }}>{y.d}</T>
            </Pressable>;
          })}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: bajo ? 10 : 16 }}>
          {(Object.keys(RUTAS) as Ruta[]).map((r) => {
            const d = RUTAS[r];
            return <Pressable key={r} accessibilityRole="button" accessibilityLabel={`${tr(d.nombre)}. ${tr(d.lema)}`} testID={`ruta-${r}`} onPress={() => subir(r)} style={({ pressed }) => ({ width: (caja - 12) / 2, alignItems: 'center', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <Camioneta color={d.color} ancho={bajo ? 86 : 112} />
              <T style={{ fontFamily: F.fuerte, fontSize: 18, lineHeight: 24, textAlign: 'center', color: C.blanco, marginTop: 4 }}>{tr(d.nombre)}</T>
              <T style={{ fontSize: 16, lineHeight: 21, textAlign: 'center', color: C.crema }}>{r === 'trivia' && datos.vuelta > 0 ? DEPTOS[Math.floor((datos.vuelta % VIAJES) / POR_DEPTO)].n : r === 'subir' && datos.nivel > 0 ? tr('Nivel {n}', { n: datos.nivel + 1 }) : tr(d.lema)}</T>
            </Pressable>;
          })}
        </View>
      </View>
    </ScrollView>
  </View>;
}
