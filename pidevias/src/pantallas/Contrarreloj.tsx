import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { senal, SENALES } from '../data/senales.ts';
import type { Estado } from '../guardado.ts';
import { azar, revolver } from '../motor.ts';
import { sonar } from '../sonido.ts';
import { C, NATIVO } from '../tema.ts';
import { tx } from '../textos.ts';
import { Boton, Icono, Tx } from '../ui/Base.tsx';
import { Senal } from '../ui/Senal.tsx';
const SEG = 45;
/** Las señales vienen por la calle hacia uno: hay que reconocerlas antes de que pasen. */
export function Contrarreloj({ e, w, h, cambiar, alSalir }: { e: Estado; w: number; h: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [juego, setJuego] = useState(1);
  const r = useMemo(() => azar(Date.now() + juego), [juego]), orden = useMemo(() => { const x = revolver(SENALES, r); return [...x, ...revolver(SENALES, r)].map((s) => ({ s, ops: revolver([s.id, revolver([...(s.parecida ?? []), ...SENALES.filter((y) => y.c === s.c && y.id !== s.id).map((y) => y.id)], r)[0]], r) })); }, [r]);
  const [n, setN] = useState(0), [bien, setBien] = useState(0), [queda, setQueda] = useState(SEG), [mal, setMal] = useState<string | null>(null), [antes] = useState(e.record), viene = useRef(new Animated.Value(0)).current, fin = queda <= 0;
  useEffect(() => { setN(0); setBien(0); setQueda(SEG); setMal(null); const hasta = Date.now() + SEG * 1000, id = setInterval(() => { const q = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setQueda(q); if (!q) clearInterval(id); }, 200); return () => clearInterval(id); }, [juego]);
  useEffect(() => { viene.setValue(0); Animated.timing(viene, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVO }).start(); }, [n, viene]);
  const guarda = useCallback(() => cambiar((x) => ({ ...x, record: Math.max(x.record, bien) })), [bien, cambiar]), hecho = useRef(0);
  useEffect(() => { if (fin && hecho.current !== juego) { hecho.current = juego; sonar('fin'); guarda(); } }, [fin, juego, guarda]);
  const x = orden[n % orden.length], toca = (id: string) => { if (fin || mal) return; if (id === x.s.id) { sonar('bien'); setBien(bien + 1); setN(n + 1); } else { sonar('mal'); setMal(id); setTimeout(() => { setMal(null); setN((k) => k + 1); }, 1100); } };
  const s = Math.min(230, h * 0.33);
  return (
    <View style={{ flex: 1, backgroundColor: C.asfalto }}>
      <View style={{ height: 54, flexDirection: 'row', alignItems: 'center' }}><Pressable testID="salir" accessibilityRole="button" accessibilityLabel="×" onPress={alSalir} style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center' }}><Icono n="x" s={26} c="#fff" /></Pressable><Tx t={18} p="g" c="#fff" style={{ flex: 1, paddingTop: 2 }}>{t('contra')}</Tx></View>
      {fin ? <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
        <Tx t={22} p="g" c="#fff" centro>{bien > antes ? t('nuevoRecord') : t('tiempo')}</Tx><Tx testID="contra-fin" t={130} p="g" c={C.pintura} centro style={{ lineHeight: 140 }}>{bien}</Tx><Tx t={18} c="#D7DDD9" centro style={{ marginBottom: 34 }}>{`${t('senalesBien')}. ${t('record', { n: Math.max(antes, e.record, bien) })}`}</Tx>
        <Boton id="jugar-otra" t={t('jugarOtra')} alTocar={() => setJuego(juego + 1)} /><Pressable testID="listo" onPress={alSalir} style={{ minHeight: 54, justifyContent: 'center' }}><Tx t={17} p="m" c="#fff" centro>{t('listo')}</Tx></Pressable>
      </View> : <>
        <View style={{ height: 5, backgroundColor: '#2A2F31' }}><View style={{ height: 5, width: `${(100 * queda) / SEG}%`, backgroundColor: queda <= 10 ? '#FF6A5E' : C.pintura }} /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: 14 }}><Tx testID="contra-bien" t={40} p="g" c={C.pintura}>{bien}</Tx><Tx t={40} p="g" c={queda <= 10 ? '#FF8A80' : '#98A39E'}>{queda}</Tx></View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><View style={{ position: 'absolute', width: 6, top: 0, bottom: 0, left: w * 0.5 - 3, opacity: 0.16, backgroundColor: '#fff' }} /><Animated.View style={{ opacity: viene, transform: [{ scale: viene.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }) }] }}><Senal id={x.s.id} s={s} /></Animated.View></View>
        <View style={{ padding: 20, gap: 11 }}>{x.ops.map((id, k) => { const ok = mal && id === x.s.id, no = mal === id; return <Pressable key={id} testID={`op-${k}`} accessibilityRole="button" onPress={() => toca(id)} style={({ pressed }) => ({ minHeight: 68, borderRadius: 10, backgroundColor: ok ? '#CDEEDB' : no ? '#FFC9C5' : '#fff', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 8, transform: [{ scale: pressed ? 0.98 : 1 }] })}><Tx t={18} p="m" centro>{senal(id).n.es}</Tx>{i !== 'es' && <Tx t={14.5} c={C.gris} centro>{senal(id).n[i]}</Tx>}</Pressable>; })}</View>
      </>}
    </View>
  );
}
