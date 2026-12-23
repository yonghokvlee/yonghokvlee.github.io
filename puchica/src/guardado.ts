import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { VIAJES } from './data/deptos';
import { idiomaDelTelefono, IDIOMAS, type Idioma } from './idioma';

const CLAVE = 'puchica:v1';
export type Datos = {
  jugadores: string[]; puntos: number[]; catsImpostor: string[]; catsFrente: string[];
  impostores: number; pista: boolean; segundos: number; vistos: string[]; vistasTrivia: string[];
  mejor: number; partidas: number; sonido: boolean;
  // Reto del día y racha
  retoDia: number; retoRes: string; retos: number; racha: number; rachaMax: number; rachaUltimo: number;
  // Lo que cuenta para las calcomanías
  escapes: number; atrapados: number; cabales: number; mejorFrente: number; viajes: number; locas: number; calcomanias: string[];
  // Idioma y avisos
  idioma: Idioma; avisos: boolean;
  // Juegos que ya se jugaron una vez: ahí las reglas salen cerradas
  sabe: string[]; probado: boolean;
  // La vuelta a Guate: viajes terminados y las estrellas de cada uno
  vuelta: number; estrellas: number[]; vistasPalabras: string[];
  // La Parrilla: el viaje a medias, la carga del día y lo acumulado
  viaje: string; recordViaje: number; carga: string; cargaDia: number; cargaFin: boolean; cargas: number; recordCarga: number; filas: number;
  // Días redondos: el reto y la carga el mismo día. Cada uno regala un cambio de bultos.
  redondos: number; redondoDia: number; regalos: number;
  // Este viaje ya siguió una vez gracias a un anuncio
  viajePremio: boolean;
  // La mejor carga de esta semana
  semana: number; mejorSemana: number;
  // La racha que se acaba de romper, por si la quiere recuperar
  rachaPerdida: number;
  // Palabras que escribió el grupo, y preguntas para quien no conoce Guatemala (auto: solo en coreano)
  propias: string[]; facil: string;
};
export const INICIAL: Datos = {
  jugadores: ['Jugador 1', 'Jugador 2', 'Jugador 3', 'Jugador 4'], puntos: [0, 0, 0, 0],
  catsImpostor: ['navidad', 'comida', 'calle', 'casa', 'animales'], catsFrente: ['mimica', 'navidad', 'animales', 'oficios', 'casa'],
  impostores: 2, // con menos de seis jugadores siempre es uno
  pista: true, segundos: 60, vistos: [], vistasTrivia: [], mejor: 0, partidas: 0, sonido: true,
  retoDia: -1, retoRes: '', retos: 0, racha: 0, rachaMax: 0, rachaUltimo: -1,
  escapes: 0, atrapados: 0, cabales: 0, mejorFrente: 0, viajes: 0, locas: 0, calcomanias: [],
  idioma: idiomaDelTelefono(), avisos: false, sabe: [], probado: false,
  vuelta: 0, estrellas: Array(VIAJES).fill(0), vistasPalabras: [],
  viaje: '', recordViaje: 0, carga: '', cargaDia: -1, cargaFin: false, cargas: 0, recordCarga: 0, filas: 0, redondos: 0, redondoDia: -1, regalos: 0, viajePremio: false, rachaPerdida: 0, semana: -1, mejorSemana: 0, propias: [], facil: 'auto',
};
export const esFacil = (d: Pick<Datos, 'facil' | 'idioma'>) => (d.facil === 'auto' ? d.idioma === 'ko' : d.facil === 'si');

/** Descarta cualquier campo guardado con forma inesperada para no trabar la app. */
function sanear(x: unknown): Datos {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const d = { ...INICIAL } as Record<string, unknown>;
  for (const k of Object.keys(INICIAL)) {
    const base = d[k], v = o[k];
    if (Array.isArray(base) ? Array.isArray(v) && v.every((y) => typeof y === typeof (base[0] ?? '')) : typeof v === typeof base) d[k] = v;
  }
  const r = d as Datos;
  if (r.jugadores.length < 3 || r.jugadores.length > 12) r.jugadores = INICIAL.jugadores;
  if (!Object.keys(IDIOMAS).includes(r.idioma)) r.idioma = INICIAL.idioma;
  if (r.partidas > 0) r.probado = true; // quien ya jugaba no pasa por la bienvenida
  if (r.puntos.length !== r.jugadores.length) r.puntos = r.jugadores.map(() => 0);
  return r;
}

export function useDatos() {
  const [datos, setDatos] = useState<Datos | null>(null);
  const actual = useRef<Datos>(INICIAL);
  useEffect(() => {
    AsyncStorage.getItem(CLAVE).then((s) => sanear(s ? JSON.parse(s) : null)).catch(() => INICIAL)
      .then((d) => { actual.current = d; setDatos(d); });
  }, []);
  const cambiar = (p: Partial<Datos>) => {
    actual.current = { ...actual.current, ...p };
    setDatos(actual.current);
    AsyncStorage.setItem(CLAVE, JSON.stringify(actual.current)).catch(() => {});
  };
  return { datos, cambiar };
}
export type Cambiar = (p: Partial<Datos>) => void;
