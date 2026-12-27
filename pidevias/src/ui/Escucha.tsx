import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';
import type { Idioma } from '../data/tipos.ts';
import { C } from '../tema.ts';
import { tx } from '../textos.ts';
import { alHablar, callar, hablar } from '../voz.ts';
import { Icono } from './Base.tsx';
/** Para quien lee despacio o no lee: dice en voz alta la pregunta y las opciones. */
export function Escucha({ i }: { i: Idioma }) {
  const [on, setOn] = useState(false); useEffect(() => alHablar(setOn), []);
  return <Pressable testID="escuchar" accessibilityRole="button" accessibilityLabel={tx(i, on ? 'callar' : 'escuchar')} accessibilityState={{ selected: on }} onPress={() => (on ? callar() : hablar())} style={{ width: 46, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icono n={on ? 'player-stop' : 'volume'} s={26} c={C.verde} /></Pressable>;
}
