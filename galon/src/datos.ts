import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluidos from '../datos/precios.json';
import { hoyEs, leerDatos, numero, porFecha, type Carga, type Comb, type Datos, type Idioma, type Lugar, type Servicio } from './logica';
import { TEXTOS, type Textos } from './textos';

/** Se publica con el sitio: los precios cambian sin subir otra versión a Play. */
const URL_DATOS = 'https://yonghokvlee.github.io/galon/datos/precios.json';
export const URL_PRIVACIDAD = 'https://yonghokvlee.github.io/galon/tienda/privacidad.html';
/** La página del Ministerio de donde salen los precios. */
export const FUENTE = 'https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/';
const K_DATOS = 'galon:datos', K_PREFS = 'galon:prefs', K_CARGAS = 'galon:cargas';
export type Prefs = Lugar & { idioma: Idioma; comb: Comb; servicio: Servicio; tanque: number; auto: number; tanques: Record<number, number>; elegido: boolean; visto: boolean; rinde: number; avisos: boolean; area: string; dinero: string; km: string; entre: number; /** Qué cuenta se ve en Calcular: 0, para cuánto alcanza; 1, un viaje. */ cuenta: 0 | 1; propio: { x: string; de: string } | null };
const INICIAL: Prefs = { idioma: 'es', dep: 'Guatemala', mun: 'Guatemala', comb: 0, servicio: 'a', tanque: 12, auto: 12, tanques: {}, elegido: false, visto: false, rinde: 0, avisos: false, area: '', dinero: '100', km: '', entre: 1, cuenta: 0, propio: null };
/** Las marcas que más se ven en carretera; las demás se escriben. */
export const MARCAS = ['Shell', 'Puma', 'Uno', 'Texaco'];
export const TANQUE = { min: 1, max: 200 };
/** Tamaños aproximados para empezar; se ajustan galón por galón en los ajustes. */
export const AUTOS = [['moto', 3], ['carro', 12], ['pickup', 18], ['camion', 50]] as const;
/** El vehículo que corresponde a un tanque, para quien eligió antes de que se guardara aparte. */
const autoDe = (tanque: number) => (tanque <= 5 ? 3 : tanque <= 15 ? 12 : tanque <= 35 ? 18 : 50);
/** Cambia de vehículo con su tanque; el tamaño que la persona puso en cada uno se recuerda. El rendimiento vuelve al común del vehículo nuevo. */
export const conAuto = (p: Prefs, auto: number): Partial<Prefs> => { const tanques = { ...p.tanques, [p.auto]: p.tanque }, n = tanques[auto]; return { auto, ...(auto !== p.auto ? { rinde: 0 } : {}), tanques, tanque: n >= TANQUE.min && n <= TANQUE.max ? n : auto }; };
/** La primera vez usa el idioma del teléfono; se cambia en los ajustes. */
const delTelefono = (): Idioma => { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } };
/** Kilómetros por galón comunes para empezar, según el vehículo. Son una idea; la persona pone el suyo. */
export const rindeDe = (p: Prefs) => p.rinde || (p.auto === 3 ? 110 : p.auto === 12 ? 38 : p.auto === 50 ? 16 : 28);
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
      const hay = base.referencia.municipios[x?.dep]?.some((m) => m[0] === x.mun), tanque = x?.tanque >= TANQUE.min && x?.tanque <= TANQUE.max ? x.tanque : INICIAL.tanque;
      setPrefs({
        idioma: ['es', 'en', 'ko'].includes(x?.idioma) ? x.idioma : delTelefono(),
        dep: hay ? x.dep : INICIAL.dep, mun: hay ? x.mun : INICIAL.mun,
        comb: [0, 1, 2].includes(x?.comb) ? x.comb : INICIAL.comb,
        elegido: x?.elegido === true, rinde: x?.rinde > 0 && x?.rinde <= 400 ? x.rinde : 0, avisos: x?.avisos === true, entre: x?.entre >= 1 && x?.entre <= 20 ? Math.round(x.entre) : 1, cuenta: x?.cuenta === 1 ? 1 : 0, visto: x?.visto === true || (x?.visto === undefined && x?.elegido === true), area: typeof x?.area === 'string' ? x.area : '', dinero: typeof x?.dinero === 'string' ? x.dinero : INICIAL.dinero, km: typeof x?.km === 'string' ? x.km : INICIAL.km, propio: typeof x?.propio?.x === 'string' ? x.propio : null,
        servicio: x?.servicio === 'c' ? 'c' : 'a',
        tanque, auto: AUTOS.some(([, g]) => g === x?.auto) ? x.auto : autoDe(tanque), tanques: x?.tanques && typeof x.tanques === 'object' ? x.tanques : {},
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
/** Lo escrito en un campo de número, tal como lo escribió la persona: no se corta nada, y si no sirve se le dice. */
export const limpio = (x: string) => x.replace(/[^\d.,-]/g, '').slice(0, 12);
/** Lo que se pagó, o cero si no puede ser una carga. */
export const montoDe = (x: string) => { const n = numero(x); return n >= 1 && n < 1e4 ? Math.round(n * 100) / 100 : 0; };
/** El precio de un galón, o cero si no puede ser. 2850 sin punto es 28.50, como en el teclado de precios. */
export const galonDe = (x: string) => { const n = /^\d{4}$/.test(x) ? Number(x) / 100 : numero(x); return n > 10 && n < 80 ? Math.round(n * 100) / 100 : 0; };
/** Cómo se llama en pantalla una gasolinera anotada; las que se guardaron sin nombre lo dicen en el idioma de ahora. */
export const nombreGas = (x: { est?: string; mun?: string }, t: Textos) => (x.est === '' ? t.sinNombre : x.est ?? x.mun ?? '');
/** Antes el nombre de relleno se guardaba en el idioma del momento. */
const sinRelleno = (x: Carga): Carga => (Object.values(TEXTOS).some((t) => t.otraGas === x.est) ? { ...x, est: '' } : x);
const sinUso = (x: Carga) => !!x.supuesto && !x.gal;
/** Galones que alcanzan con ese dinero. */
export const galDe = (monto: number, precio: number) => Math.round((monto / precio) * 1e4) / 1e4;
/** Las cargas anotadas, de la más nueva a la más vieja. Se quedan en el teléfono. */
export function useCargas() {
  const [lista, setLista] = useState<Carga[]>([]), [borradas, setBorradas] = useState<Carga[]>([]);
  useEffect(() => { json(K_CARGAS).then((x) => { if (Array.isArray(x)) setLista(x.filter((y) => y?.precio > 0 && y?.gal >= 0 && typeof y?.f === 'string' && [0, 1, 2].includes(y?.comb) && !sinUso(y)).map(sinRelleno)); }); }, []);
  const poner = (f: (l: Carga[]) => Carga[]) => setLista((l) => { const n = f(l).sort(porFecha).slice(0, 1000); AsyncStorage.setItem(K_CARGAS, JSON.stringify(n)).catch(() => {}); return n; });
  return {
    lista, borradas,
    /** Con `monto`, los galones salen de lo que pagó. */
    anotar: ({ monto, ...x }: Omit<Carga, 'id' | 'f' | 'gal'> & ({ gal: number; monto?: never } | { monto: number; gal?: never })) => { const hoy = Date.now(), gal = x.gal ?? galDe(monto!, x.precio), id = Math.max(hoy, (lista[0]?.id ?? 0) + 1); poner((l) => [{ ...x, gal, id, f: hoyEs(hoy) }, ...l]); return id; },
    completar: (id: number, x: Partial<Pick<Carga, 'est' | 'gal' | 'precio' | 'f' | 'justo' | 'comb' | 'serv' | 'supuesto' | 'traido' | 'nota'>>) => poner((l) => l.map((y) => (y.id === id ? { ...y, ...x } : y))),
    /** Una nota abierta para apuntar un gasto que se quedó sin monto no guarda nada: se quita sola. */
    descartar: (id: number) => poner((l) => l.filter((x) => x.id !== id || !sinUso(x))),
    quitar: (id: number) => poner((l) => l.filter((x) => x.id !== id)),
    /** Quita una nota que se puede recuperar mientras la app siga abierta, aunque se cambie de pestaña. */
    borrar: (x: Carga) => { poner((l) => l.filter((y) => y.id !== x.id)); setBorradas((l) => [...l, x]); },
    devolver: (x: Carga) => { poner((l) => [x, ...l.filter((y) => y.id !== x.id)]); setBorradas((l) => l.filter((y) => y.id !== x.id)); },
  };
}
export type Cargas = ReturnType<typeof useCargas>;
