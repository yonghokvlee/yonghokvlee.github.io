import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluida from '../datos/eventos.json';
import { AGENDA_URL } from './config';
import { ZONAS, type Perfil } from './elegir';
import { leerAgenda, type Agenda, type Idioma } from './logica';

const K_AGENDA = 'finde:agenda', K_PREFS = 'finde:prefs';
export type Prefs = Perfil & { idioma: Idioma; guardados: string[]; vistos: Record<string, string[]>; /** Días con el juego de casa hecho o un paseo. */ hechos: string[]; /** Lugares visitados. */ sellos: string[]; /** Figuras del tejido de la familia, en orden: «día o lugar|dibujo». */ tejido: string[]; /** Preguntas iniciales ya contestadas: 0 edad, 1 zona, 2 siesta, 3 listo. */ paso: number; /** Última pregunta del día contestada: fecha y opción. */ trivia: { dia: string; op: number } | null; /** Cuántas llevan bien. */ aciertos: number };
const INICIAL: Prefs = { idioma: 'es', edad: null, zona: null, siesta: null, gratis: false, guardados: [], vistos: {}, hechos: [], sellos: [], tejido: [], paso: -2, trivia: null, aciertos: 0 };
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
      edad: typeof x?.edad === 'number' ? x.edad : null,
      zona: typeof x?.zona === 'string' && x.zona in ZONAS ? x.zona : null,
      siesta: /^\d\d-\d\d$/.test(x?.siesta ?? '') ? x.siesta : null,
      gratis: x?.gratis === true,
      vistos: x?.vistos && typeof x.vistos === 'object' ? Object.fromEntries(Object.entries(x.vistos).filter((v): v is [string, string[]] => Array.isArray(v[1]))) : {},
      guardados: lista(x?.guardados), hechos: lista(x?.hechos), sellos: lista(x?.sellos), tejido: lista(x?.tejido),
      paso: typeof x?.paso === 'number' ? x.paso : typeof x?.edad === 'number' || x?.zona ? 3 : INICIAL.paso,
      trivia: typeof x?.trivia?.dia === 'string' && typeof x.trivia.op === 'number' ? x.trivia : null, aciertos: typeof x?.aciertos === 'number' ? x.aciertos : 0,
    }));
  }, []);
  const cambiar = (p: Partial<Prefs>) => setPrefs((x) => {
    const n = { ...(x ?? INICIAL), ...p };
    AsyncStorage.setItem(K_PREFS, JSON.stringify(n)).catch(() => {});
    return n;
  });
  return { prefs, cambiar };
}
