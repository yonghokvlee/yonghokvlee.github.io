import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import { inventar, tiempo } from '../horapico.ts';
import { azar } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { fuente, tx } from '../textos.ts';
import { PINTURA, Vehiculo } from '../ui/Autos.tsx';
import { Boton, Icono, Tx } from '../ui/Base.tsx';
import { CruceVivo } from '../ui/Cruce.tsx';
const VIDAS = 3;
/** Un cruce tras otro, cada vez con menos tiempo. Con tres choques se acaba. */
export function HoraPico({ e, w, h, prende, cambiar, alSalir }: { e: Estado; w: number; h: number; prende: boolean; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [juego, setJuego] = useState(1);
  const r = useMemo(() => azar(Date.now() + juego), [juego]), [x, setX] = useState(() => inventar(0, r)), [n, setN] = useState(0), [bien, setBien] = useState(0), [vidas, setVidas] = useState(VIDAS), [dijo, setDijo] = useState<string | null>(null), [antes, setAntes] = useState(e.pico);
  const queda = useRef(new Animated.Value(1)).current, reloj = useRef<ReturnType<typeof setTimeout>>(undefined), fin = vidas <= 0 && dijo === null, ok = dijo === x.orden[0];
  const decir = useCallback((d: string) => {
    clearTimeout(reloj.current); queda.stopAnimation(); setDijo(d);
    if (d === x.orden[0]) { sonar('bien'); setBien((b) => b + 1); } else { sonar('mal'); setVidas((v) => v - 1); }
  }, [x, queda]);
  useEffect(() => {
    if (dijo !== null || fin) return;
    queda.setValue(1); Animated.timing(queda, { toValue: 0, duration: tiempo(n) * 1000, easing: Easing.linear, useNativeDriver: NATIVO }).start();
    reloj.current = setTimeout(() => decir('tarde'), tiempo(n) * 1000); return () => clearTimeout(reloj.current);
  }, [n, juego, dijo, fin, decir, queda]);
  const sigue = useCallback(() => { setDijo(null); if (vidas <= 0) { sonar('fin'); cambiar((y) => ({ ...y, pico: Math.max(y.pico, bien) })); return; } setX((y) => inventar(n + 1, r, y.tipo)); setN(n + 1); }, [vidas, bien, n, r, cambiar]);
  // Si acertaste, el cruce se despeja y viene el siguiente sin tocar nada.
  useEffect(() => { if (!ok) return; const id = setTimeout(sigue, 950 * x.orden.length + 250); return () => clearTimeout(id); }, [ok, sigue, x]);
  const salir = () => { cambiar((y) => ({ ...y, pico: Math.max(y.pico, bien) })); alSalir(); };
  const lado = Math.min(w, h - 240);
  return (
    <View style={{ flex: 1, backgroundColor: C.asfalto }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><Pressable testID="salir" accessibilityRole="button" accessibilityLabel="×" onPress={salir} style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}><Icono n="x" s={26} c="#fff" /></Pressable><Tx t={18} p="g" c="#fff" style={{ flex: 1, paddingTop: 2 }}>{t('pico')}</Tx>
        <View accessibilityLabel={`${vidas}`} style={{ flexDirection: 'row', gap: 7, paddingRight: 18 }}>{Array.from({ length: VIDAS }, (_, k) => <View key={k} style={{ opacity: k < vidas ? 1 : 0.22 }}><Vehiculo k="carro" color={k < vidas ? PINTURA.A : '#8A9490'} escala={0.62} /></View>)}</View></View>
      {fin ? <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
        <Tx t={22} p="g" c="#fff" centro>{bien > antes ? t('nuevoRecord') : t('pico')}</Tx><Tx testID="pico-fin" t={130} p="g" c={C.pintura} centro style={{ lineHeight: 140 }}>{bien}</Tx><Tx t={18} c="#D7DDD9" centro style={{ marginBottom: 34 }}>{`${t('cruces')}. ${t('record', { n: Math.max(antes, bien) })}`}</Tx>
        <Boton id="jugar-otra" t={t('jugarOtra')} alTocar={() => { setAntes(Math.max(antes, bien)); setBien(0); setVidas(VIDAS); setN(0); setX(inventar(0, r)); setJuego(juego + 1); }} /><Pressable testID="listo" onPress={salir} style={{ minHeight: 54, justifyContent: 'center' }}><Tx t={17} p="m" c="#fff" centro>{t('listo')}</Tx></Pressable>
      </View> : <>
        <View style={{ height: 6, backgroundColor: '#2A2F31', overflow: 'hidden' }}><Animated.View style={{ width: w, height: 6, backgroundColor: C.pintura, transform: [{ translateX: queda.interpolate({ inputRange: [0, 1], outputRange: [-w, 0] }) }] }} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, height: 80, marginTop: Math.max(0, (h - lado - 330) / 2) }}><View style={{ flex: 1 }}><Tx t={21} p="g" c="#fff">{tx('es', 'gancho')}</Tx>{i !== 'es' && <Tx t={15} c="#C5CEC9">{t('gancho')}</Tx>}</View><Tx testID="pico-bien" t={46} p="g" c={C.pintura} style={{ lineHeight: 54, paddingTop: 4 }}>{bien}</Tx></View>
        <CruceVivo key={`${juego}-${n}`} e={x.escena} orden={x.orden} lado={lado} ancho={w} idioma={i} prende={prende} estado={dijo === null ? 'espera' : ok ? 'bien' : 'mal'} toque={dijo} alTocar={decir} />
        {dijo !== null && !ok && <View style={s.panel}><Tx t={21} p="g" c={C.rojo}>{dijo === 'tarde' ? t('tarde') : t('casi')}</Tx><Tx t={16.5}>{x.por[i]}</Tx><Tx t={13} c={C.gris} style={{ marginBottom: 12, marginTop: 3 }}>{fuente(i, x.a)}</Tx><Boton id="seguir" t={t('seguir')} alTocar={sigue} /></View>}
      </>}
    </View>
  );
}
const s = StyleSheet.create({ panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#fff', borderTopWidth: 5, borderTopColor: C.rojo, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 } });
