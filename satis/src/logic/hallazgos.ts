import { ALTOS, HALLAZGOS, type Hallazgo } from '../data/hallazgos.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { altura, dominio, type Memoria } from './repaso.ts';

/** Lo encontrado en el camino y los temas ya celebrados. `dia`: el último día con hallazgo; sale uno por día para que mañana también haya algo. */
export type Morral = { ids: string[]; temas: string[]; dia: number };
export const SIN_MORRAL: Morral = { ids: [], temas: [], dia: -1 };
export const PORTADAS = new Map(Object.values(HALLAZGOS).flat().map((h) => [h.id, h]));
/** A qué altura espera el próximo de esta materia, o null si ya salieron todos. */
export const proximo = (o: Morral, m: Materia) => { const i = HALLAZGOS[m].findIndex((h) => !o.ids.includes(h.id)); return i < 0 ? null : Math.ceil(ALTOS[i] * MATERIAS[m].metros); };
/** Al terminar una subida: qué se encontró y qué tema se dominó por primera vez. */
export function recoger(o: Morral, mem: Memoria, mats: Materia[], hoy: number): { morral: Morral; hallazgo: Hallazgo | null; tema: { m: Materia; t: number } | null } {
  let hallazgo: Hallazgo | null = null, menor = Infinity, tema: { m: Materia; t: number } | null = null;
  if (o.dia !== hoy) for (const m of mats) { const i = HALLAZGOS[m].findIndex((h) => !o.ids.includes(h.id)); if (i >= 0 && i < menor && altura(mem, m) >= ALTOS[i] * MATERIAS[m].metros) { menor = i; hallazgo = HALLAZGOS[m][i]; } }
  for (const m of mats) for (let t = 0; t < MATERIAS[m].temas.length && !tema; t++) if (!o.temas.includes(`${m}-${t}`) && dominio(mem, m, t) >= 1) tema = { m, t };
  return { hallazgo, tema, morral: { ids: hallazgo ? [...o.ids, (hallazgo as Hallazgo).id] : o.ids, temas: tema ? [...o.temas, `${tema.m}-${tema.t}`] : o.temas, dia: hallazgo ? hoy : o.dia } };
}
