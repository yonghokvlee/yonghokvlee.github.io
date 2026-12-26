import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, ScrollView, View } from 'react-native';
import type { Estado } from '../guardado.ts';
import type { Item } from '../data/tipos.ts';
import { hecha, tanda, type HojaLista } from '../motor.ts';
import { C } from '../tema.ts';
import { deTres, tx } from '../textos.ts';
import { Barra, Boton, Tx } from '../ui/Base.tsx';
import { enunciado, Respuesta } from '../ui/Pregunta.tsx';
import { pedazos, Parte } from '../ui/Piezas.tsx';
type Trozo = { p: number; a: number; b: number };
const HUECO = 20, TITULO = 32;
/** Reparte los pedazos en tarjetas que caben en `alto`: las menos posibles, sin partir una tabla si se puede evitar ni dejar una fila suelta. */
function repartir(uno: Trozo[], altos: number[], conTitulo: (p: number) => boolean, alto: number): Trozo[][] {
  const n = uno.length, costo = [0, ...Array<number>(n).fill(Infinity)], desde = Array<number>(n + 1).fill(0), solo = (k: number, sube: number) => uno[k + sube]?.p !== uno[k].p;
  for (let a = 0; a < n; a++) for (let b = a, mide = 0; b < n; b++) {
    const sigue = b > a && uno[b - 1].p === uno[b].p; mide += altos[b] + (b === a ? 0 : sigue ? 16 - (conTitulo(uno[b].p) ? TITULO : 0) : HUECO);
    if (mide > alto && b > a) break;
    const corta = b + 1 < n && uno[b + 1].p === uno[b].p, suelta = (corta && (b === a || solo(b, -1))) || (a > 0 && uno[a - 1].p === uno[a].p && (b === a || solo(a, 1)));
    const x = costo[a] + 10 + (corta ? 4 : 0) + (suelta ? 5 : 0) + 3 * (1 - Math.min(1, mide / alto)) ** 2; if (x < costo[b + 1]) { costo[b + 1] = x; desde[b + 1] = a; }
  }
  const sale: Trozo[][] = [];
  for (let b = n; b > 0; b = desde[b]) sale.unshift(uno.slice(desde[b], b).reduce<Trozo[]>((t, x) => { const u = t.at(-1); if (u?.p === x.p) u.b = x.b; else t.push({ ...x }); return t; }, []));
  return sale;
}
/** Un tema en tarjetas: cada una cabe en la pantalla y se pasa con un botón. Al final se contestan sus preguntas. */
export function Leer({ e, h, w, alto, alSalir, contestar }: { e: Estado; h: HojaLista; w: number; /** alto de la pantalla */ alto: number; alSalir: () => void; contestar: (items: Item[]) => void }) {
  const i = e.idioma, ex = i === 'es' ? undefined : i, faltan = h.preguntas.filter((x) => !e.mem[x.id]), van = tanda(faltan.length ? faltan : h.preguntas), ya = hecha(e.mem, h), nuevo = !Object.keys(e.mem).length;
  const uno = useMemo(() => h.p.flatMap((p, k) => Array.from({ length: pedazos(p) }, (_, j): Trozo => ({ p: k, a: j, b: j + 1 }))), [h]);
  const [altos, setAltos] = useState<Record<number, number>>({}), [caja, setCaja] = useState(0), [n, setN] = useState(0), [lista, setLista] = useState(false);
  const listo = caja > 0 && uno.every((_, k) => altos[k] !== undefined);
  const tarjetas = useMemo(() => (listo ? repartir(uno, uno.map((_, k) => altos[k]), (p) => { const x = h.p[p]; return x.k === 'tabla' && !!x.t; }, caja - 26) : []), [listo, uno, altos, caja, h]);
  const va = Math.min(n, Math.max(0, tarjetas.length - 1)), ultima = listo && va === tarjetas.length - 1, atras = () => (lista ? setLista(false) : va ? setN(va - 1) : alSalir());
  // El botón de atrás del teléfono también regresa una tarjeta; en la primera, sale del tema.
  useEffect(() => { if (!lista && !va) return; const s = BackHandler.addEventListener('hardwareBackPress', () => { atras(); return true; }); return () => s.remove(); }, [lista, va]);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <Barra t={h.t[deTres(i)]} alSalir={atras} />
      {lista ? <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 26 }}>
        <Tx t={15} c={C.gris} style={{ marginBottom: 8 }}>{tx(i, 'loQuePreguntanSub')}</Tx>
        {h.preguntas.filter((x) => x.f !== 'senal' && x.f !== 'velo' && x.f !== 'cruce' && x.f !== 'calle').map((x) => <View key={x.id} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.linea }}><Tx t={15.5} style={{ lineHeight: 21 }}>{enunciado(x, 'es')}</Tx>{ex && <Tx t={14} c={C.gris} style={{ lineHeight: 19 }}>{enunciado(x, ex)}</Tx>}<View style={{ marginTop: 3 }}><Respuesta it={x} i={i} t={16.5} c={C.verde} /></View></View>)}
      </ScrollView> : <>
        <View testID="avance-tema" accessibilityLabel={`${va + 1}/${tarjetas.length}`} style={{ flexDirection: 'row', gap: 5, height: 5, marginHorizontal: 20 }}>{tarjetas.map((_, k) => <View key={k} style={{ flex: 1, borderRadius: 2.5, backgroundColor: k <= va ? C.verde : '#DDE4DF' }} />)}</View>
        {nuevo && <Tx t={15.5} p="m" c={C.gris} style={{ marginHorizontal: 20, marginTop: 10 }}>{tx(i, 'primeroLee')}</Tx>}
        <View style={{ flex: 1 }} onLayout={(ev) => setCaja(ev.nativeEvent.layout.height)}>
          {listo && <ScrollView key={va} testID="tarjeta" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6, gap: HUECO }}>{tarjetas[va].map((x) => <Parte key={`${x.p}-${x.a}`} p={h.p[x.p]} i={i} w={w - 40} de={x.a} a={x.b} />)}</ScrollView>}
          {/* Se mide una vez, sin que se vea, para saber qué cabe en cada tarjeta. */}
          {!listo && <View pointerEvents="none" aria-hidden style={{ position: 'absolute', left: 20, width: w - 40, opacity: 0, height: alto * 0.2, overflow: 'hidden' }}>{uno.map((x, k) => <View key={k} onLayout={(ev) => { const y = ev.nativeEvent.layout.height; setAltos((m) => ({ ...m, [k]: y })); }}><Parte p={h.p[x.p]} i={i} w={w - 40} de={x.a} a={x.b} /></View>)}</View>}
        </View>
        {/* El lugar del enlace se guarda siempre: así todas las tarjetas miden lo mismo. */}
        <View style={{ height: 44 }}>{ultima && <Pressable testID="ver-preguntas" accessibilityRole="button" onPress={() => setLista(true)} style={{ minHeight: 44, justifyContent: 'center' }}><Tx t={15.5} p="m" c={C.verde} centro>{tx(i, 'loQuePreguntan')}</Tx></Pressable>}</View>
      </>}
      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>{lista || ultima ? <Boton grande id="contestar" t={tx(i, ya ? 'otraVezHoja' : 'contestar', { n: van.length })} icono="arrow-right" alTocar={() => contestar(van)} /> : <Boton grande id="pasar" t={tx(i, 'pasar')} icono="arrow-right" alTocar={() => setN(va + 1)} />}</View>
    </View>
  );
}
