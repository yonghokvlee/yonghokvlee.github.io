import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluidos from '../datos/precios.json';
import { hoyEs, leerDatos, resolver, type Adivina, type Carga, type Comb, type Datos, type Idioma, type Lugar, type Servicio } from './logica';

/** Se publica con el sitio: los precios cambian sin subir otra versión a Play. */
const URL_DATOS = 'https://yonghokvlee.github.io/galon/datos/precios.json';
export const URL_PRIVACIDAD = 'https://yonghokvlee.github.io/galon/tienda/privacidad.html';
const K_DATOS = 'galon:datos', K_PREFS = 'galon:prefs', K_CARGAS = 'galon:cargas', K_ADIVINA = 'galon:adivina';
export type Prefs = Lugar & { idioma: Idioma; comb: Comb; servicio: Servicio; tanque: number; elegido: boolean; visto: boolean; rinde: number; avisos: boolean };
const INICIAL: Prefs = { idioma: 'es', dep: 'Guatemala', mun: 'Guatemala', comb: 0, servicio: 'a', tanque: 12, elegido: false, visto: false, rinde: 0, avisos: false };
export const TANQUE = { min: 1, max: 60 };
/** Tamaños aproximados para empezar; se ajustan galón por galón en la pantalla del lugar. */
export const AUTOS = [['moto', 3], ['carro', 12], ['pickup', 18]] as const;
/** La primera vez usa el idioma del teléfono; se cambia en la pantalla del lugar. */
const delTelefono = (): Idioma => { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } };
/** Kilómetros por galón comunes para empezar, según el tamaño del tanque. Son una idea; la persona pone el suyo. */
export const rindeDe = (p: Prefs) => p.rinde || (p.tanque <= 5 ? 110 : p.tanque <= 15 ? 38 : 28);
const base = leerDatos(incluidos)!;
export const json = async (k: string) => { try { return JSON.parse((await AsyncStorage.getItem(k)) ?? 'null'); } catch { return null; } };

/** Descarga lo último y lo guarda. Devuelve null si no hay internet o si el archivo viene roto. */
export async function bajarDatos(): Promise<Datos | null> {
  try {
    const r = await fetch(URL_DATOS, { cache: 'no-cache' }), d = r.ok ? leerDatos(await r.json()) : null;
    if (d) await AsyncStorage.setItem(K_DATOS, JSON.stringify(d));
    return d;
  } catch { return null; }
}
export const leerPrefs = () => json(K_PREFS) as Promise<Prefs | null>;
/** Muestra de una vez la copia guardada, o la incluida si no hay, y descarga lo último al abrir o volver a la app. `leidos` avisa que la copia ya se leyó, para no enseñar primero un precio viejo. */
export function useDatos(): { datos: Datos; leidos: boolean } {
  const [datos, setDatos] = useState(base), [leidos, setLeidos] = useState(false);
  const usar = useCallback((d: Datos | null) => { if (d) setDatos((x) => (d.actualizado > x.actualizado ? d : x)); }, []);
  useEffect(() => {
    const bajar = async () => usar(await bajarDatos());
    json(K_DATOS).then((x) => { usar(leerDatos(x)); setLeidos(true); }).then(bajar);
    const s = AppState.addEventListener('change', (e) => { if (e === 'active') bajar(); });
    return () => s.remove();
  }, [usar]);
  return { datos, leidos };
}
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  useEffect(() => {
    json(K_PREFS).then((x) => {
      const hay = base.referencia.municipios[x?.dep]?.some((m) => m[0] === x.mun);
      setPrefs({
        idioma: ['es', 'en', 'ko'].includes(x?.idioma) ? x.idioma : delTelefono(),
        dep: hay ? x.dep : INICIAL.dep, mun: hay ? x.mun : INICIAL.mun,
        comb: [0, 1, 2].includes(x?.comb) ? x.comb : INICIAL.comb,
        elegido: x?.elegido === true, rinde: x?.rinde > 0 && x?.rinde <= 400 ? x.rinde : 0, avisos: x?.avisos === true, visto: x?.visto === true || x?.elegido === true,
        servicio: x?.servicio === 'c' ? 'c' : 'a',
        tanque: x?.tanque >= TANQUE.min && x?.tanque <= TANQUE.max ? x.tanque : INICIAL.tanque,
      });
    });
  }, []);
  const cambiar = (p: Partial<Prefs>) => setPrefs((x) => {
    const n = { ...(x ?? INICIAL), ...p };
    AsyncStorage.setItem(K_PREFS, JSON.stringify(n)).catch(() => {});
    return n;
  });
  return { prefs, cambiar };
}
/** Las cargas anotadas, de la más nueva a la más vieja. Se quedan en el teléfono. */
export function useCargas() {
  const [lista, setLista] = useState<Carga[]>([]);
  useEffect(() => { json(K_CARGAS).then((x) => { if (Array.isArray(x)) setLista(x.filter((y) => y?.precio > 0 && y?.gal > 0 && typeof y?.f === 'string' && [0, 1, 2].includes(y?.comb))); }); }, []);
  const poner = (f: (l: Carga[]) => Carga[]) => setLista((l) => { const n = f(l).sort((a, b) => b.id - a.id).slice(0, 1000); AsyncStorage.setItem(K_CARGAS, JSON.stringify(n)).catch(() => {}); return n; });
  return {
    lista,
    anotar: (x: Omit<Carga, 'id' | 'f'>) => { const id = Date.now(); poner((l) => [{ ...x, id, f: hoyEs(id) }, ...l]); },
    cambiarGal: (id: number, gal: number) => poner((l) => l.map((x) => (x.id === id ? { ...x, gal: Math.round(Math.min(TANQUE.max, Math.max(0.5, gal)) * 10) / 10 } : x))),
    quitar: (id: number) => poner((l) => l.filter((x) => x.id !== id)),
    devolver: (x: Carga) => poner((l) => [x, ...l]),
  };
}
export type Cargas = ReturnType<typeof useCargas>;
/** Las apuestas sin dinero sobre la próxima semana. Se resuelven solas cuando llega el informe. */
export function useAdivina(d: Datos) {
  const [lista, setLista] = useState<Adivina[]>([]), [leida, setLeida] = useState(false);
  const guardar = (l: Adivina[]) => { AsyncStorage.setItem(K_ADIVINA, JSON.stringify(l)).catch(() => {}); return l; };
  useEffect(() => { json(K_ADIVINA).then((x) => { if (Array.isArray(x)) setLista(x.filter((y) => typeof y?.base === 'string' && [0, 1, 2].includes(y?.comb) && ['sube', 'igual', 'baja'].includes(y?.va))); setLeida(true); }); }, []);
  useEffect(() => { if (leida) setLista((l) => { const n = resolver(l, d); return n === l ? l : guardar(n); }); }, [d, leida]);
  const base = Object.keys(d.capital).sort().at(-1)!;
  return {
    lista, base,
    elegir: (x: Omit<Adivina, 'base'>) => setLista((l) => guardar([{ ...x, base }, ...l.filter((y) => y.fue || y.base !== base || y.comb !== x.comb)].slice(0, 200))),
    ver: () => setLista((l) => (l.some((x) => x.fue && !x.vista) ? guardar(l.map((x) => (x.fue ? { ...x, vista: true } : x))) : l)),
  };
}
export type Adivinas = ReturnType<typeof useAdivina>;
