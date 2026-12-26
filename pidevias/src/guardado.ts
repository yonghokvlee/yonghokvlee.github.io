import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Idioma, Licencia } from './data/tipos.ts';
import type { Memoria, Racha } from './motor.ts';
export type Estado = { idioma: Idioma; lic: Licencia; eligioLic: boolean; mem: Memoria; racha: Racha; cruzo?: boolean; /** examen de prueba a medias */ prueba?: { aparte?: true; lic: Licencia; vez: number; ids: string[]; r: { d: string | number; ok: boolean }[] }; /** el último examen de prueba terminado, para volver a verlo */ ultimo?: { lic: Licencia; ids: string[]; r: { d: string | number; ok: boolean }[] }; notas: { n: number; d: number; /** las viejas no la traen */ lic?: Licencia }[]; examen: string | null; vence: string | null; sonido: boolean; avisos: boolean; /** hora del aviso diario */ hora?: Hora; /** ya se le preguntó si quiere avisos */ pidio?: boolean; /** tarjetas de memorizar: último día en que se recordó y en cuántos días distintos */ /** la meta de preguntas de hoy, que no se mueve durante el día */ dia?: { d: number; meta: number }; fichas?: Record<string, [number, number]>; /** el examen con preguntas nunca vistas, que se hace una vez por licencia */ aparte?: Partial<Record<Licencia, { n: number; antes: number | null; d: number; /** las que falló y lo que contestó */ f: [string, number][] }>> };
export type Hora = 7 | 12 | 19;
const LLAVE = 'pidevias:v1';
export function idiomaDelTelefono(): Idioma { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } }
/** La última nota de la licencia que está escogida. */
export const ultimaNota = (e: Pick<Estado, 'notas' | 'lic'>) => e.notas.filter((x) => !x.lic || x.lic === e.lic).at(-1);
export const nuevo = (): Estado => ({ idioma: idiomaDelTelefono(), lic: 'C', eligioLic: false, mem: {}, racha: { n: 0, ultimo: -9, mejor: 0 }, notas: [], examen: null, vence: null, sonido: true, avisos: false });
export async function leer(): Promise<Estado> { try { const s = await AsyncStorage.getItem(LLAVE); return s ? { ...nuevo(), ...(JSON.parse(s) as Partial<Estado>) } : nuevo(); } catch { return nuevo(); } }
export const guardar = (e: Estado) => { AsyncStorage.setItem(LLAVE, JSON.stringify(e)).catch(() => {}); };
