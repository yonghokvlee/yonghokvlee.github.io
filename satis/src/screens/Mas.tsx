import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { ITEMS } from '../data/banco.ts';
import { CLAVES } from '../data/claves.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import type { Cambiar, Datos } from '../guardado.ts';
import { IDIOMAS, miles, tr, type Idioma } from '../idioma.ts';
import { HAY_AVISOS } from '../avisos';
import { altura, dominio, POR_TEMA } from '../logic/repaso.ts';
import { C, F } from '../tema.ts';
import { Barra, Boton, e, Ficha, H, I, Icono, Pantalla, T, useAtras } from '../ui.tsx';
import { HALLAZGOS } from '../data/hallazgos.ts';
import { PORTADAS } from '../logic/hallazgos.ts';
import { Encontro } from './Subida.tsx';
import { Escoger } from './Bienvenida.tsx';

export type Tema = { m: Materia; t: number; /** Un solo subtema. */ s?: number };
export function Hallado({ datos, salir }: { datos: Datos; salir: () => void }) {
  useAtras(salir); return <Pantalla titulo={tr('Tus hallazgos')} salir={salir}>{[...datos.morral.ids].reverse().map((x) => { const h = PORTADAS.get(x); return h ? <Encontro key={x} h={h} /> : null; })}</Pantalla>;
}
export function Avance({ datos, salir, tema, morral }: { morral: () => void; datos: Datos; salir: () => void; tema: (x: Tema) => void }) {
  useAtras(salir); const vistas = Object.keys(datos.mem).length, firmes = Object.values(datos.mem).filter((f) => f.c >= 3).length;
  return <Pantalla titulo={tr('Mi avance')} salir={salir}>
    <View style={{ flexDirection: 'row', gap: 16, marginBottom: 6 }}>{([[vistas, 'vistas'], [firmes, 'te sabés'], [datos.racha.mejor, 'mejor racha']] as const).map(([n, t]) => <View key={t} style={{ flex: 1 }}><T style={{ fontFamily: F.g, fontSize: 30, lineHeight: 36 }}>{n}</T><T style={{ fontSize: 16, lineHeight: 21 }}>{tr(t)}</T></View>)}</View>
    <T style={{ fontSize: 17, lineHeight: 23 }}>{tr('Carpas: {n}. Cada una te cubre un día sin subir.', { n: datos.racha.carpas })}</T>
    {datos.morral.ids.length ? <Boton testID="morral" tono="claro" style={{ marginTop: 12 }} texto={tr('Tus hallazgos')} detalle={tr('{a} de {b}', { a: datos.morral.ids.filter((x) => datos.mats.includes(x.slice(0, 3) as Materia)).length, b: datos.mats.length * HALLAZGOS.len.length })} onPress={morral} /> : null}
    <T style={{ fontSize: 17, lineHeight: 23, marginTop: 14 }}>{tr('Tocá un tema para practicarlo.')}</T>
    {datos.mats.map((m) => { const u = datos.notas.filter((x) => x.m === m).slice(-1)[0]; return <View key={m} style={{ marginTop: 22 }}><H style={{ fontSize: 22, lineHeight: 28 }}>{tr(MATERIAS[m].nombre)}</H><T style={{ fontSize: 17, lineHeight: 23, marginBottom: 6 }}>{tr('{a} de {b} m', { a: miles(altura(datos.mem, m)), b: miles(MATERIAS[m].metros) })}{u ? `\n${tr(u.n >= 61 ? 'Último simulacro: {n}/100. Ya llegaste a 61.' : 'Último simulacro: {n}/100. Te faltan {m} para llegar a 61.', { n: u.n, m: 61 - u.n })}` : ''}</T>
      {MATERIAS[m].temas.map((t, k) => <Renglon key={t} id={`${m}-${k}`} nombre={tr(t)} v={dominio(datos.mem, m, k)} color={MATERIAS[m].color} tocar={() => tema({ m, t: k })} />)}</View>; })}
  </Pantalla>;
}
export function Renglon({ id, nombre, v, color, dato, tocar }: { id: string; nombre: string; v: number; color: string; dato?: string; tocar: () => void }) {
  return <Pressable testID={`tema-${id}`} accessibilityRole="button" accessibilityLabel={dato ? `${nombre}. ${dato}` : nombre} onPress={tocar} style={({ pressed }) => [{ minHeight: 52, justifyContent: 'center', paddingVertical: 6 }, pressed && { opacity: 0.6 }]}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}><T style={{ flex: 1, fontSize: 17, lineHeight: 23 }}>{nombre}</T>{dato ? <T style={{ fontFamily: F.m, fontSize: 17 }}>{dato}</T> : null}<Icono d={I.sigue} color={C.gris} tam={16} /></View><Barra v={v} color={color} /></Pressable>;
}
/** Un tema: lo básico en tres renglones y cinco preguntas. Las otras apps dejan escoger tema; aquí faltaba (ronda 27). */
export function PantallaTema({ x: { m, t }, salir, practicar }: { x: Tema; salir: () => void; practicar: () => void }) {
  useAtras(salir);
  return <Pantalla titulo={tr(MATERIAS[m].nombre)} salir={salir} pie={<Boton testID="practicar" texto={tr('Practicar este tema')} detalle={tr('{n} preguntas', { n: POR_TEMA })} onPress={practicar} />} banda={<H style={{ color: C.nube, fontSize: 36, lineHeight: 40, marginTop: 8 }}>{tr(MATERIAS[m].temas[t])}</H>}>
    <H style={{ fontSize: 21, lineHeight: 27, marginTop: 6 }}>{tr('Lo básico')}</H>
    {CLAVES[m][t].map((c) => <T key={c} style={{ paddingVertical: 12, borderBottomWidth: 1, borderColor: C.linea }}>{c}</T>)}
  </Pantalla>;
}
export function meses(hoy: Date): { k: string; t: Date }[] { return Array.from({ length: 11 }, (_, i) => { const t = new Date(hoy.getFullYear(), hoy.getMonth() + 1 + i, 1); return { k: `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`, t }; }); }
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function Ajustes({ datos, cambiar, idioma, salir, avisos }: { datos: Datos; cambiar: Cambiar; idioma: Idioma; salir: () => void; avisos: (v: boolean) => void }) {
  const [sel, setSel] = useState({ carrera: datos.carrera, mats: datos.mats }); useAtras(salir); const S = ({ children }: { children: string }) => <H style={{ fontSize: 21, lineHeight: 27, marginTop: 26, marginBottom: 10 }}>{children}</H>;
  return <Pantalla titulo={tr('Ajustes')} salir={salir}>
    <H style={{ fontSize: 21, lineHeight: 27, marginBottom: 10 }}>{tr('Idioma')}</H><View style={e.filas}>{(Object.keys(IDIOMAS) as Idioma[]).map((i) => <Ficha key={i} testID={`idioma-${i}`} texto={IDIOMAS[i]} activa={idioma === i} onPress={() => cambiar({ idioma: i })} />)}</View><T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 8 }}>{tr('Las preguntas siempre salen en español, como en la prueba.')}</T>
    <S>{tr('Tu carrera')}</S><Escoger carrera={sel.carrera} mats={sel.mats} onCambio={(carrera, mats) => { setSel({ carrera, mats }); if (mats.length) cambiar({ carrera, mats, curso: null, reto: { dia: 0, res: [] } }); }} />
    <S>{tr('¿En qué mes es tu prueba?')}</S><View style={e.filas}><Ficha testID="mes-no" texto={tr('Todavía no sé')} activa={!datos.prueba} onPress={() => cambiar({ prueba: '' })} />{meses(new Date()).map(({ k, t }) => <Ficha key={k} testID={`mes-${k}`} texto={tr(MES[t.getMonth()])} activa={datos.prueba === k} onPress={() => cambiar({ prueba: k })} />)}</View>
    {HAY_AVISOS ? <><S>{tr('Recordatorio diario, 7 p. m.')}</S><View style={e.filas}><Ficha testID="aviso-si" texto={tr('Sí')} activa={datos.avisos} onPress={() => avisos(true)} /><Ficha testID="aviso-no" texto={tr('No')} activa={!datos.avisos} onPress={() => avisos(false)} /></View></> : null}
    <S>{tr('Sonido')}</S><View style={e.filas}><Ficha testID="sonido-si" texto={tr('Sí')} activa={datos.sonido} onPress={() => cambiar({ sonido: true })} /><Ficha testID="sonido-no" texto={tr('No')} activa={!datos.sonido} onPress={() => cambiar({ sonido: false })} /></View>
    <S>{tr('Sobre Satis')}</S>
    <T>{tr('Satis es una app independiente. No es de la USAC ni del SUN, y no garantiza ningún resultado. Las {n} preguntas son originales y siguen los temas de las guías que publica el SUN.', { n: ITEMS.length })}</T>
    <T style={{ fontSize: 16, lineHeight: 22, color: C.gris, marginTop: 10 }}>{tr('Íconos: Phosphor Icons, © 2023, licencia MIT. Letra: Barlow, licencia OFL. Curvas de nivel: d3-contour, licencia ISC.')}</T>
    <Boton testID="sun" tono="claro" style={{ marginTop: 12 }} texto={tr('Ir a la página oficial del SUN')} onPress={() => { Linking.openURL('https://sun.usac.edu.gt').catch(() => {}); }} /><Boton testID="reportar" tono="texto" style={{ marginTop: 6 }} texto={tr('Reportar un error en una pregunta')} onPress={() => { Linking.openURL('https://github.com/yonghokvlee/yonghokvlee.github.io/issues').catch(() => {}); }} />
  </Pantalla>;
}
