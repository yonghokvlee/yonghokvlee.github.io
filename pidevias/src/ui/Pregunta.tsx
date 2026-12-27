import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { OTRAS } from '../data/otras.ts';
import { TRUCOS } from '../data/trucos.ts';
import { useLeible } from '../voz.ts';
import { MANDA, senal, SENALES } from '../data/senales.ts';
import type { Idioma, Item } from '../data/tipos.ts';
import { rotar } from '../geometria.ts';
import { azar, revolver } from '../motor.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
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
export function Pregunta({ it, vez, idioma, w, h, prende, dicho, examen, corregida, otra, alDecir }: { /** preguntar con otras palabras */ otra?: boolean; /** ya se falló y la corrección ocupa lo de abajo: solo queda la pregunta */ corregida?: boolean; it: Item; vez: number; idioma: Idioma; w: number; h: number; prende: boolean; dicho: Dicho; examen?: boolean; alDecir: (d: Dicho, bien: boolean) => void }) {
  const r = useMemo(() => azar(semillaDe(it.id) + vez * 977), [it.id, vez]), listo = dicho !== null && !examen, ex = idioma === 'es' ? undefined : idioma;
  const [aguja, setAguja] = useState(examen && it.f === 'velo' && typeof dicho === 'number' ? dicho : 0);
  const ops = useMemo(() => (it.f === 'texto' || (it.f === 'senal' && MANDA[it.senal]) ? revolver([0, 1, 2], r) : it.f === 'senal' ? tresSenales(it.senal, it.otras, r) : []), [it, r]);
  const escena = useMemo(() => (it.f === 'cruce' ? rotar(it.c.escena, vez === 0 ? 0 : vez % 4) : null), [it, vez]);
  const manda0 = it.f === 'senal' ? MANDA[it.senal] : undefined, elige = it.f === 'senal' && !manda0 && vez % 2 === 1;
  useLeible(listo ? (corregida ? ['Esa no era. La correcta es:', correcta(it, 'es'), TRUCOS[it.id]?.es ?? porque(it, 'es')] : [])
    : it.f === 'texto' ? [(examen || otra) && OTRAS[it.id] || it.txt.es[0], ...(ops as number[]).map((o, k) => `${'ABC'[k]}: ${it.txt.es[1][o]}`)]
      : it.f === 'senal' ? (elige ? [tx('es', 'cualSenal', { n: senal(it.senal).n.es })] : [tx('es', manda0 ? 'queManda' : 'queSenal'), ...ops.map((o, k) => `${'ABC'[k]}: ${manda0 ? manda0.es[o as number] : senal(o as string).n.es}`)])
        : it.f === 'cruce' ? [it.c.es[0], tx('es', 'tocaCarro')] : [it.f === 'velo' ? it.v.es[0] : it.k.es[0]]);
  const lado = Math.min(w, h - (ex ? 262 : 236));
  const fila = (k: string | number, bien: boolean, cuerpo: React.ReactNode, i: number) => {
    const mio = dicho === k, ok = listo && bien, mal = listo && mio && !bien;
    return (
      <Pressable key={k} testID={`op-${i}`} accessibilityRole="button" disabled={listo} onPress={() => alDecir(k, bien)} style={({ pressed }) => [e.op, !!ex && h < 700 && { paddingVertical: 8, minHeight: 52 }, ok && { backgroundColor: C.verdeClaro, borderColor: C.verde }, mal && { backgroundColor: C.rojoClaro, borderColor: C.rojo }, !listo && (pressed || mio) && { borderColor: C.tinta, backgroundColor: '#EDF1EE' }]}>
        <View style={[e.letra, ok && { backgroundColor: C.verde, borderColor: C.verde }, mal && { backgroundColor: C.rojo, borderColor: C.rojo }, !listo && mio && { backgroundColor: C.tinta }]}>{ok ? <Icono n="check" s={17} c="#fff" g={3.2} /> : mal ? <Icono n="x" s={17} c="#fff" g={3.2} /> : <Tx t={14.5} p="g" c={!listo && mio ? '#fff' : C.tinta} style={{ lineHeight: 19, paddingTop: 2 }}>{'ABC'[i]}</Tx>}</View>
        {cuerpo}
      </Pressable>
    );
  };
  if (it.f === 'cruce') { const bien = it.c.orden[0]; return (
    <View style={{ flex: 1 }}>
      <View style={[e.pre, listo && h < 740 && { display: 'none' }]}><Dos es={it.c.es[0]} otro={ex && it.c[ex][0]} t={ex ? 19 : 21} /></View>
      {!listo && <View style={{ flex: 1 }} />}<View style={{ alignItems: 'center', backgroundColor: C.acera }}><CruceVivo key={`${it.id}${vez}`} e={escena!} orden={it.c.orden} lado={lado} ancho={w} idioma={idioma} prende={prende} llama={!listo && vez === 0 && it.id === 'x1'} estado={!listo ? 'espera' : dicho === bien ? 'bien' : 'mal'} toque={dicho as string | null} alTocar={(id) => alDecir(id, id === bien)} /></View>
      {!listo && <Tx t={15} c={C.gris} centro style={{ paddingTop: 12 }}>{tx(idioma, 'tocaCarro')}</Tx>}{!listo && <View style={{ flex: 2 }} />}
    </View>); }
  if (it.f === 'calle') { const bien = it.k.lugares.indexOf('libre'); return (
    <View>
      <View style={e.pre}><Dos es={it.k.es[0]} otro={ex && it.k[ex][0]} /></View>
      <CalleViva key={`${it.id}${vez}`} lugares={it.k.lugares} ancho={w} elegido={listo ? (dicho as number) : null} marcado={dicho as number | null} alTocar={(i) => alDecir(i, i === bien)} />
    </View>); }
  if (it.f === 'velo') { const an = Math.min(w - 40, h - 300, 340); return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={[e.pre, { width: '100%' }]}><Dos es={it.v.es[0]} otro={ex && it.v[ex][0]} t={24} /><Tx t={16} c={C.gris} style={{ marginTop: 4 }}>{tx(idioma, 'limite')}</Tx></View>
      {!listo && <View style={{ flex: 1 }} />}<Velocimetro ancho={an} valor={aguja || (typeof dicho === 'number' ? dicho : 0)} correcto={listo ? it.v.r : null} alMover={(v) => { if (!listo) setAguja(v); }} />
      <View style={{ flex: 1 }} />{!listo && <View style={{ width: '100%', paddingHorizontal: 20, paddingBottom: 14, opacity: aguja ? 1 : 0.45 }} pointerEvents={aguja ? 'auto' : 'none'}><Boton id="poner" t={aguja ? `${aguja} km/h. ${tx(idioma, 'ponerAhi')}` : tx(idioma, 'moverAguja')} alTocar={() => alDecir(aguja, aguja === it.v.r)} /></View>}
    </View>); }
  const img = it.f === 'texto' ? it.img : null, raya = it.f === 'texto' ? it.raya : null, s = it.f === 'senal' ? senal(it.senal) : null, manda = s ? MANDA[s.id] : undefined, /** se pregunta por el nombre y se escoge el dibujo */ porNombre = !!s && !manda && vez % 2 === 1, escoge = porNombre && !corregida, placa = Math.max(50, Math.min(96, (h - 365) / 3)), dibujo = !!img || !!raya, dice = it.f !== 'texto' ? '' : (examen || otra) && OTRAS[it.id] || it.txt.es[0], larga = dice.length > 90, bajo = h < 620 || !!corregida, /* con traducción en un teléfono chico, el rótulo se encoge para que se vean las tres opciones */ junto = !!ex && h < 700;
  // La pregunta es un rótulo de carretera que llena lo de arriba; las opciones quedan abajo, a la altura del pulgar.
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 14 }} showsVerticalScrollIndicator={false} bounces={false}>
      {it.f === 'senal' && !escoge ? <View style={[e.cielo, (corregida || h < 620) && { paddingVertical: 12 }]}><View style={e.palo} /><View style={{ zIndex: 1 }}><Senal id={it.senal} s={Math.min(190, h * (corregida || h < 620 ? 0.2 : 0.27))} /></View></View>
        : <View style={[e.rotulo, (!corregida || h > 740) && { flexGrow: 0, minHeight: h < 620 || junto ? 0 : h * (dibujo ? 0.47 : escoge ? 0.26 : 0.37) }]}><View style={[e.filo, { paddingVertical: h < 620 || junto ? 9 : bajo ? 14 : 20 }]}>
          {img && <View style={e.dibujo}><Otro id={img} s={Math.min(140, h * 0.2)} prende={prende} /></View>}{raya && <View style={{ marginBottom: junto ? 8 : 16, alignSelf: 'center' }}><Raya encima k={raya} w={Math.min(w - 76, 380)} h={Math.min(140, h * (h < 620 || junto ? 0.13 : 0.19))} /></View>}
          {it.f === 'texto' ? <Dos es={dice} otro={ex && it.txt[ex][0]} t={junto ? 19 : dibujo ? 21 : larga || bajo ? 22 : 26} c="#fff" /> : <Dos es={tx('es', 'cualSenal', { n: s!.n.es })} otro={ex && tx(ex, 'cualSenal', { n: s!.n[ex] })} t={bajo ? 22 : 26} c="#fff" />}
        </View></View>}
      {it.f === 'senal' && !escoge && <View style={e.pre}>{porNombre ? <Dos es={tx('es', 'cualSenal', { n: s!.n.es })} otro={ex && tx(ex, 'cualSenal', { n: s!.n[ex] })} /> : <Dos es={tx('es', manda ? 'queManda' : 'queSenal')} otro={ex && tx(ex, manda ? 'queManda' : 'queSenal')} />}</View>}
      {!corregida && <View style={{ paddingHorizontal: 16, gap: junto ? 7 : 9, paddingTop: it.f === 'senal' && !escoge ? 0 : 14 }}>{escoge ? (ops as string[]).map((o, i) => fila(o, o === s!.id, <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, marginRight: 41, justifyContent: listo ? 'flex-start' : 'center' }}><Senal id={o} s={placa} />{listo && <Tx t={15.5} p="m" style={{ flexShrink: 1 }}>{senal(o).n[idioma]}</Tx>}</View>, i)) : manda ? (ops as number[]).map((o, i) => fila(o, o === 0, <Dos es={manda.es[o]} otro={ex && manda[ex][o]} t={17} p="m" />, i)) : it.f === 'senal' ? (ops as string[]).map((o, i) => fila(o, o === it.senal, <Dos es={senal(o).n.es} otro={ex && senal(o).n[ex]} t={17} p="m" />, i)) : (ops as number[]).map((o, i) => fila(o, o === 0, <Dos es={it.txt.es[1][o]} otro={ex && it.txt[ex][1][o]} t={17} p="m" />, i))}</View>}
    </ScrollView>
  );
}
/** La respuesta buena como sale en el examen, en español, y debajo la traducción. */
export function Respuesta({ it, i, t = 17, c = C.tinta }: { it: Item; i: Idioma; t?: number; c?: string }) { const es = correcta(it, 'es'), otra = correcta(it, i); return <View><Tx t={t} p="g" c={c} style={{ lineHeight: t * 1.32 }}>{es}</Tx>{otra !== es && <Tx t={t - 2} p="m" c={c} style={{ lineHeight: (t - 2) * 1.35 }}>{otra}</Tx>}</View>; }
/** Lo que se preguntó, en español como en el examen, y debajo la traducción. */
/** Con traducción va la frase original, para que las dos digan lo mismo. */
export const Enunciado = ({ it, i, otra }: { it: Item; i: Idioma; otra?: boolean }) => <View><Tx t={15.5}>{enunciado(it, 'es', otra && i === 'es')}</Tx>{i !== 'es' && <Tx t={14.5} c={C.gris}>{enunciado(it, i)}</Tx>}</View>;
/** Lo que la persona escogió, en palabras. */
export const elegida = (it: Item, d: Dicho, i: Idioma): string | null => (it.f === 'texto' ? it.txt[i][1][d as number] ?? null : it.f === 'senal' ? (typeof d === 'number' ? MANDA[it.senal]?.[i][d] ?? null : senal(d as string)?.n[i] ?? null) : it.f === 'velo' ? `${d} km/h` : null);
/** La explicación que sale al contestar. */
export const porque = (it: Item, i: Idioma): string => it.f === 'texto' ? it.txt[i][2] : it.f === 'senal' ? senal(it.senal).h[i] : it.f === 'cruce' ? it.c[i][1] : it.f === 'velo' ? it.v[i][1] : it.k[i][1];
/** La respuesta correcta en pocas palabras. */
export const correcta = (it: Item, i: Idioma): string => it.f === 'texto' ? it.txt[i][1][0] : it.f === 'senal' ? (MANDA[it.senal]?.[i][0] ?? senal(it.senal).n[i]) : it.f === 'cruce' ? (it.c.orden.length > 1 ? tx(i, 'orden', { n: it.c.orden.join(', ') }) : it.c.orden[0]) : it.f === 'velo' ? `${it.v.r} km/h` : 'ABC'[it.k.lugares.indexOf('libre')];
export const enunciado = (it: Item, i: Idioma, otra = false): string => it.f === 'texto' ? (otra && i === 'es' && OTRAS[it.id]) || it.txt[i][0] : it.f === 'senal' ? senal(it.senal).n[i] : it.f === 'cruce' ? it.c[i][0] : it.f === 'velo' ? it.v[i][0] : it.k[i][0];
const e = StyleSheet.create({
  pre: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14 },
  rotulo: { flexGrow: 1, margin: 8, marginBottom: 0, backgroundColor: C.verde, borderRadius: 14, padding: 5 }, filo: { flexGrow: 1, borderWidth: 2, borderColor: 'rgba(255,255,255,.92)', borderRadius: 10, paddingHorizontal: 18, justifyContent: 'center' }, dibujo: { alignItems: 'center', alignSelf: 'center', backgroundColor: '#EEF2EF', borderRadius: 10, paddingHorizontal: 22, paddingVertical: 10, marginBottom: 16 },
  op: { flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1.5, borderColor: '#C9D2CC', borderRadius: 10, paddingVertical: 12, paddingLeft: 13, paddingRight: 16, minHeight: 58, backgroundColor: '#fff' },
  letra: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: C.tinta, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cielo: { flexGrow: 1, margin: 8, marginBottom: 0, borderRadius: 14, backgroundColor: '#DCE8EC', alignItems: 'center', justifyContent: 'center', paddingVertical: 22, overflow: 'hidden' },
  palo: { position: 'absolute', width: 9, top: 60, bottom: 0, backgroundColor: '#A6AFAA' },
});
