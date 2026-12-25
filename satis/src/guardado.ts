import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import type { Materia } from './data/tipos.ts';
import { SIN_MORRAL, type Morral } from './logic/hallazgos.ts';
import { SIN_RACHA, type Racha } from './logic/dias.ts';
import type { Memoria } from './logic/repaso.ts';
import { SIN_METAS, type Metas } from './logic/metas.ts';
import { META_SEG, RITMO_INICIAL } from './logic/ritmo.ts';

const CLAVE = 'satis:v1';
export type EnCurso = { dia: number; ids: string[]; i: number; fallas: string[]; bien: number; semilla: number; extra: boolean; seg: number; /** Falladas otro día y acertadas hoy a la primera. */ ganadas?: string[]; /** Aciertos seguidos. */ van?: number; /** Estado de los subtemas al empezar. */ tira?: string; /** Las primeras preguntas, para ubicar a la persona. */ diag?: boolean } | null;
export type Datos = {
  mats: Materia[]; carrera: string; mem: Memoria; racha: Racha; rafaga: number; rafagas: number; reto: { dia: number; res: boolean[] }; notas: { m: Materia; n: number; dia: number }[];
  /** Ya vio la presentación. */ presentada: boolean; idioma: '' | 'es' | 'en' | 'ko'; sonido: boolean; avisos: boolean; preguntoAvisos: boolean; prueba: string; curso: EnCurso; ritmo: number; largo: number; metas: Metas; cortes: { dia: number; n: number; hora: number }; morral: Morral;
};
export const INICIAL: Datos = { mats: [], carrera: '', mem: {}, racha: SIN_RACHA, rafaga: 0, rafagas: 0, reto: { dia: 0, res: [] }, notas: [], presentada: false, idioma: '', sonido: true, avisos: false, preguntoAvisos: false, prueba: '', curso: null, ritmo: RITMO_INICIAL, largo: META_SEG, metas: SIN_METAS, cortes: { dia: 0, n: 0, hora: 0 }, morral: SIN_MORRAL };
const MATS = ['len', 'mat', 'fis', 'qui', 'bio'];
/** Lo guardado con forma rara se descarta campo por campo: la app nunca se traba por eso. */
export function sanear(x: unknown): Datos {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>, d = { ...INICIAL } as Record<string, unknown>;
  for (const [k, base] of Object.entries(INICIAL)) {
    const v = o[k];
    if (v === undefined || v === null) continue;
    if (Array.isArray(base) ? Array.isArray(v) : k === 'curso' ? typeof v === 'object' && Array.isArray((v as { ids?: unknown }).ids) : typeof v === typeof base && !Array.isArray(v)) d[k] = v;
  }
  const r = d as Datos;
  r.mats = r.mats.filter((m) => MATS.includes(m));
  r.racha = { ...SIN_RACHA, ...r.racha };
  r.mem = Object.fromEntries(Object.entries(r.mem).filter(([, f]) => f && [f.c, f.v, f.n].every((n) => Number.isFinite(n)) && f.c >= 0 && f.c <= 5));
  if (!Array.isArray(r.reto.res)) r.reto = INICIAL.reto;
  if (![r.morral.ids, r.morral.temas].every(Array.isArray)) r.morral = SIN_MORRAL;
  return r;
}
export function useDatos() {
  const [datos, setDatos] = useState<Datos | null>(null), actual = useRef<Datos>(INICIAL);
  useEffect(() => { AsyncStorage.getItem(CLAVE).then((s) => sanear(s ? JSON.parse(s) : null)).catch(() => INICIAL).then((d) => { actual.current = d; setDatos(d); }); }, []);
  const cambiar: Cambiar = (p) => {
    actual.current = { ...actual.current, ...(typeof p === 'function' ? p(actual.current) : p) }; setDatos(actual.current);
    AsyncStorage.setItem(CLAVE, JSON.stringify(actual.current)).catch(() => {});
  };
  return { datos, cambiar };
}
export type Cambiar = (p: Partial<Datos> | ((d: Datos) => Partial<Datos>)) => void;
