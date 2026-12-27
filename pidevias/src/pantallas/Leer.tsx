import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useAtras } from '../atras.ts';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { esFicha, hecha, numDia, tanda, type HojaLista } from '../motor.ts';
import { C } from '../tema.ts';
import { deTres, tx } from '../textos.ts';
import { Barra, Boton, Icono, Tx } from '../ui/Base.tsx';
import { Escucha } from '../ui/Escucha.tsx';
import { useLeible } from '../voz.ts';
import type { Pieza } from '../data/hojas.ts';
import { senal } from '../data/senales.ts';
import { ENTRE, pedazos, Parte, Titulo } from '../ui/Piezas.tsx';
type Trozo = { p: number; a: number; b: number };
const HUECO = 20;
/** Reparte los pedazos en tarjetas que caben en `alto`: las menos posibles, sin partir una tabla si se puede evitar ni dejar una fila suelta. */
function repartir(uno: Trozo[], altos: number[], suma: (p: number) => number, alto: number): Trozo[][] {
  const n = uno.length, costo = [0, ...Array<number>(n).fill(Infinity)], desde = Array<number>(n + 1).fill(0), solo = (k: number, sube: number) => uno[k + sube]?.p !== uno[k].p;
  for (let a = 0; a < n; a++) for (let b = a, mide = 0; b < n; b++) {
    const sigue = b > a && uno[b - 1].p === uno[b].p; mide += altos[b] + (b === a ? 0 : sigue ? suma(uno[b].p) : HUECO);
    if (mide > alto && b > a) break;
    const corta = b + 1 < n && uno[b + 1].p === uno[b].p, suelta = (corta && (b === a || solo(b, -1))) || (a > 0 && uno[a - 1].p === uno[a].p && (b === a || solo(a, 1)));
    const x = costo[a] + 10 + (corta ? 8 : 0) + (suelta ? 5 : 0) + 3 * (1 - Math.min(1, mide / alto)) ** 2; if (x < costo[b + 1]) { costo[b + 1] = x; desde[b + 1] = a; }
  }
  const sale: Trozo[][] = [];
  for (let b = n; b > 0; b = desde[b]) sale.unshift(uno.slice(desde[b], b).reduce<Trozo[]>((t, x) => { const u = t.at(-1); if (u?.p === x.p) u.b = x.b; else t.push({ ...x }); return t; }, []));
  return sale;
}
/** Lo que dice una parte, para leerlo en voz alta. */
function leible(p: Pieza, a: number, b: number): string[] {
  if (p.k === 'truco') return [p.x[0]];
  if (p.k === 'senales') return p.ids.slice(a * 3, b * 3).map((id) => senal(id).n.es);
  if (p.k === 'tabla') return [...(p.t && !a ? [p.t[0]] : []), ...p.f.slice(a, b).map(([d, x]) => `${typeof d === 'string' ? d : d[0]}: ${x[0]}`)];
  if (p.k === 'colores') return p.f.slice(a, b).map(([, n, x]) => `${n[0]}: ${x[0]}`);
  return (p.k === 'cruces' ? p.f.slice(a * 2, b * 2) : p.f.slice(a, b)).map(([, x]) => x[0]);
}
/** Un tema en tarjetas: cada una cabe en la pantalla y se pasa con un botón. Al final se contestan sus preguntas. */
export function Leer({ alLeer, alPasar, sigue, fin, e, h, w, alto, alSalir, contestar: responder, memorizar }: { /** ya se leyó, o se decidió saltarlo */ alLeer: () => void; /** en qué tarjeta va, para volver a ella; sin número, ya terminó de leer */ alPasar: (n?: number) => void; /** en qué pregunta quedó, si hay una parte a medias */ sigue?: string; fin?: boolean; e: Estado; h: HojaLista; w: number; /** alto de la pantalla */ alto: number; alSalir: () => void; contestar: (items: Item[]) => void; memorizar: (fichas: Item[], van: Item[]) => void }) {
  const i = e.idioma, faltan = h.preguntas.filter((x) => !e.mem[x.id]), van = tanda(faltan.length ? faltan : h.preguntas), todas = van.filter(esFicha), /** las que hoy ya se supieron no se repiten al volver */ sinVer = todas.filter((x) => e.fichas?.[x.id]?.[0] !== numDia(new Date())), fichas = sinVer.length ? sinVer : todas, ya = hecha(e.mem, h), nuevo = !Object.keys(e.mem).length;
  const uno = useMemo(() => h.p.flatMap((p, k) => Array.from({ length: pedazos(p) }, (_, j): Trozo => ({ p: k, a: j, b: j + 1 }))), [h]);
  const [altos, setAltos] = useState<Record<number, number>>({}), [titulos, setTitulos] = useState<Record<number, number>>({}), [caja, setCaja] = useState(0), [n, setN] = useState(fin ? 99 : e.lee?.[h.id] ?? 0), paso = useRef(0), contestar = (x: Item[]) => { if (Date.now() - paso.current > 350) { alLeer(); alPasar(); responder(x); } };
  const listo = caja > 0 && uno.every((_, k) => altos[k] !== undefined) && h.p.every((p, k) => p.k !== 'tabla' || !p.t || titulos[k] !== undefined);
  const tarjetas = useMemo(() => (listo ? repartir(uno, uno.map((_, k) => altos[k]), (p) => ENTRE[h.p[p].k] - (titulos[p] ?? 0), caja - 36) : []), [listo, uno, altos, titulos, caja, h]);
  const va = Math.min(n, Math.max(0, tarjetas.length - 1)), ultima = listo && va === tarjetas.length - 1, atras = () => (va ? setN(va - 1) : alSalir());
  useLeible(listo && tarjetas[va] ? tarjetas[va].flatMap((x) => leible(h.p[x.p], x.a, x.b)) : []);
  // Cuenta como leído al llegar a la última tarjeta o al saltar a las preguntas, no al abrirlo.
  useEffect(() => { if (!listo) return; alPasar(va); if (ultima) alLeer(); }, [listo, va, ultima]);
  // El botón de atrás del teléfono también regresa una tarjeta; en la primera, sale del tema.
  useAtras(va > 0, atras);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Barra t={h.t[deTres(i)]} alSalir={atras} extra={<Escucha i={i} />} />
      <View testID="avance-tema" accessibilityLabel={`${va + 1}/${tarjetas.length}`} style={{ flexDirection: 'row', gap: 5, height: 5, marginHorizontal: 20 }}>{tarjetas.map((_, k) => <View key={k} style={{ flex: 1, borderRadius: 2.5, backgroundColor: k <= va ? C.verde : '#DDE4DF' }} />)}</View>
      {nuevo && <Tx t={15.5} p="m" c={C.gris} style={{ marginHorizontal: 20, marginTop: 10 }}>{tx(i, 'primeroLee')}</Tx>}
      {/* Vale el alto menor que se haya visto: el botón de la última tarjeta puede ser más alto, y si contara cada cambio el reparto iría y vendría sin parar. */}
      <View style={{ flex: 1 }} onLayout={(ev) => { const y = ev.nativeEvent.layout.height; setCaja((c) => (c ? Math.min(c, y) : y)); }}>
        {listo && <ScrollView key={va} testID="tarjeta" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6, gap: HUECO }}>{tarjetas[va].map((x) => <Parte key={`${x.p}-${x.a}`} p={h.p[x.p]} i={i} w={w - 40} de={x.a} a={x.b} />)}</ScrollView>}
        {/* Se mide una vez, sin que se vea, para saber qué cabe en cada tarjeta. */}
        {!listo && <View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 20, width: w - 40, opacity: 0, height: alto * 0.2, overflow: 'hidden' }}>{uno.map((x, k) => <View key={k} onLayout={(ev) => { const y = ev.nativeEvent.layout.height; setAltos((m) => ({ ...m, [k]: y })); }}><Parte p={h.p[x.p]} i={i} w={w - 40} de={x.a} a={x.b} /></View>)}{h.p.map((p, k) => p.k === 'tabla' && p.t && <View key={`t${k}`} onLayout={(ev) => { const y = ev.nativeEvent.layout.height; setTitulos((m) => ({ ...m, [k]: y })); }}><Titulo t={p.t[deTres(i)]} /></View>)}</View>}
      </View>
      {/* El lugar del enlace se guarda siempre: así todas las tarjetas miden lo mismo. */}
      <View style={{ height: 44 }}>{!ultima && listo && <Pressable testID="seguir-ya" accessibilityRole="button" onPress={() => contestar(van)} style={({ pressed }) => ({ height: 44, marginHorizontal: 20, borderRadius: 10, borderWidth: 1.5, borderColor: C.verde, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}><Tx t={16} p="m" c={C.verde}>{tx(i, sigue ? 'examenSeguir' : 'aPreguntas')}</Tx></Pressable>}{ultima && !sigue && todas.length > 2 && <Pressable testID="memorizar" accessibilityRole="button" onPress={() => memorizar(fichas, van)} style={{ minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}><Icono n="cards" s={21} c={C.verde} /><Tx t={16} p="m" c={C.verde}>{tx(i, 'memorizarHoja')}</Tx></Pressable>}</View>
      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>{ultima ? sigue ? <Boton grande id="contestar" t={tx(i, 'examenSeguir')} sub={sigue} icono="arrow-right" alTocar={() => contestar(van)} /> : <Boton grande id="contestar" t={tx(i, ya ? 'otraVezHoja' : 'contestar', { n: van.length })} sub={h.preguntas.length > 12 && !ya ? tx(i, 'parteDe', { n: van.length < faltan.length ? 1 : 2 }) : undefined} icono="arrow-right" alTocar={() => contestar(van)} /> : <Boton grande id="pasar" t={tx(i, 'pasar')} icono="arrow-right" alTocar={() => { if (Date.now() - paso.current < 350) return; paso.current = Date.now(); setN(va + 1); }} />}</View>
    </View>
  );
}
