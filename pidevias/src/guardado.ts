import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Idioma, Licencia } from './data/tipos.ts';
import type { Memoria, Racha } from './motor.ts';
export type Estado = { idioma: Idioma; lic: Licencia; eligioLic: boolean; mem: Memoria; racha: Racha; record: number; pico: number; cruzo?: boolean; km: number; kmVisto: number; auto: string; turnos: Record<number, number>; notas: { n: number; d: number }[]; examen: string | null; vence: string | null; sonido: boolean; avisos: boolean };
const LLAVE = 'pidevias:v1';
export function idiomaDelTelefono(): Idioma { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } }
export const nuevo = (): Estado => ({ idioma: idiomaDelTelefono(), lic: 'C', eligioLic: false, mem: {}, racha: { n: 0, ultimo: -9, mejor: 0 }, record: 0, pico: 0, km: 0, kmVisto: 0, auto: 'rojo', turnos: {}, notas: [], examen: null, vence: null, sonido: true, avisos: false });
export async function leer(): Promise<Estado> { try { const s = await AsyncStorage.getItem(LLAVE); return s ? { ...nuevo(), ...(JSON.parse(s) as Partial<Estado>) } : nuevo(); } catch { return nuevo(); } }
export const guardar = (e: Estado) => { AsyncStorage.setItem(LLAVE, JSON.stringify(e)).catch(() => {}); };
