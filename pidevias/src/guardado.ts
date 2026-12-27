import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Idioma, Licencia } from './data/tipos.ts';
import type { Memoria, Racha } from './motor.ts';
export type Estado = { idioma: Idioma; lic: Licencia; eligioLic: boolean; mem: Memoria; racha: Racha; cruzo?: boolean; /** examen de prueba a medias */ prueba?: { aparte?: true; lic: Licencia; vez: number; ids: string[]; r: { d: string | number; ok: boolean }[] }; /** por tema, la parte que se dejó a medias: se sigue en la misma pregunta */ rondas?: Record<string, Ronda>; /** el último examen de prueba terminado, para volver a verlo */ ultimo?: { lic: Licencia; ids: string[]; r: { d: string | number; ok: boolean }[] }; notas: { n: number; d: number; /** las viejas no la traen */ lic?: Licencia }[]; examen: string | null; vence: string | null; sonido: boolean; avisos: boolean; /** hora del aviso diario */ hora?: Hora; /** ya se le preguntó si quiere avisos */ pidio?: boolean; /** tarjetas de memorizar: último día en que se recordó y en cuántos días distintos */ /** la meta de preguntas de hoy, que no se mueve durante el día */ dia?: { d: number; meta: number }; fichas?: Record<string, [number, number]>; /** el examen con preguntas nunca vistas, que se hace una vez por licencia */ aparte?: Partial<Record<Licencia, { n: number; antes: number | null; d: number; /** las que falló y lo que contestó */ f: [string, number][] }>> };
export type Ronda = { h: string; lic: Licencia; d: number; ids: string[]; cola: string[]; n: number; malas: boolean[]; fallos: string[]; antes: number; tras?: true };
/** La ronda a medias de un tema, si es de hoy y de esta licencia. */
export const rondaDe = (e: Pick<Estado, 'rondas' | 'lic'>, h: string | undefined, hoy: number) => { const r = h ? e.rondas?.[h] : undefined; return r && r.d === hoy && r.lic === e.lic && Array.isArray(r.cola) && r.n < r.cola.length ? r : undefined; };
/** Guarda o quita la ronda de un tema y olvida las de otros días. */
export const conRonda = (todas: Estado['rondas'], h: string, r: Ronda | undefined, hoy: number) => { const x = Object.fromEntries(Object.entries(todas ?? {}).filter(([k, y]) => k !== h && y.d === hoy)); return r ? { ...x, [h]: r } : x; };
export type Hora = 7 | 12 | 19;
const LLAVE = 'pidevias:v1';
export function idiomaDelTelefono(): Idioma { try { const l = Intl.DateTimeFormat().resolvedOptions().locale.slice(0, 2); return l === 'ko' || l === 'en' ? l : 'es'; } catch { return 'es'; } }
/** La última nota de la licencia que está escogida. */
export const ultimaNota = (e: Pick<Estado, 'notas' | 'lic'>) => e.notas.filter((x) => !x.lic || x.lic === e.lic).at(-1);
export const nuevo = (): Estado => ({ idioma: idiomaDelTelefono(), lic: 'C', eligioLic: false, mem: {}, racha: { n: 0, ultimo: -9, mejor: 0 }, notas: [], examen: null, vence: null, sonido: true, avisos: false });
export async function leer(): Promise<Estado> { try { const s = await AsyncStorage.getItem(LLAVE); if (!s) return nuevo(); const e = { ...nuevo(), ...(JSON.parse(s) as Partial<Estado>) }; return { ...e, idioma: ['es', 'en', 'ko'].includes(e.idioma) ? e.idioma : 'es', lic: ['C', 'M', 'B', 'A'].includes(e.lic) ? e.lic : 'C' }; } catch { return nuevo(); } }
export const guardar = (e: Estado) => { AsyncStorage.setItem(LLAVE, JSON.stringify(e)).catch(() => {}); };
