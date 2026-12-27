import { memo } from 'react';
import { View } from 'react-native';
import type { Hoja, Pieza } from '../data/hojas.ts';
import { TRAZO, type NombreIcono } from '../data/iconos.ts';
import { senal } from '../data/senales.ts';
import type { Idioma } from '../data/tipos.ts';
import { TRUCOS } from '../data/trucos.ts';
import { item } from '../motor.ts';
import { C } from '../tema.ts';
import { deTres } from '../textos.ts';
import { Icono, Tx } from './Base.tsx';
import { CruceVivo } from './Cruce.tsx';
import { Raya } from './Raya.tsx';
import { Otro, Senal, TIENE_DIBUJO } from './Senal.tsx';
const NADA = () => {};
/** La frase para que se pegue, si esa pregunta tiene una. */
export const Truco = ({ id, i, st }: { id: string; i: Idioma; st?: object }) => (TRUCOS[id] ? <View style={[{ borderLeftWidth: 5, borderLeftColor: C.ambar, paddingLeft: 12, paddingVertical: 2 }, st]}><Tx t={16.5} p="m" style={{ lineHeight: 22 }}>{TRUCOS[id][i]}</Tx></View> : null);
/** El dibujo que identifica una hoja. */
export const Emblema = memo(function Emblema({ h, s }: { h: Pick<Hoja, 'icono'>; s: number }) {
  if (TIENE_DIBUJO(h.icono)) return <Senal id={h.icono} s={s} />;
  const tabler = h.icono in TRAZO;
  return <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}><View style={{ width: s * 0.86, height: s * 0.86, borderRadius: s * 0.16, overflow: 'hidden', backgroundColor: tabler ? C.verde : h.icono === 'raya' || h.icono === 'flecha' ? C.asfalto : '#E4E9E5', alignItems: 'center', justifyContent: 'center' }}>{tabler ? <Icono n={h.icono as NombreIcono} s={s * 0.54} c="#fff" g={2.1} /> : h.icono === 'raya' ? <View style={{ flexDirection: 'row', gap: s * 0.09, height: '100%' }}><View style={{ width: s * 0.09, backgroundColor: '#F2B51D' }} /><View style={{ width: s * 0.09, backgroundColor: '#F2B51D' }} /></View> : h.icono === 'flecha' ? <Icono n="corner-up-right" s={s * 0.6} c="#fff" g={2.4} /> : <Otro id={h.icono} s={s * 0.64} prende />}</View></View>;
});
/** Fuera del español, la frase va también en español chiquito: así se llega al examen conociendo las palabras. */
const Doble = ({ x, i, t = 16.5, st }: { x: readonly [string, string, string]; i: Idioma; t?: number; st?: object }) => <View style={[{ flex: 1 }, st]}><Tx t={t} style={{ lineHeight: t * 1.34 }}>{x[deTres(i)]}</Tx>{i !== 'es' && x[0] !== x[deTres(i)] && <Tx t={13.5} c={C.gris} style={{ lineHeight: 18 }}>{x[0]}</Tx>}</View>;
/** Lo que separa un pedazo del siguiente dentro de la misma parte. */
export const ENTRE: Record<Pieza['k'], number> = { tabla: 1, senales: 16, cruces: 12, rayas: 12, colores: 8, dibujos: 10, truco: 0 };
export const Titulo = ({ t }: { t: string }) => <Tx t={19} p="g" style={{ marginBottom: 6 }}>{t}</Tx>;
/** En cuántos pedazos se puede cortar una parte: por fila, o por renglón de dibujos. */
export const pedazos = (p: Pieza) => (p.k === 'truco' ? 1 : p.k === 'senales' ? Math.ceil(p.ids.length / 3) : p.k === 'cruces' ? Math.ceil(p.f.length / 2) : p.f.length);
/** Una parte de la hoja: tabla, señales, calle pintada, colores, cruces, dibujos o una frase para recordar. */
export const Parte = memo(function Parte({ p, i, w, de, a: hasta }: { p: Pieza; i: Idioma; w: number; /** solo los pedazos de `de` a `a` */ de: number; a: number }) {
  if (p.k === 'tabla') {
    // Los datos cortos van grandes; si todos son palabras, la columna se ensancha.
    const datos = p.f.map(([a]) => (typeof a === 'string' ? a : a[deTres(i)])), cortos = Math.max(...datos.map((x) => x.length)) <= 2, numeros = p.f.every(([a]) => typeof a === 'string' && /\d/.test(a)), palabra = i === 'es' ? 0 : Math.max(...p.f.map(([a]) => (typeof a === 'string' ? 0 : Math.max(...a[0].split(' ').map((y) => y.length))))), ancho = Math.max(palabra * 8 + 4, cortos ? 50 : numeros ? (Math.max(...datos.map((x) => x.length)) <= 3 ? 72 : 96) : 108);
    return <View>{p.t && <Titulo t={p.t[deTres(i)]} />}{p.f.slice(de, hasta).map(([a, x], j) => { const k = de + j, d = datos[k], n = d.length < 7 && /^[\d½A-Z+−Q]/.test(d) && /[\d½+−]|^[A-Z]$/.test(d); return <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 8, borderTopWidth: j || p.t ? 1 : 0, borderTopColor: C.linea }}><View style={{ width: ancho }}><Tx t={n ? 27 : 16.5} p="g" c={C.verde} style={{ lineHeight: n ? 32 : 21, letterSpacing: n ? -0.6 : 0 }} maxFontSizeMultiplier={1.1}>{d}</Tx>{!n && typeof a !== 'string' && a[0] !== d && <Tx t={13.5} c={C.gris} style={{ lineHeight: 17 }}>{a[0]}</Tx>}</View><Doble x={x} i={i} /></View>; })}</View>;
  }
  if (p.k === 'senales') { const lado = Math.floor((w - 20) / 3); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16 }}>{p.ids.slice(de * 3, hasta * 3).map((id) => { const s = senal(id); return <View key={id} style={{ width: lado, alignItems: 'center', gap: 5 }}><Senal id={id} s={Math.min(84, lado - 10)} /><Tx t={14} p="m" centro style={{ lineHeight: 17.5 }}>{s.n.es}</Tx>{i !== 'es' && <Tx t={13} c={C.gris} centro style={{ lineHeight: 16 }}>{s.n[i]}</Tx>}</View>; })}</View>; }
  if (p.k === 'rayas') { const an = Math.min(150, w * 0.4); return <View style={{ gap: 12 }}>{p.f.slice(de, hasta).map(([k, x]) => <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Raya k={k} w={an} h={76} /><Doble x={x} i={i} /></View>)}</View>; }
  if (p.k === 'colores') return <View style={{ gap: 8 }}>{p.f.slice(de, hasta).map(([c, n, x]) => <View key={c} style={{ flexDirection: 'row', alignItems: 'stretch', gap: 14, minHeight: 50 }}><View style={{ width: 112, borderRadius: 7, backgroundColor: c, justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 6 }}><Tx t={16} p="g" c={c === '#F2B51D' ? C.tinta : '#fff'} style={{ lineHeight: 20 }}>{n[deTres(i)]}</Tx>{i !== 'es' && <Tx t={13} c={c === '#F2B51D' ? C.tinta : '#fff'} style={{ lineHeight: 16 }}>{n[0]}</Tx>}</View><Doble x={x} i={i} st={{ alignSelf: 'center' }} /></View>)}</View>;
  if (p.k === 'cruces') { const an = Math.floor((w - 12) / 2); return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{p.f.slice(de * 2, hasta * 2).map(([id, x]) => { const it = item(id); return it.f === 'cruce' ? <View key={id} style={{ width: an }}><View pointerEvents="none" style={{ borderRadius: 10, overflow: 'hidden', width: an, height: an }}><View style={{ margin: -an * 0.2 }}><CruceVivo numera corta={an * 0.2} e={it.c.escena} orden={it.c.orden} lado={an * 1.4} idioma={i} prende estado="espera" toque={null} alTocar={NADA} /></View></View><Doble x={x} i={i} t={15} st={{ marginTop: 6 }} /></View> : null; })}</View>; }
  if (p.k === 'dibujos') return <View style={{ gap: 10 }}>{p.f.slice(de, hasta).map(([id, x]) => <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><View style={{ width: 104, height: 78, borderRadius: 10, backgroundColor: '#E4E9E5', alignItems: 'center', justifyContent: 'center' }}><Otro id={id} s={70} prende /></View><Doble x={x} i={i} /></View>)}</View>;
  return <View style={{ borderLeftWidth: 5, borderLeftColor: C.ambar, paddingLeft: 14, paddingVertical: 3 }}><Tx t={17.5} p="m" style={{ lineHeight: 24 }}>{p.x[deTres(i)]}</Tx></View>;
});
