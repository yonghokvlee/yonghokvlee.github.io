import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Boton, Guardar, T } from './base';
import type { Plan } from './elegir';
import { Foto } from './Foto';
import { diaSemana, sinRevisar, type Idioma } from './logica';
import { C, F, fotoDe } from './tema';
import { horario, precioDe, type Textos } from './textos';

export type Forma = 'grande' | 'cuadro' | 'fila';
export type Opciones = { forma?: Forma; /** Lugar entre los elegidos del día. */ numero?: number; conDia?: boolean; /** Alto de la foto entre su ancho. */ alto?: number };
/** Un plan: foto, qué es, cuándo y dónde. Al tocarlo se abre la hoja con todo lo demás. */
export function Tarjeta({ plan, fecha, hoy, i, t, guardado, alGuardar, alAbrir, forma = 'cuadro', numero, conDia, alto = 1 }: Opciones & {
  plan: Plan; fecha: string; hoy: string; i: Idioma; t: Textos; guardado: boolean; alGuardar: () => void; alAbrir: () => void;
}) {
  const { height } = useWindowDimensions(), { evento: e, periodo: p } = plan, grande = forma === 'grande', fila = forma === 'fila';
  const unico = (['soloHoy', 'ultimo'] as const).find((r) => plan.razones.includes(r)), sitio = e.lugar.split(',')[0];
  const cuando = [conDia ? `${inicial(fecha, i)} ${+fecha.slice(8)}` : null, horario(p, e, t)].filter(Boolean).join(' · ');
  const aviso = sinRevisar(e, hoy) ? t.confirma : e.publicado ? t.viejaFuente(e.publicado.slice(0, 4)) : grande && unico ? t.r[unico] : null;
  const foto = fotoDe(e), boton = <Guardar id={e.id} titulo={e.titulo[i]} guardado={guardado} onPress={alGuardar} t={t} sobre={!fila} />;
  return <View testID={`${numero ? 'pick' : 'evento'}-${e.id}`} style={fila ? s.fila : { marginBottom: grande ? 14 : 20 }}>
    <Pressable testID={`abrir-${e.id}`} accessibilityRole="button" accessibilityHint={t.detalles} onPress={alAbrir} style={({ pressed }) => [fila && s.filaDentro, pressed && { opacity: 0.8 }]}>
      {grande ? <Foto cual={foto} imagen={e.imagen} style={{ height: Math.min(240, Math.max(96, height * 0.44 - 170)) }} /> : fila ? <Foto cual={foto} imagen={e.imagen} style={{ width: 76, height: 76, borderRadius: 10 }} /> : <View style={{ aspectRatio: 1 / alto }}><Foto cual={foto} imagen={e.imagen} style={{ height: '100%' }} /></View>}
      <View style={fila ? { flex: 1 } : { marginTop: 8 }}>
        <T numberOfLines={2} style={[s.titulo, grande && s.tituloGrande]}>{e.titulo[i]}</T>
        {grande && e.gancho ? <T testID={`gancho-${e.id}`} numberOfLines={2}>{e.gancho[i]}</T> : null}
        <T numberOfLines={2} style={s.dato}>{cuando}{' · '}<T style={[s.dato, s.precio]}>{precioDe(e, t)}{grande && aviso ? ` · ${aviso}` : ''}</T></T>
        <T testID={`lugar-${e.id}`} numberOfLines={grande ? 2 : 1} style={s.dato}>{sitio}{grande ? `, ${e.zona}` : ''}{plan.lejos && forma !== 'cuadro' ? ` · ≈${plan.lejos} km` : ''}</T>
        {aviso && !grande ? <T numberOfLines={2} style={[s.dato, s.precio]}>{aviso}</T> : null}
      </View>
    </Pressable>
    {fila ? boton : <View style={s.esquina}>{boton}</View>}
    {grande && e.instagram ? <View style={{ flexDirection: 'row', marginTop: 8 }}><Boton chico testID={`directo-${e.id}`} fuerte texto={t.enInstagram} etiqueta={`Instagram: ${e.lugar}`} url={e.instagram} /></View> : null}
  </View>;
}
export const inicial = (f: string, i: Idioma) => ({ es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ko: ['일', '월', '화', '수', '목', '금', '토'] })[i][diaSemana(f)];
const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.linea, paddingVertical: 10 },
  filaDentro: { flexDirection: 'row', flex: 1, gap: 14, alignItems: 'center' },
  titulo: { fontFamily: F.fuerte, fontSize: 16, lineHeight: 21, letterSpacing: -0.1 },
  tituloGrande: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  dato: { fontSize: 14, lineHeight: 20, color: C.gris },
  precio: { fontFamily: F.medio, color: C.tinta },
  esquina: { position: 'absolute', top: 4, right: 4 },
});
