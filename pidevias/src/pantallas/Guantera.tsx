import { type ComponentRef, Fragment, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { pedirAvisos } from '../avisos';
import { MULTAS } from '../data/multas.ts';
import { conBarras, leerFecha, mostrarFecha } from '../fechas.ts';
import type { Estado } from '../guardado.ts';
import { da, primeras, puntos } from '../motor.ts';
import { diasPara, minutosPorDia } from '../plan.ts';
import { C, F } from '../tema.ts';
import { DIA, fuente, PASOS, PRACTICA, PRECIOS, rato, SEDES, TELEFONOS, tx } from '../textos.ts';
import { useLeible } from '../voz.ts';
import { Escucha } from '../ui/Escucha.tsx';
import { Barra, Boton, Fila, Icono, Tx } from '../ui/Base.tsx';
import { Calendario } from '../ui/Calendario.tsx';
export type Parte = 'guantera' | 'multas' | 'choque' | 'fecha' | 'pasos' | 'milic';
/** Sin tildes y como suena, para que "estasionar", "belocidad" o "sinturon" también encuentren. */
const plano = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().normalize('NFC').replace(/c(?=[ei])|z/g, 's').replace(/v/g, 'b').replace(/ll/g, 'y').replace(/qu(?=[ei])/g, 'k').replace(/c/g, 'k').replace(/g(?=[ei])/g, 'j').replace(/(^|[^ks])h/g, '$1');
const Q = (n: number) => `Q${n.toLocaleString('en-US')}`;
/** Cuándo se guardó una fecha: «Borrar» sale donde estaba «Guardar» y un toque doble la borraba. */
const puso = { current: 0 }, /** la que se acaba de borrar, por si fue sin querer */ borrada: { current: string | null } = { current: null };
/** Fecha escrita con teclado de números; las barras se ponen solas. */
function Fecha({ v, alGuardar, i, id }: { v: string | null; alGuardar: (iso: string | null) => void; i: Estado['idioma']; id: string }) {
  const [s, setS] = useState(v ? mostrarFecha(v) : ''), [mala, setMala] = useState<'' | 'fechaMala' | 'fechaNoHay' | 'fechaLejos'>(''), nueva = leerFecha(s);

  const guarda = () => { if (!s && v) { borrada.current = v; return alGuardar(null); } if (!nueva) return setMala(/^\d{1,2}\/\d{1,2}\/(\d{2}|\d{4})$/.test(s) ? 'fechaNoHay' : 'fechaMala'); if (Math.abs(Number(nueva.slice(0, 4)) - new Date().getFullYear()) > 6) return setMala('fechaLejos'); puso.current = Date.now(); alGuardar(nueva); };
  return (
    <View style={{ gap: 10 }}>
      <TextInput testID={id} value={s} onChangeText={(x) => { setS(conBarras(x)); setMala(''); }} keyboardType="number-pad" returnKeyType="done" onSubmitEditing={guarda} placeholder={tx(i, 'fechaEj')} placeholderTextColor="#94A09A" style={[e.campo, { fontSize: 24, fontFamily: F.m }, mala && { borderColor: C.rojo }]} />
      {mala && <Tx t={15} c={C.rojo}>{tx(i, mala)}</Tx>}
      {(nueva !== v || !v) && <Boton id={`${id}-guardar`} t={tx(i, 'guardar')} alTocar={guarda} />}
      {v && nueva === v && <Pressable testID={`${id}-borrar`} onPress={() => { if (Date.now() - puso.current < 600) return; borrada.current = v; setS(''); alGuardar(null); }} style={{ minHeight: 44, alignSelf: 'flex-start', paddingRight: 24, justifyContent: 'center' }}><Tx t={16} p="m" c={C.rojo}>{tx(i, 'borrar')}</Tx></Pressable>}
      {!v && borrada.current && <Pressable testID={`${id}-deshacer`} accessibilityRole="button" onPress={() => { const x = borrada.current; borrada.current = null; alGuardar(x); }} style={{ minHeight: 44, alignSelf: 'flex-start', paddingRight: 24, justifyContent: 'center' }}><Tx t={16} p="m" c={C.verde}>{tx(i, 'deshacer')}</Tx></Pressable>}
    </View>
  );
}
export function Guantera({ e: est, hoja, ir, hoy, cambiar, alSalir }: { e: Estado; hoja: Parte; ir: (h: Parte) => void; hoy: number; cambiar: (f: (e: Estado) => Estado) => void; alSalir: () => void }) {
  const i = est.idioma, t = (k: Parameters<typeof tx>[1], v?: Record<string, string | number>) => tx(i, k, v), [q, setQ] = useState(''), [abierto, setAbierto] = useState(0), caja = useRef<ComponentRef<typeof TextInput>>(null), d = diasPara(est.vence, hoy), x = diasPara(est.examen, hoy), n = minutosPorDia(est, hoy);
  useLeible(hoja !== 'pasos' ? [] : abierto >= 0 ? [DIA[abierto].es[0], abierto === 2 && est.lic !== 'C' ? PRACTICA.es : DIA[abierto].es[1]] : [tx('es', 'pasosTotal'), ...DIA.slice(0, 6).map((p, k) => `${k + 1}: ${p.es[0]}`)]);
  if (hoja === 'multas') {
    const palabras = plano(q).split(/\s+/).filter((p) => p && !/^(en|la|el|los|las|un|una|de|del|por|con|the|a|on|in)$/.test(p)).map((p) => (p.length > 4 ? p.slice(0, -1) : p)), van = MULTAS.filter((m) => est.lic === 'M' || palabras.length > 0 || !m.es.startsWith('Moto:')).map((m) => { const s = plano(`${m.es} ${m.en} ${m.ko} ${m.b}`), pega = s.replace(/ /g, ''); return { m, n: palabras.filter((p) => (/^[a-z]{1,3}$/.test(p) ? ` ${s}`.includes(` ${p}`) : s.includes(p)) || (p.length > 4 && pega.includes(p))).length, largas: palabras.filter((p) => p.length > 3 && s.includes(p)).length }; }),
      /** si ninguna tiene todas las palabras, las que tienen más: "cinturón de seguridad" encuentra "No usar cinturón" */ todas = van.filter((x) => x.n === palabras.length), mas = Math.max(0, ...van.map((x) => x.largas)), sale = (todas.length ? todas : mas ? van.filter((x) => x.largas === mas) : []).map((x) => x.m);
    return (
      <View style={e.todo}><Barra t={t('multas')} alSalir={alSalir} />
        <View style={{ marginHorizontal: 20, marginBottom: 6 }}><TextInput ref={caja} testID="buscar" value={q} onChangeText={setQ} placeholder={t('buscar')} placeholderTextColor="#7C8983" autoCorrect={false} style={[e.campo, { paddingLeft: 46, paddingRight: 52 }]} /><View pointerEvents="none" style={{ position: 'absolute', left: 14, top: 15 }}><Icono n="search" s={22} c={C.gris} /></View>{!!q && <Pressable testID="limpiar" accessibilityRole="button" accessibilityLabel={t('limpiar')} onPress={() => { setQ(''); caja.current?.focus(); }} style={{ position: 'absolute', right: 3, top: 3, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icono n="x" s={20} c={C.gris} /></Pressable>}</View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
          <Tx t={14.5} p="m" c={C.verde} style={{ paddingVertical: 4 }}>{t(sale.length && !todas.length ? 'parecidas' : 'prontoNota')}</Tx>
          {sale.map((m) => <View key={m.es} testID="multa" style={e.multa}><View style={{ flex: 1 }}><Tx t={17} p="m">{m[i]}</Tx><Tx t={14} c={C.gris}>{m.a === 'L40' ? t('ley', { n: '40 bis' }) : fuente(i, m.a)}</Tx></View><View style={{ alignItems: 'flex-end' }}><Tx t={m.hasta ? 18 : 22} p="g" style={{ paddingTop: 2 }}>{m.hasta ? `${Q(m.q)}\n${{ es: 'a ', en: 'to ', ko: '~ ' }[i]}${Q(m.hasta)}` : Q(m.q)}</Tx>{!m.hasta && <Tx t={16} c={C.verde} p="g">{Q(m.q * 0.75)}</Tx>}</View></View>)}
          {!sale.length && <Tx t={17} c={C.gris} style={{ paddingVertical: 24 }}>{t('nada')}</Tx>}
          <Tx t={14.5} c={C.gris} style={{ marginTop: 16 }}>{t('multasNota')}</Tx>
        </ScrollView></View>
    );
  }
  if (hoja === 'choque') return (
    <View style={e.todo}><Barra t={t('choque')} alSalir={alSalir} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={18} p="g" style={{ marginTop: 4, marginBottom: 8 }}>{t('llamar')}</Tx>
        <View style={{ gap: 8 }}>{TELEFONOS.map(([nom, num, en, ko], k) => <Pressable key={num} testID={`tel-${num}`} accessibilityRole="button" onPress={() => { Linking.openURL(`tel:${num}`).catch(() => {}); }} style={({ pressed }) => [e.tel, k < 3 && { backgroundColor: C.rojo }, pressed && { opacity: 0.8 }]}><Icono n="phone" s={22} c={k < 3 ? '#fff' : C.tinta} /><Tx t={17} p="m" c={k < 3 ? '#fff' : C.tinta} style={{ flex: 1 }}>{i === 'es' ? nom : `${nom}\n${i === 'en' ? en : ko}`}</Tx><Tx t={23} p="g" c={k < 3 ? '#fff' : C.tinta} style={{ paddingTop: 3 }}>{num}</Tx></Pressable>)}</View>
        <View style={{ marginTop: 18 }}>{PASOS.map((p, k) => <Paso key={k} n={k + 1} a={p[i][0]} b={p[i][1]} />)}</View>
        <Tx t={13.5} c={C.gris} style={{ marginTop: 14 }}>{`${t('art', { n: '95, 96' })}. ${t('consejo')}`}</Tx>
      </ScrollView></View>
  );
  if (hoja === 'fecha') return (
    <View style={e.todo}><Barra t={t('fechaCorta')} alSalir={alSalir} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={24} p="g" c={x === null || x < 0 ? C.tinta : C.verde} style={{ marginTop: 4 }}>{x === null || x < 0 ? t('queDia') : x === 0 ? t('examenHoy') : x === 1 ? t('examenManana') : t('examenEn', { n: x })}</Tx><Tx t={x === null || x < 0 ? 15.5 : 18} p={x === null || x < 0 ? 'n' : 'm'} c={x === null || x < 0 ? C.gris : C.tinta} style={{ marginTop: 4, marginBottom: 10, minHeight: 46 }}>{x === null || x < 0 ? t('fechaSub') : x === 0 ? t('planHoy') : x === 1 && puntos(est.mem, est.lic, hoy) >= da(...primeras(est.lic)) ? t('planHoy') : x === 1 ? t('planManana', { n: primeras(est.lic).length, p: da(...primeras(est.lic)) }) : t('planDia', { n: rato(i, n!) })}</Tx>
        <Calendario v={est.examen} i={i} alElegir={(examen) => cambiar((y) => ({ ...y, examen }))} />
        {est.examen && <Pressable testID="fecha-examen-borrar" accessibilityRole="button" onPress={() => cambiar((y) => ({ ...y, examen: null }))} style={{ minHeight: 48, justifyContent: 'center' }}><Tx t={16} p="m" c={C.rojo}>{t('borrarFecha')}</Tx></Pressable>}
      </ScrollView></View>
  );
  // Los pasos caben en una pantalla: se ve la lista y se abre el que interesa.
  if (hoja === 'pasos') return (
    <View style={e.todo}><Barra t={t('pasosT')} alSalir={alSalir} extra={<Escucha i={i} />} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}>
        <Tx testID="total" t={16.5} p="m" c={C.verde} style={{ marginTop: 2, marginBottom: 6 }}>{t('pasosTotal')}</Tx>
        {DIA.map((p, k) => <Fragment key={k}>{k === 6 && <Tx t={18} p="g" style={{ marginTop: 20 }}>{t('casos')}</Tx>}<Pressable testID={`paso-${k}`} accessibilityRole="button" accessibilityState={{ expanded: abierto === k }} onPress={() => setAbierto(abierto === k ? -1 : k)}><Paso n={k < 6 ? k + 1 : undefined} a={p[i][0]} b={abierto === k ? (k === 2 && est.lic !== 'C' ? PRACTICA[i] : p[i][1]) : undefined} abre={abierto !== k} /></Pressable>{abierto === k && SEDES[k] && <Pressable testID="sedes" accessibilityRole="link" onPress={() => { Linking.openURL(SEDES[k]).catch(() => {}); }} style={{ minHeight: 48, marginLeft: 36, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}><Tx t={16} p="m" c={C.verde}>{t('verSedes')}</Tx><Icono n="arrow-right" s={18} c={C.verde} /></Pressable>}</Fragment>)}
        <Tx t={14} c={C.gris} style={{ marginTop: 14 }}>{t('pasosFuente')}</Tx>
      </ScrollView></View>
  );
  if (hoja === 'milic') return (
    <View style={e.todo}><Barra t={t('miLic')} alSalir={alSalir} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}>
        <Tx t={20} p="g" style={{ marginTop: 4 }}>{t('vence')}</Tx>
        <Tx testID="vence-estado" t={d === null ? 15.5 : 17} p={d === null ? 'n' : 'm'} c={d === null ? C.gris : d < 0 ? C.rojo : d <= 30 ? '#9A5B00' : C.verde} style={{ marginBottom: 12 }}>{d === null ? t('venceSub') : d < 0 ? t('vencida') : d === 0 ? t('venceHoy') : t('faltan', { n: d })}</Tx>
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
        <Fila id="hoja-milic" icono="id" t={t('miLic')} sub={d === null ? t('venceSub') : d < 0 ? t('vencida') : d === 0 ? t('venceHoy') : t('faltan', { n: d })} alTocar={() => ir('milic')} ultima />
      </ScrollView></View>
  );
}
const Paso = ({ n, a, b, abre }: { n?: number; a: string; b?: string; /** se abre al tocarlo */ abre?: boolean }) => <View style={{ flexDirection: 'row', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.linea }}>{n && <Tx t={24} p="g" c={C.verde} style={{ width: 22, lineHeight: 26 }}>{n}</Tx>}<View style={{ flex: 1 }}><Tx t={17.5} p="m">{a}</Tx>{b && <Tx t={16.5} c={C.tinta}>{b}</Tx>}</View>{abre && <View style={{ alignSelf: 'center', transform: [{ rotate: '90deg' }] }}><Icono n="chevron-right" s={20} c="#94A09A" /></View>}</View>;
const e = StyleSheet.create({
  todo: { flex: 1, backgroundColor: '#fff' },
  campo: { height: 54, borderWidth: 1.5, borderColor: '#B9C4BD', borderRadius: 10, paddingHorizontal: 14, fontFamily: F.n, fontSize: 17, color: C.tinta, backgroundColor: '#fff' },
  multa: { flexDirection: 'row', gap: 14, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.linea },
  tel: { flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 54, paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#E9EEEA' },
});
