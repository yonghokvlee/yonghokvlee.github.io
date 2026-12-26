import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Opciones, T } from './base';
import { rindeDe, type Prefs } from './datos';
import { fecha, q, veredicto, type Comb, type Datos } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

/** Acepta coma o punto; lo que no es número cuenta como cero. */
const num = (x: string) => { const n = Number(x.replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0; };
const limpio = (x: string) => x.replace(/[^\d.,]/g, '').slice(0, 7);
const Campo = ({ id, rotulo, antes, despues, valor, poner }: { id: string; rotulo: string; antes?: string; despues?: string; valor: string; poner: (x: string) => void }) => <View style={s.campo}>
  <T style={{ flex: 1 }}>{rotulo}</T>
  <View style={s.caja}>{antes && <T style={s.unidad}>{antes}</T>}
  <TextInput testID={id} value={valor} onChangeText={(x) => poner(limpio(x))} keyboardType="decimal-pad" selectTextOnFocus maxLength={7} maxFontSizeMultiplier={1.2} accessibilityLabel={[rotulo, antes, despues].filter(Boolean).join(' ')} style={s.entrada} /></View>{despues && <T style={s.unidad}>{despues}</T>}
</View>;
export function Calcular({ d, p, t, cambiar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void }) {
  const [propio, setPropio] = useState<string | null>(null), [dinero, setDinero] = useState('100'), [km, setKm] = useState('100'), [rinde, setRinde] = useState(String(rindeDe(p)));
  const v = veredicto(d, p, p.comb, p.servicio, 30), texto = propio ?? v.techo.toFixed(2), precio = num(texto), r = num(rinde), gal = precio ? num(dinero) / precio : 0, viaje = r ? num(km) / r : 0;
  // El aviso va debajo del campo que hay que corregir
  const falta = (id: string) => <T testID={`falta-${id}`} accessibilityLiveRegion="polite" style={s.falta}>{t.falta}</T>;
  return <View testID="calcular" style={s.todo}>
    <Opciones<Comb> activa={p.comb} elegir={(comb) => { cambiar({ comb }); setPropio(null); }} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
    <Campo id="calc-precio" rotulo={`${t.conPrecio}, ${(p.servicio === 'c' ? t.completo : t.auto).toLowerCase()}`} antes="Q" valor={texto} poner={setPropio} />
    {!precio ? falta('calc-precio') : propio === null && <T testID="calc-fecha" style={s.gris}>{t.calcFecha(fecha(v.fecha, p.idioma))}</T>}
    <Campo id="calc-rinde" rotulo={t.rinde} despues={t.porGal} valor={rinde} poner={(x) => { setRinde(x); const n = num(x); if (n >= 1 && n <= 400) cambiar({ rinde: n }); }} />
    {!r ? falta('calc-rinde') : !p.rinde && <T style={s.gris}>{t.rindeNota}</T>}
    <T accessibilityRole="header" style={s.titulo}>{t.alcanza}</T>
    <Campo id="calc-dinero" rotulo={t.dinero} antes="Q" valor={dinero} poner={setDinero} />
    {!num(dinero) && falta('calc-dinero')}
    {gal && r ? <View accessibilityLiveRegion="polite" style={s.resultado}><T style={s.claro}>{t.alcanzaPara}</T><T testID="calc-km" style={s.grande}>{t.resKm(Math.round(gal * r).toLocaleString('en-US'))}</T><T testID="calc-galones" style={s.claro}>{t.resGal(gal.toFixed(2))}</T></View> : null}
    <T accessibilityRole="header" style={s.titulo}>{t.viaje}</T>
    <Campo id="calc-viaje" rotulo={t.km} despues="km" valor={km} poner={setKm} />
    {!num(km) && falta('calc-viaje')}
    {viaje && precio ? <View accessibilityLiveRegion="polite" style={s.resultado}><T testID="calc-costo" style={s.grande}>{q(viaje * precio)}</T><T style={s.claro}>{t.resViaje(viaje.toFixed(2))}</T></View> : null}
  </View>;
}
const s = StyleSheet.create({
  todo: { flexGrow: 1, paddingHorizontal: M, paddingBottom: 20 },
  campo: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 },
  unidad: { fontFamily: F.fuerte },
  entrada: { minHeight: 44, width: 70, outlineStyle: 'solid', outlineWidth: 0, textAlign: 'right', fontFamily: F.fuerte, fontSize: 24, color: C.tinta, padding: 0 },
  caja: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 10, backgroundColor: C.blanco },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, marginTop: 22 },
  resultado: { backgroundColor: C.noche, borderRadius: 3, paddingHorizontal: 16, paddingVertical: 12, marginTop: 12 },
  grande: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 40, color: C.ambar },
  claro: { color: C.blanco },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris, marginTop: -2, marginBottom: 6 },
  falta: { fontSize: 16, lineHeight: 21, color: C.alto },
});
