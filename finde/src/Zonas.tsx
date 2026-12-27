import { useState } from 'react';
import { View } from 'react-native';
import { Ficha, T } from './base';
import { DEPTO_DE, DEPTOS, ZONAS } from './elegir';
import type { Textos } from './textos';

/** Primero capital u otro departamento, y después su lista: así nadie pasa por las zonas de la capital para hallar su ciudad. */
export function Zonas({ id, zona, corto, alElegir, t }: { id: string; zona: string | null; /** «Z10» en vez de «Zona 10». */ corto?: boolean; alElegir: (z: string | null) => void; t: Textos }) {
  const [lejos, setLejos] = useState(!!zona && zona in DEPTOS);
  return <View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
      <Ficha testID={`${id}-capital`} texto={t.capital} activa={!lejos} onPress={() => setLejos(false)} />
      <Ficha testID={`${id}-deptos`} texto={t.otroDepto} activa={lejos} onPress={() => setLejos(true)} />
    </View>
    {lejos ? <T style={{ marginBottom: 10 }}>{t.pueblosCerca}</T> : null}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {Object.keys(lejos ? DEPTOS : ZONAS).map((z) => <Ficha key={z} ancho={lejos ? undefined : 52} testID={`${id}-${z}`} texto={lejos && DEPTO_DE[z] ? `${z}, ${DEPTO_DE[z]}` : corto ? z.replace('Zona ', 'Z') : z} activa={zona === z} onPress={() => alElegir(z)} />)}
      <Ficha testID={`${id}-no`} texto={t.sinZona} activa={!!corto && !zona} onPress={() => alElegir(null)} />
    </View>
  </View>;
}
