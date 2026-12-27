import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluidos from '../datos/precios.json';
import { hoyEs, leerDatos, numero, type Carga, type Comb, type Datos, type Idioma, type Lugar, type Servicio } from './logica';

/** Se publica con el sitio: los precios cambian sin subir otra versión a Play. */
const URL_DATOS = 'https://yonghokvlee.github.io/galon/datos/precios.json';
export const URL_PRIVACIDAD = 'https://yonghokvlee.github.io/galon/tienda/privacidad.html';
/** La página del Ministerio de donde salen los precios. */
export const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';
const K_DATOS = 'galon:datos', K_PREFS = 'galon:prefs', K_CARGAS = 'galon:cargas';
export type Prefs = Lugar & { idioma: Idioma; comb: Comb; servicio: Servicio; tanque: number; elegido: boolean; visto: boolean; rinde: number; avisos: boolean; area: string };
const INICIAL: Prefs = { idioma: 'es', dep: 'Guatemala', mun: 'Guatemala', comb: 0, servicio: 'a', tanque: 12, elegido: false, visto: false, rinde: 0, avisos: false, area: '' };
export const TANQUE = { min: 1, max: 60 };
/** Tamaños aproximados para empezar; se ajustan galón por galón en los ajustes. */
export const AUTOS = [['moto', 3], ['carro', 12], ['pickup', 18]] as const;
/** La primera vez usa el idioma del teléfono; se cambia en los ajustes. */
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
/** Muestra de una vez la copia guardada, o la incluida si no hay, y descarga lo último al abrir o volver a la app. `leidos` avisa que la copia ya se leyó, para no enseñar primero un precio viejo; `sinRed`, que la última descarga falló. */
export function useDatos(): { datos: Datos; leidos: boolean; sinRed: boolean; bajar: () => Promise<void> } {
  const [datos, setDatos] = useState(base), [leidos, setLeidos] = useState(false), [sinRed, setSinRed] = useState(false);
  const usar = useCallback((d: Datos | null) => { if (d) setDatos((x) => (d.actualizado > x.actualizado ? d : x)); }, []);
  const bajar = useCallback(async () => { const x = await bajarDatos(); setSinRed(!x); usar(x); }, [usar]);
  useEffect(() => {
    json(K_DATOS).then((x) => { usar(leerDatos(x)); setLeidos(true); }).then(bajar);
    const s = AppState.addEventListener('change', (e) => { if (e === 'active') bajar(); });
    return () => s.remove();
  }, [usar, bajar]);
  return { datos, leidos, sinRed, bajar };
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
        elegido: x?.elegido === true, rinde: x?.rinde > 0 && x?.rinde <= 400 ? x.rinde : 0, avisos: x?.avisos === true, visto: x?.visto === true || (x?.visto === undefined && x?.elegido === true), area: typeof x?.area === 'string' ? x.area : '',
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
/** Lo escrito en un campo de dinero, tal como la persona lo escribe, hasta Q9999.99; si no cabe, se queda lo anterior. */
export const montoDe = (x: string, antes: string) => { const n = x.replace(/[^\d.,]/g, ''); return numero(n) < 1e4 && /^([\d.,]*[.,]\d{0,3}|\d*)$/.test(n) ? n : antes; };
/** Galones que alcanzan con ese dinero. */
export const galDe = (monto: number, precio: number) => Math.round((monto / precio) * 1e4) / 1e4;
/** Las cargas anotadas, de la más nueva a la más vieja. Se quedan en el teléfono. */
export function useCargas() {
  const [lista, setLista] = useState<Carga[]>([]);
  useEffect(() => { json(K_CARGAS).then((x) => { if (Array.isArray(x)) setLista(x.filter((y) => y?.precio > 0 && y?.gal >= 0 && typeof y?.f === 'string' && [0, 1, 2].includes(y?.comb))); }); }, []);
  const poner = (f: (l: Carga[]) => Carga[]) => setLista((l) => { const n = f(l).sort((a, b) => b.id - a.id).slice(0, 1000); AsyncStorage.setItem(K_CARGAS, JSON.stringify(n)).catch(() => {}); return n; });
  return {
    lista,
    /** Con `monto`, los galones salen de lo que pagó. */
    anotar: ({ monto, ...x }: Omit<Carga, 'id' | 'f' | 'gal'> & ({ gal: number; monto?: never } | { monto: number; gal?: never })) => { const hoy = Date.now(), gal = x.gal ?? galDe(monto!, x.precio), id = Math.max(hoy, (lista[0]?.id ?? 0) + 1); poner((l) => [{ ...x, gal, id, f: hoyEs(hoy) }, ...l]); return id; },
    completar: (id: number, x: Partial<Pick<Carga, 'est' | 'gal'>>) => poner((l) => l.map((y) => (y.id === id ? { ...y, ...x } : y))),
    /** Corrige lo que se pagó; los galones salen de ahí. */
    corregir: (id: number, monto: number) => poner((l) => l.map((x) => (x.id === id && monto > 0 ? { ...x, gal: galDe(monto, x.precio) } : x))),
    quitar: (id: number) => poner((l) => l.filter((x) => x.id !== id)),
    devolver: (x: Carga) => poner((l) => [x, ...l]),
  };
}
export type Cargas = ReturnType<typeof useCargas>;
