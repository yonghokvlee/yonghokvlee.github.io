import React, { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { TRAZO, type NombreIcono } from '../data/iconos.ts';
import { C, F } from '../tema.ts';
const PESO = { n: F.n, m: F.m, g: F.g }, GRUESO = { n: '400', m: '600', g: '800' } as const;
/** Overpass no trae letras coreanas: esos textos usan la letra del teléfono con su grosor. */
const coreano = (x: React.ReactNode): boolean => (Array.isArray(x) ? x.some(coreano) : typeof x === 'string' && /[\u3130-\uD7A3]/.test(x));
export const Tx = ({ t = 17, p = 'n', c = C.tinta, centro, style, children, ...r }: { t?: number; p?: 'n' | 'm' | 'g'; c?: string; centro?: boolean; style?: StyleProp<TextStyle>; children: React.ReactNode } & React.ComponentProps<typeof Text>) => (
  <Text maxFontSizeMultiplier={t > 28 ? 1 : 1.3} {...r} style={[coreano(children) ? { fontWeight: GRUESO[p] } : { fontFamily: PESO[p] }, { fontSize: t, lineHeight: Math.round(t * (t > 28 ? 1.12 : 1.36)), color: c, textAlign: centro ? 'center' : 'left' }, style]}>{children}</Text>
);
export const Icono = ({ n, s = 24, c = C.tinta, g = 2 }: { n: NombreIcono; s?: number; c?: string; g?: number }) => (
  <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={g} strokeLinecap="round" strokeLinejoin="round">{TRAZO[n].map((d, i) => <Path key={i} d={d} />)}</Svg>
);
/** El botón es un rótulo de carretera: verde con su filo blanco por dentro. */
export function Boton({ t, sub, alTocar, icono, tono = 'verde', id, grande }: { t: string; sub?: string; alTocar: () => void; icono?: NombreIcono; tono?: 'verde' | 'claro' | 'rojo'; id?: string; grande?: boolean }) {
  const claro = tono === 'claro', tinta = claro ? C.verde : '#fff';
  return (
    <Pressable testID={id} accessibilityRole="button" accessibilityLabel={t} onPress={alTocar} style={({ pressed }) => [e.boton, { backgroundColor: claro ? '#fff' : tono === 'rojo' ? C.rojo : C.verde, transform: [{ scale: pressed ? 0.975 : 1 }] }]}>
      <View style={[e.filo, { borderColor: claro ? C.verde : 'rgba(255,255,255,.92)', minHeight: grande ? 62 : 50, justifyContent: icono ? 'space-between' : 'center' }]}>
        <View style={{ flexShrink: 1 }}><Tx t={grande ? 23 : 18} p="g" c={tinta} centro={!icono} style={{ lineHeight: grande ? 28 : 23, paddingTop: 2 }}>{t}</Tx>{sub && <Tx t={14} p="m" c={tinta} style={{ opacity: 0.88 }}>{sub}</Tx>}</View>
        {icono && <Icono n={icono} s={grande ? 30 : 24} c={tinta} g={2.6} />}
      </View>
    </Pressable>
  );
}
export function Fila({ t, sub, der, icono, alTocar, id, ultima }: { t: string; sub?: string; der?: React.ReactNode; icono?: NombreIcono; alTocar?: () => void; id?: string; ultima?: boolean }) {
  return (
    <Pressable testID={id} accessibilityRole={alTocar ? 'button' : undefined} disabled={!alTocar} onPress={alTocar} style={({ pressed }) => [e.fila, !ultima && e.raya, pressed && { opacity: 0.55 }]}>
      {icono && <Icono n={icono} s={25} c={C.verde} />}
      <View style={{ flex: 1 }}><Tx t={17} p="m">{t}</Tx>{sub && <Tx t={14.5} c={C.gris}>{sub}</Tx>}</View>
      {der ?? (alTocar && <Icono n="chevron-right" s={20} c="#94A09A" />)}
    </Pressable>
  );
}
/** Cómo volver al inicio desde cualquier pantalla. Lo da App. */
export const AlInicio = createContext<{ ir: () => void; nombre: string }>({ ir: () => {}, nombre: '' });
/** La casita de las pantallas de juego. */
export const BotonCasa = ({ alTocar, c }: { alTocar: () => void; c?: string }) => <Pressable testID="salir" accessibilityRole="button" accessibilityLabel={useContext(AlInicio).nombre} onPress={alTocar} style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}><Icono n="home" s={26} c={c} /></Pressable>;
export const Barra = ({ t, alSalir }: { t: string; alSalir: () => void }) => { const casa = useContext(AlInicio); return (
  <View style={e.barra}><Pressable testID="atras" accessibilityRole="button" accessibilityLabel="←" onPress={alSalir} hitSlop={8} style={e.cuadro}><Icono n="arrow-left" s={26} /></Pressable><Tx t={t.length > 24 ? 17.5 : 21} p="g" style={{ paddingTop: 2, flex: 1 }} numberOfLines={1}>{t}</Tx><Pressable testID="a-inicio" accessibilityRole="button" accessibilityLabel={casa.nombre} onPress={casa.ir} hitSlop={6} style={e.cuadro}><Icono n="home" s={25} /></Pressable></View>
); };
/** Elección entre pocas opciones, en una sola fila. */
export function Elige<T extends string>({ v, ops, alElegir, id }: { v: T | null; ops: [T, string][]; alElegir: (v: T) => void; id: string }) {
  return <View style={e.elige}>{ops.map(([k, n]) => { const si = k === v; return <Pressable key={k} testID={`${id}-${k}`} accessibilityRole="radio" accessibilityState={{ checked: si }} onPress={() => alElegir(k)} style={[e.op, si && { backgroundColor: C.verde, borderColor: C.verde }]}><Tx t={15.5} p="m" c={si ? '#fff' : C.tinta} centro>{n}</Tx></Pressable>; })}</View>;
}
/** Pregunta antes de salir a medias. */
export const Dejar = ({ titulo, sub, seguir, salir, alSeguir, alSalir }: { titulo: string; sub: string; seguir: string; salir: string; alSeguir: () => void; alSalir: () => void }) => (
  <View style={e.tapa}><View style={e.hoja}><Tx t={22} p="g">{titulo}</Tx><Tx t={16} c={C.gris} style={{ marginBottom: 14 }}>{sub}</Tx><Boton id="quedarme" t={seguir} alTocar={alSeguir} /><Pressable testID="salir-si" accessibilityRole="button" onPress={alSalir} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.rojo} centro>{salir}</Tx></Pressable></View></View>
);
const e = StyleSheet.create({
  tapa: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,32,27,.55)', justifyContent: 'flex-end' }, hoja: { backgroundColor: '#fff', padding: 22, paddingBottom: 14 },
  boton: { borderRadius: 11, padding: 4 },
  filo: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 11 },
  raya: { borderBottomWidth: 1, borderBottomColor: C.linea },
  barra: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 56 },
  cuadro: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  elige: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  op: { flexGrow: 1, minHeight: 46, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, borderWidth: 1.5, borderColor: '#B9C4BD', alignItems: 'center', justifyContent: 'center' },
});
