import { Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { Vehiculo } from '../ui/Autos.tsx';
import { Barra, Boton, Icono, Tx } from '../ui/Base.tsx';
import { Postal } from '../ui/Postal.tsx';
import { misAutos, PARADAS, siguiente, type Parada } from '../viaje.ts';
type Cambia = (f: (e: Estado) => Estado) => void;
/** Todas las paradas y el garaje. */
export function Viaje({ e, w, cambiar, alSalir, seguir }: { e: Estado; w: number; cambiar: Cambia; alSalir: () => void; seguir: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), sig = siguiente(e.km), autos = misAutos(e.km);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Barra t={t('viaje')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <Tx t={16} c={C.gris}>{t('viajeSub')}</Tx>
        <Tx t={19} p="g" style={{ marginTop: 18, marginBottom: 8 }}>{t('garaje')}</Tx>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>{autos.map((a) => { const si = a.id === e.auto; return (
          <Pressable key={a.id} testID={`auto-mio-${a.id}`} accessibilityRole="radio" accessibilityState={{ checked: si }} onPress={() => cambiar((x) => ({ ...x, auto: a.id }))} style={{ width: 104, paddingVertical: 10, borderRadius: 10, borderWidth: 2, borderColor: si ? C.verde : C.linea, backgroundColor: si ? C.verdeClaro : '#fff', alignItems: 'center', gap: 6 }}><View style={{ height: 70, justifyContent: 'center' }}><Vehiculo k={a.k} color={a.color} escala={a.k === 'bus' ? 0.8 : 1.25} /></View><Tx t={13.5} p="m" centro numberOfLines={2}>{a.n[i]}</Tx></Pressable>); })}</ScrollView>
        <Tx t={19} p="g" style={{ marginTop: 24, marginBottom: 4 }}>{t('paradas')}</Tx>
        {PARADAS.map((p) => { const ya = p.km <= e.km, es = p === sig; return (
          <View key={p.id} testID={`parada-${p.id}`} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: C.linea }}>
            <Postal id={p.id} w={112} h={72} r={8} apagada={!ya} />
            <View style={{ flex: 1 }}><Tx t={17} p="g">{p.n}</Tx><Tx t={14.5} c={ya ? C.tinta : C.gris}>{ya ? p.que[i] : es ? t('faltanSolo', { n: p.km - e.km }) : t('masAdelante')}</Tx></View>{ya && <Icono n="check" s={24} c={C.verde} g={3} />}
          </View>); })}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.linea }}><Boton id="seguir-viaje" t={t('seguirViaje')} icono="arrow-right" alTocar={seguir} /></View>
    </View>
  );
}
/** Al llegar a una parada: la postal y el vehículo nuevo. */
export function Llegada({ e, p, w, h, cambiar, alSeguir }: { e: Estado; p: Parada; w: number; h: number; cambiar: Cambia; alSeguir: () => void }) {
  const i = e.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}><Postal id={p.id} w={w} h={Math.min(w * 0.72, h * 0.4)} r={0} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 }}>
        <Tx testID="llegada" t={30} p="g" style={{ letterSpacing: -0.4 }}>{t('llegaste', { p: p.n })}</Tx><Tx t={17} c={C.gris} style={{ marginTop: 4 }}>{p.que[i]}</Tx>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20, padding: 14, borderRadius: 12, backgroundColor: C.verdeClaro }}><View style={{ width: 54, height: 78, alignItems: 'center', justifyContent: 'center' }}><Vehiculo k={p.auto.k} color={p.auto.color} escala={p.auto.k === 'bus' ? 0.9 : 1.4} /></View><View style={{ flex: 1 }}><Tx t={14.5} p="m" c={C.verde}>{t('autoNuevo')}</Tx><Tx t={20} p="g">{p.auto.n[i]}</Tx></View></View>
        <View style={{ flex: 1, minHeight: 18 }} />
        <Boton id="usar-auto" t={t('usarAuto')} alTocar={() => { cambiar((x) => ({ ...x, auto: p.auto.id })); alSeguir(); }} />
        <Pressable testID="seguir-igual" accessibilityRole="button" onPress={alSeguir} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={17} p="m" c={C.verde} centro>{t('seguirIgual')}</Tx></Pressable>
      </ScrollView></View>
  );
}
