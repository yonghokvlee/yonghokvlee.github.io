import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { CARRERAS, MATERIAS, ORDEN } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { tr } from '../idioma.ts';
import { C } from '../tema.ts';
import { Boton, e, Ficha, H, Pantalla, T } from '../ui.tsx';
import { Volcan } from '../Volcan.tsx';

export function Escoger({ carrera, mats, onCambio }: { carrera: string; mats: Materia[]; onCambio: (c: string, m: Materia[]) => void }) {
  // Primero una sola pregunta: la carrera. Las pruebas aparecen cuando ya hay algo que mostrar.
  const [otra, setOtra] = useState(!carrera && mats.length > 0), pruebas = otra || mats.length > 0;
  return <View>
    {otra ? null : <View style={e.filas}>{CARRERAS.filter(([n]) => !carrera || n === carrera).map(([n, m]) => <Ficha key={n} testID={`carrera-${n}`} texto={n} activa={carrera === n} onPress={() => (carrera === n ? onCambio('', []) : onCambio(n, m))} />)}</View>}
    {pruebas ? <><T style={{ marginTop: otra ? 0 : 18, marginBottom: 8 }}>{tr(otra ? 'Escogé tus pruebas:' : 'Tus pruebas:')}</T>
      <View style={e.filas}>{ORDEN.map((m) => <Ficha key={m} testID={`mat-${m}`} texto={MATERIAS[m].nombre} activa={mats.includes(m)} onPress={() => onCambio(carrera, mats.includes(m) ? mats.filter((x) => x !== m) : ORDEN.filter((x) => x === m || mats.includes(x)))} />)}</View>
      <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 12 }}>{tr('Ciclo 2027, Campus Central. Confirmá en sun.usac.edu.gt.')}</T></> : null}
    <Boton testID="otra-carrera" tono="texto" style={{ marginTop: 10 }} texto={tr(otra ? 'Ver las carreras' : carrera ? 'Cambiar de carrera' : 'Mi carrera no está')} onPress={() => { if (carrera) onCambio('', []); else setOtra(!otra); }} />
  </View>;
}
export function Bienvenida({ empezar }: { empezar: (carrera: string, mats: Materia[]) => void }) {
  const [c, setC] = useState(''), [m, setM] = useState<Materia[]>([]), { width } = useWindowDimensions();
  return <Pantalla fondo={C.cielo} pie={m.length ? <Boton testID="empezar" texto={tr('Empezar')} detalle={tr('{n} preguntas, unos 5 minutos', { n: 12 })} onPress={() => empezar(c, m)} /> : null}>
    <View style={{ marginHorizontal: -18, height: 190, overflow: 'hidden', alignItems: 'center' }}><Volcan color={MATERIAS[m[0] ?? 'len'].color} v={0.3} ancho={Math.min(width, 556)} alto={190} /></View>
    <H style={{ marginTop: 14 }}>{tr('¿Qué querés estudiar en la USAC?')}</H>
    <T style={{ marginTop: 6, marginBottom: 14 }}>{tr('Cada prueba básica es un volcán. Subís un poco cada día.')}</T>
    <Escoger carrera={c} mats={m} onCambio={(a, b) => { setC(a); setM(b); }} />
  </Pantalla>;
}
