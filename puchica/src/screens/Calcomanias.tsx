import { View } from 'react-native';
import { Calco } from '../Calco';
import type { Datos } from '../guardado';
import { tr } from '../idioma';
import { CALCOMANIAS, ganada, ganadas } from '../logic/calcomanias';
import { Tejido } from '../Gente';
import { numeroDe, semanaDe } from '../logic/reto';
import { figuraDe, META_SEMANA, TODAS } from '../logic/semana';
import { C, F } from '../tema';
import { Boton, Pantalla, T, Titulo } from '../ui';

export function Calcomanias({ datos, salir }: { datos: Datos; salir: () => void }) {
  const n = ganadas(datos).length, semana = semanaDe(numeroDe(new Date())), esta = figuraDe(semana);
  return <Pantalla color={C.vino} titulo={tr('Calcomanías')} salir={salir} pie={<Boton texto={tr('A jugar')} testID="a-jugar" onPress={salir} />}>
    <T style={{ color: C.blanco, fontSize: 20, lineHeight: 28, textAlign: 'center', marginTop: 8, marginBottom: 14 }}>{n === CALCOMANIAS.length ? tr('¡La camioneta más adornada de Guate!') : tr('Tenés {a} de {b} para tu camioneta', { a: n, b: CALCOMANIAS.length })}</T>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 }}>
      {CALCOMANIAS.map((c) => { const ya = ganada(c, datos); return <View key={c.id} testID={ya ? 'calco-si' : 'calco-no'} style={{ width: '33.33%', alignItems: 'center', paddingHorizontal: 4 }}>
        <Calco id={c.id} lado={84} ganada={ya} />
        <T style={{ color: ya ? C.sol : C.blanco, fontFamily: F.fuerte, fontSize: 16, lineHeight: 21, textAlign: 'center', marginTop: 5 }}>{tr(c.nombre)}</T>
        <T style={{ color: C.blanco, fontSize: 16, lineHeight: 20, textAlign: 'center' }}>{tr(c.como, { n: c.meta })}</T>
      </View>; })}
    </View>
    <Titulo>{tr('Tejidos de cada semana')}</Titulo>
    <T style={{ color: C.blanco, marginBottom: 14 }}>{tr('Hacé {n} rompecabezas del día en una semana y te quedás con su tejido.', { n: META_SEMANA })}</T>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 }}>
      {[...TODAS.filter((f) => datos.semanas.includes(f.id)), ...(datos.semanas.includes(esta.id) ? [] : [esta])].map((f) => { const ya = datos.semanas.includes(f.id); return <View key={f.id} testID={ya ? 'tejido-si' : 'tejido-no'} style={{ width: '33.33%', alignItems: 'center', paddingHorizontal: 4 }}>
        <View style={{ opacity: ya ? 1 : 0.4 }}><Tejido figura={f} lado={84} /></View>
        <T style={{ color: ya ? C.sol : C.blanco, fontFamily: F.fuerte, fontSize: 16, lineHeight: 21, textAlign: 'center', marginTop: 5 }}>{tr(f.nombre)}</T>
        {ya ? null : <T style={{ color: C.blanco, fontSize: 16, lineHeight: 20, textAlign: 'center' }}>{tr('{a} de {b}', { a: datos.semana === semana ? datos.diasSemana : 0, b: META_SEMANA })}</T>}
      </View>; })}
    </View>
  </Pantalla>;
}
