import * as Sharing from 'expo-sharing';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, type ScrollViewInstance, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { Camioneta } from '../Camioneta';
import { PREGUNTAS } from '../data/trivia';
import type { Cambiar, Datos } from '../guardado';
import { sacar } from '../logic/mazo';
import { armar, titulo, type Turno } from '../logic/trivia';
import { Dice } from '../Chepe';
import { Avance } from '../Avance';
import { pregunta, tr } from '../idioma';
import { reservadas } from '../logic/reservadas';
import type { Juego } from '../logic/ruta';
import { sonar } from '../sonido';
import { C, F, RUTAS, TIENDA } from '../tema';
import { Boton, Pantalla, T } from '../ui';

const COLOR = RUTAS.trivia.color, TOTAL = 10, SEG = 20;

export function Trivia({ datos, cambiar, salir, terminada, festejar }: { datos: Datos; cambiar: Cambiar; salir: () => void; terminada: (j: Juego) => void; festejar: (luego: () => void) => void }) {
  const nueva = (): Turno[] => {
    // Las del reto de esta semana no salen aquí, para no arruinarlo.
    const reto = reservadas(), { cartas, vistos } = sacar(PREGUNTAS.map((p) => p.q).filter((q) => !reto.has(q)), datos.vistasTrivia, TOTAL);
    cambiar({ vistasTrivia: vistos });
    return cartas.map((q) => armar(pregunta(q)));
  };
  const [turnos, setTurnos] = useState<Turno[] | null>(null);
  const [i, setI] = useState(0);
  const [bien, setBien] = useState(0);
  const arrancar = () => { setTurnos(nueva()); setI(0); setBien(0); };

  useEffect(arrancar, []);
  if (!turnos) return <View style={{ flex: 1, backgroundColor: COLOR }} />;
  if (i >= TOTAL) return <Resultado datos={datos} bien={bien} otra={() => festejar(arrancar)} salir={() => festejar(salir)} />;
  return <Pregunta key={i} n={i} t={turnos[i]} salir={salir} seguir={(ok) => {
    const b = bien + (ok ? 1 : 0); setBien(b); setI(i + 1);
    if (i + 1 === TOTAL) { sonar('fin'); terminada('trivia'); if (b > datos.mejor) cambiar({ mejor: b }); }
  }} />;
}

export function Pregunta({ t, n, total = TOTAL, sinReloj, titulo, parte, seguidas = 0, dice, seguir, salir }: { t: Turno; n: number; total?: number; sinReloj?: boolean; titulo?: string; parte?: number; seguidas?: number; dice?: string; seguir: (ok: boolean) => void; salir: () => void }) {
  const [elegida, setElegida] = useState<number | null>(null); // -1: se acabó el tiempo
  const [s, setS] = useState(SEG);
  const hasta = useMemo(() => Date.now() + SEG * 1000, []);
  const elegir = (k: number) => { if (elegida !== null) return; setElegida(k); sonar(k === t.correcta ? 'cabal' : 'paso'); };
  const ref = useRef(elegir); ref.current = elegir;
  useEffect(() => {
    if (elegida !== null || sinReloj) return;
    const id = setInterval(() => { const q = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setS(q); if (q === 0) ref.current(-1); }, 200);
    return () => clearInterval(id);
  }, [elegida, hasta]);
  const ok = elegida === t.correcta;
  // En un teléfono chico la explicación queda debajo del botón: al salir, la pantalla baja sola hasta verla completa.
  const lista = useRef<ScrollViewInstance>(null);
  useEffect(() => { if (elegida === null) return; const id = setTimeout(() => lista.current?.scrollToEnd({ animated: true }), 80); return () => clearTimeout(id); }, [elegida]);
  return <Pantalla lista={lista} color={COLOR} titulo={titulo ?? tr('{a} de {b}', { a: n + 1, b: total })} parte={parte} salir={salir}
    pie={elegida === null ? dice ? <Boton tono="borde" texto={tr('Saltar')} testID="saltar" onPress={salir} /> : sinReloj ? <View style={{ minHeight: 58 }} /> : <View style={{ minHeight: 58, justifyContent: 'center' }}>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)' }}><View style={{ height: 10, borderRadius: 5, backgroundColor: C.sol, width: `${(s / SEG) * 100}%` }} /></View>
      <T style={{ color: C.blanco, textAlign: 'center', marginTop: 6 }}>{tr('{n} segundos', { n: s })}</T>
    </View> : <Boton texto={!sinReloj && n + 1 === total ? tr('Ver resultado') : tr('Siguiente')} testID="siguiente" onPress={() => seguir(ok)} />}>
    {dice && elegida === null ? <View style={{ marginTop: 8 }}><Dice cara="grita" texto={dice} /></View> : null}
    <T testID="pregunta" style={{ color: C.blanco, fontFamily: F.grande, fontSize: 24, lineHeight: 35, marginTop: 10, marginBottom: 18 }}>{t.q}</T>
    <View style={{ gap: 10 }}>{t.opciones.map((o, k) => {
      const buena = elegida !== null && k === t.correcta, mala = elegida === k && !ok;
      return <Pressable key={o} testID={`op-${k}`} accessibilityRole="button" accessibilityLabel={o} disabled={elegida !== null} onPress={() => elegir(k)}
        style={{ minHeight: 56, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, backgroundColor: buena ? C.sol : mala ? C.rojo : C.crema }}>
        <T style={{ flex: 1, fontFamily: F.medio, fontSize: 20, lineHeight: 27, color: mala ? C.blanco : C.tinta }}>{o}</T>
        {buena || mala ? <T style={{ fontFamily: F.fuerte, color: mala ? C.blanco : C.tinta }}>{buena ? tr('Cabal') : tr('Nel')}</T> : null}
      </Pressable>;
    })}</View>
    {elegida !== null ? <View style={{ marginTop: 16 }}><Dice testID="explica" cara={ok ? 'feliz' : 'ay'} texto={`${elegida === -1 ? tr('Se acabó el tiempo. ') : ok && seguidas >= 2 ? `${tr('¡{n} seguidas!', { n: seguidas + 1 })} ` : ''}${t.x}`} /></View> : null}
  </Pantalla>;
}

