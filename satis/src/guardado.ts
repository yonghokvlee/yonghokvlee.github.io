import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import type { Materia } from './data/tipos.ts';
import { SIN_RACHA, type Racha } from './logic/dias.ts';
import type { Ficha, Memoria } from './logic/repaso.ts';
import type { Foco, Hechos, Paso } from './logic/camino.ts';
import { RITMO_INICIAL } from './logic/ritmo.ts';

const CLAVE = 'satis:v1';
export type EnCurso = { dia: number; ids: string[]; /** Repasos cambiados por otra pregunta del mismo tema: a cuál reemplazan. */ por?: Record<string, string>; /** Las primeras son del tema escogido; las demás, repasos. */ propias: number; tema?: Paso; i: number; fallas: string[]; bien: number; /** Aciertos del tema, sin los repasos. */ suyas?: number; semilla: number; seg: number; /** Aciertos seguidos. */ van?: number; /** La explicación de esta pregunta se abrió con más ayuda. */ ayuda?: boolean; /** Lo que tocó en la pregunta actual, si ya contestó y todavía no sigue: al volver no se le pregunta otra vez. */ puso?: number; /** Cómo estaban sus fichas antes de contestar la actual, por si tocó sin querer. */ antes?: Record<string, Ficha | null>; /** Las que ya deshizo: solo se puede una vez con cada una. */ deshechas?: string[]; /** Acaba de deshacer una: dice cuándo vuelve. */ aviso?: 'final' | 'otra' | 'misma'; /** Todas las que no salieron, para el resumen. */ malas?: string[]; /** Cuántas del tema salieron en la segunda vuelta. */ luego?: number; /** Vuelve a contestar lo que no salió en el simulacro de esta prueba. */ sim?: Materia; /** La prueba que se está ubicando: son sus primeras preguntas, para escoger por dónde empezar. */ diag?: Materia } | null;
export type Sim = { ids: string[]; semilla: number; r: (number | null)[] };
/** Un simulacro sin terminar: si entra una llamada o el teléfono cierra la app, se sigue con el tiempo que quedaba. */
export type SimAbierto = { m: Materia; ids: string[]; semilla: number; r: (number | null)[]; i: number; tope: number; seg: number } | null;
/** Ya contestó alguna o ya pasó de la segunda: vale la pena guardarlo. */
export const vaEnSerio = (s: SimAbierto | undefined) => !!s && (s.tope >= 2 || s.r.some((x) => x !== null));
export type Datos = {
  /** Cuándo se practicó cada tema. */ hechos: Hechos; mats: Materia[]; /** Pruebas que ya pasaron por sus primeras preguntas. */ ubicadas: Materia[]; carrera: string; mem: Memoria; racha: Racha; notas: { m: Materia; n: number; dia: number }[]; /** El último simulacro de cada prueba, para volver a ver lo que no salió. */ sims: Partial<Record<Materia, Sim>>; /** Los que dejó sin terminar, uno por prueba. */ simus: Partial<Record<Materia, NonNullable<SimAbierto>>>; /** La prueba en la que se está trabajando y cuántos temas faltan para volver a mezclar. */ foco: Foco;
  /** Ya vio la presentación. */ presentada: boolean; idioma: '' | 'es' | 'en' | 'ko'; sonido: boolean; avisos: boolean; preguntoAvisos: boolean; prueba: string; curso: EnCurso; /** Lo que quedó a medias al empezar otra cosa: vuelve cuando esa termina. */ espera: NonNullable<EnCurso>[]; /** Las pruebas marcadas en la bienvenida, antes de empezar. */ marcadas: Materia[]; /** Las que agregó a mano, sin que su carrera las pida: siguen si cambia de carrera. */ agregadas: Materia[]; ritmo: number; cortes: { dia: number; n: number; hora: number };
};
export const INICIAL: Datos = { hechos: {}, mats: [], ubicadas: [], carrera: '', mem: {}, racha: SIN_RACHA, notas: [], sims: {}, simus: {}, foco: { m: '', n: 0 }, presentada: false, idioma: '', sonido: true, avisos: false, preguntoAvisos: false, prueba: '', curso: null, espera: [], marcadas: [], agregadas: [], ritmo: RITMO_INICIAL, cortes: { dia: 0, n: 0, hora: 0 } };
/** Algo empezado de verdad: al menos una contestada, o las primeras preguntas de una prueba. */
export const aMedias = (c: EnCurso | undefined): c is NonNullable<EnCurso> => !!c && (!!c.diag || c.i > 0 || c.puso !== undefined);
/** Las primeras preguntas de cada prueba, cada tema y los repasos se guardan aparte: empezar uno no borra lo que quedó a medias de otro. */
export const clase = (c: NonNullable<EnCurso>) => c.diag ?? (c.tema ? `${c.tema.m}-${c.tema.t}-${c.tema.s}` : c.sim ? `sim-${c.sim}` : 'repaso');
/** De qué prueba es; un repaso puede ser de varias. */
export const deMat = (c: NonNullable<EnCurso>): Materia | undefined => c.diag ?? c.tema?.m ?? (new Set(c.ids.map((id) => id.slice(0, 3))).size === 1 ? c.ids[0].slice(0, 3) as Materia : undefined);
/** Todo lo suyo es de pruebas que siguen marcadas. */
export const vale = (c: NonNullable<EnCurso>, mats: Materia[]) => (c.diag || c.tema ? mats.includes(deMat(c)!) : c.ids.every((id) => mats.includes(id.slice(0, 3) as Materia)));
/** Lo que espera y es de una prueba que sigue marcada. Lo de una que quitó se guarda, por si la vuelve a marcar. */
export const esperando = (d: Datos) => d.espera.filter((c) => vale(c, d.mats));
/** Al terminar o soltar lo que está haciendo, vuelve lo último que dejó. */
export const sigueEspera = (d: Datos): Pick<Datos, 'curso' | 'espera'> => { const curso = esperando(d).at(-1) ?? null; return { curso, espera: d.espera.filter((c) => c !== curso) }; };
/** Lo que queda en espera al empezar `nuevo`. */
export const apartar = (d: Datos, nuevo: NonNullable<EnCurso>) => [...d.espera, ...(aMedias(d.curso) ? [d.curso] : [])].filter((c, i, l) => clase(c) !== clase(nuevo) && l.findLastIndex((x) => clase(x) === clase(c)) === i).slice(-12);
/** Cuántas le faltan por contestar: las que no ha visto y las de la segunda vuelta. La que ya contestó no cuenta, aunque no haya tocado «Seguir»: decía «te falta 1» y no faltaba ninguna. */
export function faltan(c: NonNullable<EnCurso>, total = c.ids.length): { nuevas: number; vuelta: number } {
  const ya = +(c.puso !== undefined), repaso = c.i >= c.ids.length, id = c.ids[c.i], ultima = !repaso && c.i === total - 1;
  if (repaso) return { nuevas: 0, vuelta: c.fallas.length - ya };
  return { nuevas: total - c.i - ya, vuelta: c.diag || (ultima && !c.fallas.length) ? 0 : c.fallas.length + +(!!ya && !!c.malas?.includes(id)) };
}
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
  r.mats = r.mats.filter((m) => MATS.includes(m)); r.ubicadas = r.ubicadas.filter((m) => MATS.includes(m));
  // Antes la ubicación mezclaba todas las pruebas y no se guardaba cuáles.
  if (o.ubicadas === undefined && Object.keys(r.mem).length) r.ubicadas = r.mats;
  const sirve = (c: EnCurso | undefined) => !!c && typeof c === 'object' && Array.isArray(c.ids) && Array.isArray(c.fallas) && [c.i, c.semilla].every(Number.isFinite) && (!c.diag || MATS.includes(c.diag));
  if (!sirve(r.curso)) r.curso = null;
  r.espera = r.espera.filter(sirve); r.marcadas = r.marcadas.filter((m) => MATS.includes(m)); r.agregadas = r.agregadas.filter((m) => MATS.includes(m));
  if (!r.mats.includes(r.foco.m as Materia) || !(r.foco.n >= 0)) r.foco = INICIAL.foco;
  r.racha = { ...SIN_RACHA, ...r.racha };
  r.mem = Object.fromEntries(Object.entries(r.mem).filter(([, f]) => f && [f.c, f.v, f.n].every((n) => Number.isFinite(n)) && f.c >= 0 && f.c <= 5));
  r.hechos = Object.fromEntries(Object.entries(r.hechos).filter(([, x]) => Number.isFinite(x)));
  r.sims = Object.fromEntries(Object.entries(r.sims).filter(([m, x]) => MATS.includes(m) && Array.isArray(x?.ids) && Array.isArray(x?.r)));
  // Antes se guardaba uno solo, en `simu`.
  const viejo = o.simu as SimAbierto | undefined; if (viejo && typeof viejo === 'object') r.simus = { [viejo.m]: viejo, ...r.simus };
  r.simus = Object.fromEntries(Object.entries(r.simus).filter(([m, s]) => s && s.m === m && MATS.includes(m) && Array.isArray(s.ids) && s.ids.length && Array.isArray(s.r) && [s.semilla, s.i, s.tope, s.seg].every(Number.isFinite)));
  // Abrió las primeras preguntas de otra prueba y cerró la app sin contestar ninguna: es como si hubiera salido con la flecha.
  if (r.curso?.diag && !r.curso.i && r.curso.puso === undefined && Object.keys(r.mem).length) Object.assign(r, sigueEspera(r));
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
