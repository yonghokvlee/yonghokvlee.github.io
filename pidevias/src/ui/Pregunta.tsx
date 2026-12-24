import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { senal, SENALES } from '../data/senales.ts';
import type { Idioma, Item } from '../data/tipos.ts';
import { rotar } from '../geometria.ts';
import { azar, revolver } from '../motor.ts';
import { C } from '../tema.ts';
import { nomTema, tx } from '../textos.ts';
import { Boton, Icono, Tx } from './Base.tsx';
import { CalleViva } from './Calle.tsx';
import { CruceVivo } from './Cruce.tsx';
import { Raya } from './Raya.tsx';
import { Otro, Senal } from './Senal.tsx';
import { Velocimetro } from './Velocimetro.tsx';

export type Dicho = string | number | null;
const semillaDe = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Tres señales para escoger: la correcta y dos que de verdad se confunden con ella. */
const tresSenales = (id: string, otras: string[], r: () => number) => { const c = senal(id).c, mas = revolver(SENALES.filter((s) => s.c === c && s.id !== id && !otras.includes(s.id)).map((s) => s.id), r); return revolver([id, ...[...revolver(otras, r), ...mas].slice(0, 2)], r); };
const Dos = ({ es, otro, t = 21, p = 'g', c }: { es: string; otro?: string; t?: number; p?: 'n' | 'm' | 'g'; c?: string }) => <View style={{ flexShrink: 1 }}><Tx t={t} p={p} c={c}>{es}</Tx>{otro && <Tx t={Math.min(15.5, t - 1.5)} c={c ?? C.gris}>{otro}</Tx>}</View>;

