import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { pedirAvisos } from '../avisos';
import { MULTAS } from '../data/multas.ts';
import { conBarras, leerFecha, mostrarFecha } from '../fechas.ts';
import type { Estado } from '../guardado.ts';
import { diasPara, vueltasPorDia } from '../plan.ts';
import { C, F } from '../tema.ts';
import { DIA, fuente, PASOS, PRECIOS, TELEFONOS, tx } from '../textos.ts';
import { Barra, Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
export type Hoja = 'guantera' | 'multas' | 'choque' | 'dia' | 'milic';
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const Q = (n: number) => `Q${n.toLocaleString('en-US')}`;
/** Fecha escrita con teclado de números; las barras se ponen solas. */
function Fecha({ v, alGuardar, i, id }: { v: string | null; alGuardar: (iso: string | null) => void; i: Estado['idioma']; id: string }) {
  const [s, setS] = useState(v ? mostrarFecha(v) : ''), [mala, setMala] = useState(false), nueva = leerFecha(s);
  return (
    <View style={{ gap: 10 }}>
      <TextInput testID={id} value={s} onChangeText={(x) => { setS(conBarras(x)); setMala(false); }} keyboardType="number-pad" placeholder="25/12/2027" placeholderTextColor="#94A09A" style={[e.campo, { fontSize: 24, fontFamily: F.m }, mala && { borderColor: C.rojo }]} />
      {mala && <Tx t={15} c={C.rojo}>{tx(i, 'fechaMala')}</Tx>}
      {(nueva !== v || !v) && <Boton id={`${id}-guardar`} t={tx(i, 'guardar')} alTocar={() => (nueva ? alGuardar(nueva) : setMala(true))} />}
      {v && nueva === v && <Pressable testID={`${id}-borrar`} onPress={() => { setS(''); alGuardar(null); }} style={{ minHeight: 44, justifyContent: 'center' }}><Tx t={16} p="m" c={C.rojo}>{tx(i, 'borrar')}</Tx></Pressable>}
    </View>
  );
}
export function Guantera({ e: est, hoja, ir, hoy, cambiar, alSalir }: { e: Estado; hoja: Hoja; ir: (h: Hoja) => void; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void }) {
  const i = est.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [q, setQ] = useState(''), d = diasPara(est.vence, hoy), x = diasPara(est.examen, hoy), n = vueltasPorDia(est, hoy);
  if (hoja === 'multas') {
    const palabras = plano(q).split(/\s+/).filter(Boolean), sale = MULTAS.filter((m) => { const s = plano(`${m.es} ${m.en} ${m.ko} ${m.b}`); return palabras.every((p) => s.includes(p.length > 4 ? p.slice(0, -1) : p)); });
    return (
      <View style={e.todo}><Barra t={t('multas')} alSalir={alSalir} />
        <View style={{ marginHorizontal: 20, marginBottom: 6 }}><TextInput testID="buscar" value={q} onChangeText={setQ} placeholder={t('buscar')} placeholderTextColor="#7C8983" autoCorrect={false} style={[e.campo, { paddingLeft: 46 }]} /><View pointerEvents="none" style={{ position: 'absolute', left: 14, top: 15 }}><Icono n="search" s={22} c={C.gris} /></View></View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
          {sale.map((m) => <View key={m.es} testID="multa" style={e.multa}><View style={{ flex: 1 }}><Tx t={17} p="m">{m[i]}</Tx><Tx t={14} c={C.gris}>{m.a === 'L40' ? t('ley', { n: '40 bis' }) : fuente(i, m.a)}</Tx>{!m.hasta && <Tx t={14.5} c={C.verde} p="m">{t('pronto', { n: (m.q * 0.75).toLocaleString('en-US') })}</Tx>}</View><Tx t={m.hasta ? 18 : 24} p="g" style={{ paddingTop: 3 }}>{m.hasta ? `${Q(m.q)}\n${Q(m.hasta)}` : Q(m.q)}</Tx></View>)}
          {!sale.length && <Tx t={17} c={C.gris} style={{ paddingVertical: 24 }}>{t('nada')}</Tx>}
          <Tx t={14.5} c={C.gris} style={{ marginTop: 16 }}>{t('multasNota')}</Tx>
        </ScrollView></View>
    );
  }
  if (hoja === 'choque') return (
    <View style={e.todo}><Barra t={t('choque')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={18} p="g" style={{ marginTop: 4, marginBottom: 8 }}>{t('llamar')}</Tx>
        <View style={{ gap: 8 }}>{TELEFONOS.map(([nom, num], k) => <Pressable key={num} testID={`tel-${num}`} accessibilityRole="button" onPress={() => { Linking.openURL(`tel:${num}`).catch(() => {}); }} style={({ pressed }) => [e.tel, k < 3 && { backgroundColor: C.rojo }, pressed && { opacity: 0.8 }]}><Icono n="phone" s={22} c={k < 3 ? '#fff' : C.tinta} /><Tx t={17} p="m" c={k < 3 ? '#fff' : C.tinta} style={{ flex: 1 }}>{nom}</Tx><Tx t={23} p="g" c={k < 3 ? '#fff' : C.tinta} style={{ paddingTop: 3 }}>{num}</Tx></Pressable>)}</View>
        <View style={{ marginTop: 18 }}>{PASOS.map((p, k) => <Paso key={k} n={k + 1} a={p[i][0]} b={p[i][1]} />)}</View>
        <Tx t={13.5} c={C.gris} style={{ marginTop: 14 }}>{`${t('art', { n: '95, 96' })}. ${t('consejo')}`}</Tx>
      </ScrollView></View>
  );
  if (hoja === 'dia') return (
    <View style={e.todo}><Barra t={t('dia')} alSalir={alSalir} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={20} p="g" style={{ marginTop: 4 }}>{t('fecha')}</Tx><Tx t={15.5} c={C.gris} style={{ marginBottom: 12 }}>{x === null || x < 0 ? t('fechaSub') : x === 0 ? t('examenHoy') : `${t('examenEn', { n: x })}. ${n > 1 ? t('plan', { n: t('vueltas', { n }) }) : t('planSolo')}`}</Tx>
        <Fecha key={est.examen ?? '-'} id="fecha-examen" i={i} v={est.examen} alGuardar={(examen) => cambiar((y) => ({ ...y, examen }))} />
        <View style={{ marginTop: 20 }}>{DIA.map((p, k) => <Paso key={k} n={k + 1} a={p[i][0]} b={p[i][1]} />)}</View>
      </ScrollView></View>
  );
  if (hoja === 'milic') return (
    <View style={e.todo}><Barra t={t('miLic')} alSalir={alSalir} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={20} p="g" style={{ marginTop: 4 }}>{t('vence')}</Tx>
        <Tx testID="vence-estado" t={d === null ? 15.5 : 17} p={d === null ? 'n' : 'm'} c={d === null ? C.gris : d < 0 ? C.rojo : d <= 30 ? '#9A5B00' : C.verde} style={{ marginBottom: 12 }}>{d === null ? t('venceSub') : d < 0 ? t('vencida') : t('faltan', { n: d })}</Tx>
        <Fecha key={est.vence ?? '-'} id="fecha-vence" i={i} v={est.vence} alGuardar={(vence) => { cambiar((y) => ({ ...y, vence })); if (vence) pedirAvisos(); }} />
        <Tx t={18} p="g" style={{ marginTop: 26, marginBottom: 4 }}>{t('renovar')}</Tx>
        {PRECIOS.map(([a, p]) => <View key={a} style={[e.multa, { paddingVertical: 11 }]}><Tx t={17} style={{ flex: 1 }}>{a === 1 ? t('anio') : t('anios', { n: a })}</Tx><Tx t={18} p="g">{Q(p)}</Tx></View>)}
      </ScrollView></View>
  );
  return (
    <View style={e.todo}><Barra t={t('guantera')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }}>
        <Fila id="hoja-multas" icono="receipt" t={t('multas')} sub={t('multasSub')} alTocar={() => ir('multas')} />
        <Fila id="hoja-choque" icono="car-crash" t={t('choque')} sub={t('choqueSub')} alTocar={() => ir('choque')} />
        <Fila id="hoja-milic" icono="id" t={t('miLic')} sub={d === null ? t('venceSub') : d < 0 ? t('vencida') : t('faltan', { n: d })} alTocar={() => ir('milic')} />
        <Fila id="hoja-dia" icono="calendar" t={t('dia')} sub={x !== null && x > 0 ? t('examenEn', { n: x }) : t('diaSub')} alTocar={() => ir('dia')} ultima />
      </ScrollView></View>
  );
}
const Paso = ({ n, a, b }: { n: number; a: string; b: string }) => <View style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.linea }}><Tx t={24} p="g" c={C.verde} style={{ width: 22, paddingTop: 2 }}>{n}</Tx><View style={{ flex: 1 }}><Tx t={17.5} p="m">{a}</Tx><Tx t={15.5} c={C.gris}>{b}</Tx></View></View>;
const e = StyleSheet.create({
  todo: { flex: 1, backgroundColor: '#fff' },
  campo: { height: 54, borderWidth: 1.5, borderColor: '#B9C4BD', borderRadius: 10, paddingHorizontal: 14, fontFamily: F.n, fontSize: 17, color: C.tinta, backgroundColor: '#fff' },
  multa: { flexDirection: 'row', gap: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea },
  tel: { flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 54, paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#E9EEEA' },
});
