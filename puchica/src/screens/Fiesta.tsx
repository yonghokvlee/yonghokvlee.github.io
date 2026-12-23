import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { useHayPremio, verPorPremio } from '../anuncios';
import { pedirAvisos } from '../avisos';
import { Chepe } from '../Chepe';
import { DEPTOS } from '../data/deptos';
import { Postal } from '../Postal';
import { Calco } from '../Calco';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { CALCOMANIAS } from '../logic/calcomanias';
import { KM_META, nivel, NIVELES } from '../logic/ruta';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, Pantalla, T, useAtras } from '../ui';

export type Festejo = 'racha' | 'ruta' | 'nivel' | 'redondo' | `calco-${string}` | `postal-${number}`;

/** Un logro por pantalla, entre partida y partida. Si algún día hay anuncios, este es el único lugar donde van. */
export function Fiesta({ que, datos, cambiar, seguir }: { que: Festejo; datos: Datos; cambiar: Cambiar; seguir: () => void }) {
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
  const dep = que.startsWith('postal-') ? DEPTOS[Number(que.slice(7))] : undefined;
  const [avisar, setAvisar] = useState(false), [respuesta, setRespuesta] = useState('');
  useEffect(() => { setAvisar((que === 'racha' || que === 'redondo') && !datos.avisos); }, []);
  // La racha rota se recupera viendo un anuncio, si la persona quiere.
  const hay = useHayPremio(), rota = que === 'racha' && datos.racha === 1 && hay ? datos.rachaPerdida : 0;
  const recuperar = async () => { if (await verPorPremio()) { const r = datos.rachaPerdida + 1; cambiar({ racha: r, rachaMax: Math.max(r, datos.rachaMax), rachaPerdida: 0 }); sonar('cabal'); } };
  const n = nivel(datos.km), dias = ((datos.racha - 1) % 7) + 1;
  const [titulo, texto] = que === 'racha' ? [datos.racha === 1 ? tr('Racha de 1 día') : tr('Racha de {n} días', { n: datos.racha }), tr('Jugá mañana y sigue creciendo. Si un día no podés, te guardamos el asiento.')]
    : que === 'ruta' ? [tr('¡Ruta de hoy cumplida!'), tr('{n} km en un día. Lo que juguen ahora es ganancia.', { n: KM_META })]
    : que === 'redondo' ? [tr('¡Día redondo!'), tr('Reto y carga, listos. Chepe te regala un cambio de bultos para tu próximo viaje en La Parrilla.')]
    : que === 'nivel' ? [tr(NIVELES[n].t), tr('¡Subiste al nivel {n}!', { n: n + 1 })]
    : dep ? [dep.lugar, tr(dep.d)]
    : [tr(c?.nombre ?? ''), tr('¡Calcomanía nueva!')];
  return <View testID="fiesta" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}><Pantalla color={C.letrero} centrado pie={<><Boton texto={tr('Seguir')} testID="seguir-fiesta" onPress={seguir} />{rota ? <Boton tono="borde" texto={tr('Ver un anuncio y recuperar mis {n} días', { n: rota })} testID="recuperar" onPress={recuperar} /> : avisar && !datos.avisos ? <Boton tono="borde" texto={tr('Chepe, avisame mañana')} testID="avisar" onPress={async () => {
    if (await pedirAvisos()) { cambiar({ avisos: true }); setRespuesta(tr('¡Hecho! Un aviso al día, y si no jugás en una semana me callo.')); } else setRespuesta(tr('El teléfono no dio permiso. Podés activarlo en los ajustes.'));
  }} /> : null}</>}>
    <Animated.View style={{ alignItems: 'center', transform: [{ scale: x }] }}>
      {c ? <Calco id={c.id} lado={170} ganada /> : null}
      {dep ? <Postal i={DEPTOS.indexOf(dep)} /> : null}
      {!c && !dep ? <Chepe cara="grita" lado={130} /> : null}
      {que === 'racha' ? <><T style={{ fontFamily: F.grande, fontSize: 80, lineHeight: 108, color: C.sol }}>{datos.racha}</T>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>{[1, 2, 3, 4, 5, 6, 7].map((k) => <View key={k} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 3, borderColor: C.sol, backgroundColor: k <= dias ? C.sol : 'transparent' }} />)}</View></> : null}
      {que === 'ruta' ? <T style={{ fontFamily: F.grande, fontSize: 72, lineHeight: 100, color: C.sol }}>{`${KM_META} km`}</T> : null}
      <T testID="fiesta-titulo" style={{ fontFamily: F.grande, fontSize: 30, lineHeight: 42, color: C.sol, textAlign: 'center', marginTop: 10 }}>{titulo}</T>
      <T style={{ fontSize: 21, lineHeight: 29, color: C.blanco, textAlign: 'center', marginTop: 8 }}>{respuesta || texto}</T>
    </Animated.View>
  </Pantalla></View>;
}