/** Una pregunta. En la vuelta se corrige al contestar; en el examen se marca y se sigue. */
export function Pregunta({ it, vez, idioma, w, h, prende, dicho, examen, alDecir }: { it: Item; vez: number; idioma: Idioma; w: number; h: number; prende: boolean; dicho: Dicho; examen?: boolean; alDecir: (d: Dicho, bien: boolean) => void }) {
  const r = useMemo(() => azar(semillaDe(it.id) + vez * 977), [it.id, vez]), listo = dicho !== null && !examen, ex = idioma === 'es' ? undefined : idioma;
  const [aguja, setAguja] = useState(20);
  const ops = useMemo(() => (it.f === 'texto' ? revolver([0, 1, 2], r) : it.f === 'senal' ? tresSenales(it.senal, it.otras, r) : []), [it, r]);
  const escena = useMemo(() => (it.f === 'cruce' ? rotar(it.c.escena, vez === 0 ? 0 : vez % 4) : null), [it, vez]);
  const lado = Math.min(w, h - (ex ? 262 : 236));
  const fila = (k: string | number, bien: boolean, cuerpo: React.ReactNode, i: number) => {
    const mio = dicho === k, ok = listo && bien, mal = listo && mio && !bien;
    return (
      <Pressable key={k} onLayout={bien ? (x) => { donde.current = x.nativeEvent.layout.y; } : undefined} testID={`op-${i}`} accessibilityRole="button" disabled={listo} onPress={() => alDecir(k, bien)} style={({ pressed }) => [e.op, ok && { backgroundColor: C.verdeClaro, borderColor: C.verde }, mal && { backgroundColor: C.rojoClaro, borderColor: C.rojo }, !listo && (pressed || mio) && { borderColor: C.tinta, backgroundColor: '#EDF1EE' }]}>
        <View style={[e.letra, ok && { backgroundColor: C.verde, borderColor: C.verde }, mal && { backgroundColor: C.rojo, borderColor: C.rojo }, !listo && mio && { backgroundColor: C.tinta }]}>{ok ? <Icono n="check" s={17} c="#fff" g={3.2} /> : mal ? <Icono n="x" s={17} c="#fff" g={3.2} /> : <Tx t={14.5} p="g" c={!listo && mio ? '#fff' : C.tinta} style={{ lineHeight: 19, paddingTop: 2 }}>{'ABC'[i]}</Tx>}</View>
        {cuerpo}
      </Pressable>
    );
  };
  // En pantallas bajas la explicación tapa parte de las opciones: la correcta se sube para que se vea.
  const lista = useRef<React.ComponentRef<typeof ScrollView>>(null), donde = useRef(0), fondo = useRef(0);
  useEffect(() => { if (listo && h < 760) lista.current?.scrollTo({ y: Math.max(0, fondo.current + donde.current + 76 - (h - 54 - 236)), animated: true }); }, [listo, h]);
  if (it.f === 'cruce') { const bien = it.c.orden[0]; return (
    <View>
      <View style={[e.pre, listo && h < 740 && { display: 'none' }]}><Dos es={it.c.es[0]} otro={ex && it.c[ex][0]} t={ex ? 19 : 21} /></View>
      <View style={{ alignItems: 'center', backgroundColor: C.acera }}><CruceVivo key={`${it.id}${vez}`} e={escena!} orden={it.c.orden} lado={lado} ancho={w} idioma={idioma} prende={prende} llama={!listo && vez === 0 && it.id === 'x1'} estado={!listo ? 'espera' : dicho === bien ? 'bien' : 'mal'} toque={dicho as string | null} alTocar={(id) => alDecir(id, id === bien)} /></View>
      {!listo && <Tx t={15} c={C.gris} centro style={{ paddingTop: 12 }}>{tx(idioma, 'tocaCarro')}</Tx>}
    </View>); }
  if (it.f === 'calle') { const bien = it.k.lugares.indexOf('libre'); return (
    <View>
      <View style={e.pre}><Dos es={it.k.es[0]} otro={ex && it.k[ex][0]} /></View>
      <CalleViva key={`${it.id}${vez}`} lugares={it.k.lugares} ancho={w} elegido={listo ? (dicho as number) : null} marcado={dicho as number | null} alTocar={(i) => alDecir(i, i === bien)} />
    </View>); }
  if (it.f === 'velo') { const an = Math.min(w - 40, h - 330, 330); return (
    <View style={{ alignItems: 'center' }}>
      <View style={[e.pre, { width: '100%' }]}><Dos es={it.v.es[0]} otro={ex && it.v[ex][0]} t={24} /><Tx t={16} c={C.gris} style={{ marginTop: 4 }}>{tx(idioma, 'limite')}</Tx></View>
      <Velocimetro ancho={an} valor={typeof dicho === 'number' ? dicho : aguja} correcto={listo ? it.v.r : null} alMover={(v) => { if (!listo) { setAguja(v); if (examen) alDecir(v, v === it.v.r); } }} />
      {!listo && !examen && <View style={{ width: '100%', paddingHorizontal: 20, paddingTop: 18 }}><Boton id="poner" t={`${aguja} km/h. ${tx(idioma, 'ponerAhi')}`} alTocar={() => alDecir(aguja, aguja === it.v.r)} /></View>}
    </View>); }
  if (it.f === 'senal' && vez % 2 === 1) { const s = senal(it.senal), an = Math.min(118, (w - 40 - 20) / 3); return (
    <View>
      <View style={e.pre}><Dos es={tx('es', 'cualSenal', { n: s.n.es })} otro={ex && tx(ex, 'cualSenal', { n: s.n[ex] })} /></View>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 26 }}>{(ops as string[]).map((o, i) => { const ok = listo && o === it.senal, mal = listo && dicho === o && !ok, mio = !listo && dicho === o; return <View key={o} style={{ flex: 1, alignItems: 'center', gap: 8 }}><Pressable testID={`op-${i}`} accessibilityRole="button" accessibilityLabel={'ABC'[i]} disabled={listo} onPress={() => alDecir(o, o === it.senal)} style={({ pressed }) => [e.placa, ok && { borderColor: C.verde, backgroundColor: C.verdeClaro }, mal && { borderColor: C.rojo, backgroundColor: C.rojoClaro }, (pressed || mio) && { borderColor: C.tinta }]}><Senal id={o} s={an - 18} /></Pressable>{listo && <Tx t={13.5} p={ok ? 'g' : 'n'} c={ok ? C.verde : C.gris} centro>{senal(o).n[idioma]}</Tx>}</View>; })}</View>
    </View>); }
  const img = it.f === 'texto' ? it.img : null, raya = it.f === 'texto' ? it.raya : null, dibujo = !!img || !!raya;
  return (
    <ScrollView ref={lista} contentContainerStyle={{ paddingBottom: listo ? 250 : 24 }} showsVerticalScrollIndicator={false}>
      {it.f === 'senal' && <View style={e.poste}><View style={e.palo} /><View style={{ zIndex: 1 }}><Senal id={it.senal} s={Math.min(178, h * 0.25)} /></View></View>}
      {img && <View style={{ alignItems: 'center', paddingTop: 6 }}><Otro id={img} s={Math.min(168, h * 0.24)} prende={prende} /></View>}
      {raya && <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }}><Raya k={raya} w={Math.min(w - 40, 400)} h={Math.min(150, h * 0.2)} /></View>}
      <View style={e.pre}>{it.f === 'senal' ? <Dos es={tx('es', 'queSenal')} otro={ex && tx(ex, 'queSenal')} /> : <>{!dibujo && <View style={e.rotulo}><Tx t={13.5} p="m" c="#fff" style={{ lineHeight: 17, paddingTop: 1 }}>{nomTema(idioma, it.t)}</Tx></View>}<Dos es={it.txt.es[0]} otro={ex && it.txt[ex][0]} t={dibujo ? 21 : it.txt.es[0].length > 90 || h < 620 ? 22 : 26} /></>}</View>
      <View onLayout={(x) => { fondo.current = x.nativeEvent.layout.y; }} style={{ paddingHorizontal: 20, gap: 10, paddingTop: 4 }}>{it.f === 'senal' ? (ops as string[]).map((o, i) => fila(o, o === it.senal, <Dos es={senal(o).n.es} otro={ex && senal(o).n[ex]} t={17} p="m" />, i)) : (ops as number[]).map((o, i) => fila(o, o === 0, <Dos es={it.txt.es[1][o]} otro={ex && it.txt[ex][1][o]} t={17} p="m" />, i))}</View>
    </ScrollView>
  );
}
/** La explicación que sale al contestar. */
export const porque = (it: Item, i: Idioma): string => it.f === 'texto' ? it.txt[i][2] : it.f === 'senal' ? senal(it.senal).h[i] : it.f === 'cruce' ? it.c[i][1] : it.f === 'velo' ? it.v[i][1] : it.k[i][1];
/** La respuesta correcta en pocas palabras. */
export const correcta = (it: Item, i: Idioma): string => it.f === 'texto' ? it.txt[i][1][0] : it.f === 'senal' ? senal(it.senal).n[i] : it.f === 'cruce' ? (it.c.orden.length > 1 ? tx(i, 'orden', { n: it.c.orden.join(', ') }) : it.c.orden[0]) : it.f === 'velo' ? `${it.v.r} km/h` : 'ABC'[it.k.lugares.indexOf('libre')];
export const enunciado = (it: Item, i: Idioma): string => it.f === 'texto' ? it.txt[i][0] : it.f === 'senal' ? senal(it.senal).n[i] : it.f === 'cruce' ? it.c[i][0] : it.f === 'velo' ? it.v[i][0] : it.k[i][0];
const e = StyleSheet.create({
  pre: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },
  rotulo: { alignSelf: 'flex-start', backgroundColor: C.verde, borderRadius: 5, paddingHorizontal: 9, paddingVertical: 4, marginTop: 8, marginBottom: 14 },
  op: { flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1.5, borderColor: '#C9D2CC', borderRadius: 10, paddingVertical: 12, paddingLeft: 13, paddingRight: 16, minHeight: 58, backgroundColor: '#fff' },
  letra: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: C.tinta, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  placa: { width: '100%', aspectRatio: 1, borderRadius: 10, borderWidth: 1.5, borderColor: '#C9D2CC', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  poste: { alignItems: 'center', paddingTop: 10, paddingBottom: 14 },
  palo: { position: 'absolute', width: 9, top: 60, bottom: 0, backgroundColor: '#A6AFAA' },
});
