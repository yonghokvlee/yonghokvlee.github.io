import { FOTOS, type Foto } from './fotos';
import type { Evento } from './logica.ts';
/** Fondo blanco, verde de monte para lo que se toca y salvia para la portada. El color lo ponen las fotos. */
export const C = { verde: '#20382C', salvia: '#DFE6DA', hoja: '#EDF1EA', blanco: '#FFFFFF', tinta: '#1D1D1B', gris: '#5A5C57', linea: '#E3E6DF' };
export const F = { texto: 'Instrument', medio: 'InstrumentMedio', fuerte: 'InstrumentSemi' };
/** La foto que trae el plan, si la app la tiene. Sin foto propia no se inventa una: la tarjeta va solo con texto. */
export const fotoDe = (e: Pick<Evento, 'foto'>): Foto | null => (e.foto && e.foto in FOTOS ? (e.foto as Foto) : null);
export const tieneFoto = (e: Pick<Evento, 'foto' | 'imagen'>) => !!(e.imagen || fotoDe(e));
/** Planes cuya foto ya salió antes en la misma lista: esos van sin foto, para no ver la misma dos veces. */
export function repetidas(lista: Evento[]): Set<string> {
  const ya = new Set<string>(), r = new Set<string>();
  for (const e of lista) { const f = e.imagen?.url ?? fotoDe(e); if (f && ya.has(f)) r.add(e.id); else if (f) ya.add(f); }
  return r;
}
