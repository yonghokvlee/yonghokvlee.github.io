import { useState } from 'react';
import { Linking, View } from 'react-native';
import { ITEMS } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Cambiar, Datos } from '../guardado.ts';
import { IDIOMAS, miles, tr, type Idioma } from '../idioma.ts';
import { HAY_AVISOS } from '../avisos';
import { altura, dominio } from '../logic/repaso.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, e, Ficha, H, Pantalla, T, useAtras } from '../ui.tsx';
import { Escoger } from './Bienvenida.tsx';

export function Avance({ datos, salir }: { datos: Datos; salir: () => void }) {
  useAtras(salir); const vistas = Object.keys(datos.mem).length, firmes = Object.values(datos.mem).filter((f) => f.c >= 3).length;
  return <Pantalla titulo={tr('Mi avance')} salir={salir}>
    <View style={{ flexDirection: 'row', gap: 16, marginBottom: 6 }}>{([[vistas, 'vistas'], [firmes, 'firmes'], [datos.racha.mejor, 'mejor racha']] as const).map(([n, t]) => <View key={t} style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 30, lineHeight: 36 }}>{n}</T><T style={{ fontSize: 16, lineHeight: 21 }}>{tr(t)}</T></View>)}</View>
    <T style={{ fontSize: 17, lineHeight: 23 }}>{tr('Carpas: {n}. Cada una cubre un día sin subir.', { n: datos.racha.carpas })}</T>
    {datos.mats.map((m) => <View key={m} style={{ marginTop: 22 }}><H style={{ fontSize: 22, lineHeight: 28 }}>{tr(MATERIAS[m].nombre)}</H><T style={{ fontSize: 17, marginBottom: 8 }}>{tr('{a} de {b} m', { a: miles(altura(datos.mem, m)), b: miles(MATERIAS[m].metros) })}</T>
      <View style={{ gap: 11 }}>{MATERIAS[m].temas.map((t, k) => <View key={t}><T style={{ fontSize: 17, lineHeight: 23 }}>{tr(t)}</T><Barra v={dominio(datos.mem, m, k)} color={MATERIAS[m].color} /></View>)}</View></View>)}
  </Pantalla>;
}
export function meses(hoy: Date): { k: string; t: Date }[] { return Array.from({ length: 11 }, (_, i) => { const t = new Date(hoy.getFullYear(), hoy.getMonth() + 1 + i, 1); return { k: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`, t }; }); }
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function Ajustes({ datos, cambiar, idioma, salir, avisos }: { datos: Datos; cambiar: Cambiar; idioma: Idioma; salir: () => void; avisos: (v: boolean) => void }) {
  const [sel, setSel] = useState({ carrera: datos.carrera, mats: datos.mats }); useAtras(salir); const S = ({ children }: { children: string }) => <H style={{ fontSize: 21, lineHeight: 27, marginTop: 26, marginBottom: 10 }}>{children}</H>;
  return <Pantalla titulo={tr('Ajustes')} salir={salir}>
    <H style={{ fontSize: 21, lineHeight: 27, marginBottom: 10 }}>{tr('Tus pruebas')}</H><Escoger carrera={sel.carrera} mats={sel.mats} onCambio={(carrera, mats) => { setSel({ carrera, mats }); if (mats.length) cambiar({ carrera, mats, curso: null, reto: { dia: 0, res: [] } }); }} />
    <S>{tr('¿En qué mes es tu prueba?')}</S><View style={e.filas}><Ficha testID="mes-no" texto={tr('Todavía no sé')} activa={!datos.prueba} onPress={() => cambiar({ prueba: '' })} />{meses(new Date()).map(({ k, t }) => <Ficha key={k} testID={`mes-${k}`} texto={tr(MES[t.getMonth()])} activa={datos.prueba === k} onPress={() => cambiar({ prueba: k })} />)}</View>
    {HAY_AVISOS ? <><S>{tr('Recordatorio diario, 7 p. m.')}</S><View style={e.filas}><Ficha testID="aviso-si" texto={tr('Sí')} activa={datos.avisos} onPress={() => avisos(true)} /><Ficha testID="aviso-no" texto={tr('No')} activa={!datos.avisos} onPress={() => avisos(false)} /></View></> : null}
    <S>{tr('Sonido')}</S><View style={e.filas}><Ficha testID="sonido-si" texto={tr('Sí')} activa={datos.sonido} onPress={() => cambiar({ sonido: true })} /><Ficha testID="sonido-no" texto={tr('No')} activa={!datos.sonido} onPress={() => cambiar({ sonido: false })} /></View>
    <S>{tr('Idioma')}</S><View style={e.filas}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Ficha key={i} testID={`idioma-${i}`} texto={IDIOMAS[i]} activa={idioma === i} onPress={() => cambiar({ idioma: i })} />)}</View><T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 8 }}>{tr('Las preguntas siempre van en español, como en la prueba.')}</T>
    <S>{tr('Sobre Satis')}</S>
    <T>{tr('Satis es una app independiente. No es de la USAC ni del SUN, y no garantiza ningún resultado. Las {n} preguntas son originales y siguen los temas de las guías que publica el SUN.', { n: ITEMS.length })}</T>
    <Boton testID="sun" tono="claro" style={{ marginTop: 12 }} texto={tr('Ver la información oficial del SUN')} onPress={() => { Linking.openURL('https://sun.usac.edu.gt').catch(() => {}); }} /><Boton testID="reportar" tono="texto" style={{ marginTop: 6 }} texto={tr('Avisar de un error en una pregunta')} onPress={() => { Linking.openURL('https://github.com/yonghokvlee/yonghokvlee.github.io/issues').catch(() => {}); }} />
  </Pantalla>;
}