function Resultado({ datos, bien, otra, salir }: { datos: Datos; bien: number; otra: () => void; salir: () => void }) {
  const r = titulo(bien);
  const carta = useRef<React.ComponentRef<typeof View>>(null);
  const [aviso, setAviso] = useState('');
  const compartir = async () => {
    const texto = tr('Saqué {n} de 10 en “¿Qué tan chapín?”: {t}. ¿Y vos? Juego: ¡Púchica!', { n: bien, t: tr(r.t) }) + `\n${TIENDA}`;
    try {
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(carta, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: texto });
      } else if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(texto); setAviso(tr('Copiado. Pegalo en el grupo de la familia.'));
      } else await Share.share({ message: texto });
    } catch { setAviso(tr('No se pudo compartir. Probá con una captura de pantalla.')); }
  };
  return <Pantalla color={COLOR} titulo={tr('Tu resultado')} salir={salir} centrado
    pie={<><Boton texto={tr('Jugar otra vez')} testID="otra" onPress={otra} /><Boton tono="borde" texto={tr('Compartir')} testID="compartir" onPress={compartir} /></>}>
    <View ref={carta} collapsable={false} style={{ backgroundColor: C.sol, borderRadius: 22, padding: 20, alignItems: 'center' }}>
      <T style={{ fontFamily: F.medio, fontSize: 19 }}>{tr('¿Qué tan chapín?')}</T>
      <T testID="total" style={{ fontFamily: F.grande, fontSize: 58, lineHeight: 78, color: C.rojo }}>{tr('{a} de {b}', { a: bien, b: 10 })}</T>
      <T style={{ fontFamily: F.grande, fontSize: 25, lineHeight: 35, textAlign: 'center' }}>{tr(r.t)}</T>
      <T style={{ fontSize: 19, lineHeight: 26, textAlign: 'center', marginTop: 4, marginBottom: 12 }}>{tr(r.d)}</T>
      <Camioneta color={C.rojo} ancho={250} />
      <T style={{ fontFamily: F.grande, fontSize: 20, lineHeight: 28, marginTop: 8 }}>¡Púchica!</T>
    </View>
    {datos.mejor > bien ? <T style={{ color: C.blanco, fontSize: 19, textAlign: 'center', marginTop: 12 }}>{tr('Tu mejor resultado: {n} de 10', { n: datos.mejor })}</T> : null}
    {aviso ? <T style={{ color: C.blanco, textAlign: 'center', marginTop: 12 }}>{aviso}</T> : null}
    <Avance datos={datos} juego="trivia" />
  </Pantalla>;
}
