import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { Bloque, Idioma, Licencia } from '../data/tipos.ts';
import { cuantasSabe, faltanParaMeta, itemsDe, META, nivel, type Memoria, type Nivel } from '../motor.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { MIO, Vehiculo } from './Autos.tsx';
import { Tx } from './Base.tsx';
/** Con un promedio de 85 casi siempre se pasa de 75; con uno de 75 se pasaría la mitad de las veces. */
const CON_MARGEN = META + 10;
export const cuentas = (m: Memoria, lic: Licencia, hoy: number) => { const n = cuantasSabe(m, lic, hoy), de = itemsDe(lic).length, faltan = faltanParaMeta(m, lic, hoy, CON_MARGEN); return { n, de, faltan, linea: Math.min(faltan ? n + faltan : Math.min(n, faltanParaMeta({}, lic, hoy, CON_MARGEN)), de) }; };
/** El rótulo de carretera con cuántas van memorizadas, y la calle que falta para llegar a la nota. */
export function Marcador({ m, lic, hoy, idioma, w, prende, antes, cabeza, chico }: { m: Memoria; lic: Licencia; hoy: number; idioma: Idioma; w: number; prende: boolean; antes?: number; cabeza?: React.ReactNode; chico?: boolean }) {
  const { n, de, faltan, linea } = cuentas(m, lic, hoy), t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(idioma, k, v), mio = MIO[lic];
  const largo = w - 16 - 5 - 36, paso = (x: number) => 4 + (x / de) * (largo - 54), x = useRef(new Animated.Value(paso(antes ?? n))).current, letra = Math.min(chico ? 74 : 92, w * 0.23);
  useEffect(() => { Animated.timing(x, { toValue: paso(n), duration: 900, delay: 350, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [n, largo]);
  // El rótulo de la nota se corre para no salirse de la pantalla.
  const meta = paso(linea) + 48, anchoRotulo = 84, rotulo = Math.max(0, Math.min(largo - anchoRotulo, meta - anchoRotulo / 2));
  return (
    <View style={{ borderWidth: 2.5, borderColor: '#fff', borderRadius: 13, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 16, margin: 8 }}>
      {cabeza}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 2 }}>
        <Tx testID="memorizadas" t={letra} p="g" c="#fff" style={{ lineHeight: letra * 1.06, letterSpacing: -3 }}>{n}</Tx>
        <View style={{ marginLeft: 11, paddingBottom: letra * 0.13, flexShrink: 1 }}><Tx t={22} p="g" c="#fff" style={{ lineHeight: 26 }}>{t('deTotal', { n: de })}</Tx><Tx t={16} p="m" c="#CFE6DA" style={{ lineHeight: 20 }}>{t('memorizadas')}</Tx></View>
      </View>
      <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: de, now: n }} style={{ height: 74, marginTop: 4 }}>
        <View style={{ position: 'absolute', left: rotulo, top: 0, width: anchoRotulo, height: 27, borderRadius: 5, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Tx t={14.5} p="g" c={C.verde} maxFontSizeMultiplier={1.05} numberOfLines={1} style={{ lineHeight: 18, paddingTop: 2 }}>{t('puntos', { n: META })}</Tx></View>
        <Svg width={largo} height={74} style={{ position: 'absolute' }}>
          <Rect y="38" width={largo} height="36" rx="7" fill={C.asfaltoOsc} /><Path d={`M9 56H${largo - 9}`} stroke="rgba(255,255,255,.55)" strokeWidth="3" strokeDasharray="13 9" />
          <Path d={`M${meta} 27V74`} stroke="#fff" strokeWidth="4" />
        </Svg>
        <Animated.View style={{ position: 'absolute', left: 0, top: 38, width: 46, height: 36, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { rotate: '90deg' }] }}><Vehiculo k={mio.k} color={mio.color} escala={mio.k === 'bus' ? 0.53 : 0.8} prende={prende} pide={mio.k === 'moto' ? undefined : 'izq'} /></Animated.View>
      </View>
      <Tx testID="faltan" t={16.5} p="m" c="#fff" style={{ marginTop: 11, lineHeight: 22 }}>{faltan ? t('faltaLinea', { n: faltan }) : n >= de ? t('todas') : t('yaLinea')}</Tx>
    </View>
  );
}
export const TINTE: Record<Nivel, string> = { nueva: '#D3DCD6', casi: C.ambar, sabida: C.verde };
/** Cada cuadrito es una pregunta del tema. */
export const Celdas = memo(function Celdas({ m, lic, hoy, t, w }: { m: Memoria; lic: Licencia; hoy: number; t: Bloque; w: number }) {
  const orden = { sabida: 0, casi: 1, nueva: 2 }, x = itemsDe(lic, t).map((i) => nivel(m, i.id, hoy)).sort((a, b) => orden[a] - orden[b]), por = Math.floor((w + 4) / 17), lado = (w + 4) / por - 4, filas = Math.ceil(x.length / por);
  return <Svg width={w} height={filas * 15 - 4}>{x.map((n, i) => <Rect key={i} x={(i % por) * (lado + 4)} y={Math.floor(i / por) * 15} width={lado} height="11" rx="2.500" fill={TINTE[n]} />)}</Svg>;
});
