import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { CARRERAS, MATERIAS, ORDEN } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { IDIOMAS, tr, type Idioma } from '../idioma.ts';
import { C, F } from '../tema.ts';
import { Boton, e, Ficha, H, I, Icono, Pantalla, T } from '../ui.tsx';
import { Volcan } from '../Volcan.tsx';

export function Escoger({ carrera, mats, onCambio }: { carrera: string; mats: Materia[]; onCambio: (c: string, m: Materia[]) => void }) {
  // Primero una sola pregunta: la carrera. Las pruebas aparecen cuando ya hay algo que mostrar.
  const [otra, setOtra] = useState(!carrera && mats.length > 0), pruebas = otra || mats.length > 0;
  return <View>
    {otra ? null : <View style={{ borderTopWidth: 1, borderColor: C.linea }}>{CARRERAS.filter(([n]) => !carrera || n === carrera).map(([n, m]) => <Pressable key={n} testID={`carrera-${n}`} accessibilityRole="button" accessibilityLabel={tr(n)} accessibilityState={{ selected: carrera === n }} onPress={() => (carrera === n ? onCambio('', []) : onCambio(n, m))} style={({ pressed }) => [e.renglon, { minHeight: 52, paddingVertical: 8 }, pressed && { backgroundColor: '#EEF3F3' }]}>
      <T style={{ flex: 1, fontFamily: F.m, fontSize: 18, lineHeight: 23 }}>{tr(n)}</T><Icono d={carrera === n ? I.si : I.sigue} color={C.gris} tam={18} /></Pressable>)}</View>}
    {pruebas ? <><T style={{ marginTop: otra ? 0 : 18, marginBottom: 8 }}>{tr(otra ? 'Escogé tus pruebas:' : 'Tus pruebas:')}</T>
      <View style={e.filas}>{ORDEN.map((m) => <Ficha key={m} testID={`mat-${m}`} texto={tr(MATERIAS[m].nombre)} activa={mats.includes(m)} onPress={() => onCambio(carrera, mats.includes(m) ? mats.filter((x) => x !== m) : ORDEN.filter((x) => x === m || mats.includes(x)))} />)}</View>
      <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 12 }}>{tr('Ciclo 2027, Campus Central. Confirmá en sun.usac.edu.gt.')}</T></> : null}
    <Boton testID="otra-carrera" tono="texto" style={{ marginTop: 10 }} texto={tr(otra ? 'Ver las carreras' : carrera ? 'Cambiar de carrera' : 'Otra carrera')} onPress={() => { if (carrera) onCambio('', []); else setOtra(!otra); }} />
  </View>;
}
/** Un solo toque: al escoger la carrera ya empieza la primera subida. Las pruebas se ven y se cambian en Ajustes. */
export function Bienvenida({ empezar, idioma, ponerIdioma }: { idioma: Idioma; ponerIdioma: (i: Idioma) => void; empezar: (carrera: string, mats: Materia[]) => void }) {
  const [c, setC] = useState(''), [m, setM] = useState<Materia[]>([]), { width } = useWindowDimensions();
  return <Pantalla banda={<View style={{ marginHorizontal: -20, marginBottom: -22, alignItems: 'center' }}><View style={{ alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center', backgroundColor: C.noche }}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Pressable key={i} testID={`idioma-${i}`} accessibilityRole="button" accessibilityLabel={IDIOMAS[i]} accessibilityState={{ selected: i === idioma }} onPress={() => ponerIdioma(i)} style={{ minHeight: 44, minWidth: 84, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderColor: i === idioma ? C.maiz : 'transparent' }}><T style={{ fontFamily: F.m, fontSize: 17, lineHeight: 22, color: C.nube }}>{IDIOMAS[i]}</T></Pressable>)}</View><Volcan color={MATERIAS[m[0] ?? 'len'].color} v={0.3} ancho={Math.min(width, 560)} alto={178} /></View>} pie={!c && m.length ? <Boton testID="empezar" texto={tr('Empezar')} detalle={tr('{n} preguntas, unos {m} minutos', { n: 12, m: 5 })} onPress={() => empezar(c, m)} /> : null}>
    <H style={{ marginTop: 14, marginBottom: 14 }}>{tr('¿Qué querés estudiar en la USAC?')}</H>
    <Escoger carrera={c} mats={m} onCambio={(a, b) => { if (a && !c) { empezar(a, b); return; } setC(a); setM(b); }} />
  </Pantalla>;
}
