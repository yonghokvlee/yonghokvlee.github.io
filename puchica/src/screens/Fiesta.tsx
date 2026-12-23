import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { Calco } from '../Calco';
import type { Datos } from '../guardado';
import { tr } from '../idioma';
import { CALCOMANIAS } from '../logic/calcomanias';
import { KM_META, nivel, NIVELES } from '../logic/ruta';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, Pantalla, T, useAtras } from '../ui';

export type Festejo = 'racha' | 'ruta' | 'nivel' | `calco-${string}`;

/** Un logro por pantalla, entre partida y partida. Si algún día hay anuncios, este es el único lugar donde van. */
export function Fiesta({ que, datos, seguir }: { que: Festejo; datos: Datos; seguir: () => void }) {
  const [x] = useState(() => new Animated.Value(1));
  useAtras(true, seguir);
  useEffect(() => {
    sonar('cabal');
    AccessibilityInfo.isReduceMotionEnabled().catch(() => true).then((quieto) => {
      if (quieto) return;
      x.setValue(0.6);
      Animated.timing(x, { toValue: 1, duration: 420, easing: Easing.out(Easing.back(2)), useNativeDriver: true }).start();
    });
  }, [que]);
  const c = que.startsWith('calco-') ? CALCOMANIAS.find((k) => `calco-${k.id}` === que) : undefined;
  const n = nivel(datos.km), dias = ((datos.racha - 1) % 7) + 1;
  const [titulo, texto] = que === 'racha' ? [datos.racha === 1 ? tr('Racha de 1 día') : tr('Racha de {n} días', { n: datos.racha }), tr('Jugá mañana y sigue creciendo. Si un día no podés, te guardamos el asiento.')]
    : que === 'ruta' ? [tr('¡Ruta de hoy cumplida!'), tr('{n} km en un día. Lo que juguen ahora es ganancia.', { n: KM_META })]
    : que === 'nivel' ? [tr(NIVELES[n].t), tr('¡Subiste al nivel {n}!', { n: n + 1 })]
    : [tr(c?.nombre ?? ''), tr('¡Calcomanía nueva!')];
  return <View testID="fiesta" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}><Pantalla color={C.letrero} centrado pie={<Boton texto={tr('Seguir')} testID="seguir-fiesta" onPress={seguir} />}>
    <Animated.View style={{ alignItems: 'center', transform: [{ scale: x }] }}>
      {c ? <Calco id={c.id} lado={170} ganada /> : null}
      {que === 'racha' ? <><T style={{ fontFamily: F.grande, fontSize: 96, lineHeight: 130, color: C.sol }}>{datos.racha}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>{[1, 2, 3, 4, 5, 6, 7].map((k) => <View key={k} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: C.sol, backgroundColor: k <= dias ? C.sol : 'transparent' }} />)}</View></> : null}
      {que === 'ruta' ? <T style={{ fontFamily: F.grande, fontSize: 72, lineHeight: 100, color: C.sol }}>{`${KM_META} km`}</T> : null}
      <T testID="fiesta-titulo" style={{ fontFamily: F.grande, fontSize: 30, lineHeight: 42, color: C.sol, textAlign: 'center', marginTop: 10 }}>{titulo}</T>
      <T style={{ fontSize: 21, lineHeight: 29, color: C.blanco, textAlign: 'center', marginTop: 8 }}>{texto}</T>
    </Animated.View>
  </Pantalla></View>;
}
