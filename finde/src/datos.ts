import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluida from '../datos/eventos.json';
import { AGENDA_URL } from './config';
import { conEdades, DEPTOS, FUERA, ZONAS, type Perfil } from './elegir';
import { leerAgenda, type Agenda, type Evento, type Idioma } from './logica';

const K_AGENDA = 'finde:agenda', K_PREFS = 'finde:prefs';
/** Cómo estaba un plan cuando se guardó, para poder decir si cambió o desapareció. */
export type Copia = Pick<Evento, 'titulo' | 'lugar' | 'cuando'>;
export const copia = ({ titulo, lugar, cuando }: Evento): Copia => ({ titulo, lugar, cuando });
export type Prefs = Perfil & { edades: number[]; /** Cuántos adultos van: solo para sumar las entradas. */ adultos: number; idioma: Idioma; guardados: string[]; copias: Record<string, Copia>; /** Para qué día guardaron cada plan. */ fechas: Record<string, string[]>; vistos: Record<string, string[]>; /** Planes que la familia apartó y hasta qué día no se sugieren. */ fuera: Record<string, string>; /** De los apartados, a cuáles ya fueron. */ fueron: string[]; /** El primer plan propuesto para cada día del fin de semana. */ prometidos: Record<string, string>; /** 3 = ya pasó la portada. */ paso: number };
const INICIAL: Prefs = { idioma: 'es', edad: null, edades: [], adultos: 1, zona: null, siesta: null, gratis: false, guardados: [], copias: {}, fechas: {}, vistos: {}, fuera: {}, fueron: [], prometidos: {}, paso: 0 };
const lista = (x: unknown): string[] => (Array.isArray(x) ? x.filter((g): g is string => typeof g === 'string') : []);
const base = leerAgenda(incluida)!;
const json = async (k: string) => { try { return JSON.parse((await AsyncStorage.getItem(k)) ?? 'null'); } catch { return null; } };

/** Empieza con la agenda incluida, usa la copia guardada si es más nueva y descarga la publicada. */
export function useAgenda(): Agenda {
  const [agenda, setAgenda] = useState(base);
  useEffect(() => {
    let vivo = true;
    const usar = (a: Agenda | null) => { if (vivo && a) setAgenda((x) => (a.actualizado >= x.actualizado ? a : x)); };
    const bajar = async () => {
      try {
        const r = await fetch(AGENDA_URL, { cache: 'no-cache' });
        const a = r.ok ? leerAgenda(await r.json()) : null;
        if (a) { usar(a); await AsyncStorage.setItem(K_AGENDA, JSON.stringify(a)); }
      } catch { /* sin internet: queda la última agenda buena */ }
    };
    json(K_AGENDA).then((x) => { usar(leerAgenda(x)); return bajar(); });
    // Lo nuevo aparece sin cerrar la app: al volver a ella y cada diez minutos mientras está a la vista.
    const reloj = setInterval(() => { if (AppState.currentState === 'active') bajar(); }, 10 * 60_000);
    const vuelta = AppState.addEventListener('change', (s) => { if (s === 'active') bajar(); });
    return () => { vivo = false; clearInterval(reloj); vuelta.remove(); };
  }, []);
  return agenda;
}
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  useEffect(() => {
    json(K_PREFS).then((x) => setPrefs({
      idioma: ['es', 'en', 'ko'].includes(x?.idioma) ? x.idioma : INICIAL.idioma,
      ...conEdades(Array.isArray(x?.edades) && x.edades.length ? x.edades.filter((n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 6) : typeof x?.edad === 'number' ? [Math.min(x.edad, 6)] : []),
      zona: typeof x?.zona === 'string' && (x.zona in ZONAS || x.zona in DEPTOS || x.zona === FUERA) ? x.zona : null,
      adultos: [1, 2, 3, 4].includes(x?.adultos) ? x.adultos : INICIAL.adultos,
      siesta: /^\d\d-\d\d$/.test(x?.siesta ?? '') ? x.siesta : null,
      gratis: false, // como la lluvia: vale para esta búsqueda; al abrir de nuevo se ve todo
      vistos: x?.vistos && typeof x.vistos === 'object' ? Object.fromEntries(Object.entries(x.vistos).filter((v): v is [string, string[]] => Array.isArray(v[1]))) : {},
      fuera: x?.fuera && typeof x.fuera === 'object' ? Object.fromEntries(Object.entries(x.fuera).filter((v): v is [string, string] => typeof v[1] === 'string')) : {},
      prometidos: x?.prometidos && typeof x.prometidos === 'object' ? Object.fromEntries(Object.entries(x.prometidos).filter((v): v is [string, string] => typeof v[1] === 'string')) : {},
      fechas: x?.fechas && typeof x.fechas === 'object' ? Object.fromEntries(Object.entries(x.fechas).map(([id, f]) => [id, typeof f === 'string' ? [f] : lista(f)])) : {},
      guardados: lista(x?.guardados), fueron: lista(x?.fueron),
      copias: x?.copias && typeof x.copias === 'object' ? Object.fromEntries(Object.entries(x.copias as Record<string, Copia>).filter(([, c]) => c?.titulo?.es && typeof c.lugar === 'string' && Array.isArray(c.cuando))) : {},
      paso: typeof x?.paso === 'number' ? x.paso : typeof x?.edad === 'number' || x?.zona ? 3 : INICIAL.paso,
    }));
  }, []);
  const cambiar = (p: Partial<Prefs>) => setPrefs((x) => {
    const n = { ...(x ?? INICIAL), ...p };
    AsyncStorage.setItem(K_PREFS, JSON.stringify(n)).catch(() => {});
    return n;
  });
  return { prefs, cambiar };
}
