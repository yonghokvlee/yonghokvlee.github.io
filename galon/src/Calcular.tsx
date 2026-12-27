import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { Compartir, Enlace, Icono, Opciones, T, todo } from './base';
import { AUTOS, galonDe, limpio, montoDe, rindeDe, type Prefs } from './datos';
import { fecha, numero, plata, q, veredicto, type Comb, type Datos } from './logica';
import { C, F, M } from './tema';
import type { Textos } from './textos';

const Campo = ({ id, rotulo, antes, despues, valor, poner, alSalir }: { alSalir?: () => void;  id: string; rotulo: string; antes?: string; despues?: string; valor: string; poner: (x: string) => void }) => { const caja = useRef<TextInputInstance>(null); return <Pressable accessible={false} tabIndex={-1} onPress={() => caja.current?.focus()} style={s.campo}>
  <T style={{ flex: 1 }}>{rotulo}</T>
  <View style={s.caja}>{antes && <T style={s.unidad}>{antes}</T>}
  <TextInput ref={caja} onClick={() => todo(caja.current, valor.length)} testID={id} value={valor} onChangeText={(x) => poner(limpio(x))} keyboardType="decimal-pad" onBlur={alSalir} selectTextOnFocus maxLength={12} maxFontSizeMultiplier={1.2} accessibilityLabel={[rotulo, antes, despues].filter(Boolean).join(' ')} style={s.entrada} /></View>{despues && <T style={s.unidad}>{despues}</T>}
</Pressable>; };
// Las notas no se quitan al escribir: el campo de abajo se movía justo cuando la persona iba a tocarlo
const miles = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function Calcular({ d, p, t, cambiar }: { d: Datos; p: Prefs; t: Textos; cambiar: (x: Partial<Prefs>) => void }) {
  const { dinero, km, entre } = p, [rinde, setRinde] = useState(String(rindeDe(p))), [porHoras, setPorHoras] = useState(false);
  const v = veredicto(d, p, p.comb, p.servicio, 30), de = [v.fecha, p.dep, p.mun, p.comb, p.servicio].join('/'), propio = p.propio?.de === de ? p.propio.x : null, texto = propio ?? v.techo.toFixed(2), precio = galonDe(texto), rn = numero(rinde), r = rn >= 1 && rn <= 400 ? rn : 0, gal = precio ? montoDe(dinero) / precio : 0, kms = numero(km) < 1e4 ? numero(km) : 0, viaje = r ? kms / r : 0;
  // El precio escrito se queda mientras valga la comparación: con otro informe, lugar o combustible vuelve lo usual
  const poner = (x: string) => cambiar({ propio: { x, de } });
  // El aviso va debajo del campo que hay que corregir
  const falta = (id: string, texto = t.falta) => <T testID={`falta-${id}`} accessibilityLiveRegion="polite" style={s.falta}>{texto}</T>;
  return <View testID="calcular" style={s.todo}>
    <View style={{ paddingBottom: 10 }}><Opciones activa={p.cuenta} elegir={(cuenta) => cambiar({ cuenta })} lista={[{ k: 0, id: 'cuenta-0', texto: t.cuentaDinero }, { k: 1, id: 'cuenta-1', texto: t.cuentaViaje }]} /></View>
    {/* Primero lo que la persona vino a preguntar y su respuesta; debajo, los datos con que se calculó */}
    {p.cuenta === 0 ? <><T accessibilityRole="header" style={s.titulo}>{t.alcanza}</T>
    <Campo id="calc-dinero" rotulo={t.dinero} antes="Q" valor={dinero} poner={(x) => cambiar({ dinero: x })} />
    {!montoDe(dinero) && falta('calc-dinero', t.montoMal)}
    {gal && r ? <View accessibilityLiveRegion="polite" style={s.resultado}><T style={s.claro}>{t.alcanzaPara}</T><T testID="calc-km" style={s.grande}>{t.resKm(Math.round(gal * r).toLocaleString('en-US'))}</T><T testID="calc-galones" style={s.claro}>{t.resGal(miles(gal))}</T></View> : null}</> : <>
    <T accessibilityRole="header" style={s.titulo}>{t.viaje}</T>
    <Campo id="calc-viaje" rotulo={t.km} despues="km" valor={km} poner={(x) => { setPorHoras(false); cambiar({ km: x }); }} />
    {!kms && !!km && falta('calc-viaje', t.kmMal)}
    <Enlace testID="ver-km" url={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${p.mun}, ${p.dep}, Guatemala`)}`} style={{ minHeight: 44, justifyContent: 'center' }}><T style={{ textDecorationLine: 'underline' }}>{t.verKm}</T></Enlace>
    {/* Quien no sabe los kilómetros sí sabe cuánto tarda. 40 km/h es un promedio de la app, y se dice. Al escribir los km se quita, para que el resultado quede a la vista */}
    {(porHoras || !km) && <><T>{t.porTiempo}</T><View style={s.tiempos}>{[0.5, 1, 2, 3, 5].map((h) => { const si = kms === h * 40; return <Pressable key={h} testID={`horas-${h}`} accessibilityRole="button" accessibilityState={{ selected: si }} onPress={() => { setPorHoras(true); cambiar({ km: String(h * 40) }); }} style={[s.tiempo, si && { backgroundColor: C.tinta }]}><T style={si && { color: C.blanco }}>{h < 1 ? '30 min' : `${h} h`}</T></Pressable>; })}</View><T style={[s.gris, { marginTop: 4 }]}>{t.aVelocidad}</T></>}
    {viaje && precio ? <View accessibilityLiveRegion="polite" style={s.resultado}><T testID="calc-costo" style={s.grande}>{plata(viaje * precio)}</T><T style={s.claro}>{t.resViaje(miles(viaje))}</T>
      <View style={s.entre}><T style={[s.claro, { flex: 1 }]}>{t.entre2}</T>
        <Pressable testID="entre-menos" accessibilityRole="button" accessibilityLabel={`${t.entre2} -1`} disabled={entre < 2} onPress={() => cambiar({ entre: entre - 1 })} style={[s.paso, entre < 2 && { opacity: 0.35 }]}><Icono de="menos" color={C.blanco} /></Pressable>
        <T testID="entre" style={[s.claro, { minWidth: 28, textAlign: 'center', fontFamily: F.fuerte }]}>{entre}</T>
        <Pressable testID="entre-mas" accessibilityRole="button" accessibilityLabel={`${t.entre2} +1`} disabled={entre > 19} onPress={() => cambiar({ entre: entre + 1 })} style={s.paso}><Icono de="mas" color={C.blanco} /></Pressable></View>
      {entre > 1 && <T testID="cada-uno" style={[s.claro, { fontFamily: F.fuerte, fontSize: 22, lineHeight: 28 }]}>{t.cadaUno(plata((viaje * precio) / entre))}</T>}
      <Compartir testID="mandar-viaje" estilo="claro" texto={t.compartir} copiado={t.copiado} mensaje={() => `${t.mensajeViaje(km, plata(viaje * precio))}${entre > 1 ? `, ${t.cadaUno(plata((viaje * precio) / entre))}` : ''}`} /></View> : null}</>}
    <View style={{ marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderColor: C.linea }}>
    <Opciones<Comb> activa={p.comb} elegir={(comb) => { cambiar({ comb }); }} lista={([0, 1, 2] as Comb[]).map((c) => ({ k: c, id: `comb-${c}`, texto: t.comb[c] }))} />
    <Campo id="calc-precio" rotulo={`${t.conPrecio}, ${(p.servicio === 'c' ? t.completo : t.auto).toLowerCase()}`} antes="Q" valor={texto} poner={poner} alSalir={() => { if (propio !== null && precio) poner(precio.toFixed(2)); }} />
    {!precio ? falta('calc-precio', t.precioMal) : <T testID="calc-fecha" style={s.gris}>{propio === null ? t.calcFecha(fecha(v.fecha, p.idioma)) : t.loUsual(q(v.techo))}</T>}
    <Campo id="calc-rinde" rotulo={t.rinde} despues={t.porGal} valor={rinde} poner={(x) => { setRinde(x); const n = numero(x); if (n >= 1 && n <= 400) cambiar({ rinde: n }); }} alSalir={() => { if (r) setRinde(String(r)); }} />
    {!r ? falta('calc-rinde', t.rindeMal) : <T aria-hidden={!!p.rinde} style={[s.gris, !!p.rinde && { opacity: 0 }]}>{t.rindeNota(t.autos[AUTOS.find(([, g]) => g === p.auto)?.[0] ?? 'carro'])}</T>}
    </View>
  </View>;
}
const s = StyleSheet.create({
  todo: { flexGrow: 1, paddingHorizontal: M, paddingBottom: 20 },
  campo: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tiempos: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 6 },
  tiempo: { minHeight: 44, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3 },
  unidad: { fontFamily: F.fuerte },
  entrada: { minHeight: 44, width: 86, outlineStyle: 'solid', outlineWidth: 0, textAlign: 'right', fontFamily: F.fuerte, fontSize: 24, color: C.tinta, padding: 0 },
  caja: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.tinta, borderRadius: 3, paddingHorizontal: 10, backgroundColor: C.blanco },
  titulo: { fontFamily: F.fuerte, fontSize: 24, lineHeight: 30, marginTop: 6 },
  resultado: { backgroundColor: C.noche, borderRadius: 3, paddingHorizontal: 16, paddingVertical: 12, marginTop: 12 },
  grande: { fontFamily: F.fuerte, fontSize: 34, lineHeight: 40, color: C.ambar },
  claro: { color: C.blanco },
  entre: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, borderTopWidth: 1, borderColor: '#33443F', paddingTop: 8 },
  paso: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.blanco, borderRadius: 3 },
  gris: { fontSize: 16, lineHeight: 21, color: C.gris, marginTop: -2, marginBottom: 6 },
  falta: { fontSize: 16, lineHeight: 21, color: C.alto },
});
