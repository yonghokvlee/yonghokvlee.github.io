import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import incluidos from '../datos/precios.json';
import { leerDatos, type Comb, type Datos, type Idioma, type Lugar, type Servicio } from './logica';

/** Se publica con el sitio: los precios cambian sin subir otra versión a Play. */
const URL_DATOS = 'https://yonghokvlee.github.io/galon/datos/precios.json';
const K_DATOS = 'galon:datos', K_PREFS = 'galon:prefs';
export type Prefs = Lugar & { idioma: Idioma; comb: Comb; servicio: Servicio; tanque: number; elegido: boolean };
const INICIAL: Prefs = { idioma: 'es', dep: 'Guatemala', mun: 'Guatemala', comb: 0, servicio: 'a', tanque: 12, elegido: false };
export const TANQUE = { min: 1, max: 60 };
/** Tamaños aproximados para empezar; se ajustan galón por galón en la pantalla del lugar. */
export const AUTOS = [['moto', 3], ['carro', 12], ['pickup', 18]] as const;
/** La primera vez usa el idioma del teléfono; se cambia en la pantalla del lugar. */
const delTelefono = (): Idioma => { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } };
const base = leerDatos(incluidos)!;
const json = async (k: string) => { try { return JSON.parse((await AsyncStorage.getItem(k)) ?? 'null'); } catch { return null; } };

/** Empieza con los datos incluidos, sigue con la copia guardada y descarga lo último al abrir o volver a la app. */
export function useDatos(): Datos {
  const [datos, setDatos] = useState(base);
  const usar = useCallback((d: Datos | null) => { if (d) setDatos((x) => (d.actualizado > x.actualizado ? d : x)); }, []);
  useEffect(() => {
    const bajar = async () => {
      try {
        const r = await fetch(URL_DATOS, { cache: 'no-cache' });
        const d = r.ok ? leerDatos(await r.json()) : null;
        if (d) { usar(d); await AsyncStorage.setItem(K_DATOS, JSON.stringify(d)); }
      } catch { /* sin internet: quedan los últimos datos buenos */ }
    };
    json(K_DATOS).then((x) => usar(leerDatos(x))).then(bajar);
    const s = AppState.addEventListener('change', (e) => { if (e === 'active') bajar(); });
    return () => s.remove();
  }, [usar]);
  return datos;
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
        elegido: x?.elegido === true,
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
