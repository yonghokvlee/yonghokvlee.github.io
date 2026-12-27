import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { Opciones, T } from './base';
import { limpio, rindeDe, type Prefs } from './datos';
import { fecha, numero, plata, veredicto, type Comb, type Datos } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

const Campo = ({ id, rotulo, antes, despues, valor, poner }: { id: string; rotulo: string; antes?: string; despues?: string; valor: string; poner: (x: string) => void }) => { const caja = useRef<TextInputInstance>(null); return <Pressable accessible={false} tabIndex={-1} onPress={() => caja.current?.focus()} style={s.campo}>
  <T style={{ flex: 1 }}>{rotulo}</T>
  <View style={s.caja}>{antes && <T style={s.unidad}>{antes}</T>}
  <TextInput ref={caja} testID={id} value={valor} onChangeText={(x) => poner(limpio(x))} keyboardType="decimal-pad" selectTextOnFocus maxLength={12} maxFontSizeMultiplier={1.2} accessibilityLabel={[rotulo, antes, despues].filter(Boolean).join(' ')} style={s.entrada} /></View>{despues && <T style={s.unidad}>{despues}</T>}
</Pressable>; };
// Las notas no se quitan al escribir: el campo de abajo se movía justo cuando la persona iba a tocarlo
const miles = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Lo último que se escribió; se queda mientras la app esté abierta. */
export type Cuenta = { dinero: string; km: string };
export function Calcular({ d, p, t, cambiar, cuenta, contar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void; cuenta: Cuenta; contar: (x: Cuenta) => void }) {
  const [propio, setPropio] = useState<string | null>(null), { dinero, km } = cuenta, [rinde, setRinde] = useState(String(rindeDe(p)));
  const v = veredicto(d, p, p.comb, p.servicio, 30), texto = propio ?? v.techo.toFixed(2), precio = numero(texto), r = numero(rinde), gal = precio ? numero(dinero) / precio : 0, viaje = r ? numero(km) / r : 0;
  // El aviso va debajo del campo que hay que corregir
  const falta = (id: string) => <T testID={`falta-${id}`} accessibilityLiveRegion="polite" style={s.falta}>{t.falta}</T>;
  return <View testID="calcular" style={s.todo}>
    <Opciones<Comb> activa={p.comb} elegir={(comb) => { cambiar({ comb }); setPropio(null); }} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
    <Campo id="calc-precio" rotulo={`${t.conPrecio}, ${(p.servicio === 'c' ? t.completo : t.auto).toLowerCase()}`} antes="Q" valor={texto} poner={setPropio} />
    {!precio ? falta('calc-precio') : <T testID="calc-fecha" aria-hidden={propio !== null} style={[s.gris, propio !== null && { opacity: 0 }]}>{t.calcFecha(fecha(v.fecha, p.idioma))}</T>}
    <Campo id="calc-rinde" rotulo={t.rinde} despues={t.porGal} valor={rinde} poner={(x) => { setRinde(x); const n = numero(x); if (n >= 1 && n <= 400) cambiar({ rinde: n }); }} />
    {!r ? falta('calc-rinde') : <T aria-hidden={!!p.rinde} style={[s.gris, !!p.rinde && { opacity: 0 }]}>{t.rindeNota}</T>}
    <T accessibilityRole="header" style={s.titulo}>{t.alcanza}</T>
    <Campo id="calc-dinero" rotulo={t.dinero} antes="Q" valor={dinero} poner={(x) => contar({ ...cuenta, dinero: x })} />
    {!numero(dinero) && falta('calc-dinero')}
    {gal && r ? <View accessibilityLiveRegion="polite" style={s.resultado}><T style={s.claro}>{t.alcanzaPara}</T><T testID="calc-km" style={s.grande}>{t.resKm(Math.round(gal * r).toLocaleString('en-US'))}</T><T testID="calc-galones" style={s.claro}>{t.resGal(miles(gal))}</T></View> : null}
    <T accessibilityRole="header" style={s.titulo}>{t.viaje}</T>
    <Campo id="calc-viaje" rotulo={t.km} despues="km" valor={km} poner={(x) => contar({ ...cuenta, km: x })} />
    {!numero(km) && falta('calc-viaje')}
    {viaje && precio ? <View accessibilityLiveRegion="polite" style={s.resultado}><T testID="calc-costo" style={s.grande}>{plata(viaje * precio)}</T><T style={s.claro}>{t.resViaje(miles(viaje))}</T></View> : null}
  </View>;
}
const s = StyleSheet.create({
  todo: { flexGrow: 1, paddingHorizontal: M, paddingBottom: 20 },
  campo: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 },
  unidad: { fontFamily: F.fuerte },
  entrada: { minHeight: 44, width: 86, outlineStyle: 'solid', outlineWidth: 0, textAlign: 'right', fontFamily: F.fuerte, fontSize: 24, color: C.tinta, padding: 0 },
  caja: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 10, backgroundColor: C.blanco },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, marginTop: 22 },
  resultado: { backgroundColor: C.noche, borderRadius: 3, paddingHorizontal: 16, paddingVertical: 12, marginTop: 12 },
  grande: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 40, color: C.ambar },
  claro: { color: C.blanco },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris, marginTop: -2, marginBottom: 6 },
  falta: { fontSize: 16, lineHeight: 21, color: C.alto },
});
