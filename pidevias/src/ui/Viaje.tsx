import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { miAuto, siguiente, tramo } from '../viaje.ts';
import { Vehiculo } from './Autos.tsx';
import { Tx } from './Base.tsx';
import { Postal } from './Postal.tsx';
/** El tramo hacia la próxima parada, con tu vehículo por donde vas. */
export function FranjaViaje({ e, antes, gano, w }: { e: Estado; antes: number; gano: number; w: number }) {
  const sig = siguiente(antes) ?? null, a = miAuto(e.auto), llego = !!sig && e.km >= sig.km, largo = w - 96 - 14 - 44;
  const x = useRef(new Animated.Value(tramo(antes) * largo)).current, meta = (llego ? 1 : tramo(e.km)) * largo;
  useEffect(() => { Animated.timing(x, { toValue: meta, duration: 900, delay: 350, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [meta, x]);
  if (!sig) return <Tx t={16} p="m" centro>{tx(e.idioma, 'viajeCompleto')}</Tx>;
  return (
    <View testID="franja" style={{ width: w }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ flex: 1 }}>
          <Tx t={16.5} p="g">{llego ? tx(e.idioma, 'llegaste', { p: sig.n }) : tx(e.idioma, 'faltanKm', { n: sig.km - e.km, p: sig.n })}</Tx>
          <View style={{ height: 34, borderRadius: 7, backgroundColor: C.asfalto, justifyContent: 'center', marginTop: 6 }}><View style={{ marginHorizontal: 10, height: 2, borderTopWidth: 2, borderColor: 'rgba(255,255,255,.6)', borderStyle: 'dashed' }} />
            <Animated.View style={{ position: 'absolute', left: 2, width: 42, height: 34, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { rotate: '90deg' }] }}><Vehiculo k={a.k} color={a.color} escala={a.k === 'bus' ? 0.5 : 0.74} /></Animated.View></View>
          {gano > 0 && <Tx testID="gano-km" t={14.5} p="m" c={C.verde} style={{ marginTop: 5 }}>{tx(e.idioma, 'masKm', { n: gano })}</Tx>}
        </View>
        <Postal id={sig.id} w={96} h={72} r={8} apagada={!llego} />
      </View>
    </View>
  );
}
