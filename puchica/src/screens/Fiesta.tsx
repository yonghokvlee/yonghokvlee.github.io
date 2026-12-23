import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import { useHayPremio, verPorPremio } from '../anuncios';
import { pedirAvisos } from '../avisos';
import { Papelitos } from '../Adornos';
import { Chepe } from '../Chepe';
import { DEPTOS } from '../data/deptos';
import { Postal } from '../Postal';
import { Calco } from '../Calco';
import type { Cambiar, Datos } from '../guardado';
import { tr } from '../idioma';
import { CALCOMANIAS } from '../logic/calcomanias';
import { TODAS } from '../logic/semana';
import { Tejido } from '../Gente';
import { sonar } from '../sonido';
import { C, F } from '../tema';
import { Boton, Pantalla, T, useAtras } from '../ui';

export type Festejo = 'racha' | 'redondo' | `calco-${string}` | `postal-${number}` | `semana-${string}`;

/** Todos los logros de la partida en una sola pantalla: el primero en grande y los demás en una línea. */
export function Fiesta({ cola, datos, cambiar, seguir }: { cola: Festejo[]; datos: Datos; cambiar: Cambiar; seguir: () => void }) {
  const [que, ...otros] = cola, hayRacha = cola.includes('racha');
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
  const calco = (l: Festejo) => CALCOMANIAS.find((k) => `calco-${k.id}` === l), c = calco(que);
  const dep = que.startsWith('postal-') ? DEPTOS[Number(que.slice(7))] : undefined;
  const tejido = que.startsWith('semana-') ? TODAS.find((f) => f.id === que.slice(7)) : undefined;
  // Chepe se ofrece a avisar los días que la racha importa, no todos.
  const [avisar, setAvisar] = useState(() => !datos.avisos && (hayRacha || que === 'redondo') && [1, 3, 7, 14, 30].includes(datos.racha)), [respuesta, setRespuesta] = useState('');
  const aceptar = async () => { if (await pedirAvisos()) { cambiar({ avisos: true }); return seguir(); } setAvisar(false); setRespuesta(tr('Los avisos están apagados en tu teléfono. Podés activarlos en los ajustes.')); };
  // La racha rota se recupera viendo un anuncio, si la persona quiere.
  const hay = useHayPremio(), rota = hayRacha && datos.racha === 1 && hay ? datos.rachaPerdida : 0;
  const recuperar = async () => { if (await verPorPremio()) { const r = datos.rachaPerdida + 1; cambiar({ racha: r, rachaMax: Math.max(r, datos.rachaMax), rachaPerdida: 0 }); sonar('cabal'); } };
  const dias = ((datos.racha - 1) % 7) + 1;
  const racha = datos.racha === 1 ? tr('Racha de 1 día') : tr('Racha de {n} días', { n: datos.racha });
  const [titulo, texto] = que === 'racha' ? [racha, tr('Jugá mañana y sigue creciendo.')]
    : que === 'redondo' ? [tr('¡Día redondo!'), tr('Chepe te guarda un lugar más en la parada, por si se te llena.')]
    : tejido ? [tr(tejido.nombre), tr('Ganaste el tejido de esta semana.')]
    : dep ? [dep.lugar, tr(dep.d)]
    : [tr(c?.nombre ?? ''), tr('¡Calcomanía nueva!')];
  return <View testID="fiesta" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}><Pantalla color={C.vino} centrado cielo={<Animated.View style={{ transform: [{ scale: x }] }}>{c ? <Calco id={c.id} lado={150} ganada /> : dep ? <Chepe cara="feliz" lado={150} /> : <Chepe cara="grita" lado={150} />}</Animated.View>} pie={avisar && !rota ? <><Boton texto={tr('Chepe, avisame mañana')} testID="avisar" onPress={aceptar} /><Boton tono="borde" texto={tr('Ahora no')} testID="seguir-fiesta" onPress={seguir} /></>
    : <><Boton texto={tr('Seguir')} testID="seguir-fiesta" onPress={seguir} />{rota ? <Boton tono="borde" texto={tr('Ver un anuncio y recuperar mis {n} días', { n: rota })} testID="recuperar" onPress={recuperar} /> : null}</>}>
    <Animated.View style={{ alignItems: 'center', transform: [{ scale: x }] }}>
      {dep ? <Postal i={DEPTOS.indexOf(dep)} /> : null}
      {tejido ? <Tejido figura={tejido} lado={150} /> : null}
      {que === 'racha' ? <><T style={{ fontFamily: F.grande, fontSize: 80, lineHeight: 108, color: C.sol }}>{datos.racha}</T>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>{[1, 2, 3, 4, 5, 6, 7].map((k) => <View key={k} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.sol, backgroundColor: k <= dias ? C.sol : 'transparent' }} />)}</View></> : null}
      <T testID="fiesta-titulo" style={{ fontFamily: F.fuerte, fontSize: 30, lineHeight: 42, color: C.sol, textAlign: 'center', marginTop: 10 }}>{titulo}</T>
      <T style={{ fontSize: 21, lineHeight: 29, color: C.blanco, textAlign: 'center', marginTop: 8 }}>{respuesta || texto}</T>
    </Animated.View>
    {otros.length ? <View style={{ marginTop: 26, gap: 10 }}>{otros.map((l) => { const k = calco(l); return <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: C.hondo }}>
      {k ? <Calco id={k.id} lado={48} ganada /> : <Chepe cara="feliz" lado={48} />}
      <View style={{ flex: 1 }}><T testID="fiesta-otro" style={{ color: C.sol, fontFamily: F.fuerte, fontSize: 20, lineHeight: 27 }}>{k ? tr(k.nombre) : l.startsWith('semana-') ? tr(TODAS.find((f) => f.id === l.slice(7))!.nombre) : racha}</T>{k ? <T style={{ color: C.blanco, fontSize: 17, lineHeight: 23 }}>{tr('¡Calcomanía nueva!')}</T> : null}</View>
    </View>; })}</View> : null}
  </Pantalla><Papelitos /></View>;
}
