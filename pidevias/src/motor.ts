import { type Card, createEmptyCard, fsrs, Rating, State } from 'ts-fsrs';
import { P1 } from './data/preguntas1.ts';
import { P2 } from './data/preguntas2.ts';
import { P3 } from './data/preguntas3.ts';
import { P4 } from './data/preguntas4.ts';
import { P5 } from './data/preguntas5.ts';
import { P6 } from './data/preguntas6.ts';
import { P7 } from './data/preguntas7.ts';
import { CALLES, CRUCES, VELOS } from './data/cruces.ts';
import { SENALES } from './data/senales.ts';
import { NUEVAS } from './data/nuevas.ts';
import { HOJAS, type Hoja } from './data/hojas.ts';
import type { Bloque, Item, Licencia } from './data/tipos.ts';

/** Cuántas preguntas saca el examen de cada tema, según la guía de estudio de la evaluación teórica (50 en total). */
export const REPARTO: Record<Licencia, Partial<Record<Bloque, number>>> = {
  C: { vertical: 10, via: 7, horizontal: 5, deberes: 5, transito: 5, seguridad: 5, riesgo: 5, vehiculo: 5, equipo: 3 },
  M: { vertical: 10, via: 7, horizontal: 7, deberes: 6, transito: 5, seguridad: 5, riesgo: 5, moto: 5 },
  B: { riesgo: 7, vertical: 5, via: 5, horizontal: 5, deberes: 5, transito: 5, seguridad: 5, vehiculo: 5, equipo: 5, revision: 3 },
  A: { seguridad: 8, riesgo: 7, vertical: 5, horizontal: 5, carga: 5, pasajeros: 5, via: 3, deberes: 3, transito: 3, vehiculo: 3, equipo: 3 },
};
export const PREGUNTAS_EXAMEN = 50;
/** La más alta de las notas mínimas publicadas (71, 72 y 75): quien llega aquí pasa con cualquiera. */
export const META = 75;
export const bloquesDe = (lic: Licencia) => Object.keys(REPARTO[lic]) as Bloque[];
export const ITEMS: Item[] = [
  ...SENALES.map((s): Item => ({ id: `s-${s.id}`, t: 'vertical', a: s.c === 'info' ? 'M126' : 'M125', f: 'senal', senal: s.id, otras: s.parecida ?? [] })),
  ...CRUCES.map((c): Item => ({ id: c.id, t: c.t, a: c.a, f: 'cruce', c })),
  ...VELOS.map((v): Item => ({ id: v.id, t: v.t, a: v.a, f: 'velo', v })),
  ...CALLES.map((k): Item => ({ id: k.id, t: k.t, a: k.a, f: 'calle', k })),
  ...[...P1, ...P2, ...P3, ...P4, ...P5, ...P6, ...P7].map((p): Item => ({ id: p.id, t: p.t, a: p.a, lic: p.lic, f: 'texto', img: p.img, raya: p.raya, txt: { es: p.es, en: p.en, ko: p.ko } })),
];
/** Las 20 que nunca se enseñan: no están en los temas ni en los repasos. */
export const APARTE: Item[] = NUEVAS.map((p) => ({ id: p.id, t: p.t, a: p.a, f: 'texto', txt: { es: p.es, en: p.en, ko: p.ko } }));
const POR_ID = new Map([...ITEMS, ...APARTE].map((i) => [i.id, i]));
export const item = (id: string) => POR_ID.get(id)!;
/** Lo que solo hace quien lleva carga o remolque: con licencia M no se puede manejar eso, y a quien va por la moto le estorbaba. */
const NO_MOTO = new Set('k8 v3 v4 v6 g13 c12 d8'.split(' '));
const POR_LIC = Object.fromEntries((['C', 'M', 'B', 'A'] as const).map((l) => [l, ITEMS.filter((i) => REPARTO[l][i.t] && (!i.lic || i.lic.includes(l)) && !(l === 'M' && NO_MOTO.has(i.id)))])) as Record<Licencia, Item[]>;
export const itemsDe = (lic: Licencia, t?: Bloque) => (t ? POR_LIC[lic].filter((i) => i.t === t) : POR_LIC[lic]);

/** Memoria de una pregunta: estabilidad y dificultad (FSRS), último día, día en que toca repasar, veces vista, si se acertó la primera vez, si se acertó el último repaso y cuántas seguidas van bien. */
export type Marca = { s: number; d: number; u: number; v: number; n: number; p: 0 | 1; k?: 0 | 1; c?: number };
export type Memoria = Record<string, Marca>;
/** FSRS (ts-fsrs, MIT) calcula cuándo se olvida cada pregunta. Aquí se cuenta por días, no por minutos. */
const plan = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9, maximum_interval: 60 }), fecha = (dia: number) => new Date(dia * 864e5);
const tarjeta = (x: Marca): Card => ({ ...createEmptyCard(fecha(x.u)), stability: x.s, difficulty: x.d, last_review: fecha(x.u), due: fecha(x.v), reps: x.n, state: State.Review });
export const seguidas = (x?: Marca) => !x ? 0 : x.c ?? (x.k === undefined ? x.p : x.k * 2);
/** Contestarla otra vez cuando todavía está fresca no prueba que se sepa: tienen que haber pasado otras preguntas. */
const RECIEN = 25;
export function anotar(m: Memoria, id: string, bien: boolean, hoy: number): Memoria {
  // La recién contestada pasa al final: el orden de las llaves dice qué se vio hace más rato.
  // Si el reloj del teléfono estaba adelantado y se corrigió, lo contestado "en el futuro" cuenta como de hoy.
  const { [id]: antes, ...resto } = m, x = antes && antes.u > hoy ? { ...antes, u: hoy } : antes, recien = x && Object.keys(m).slice(-RECIEN).includes(id) && seguidas(x) > 0;
  if (x && bien && x.u === hoy) return { ...resto, [id]: { ...x, n: x.n + 1, c: seguidas(x) + (recien ? 0 : 1) } };
  const c = plan.next(x ? tarjeta(x) : createEmptyCard(fecha(hoy)), fecha(hoy), bien ? Rating.Good : Rating.Again).card;
  return { ...resto, [id]: { s: +c.stability.toFixed(3), d: +c.difficulty.toFixed(3), u: hoy, v: bien ? Math.max(hoy + 1, Math.round(c.due.getTime() / 864e5)) : hoy + 1, n: (x?.n ?? 0) + 1, p: x ? x.p : bien ? 1 : 0, c: bien ? (x ? seguidas(x) : 0) + 1 : 0, ...(x && { k: bien ? 1 as const : 0 as const }) } };
}
/** Acertar una vez puede ser suerte: se da por sabida cuando sale bien en dos ratos distintos. */
const aprendida = (x: Marca) => seguidas(x) >= 2;
export type Nivel = 'nueva' | 'casi' | 'sabida';
/** Cómo va una pregunta. Una aprendida vuelve a "casi" cuando ya se está olvidando. */
export const nivel = (m: Memoria, id: string, hoy: number): Nivel => { const x = m[id]; return !x ? 'nueva' : aprendida(x) && (x.u >= hoy || plan.get_retrievability(tarjeta(x), fecha(hoy), false) >= 0.8) ? 'sabida' : 'casi'; };
export const cuantasSabe = (m: Memoria, lic: Licencia, hoy: number, t?: Bloque) => itemsDe(lic, t).filter((i) => nivel(m, i.id, hoy) === 'sabida').length;
/** Puntos del examen que vale, en promedio, cada pregunta de un tema. Las de una licencia suman 100. */
const VALOR = Object.fromEntries((['C', 'M', 'B', 'A'] as const).map((l) => [l, Object.fromEntries(bloquesDe(l).map((t) => [t, (100 / PREGUNTAS_EXAMEN) * (REPARTO[l][t]! / itemsDe(l, t).length)]))])) as Record<Licencia, Record<Bloque, number>>;
/** Acertar una vez da tres cuartos del punto y repasarla, el resto: así las hojas llevan a 75 y el repaso a 100. En la simulación, quien aquí llega a 75 saca cerca de 75 en el examen del día siguiente. */
export const PRIMERA = 0.75;
/** Los puntos que la persona ya tiene ganados. Lo que no ha visto vale cero, sin contar con la suerte. */
/** Con menos puntos que esto no se dice cuánto se sacaría hoy: «9 de 10» y «5 de 100» juntos se leen como haberlo hecho mal. */
export const DICE = 40;
export const puntos = (m: Memoria, lic: Licencia, hoy: number, de = itemsDe(lic)) => de.reduce((s, i) => { const n = nivel(m, i.id, hoy); return s + VALOR[lic][i.t] * (n === 'sabida' ? 1 : n === 'casi' && seguidas(m[i.id]) ? PRIMERA : 0); }, 0);

/** Segundos que toma leer una hoja, contestar una pregunta nueva y repasar una ya vista. Son supuestos nuestros; se ajustan con gente real. */
export const SEGUNDOS = { hoja: 60, nueva: 11, repaso: 8 };
/** Las hojas de una licencia, cada una con sus preguntas en el orden en que se enseñan. */
export type HojaLista = Hoja & { n: number; preguntas: Item[]; /** puntos del examen que suman sus preguntas */ vale: number };
/** Lo que se tarda alguien en contestar cada clase de pregunta, en segundos. */
const TARDA: Record<Item['f'], number> = { texto: 13, senal: 7, cruce: 11, velo: 8, calle: 11 };
/** Primero va la hoja que más puntos da por minuto: a quien le queda poco tiempo le rinde más. */
const porMinuto = (h: { preguntas: Item[]; vale: number }) => h.vale / (SEGUNDOS.hoja + h.preguntas.reduce((s, i) => s + TARDA[i.f], 0));
const HOJAS_DE = Object.fromEntries((['C', 'M', 'B', 'A'] as const).map((l) => { const entra = new Set(POR_LIC[l].map((i) => i.id)); return [l, HOJAS.map((h) => ({ ...h, preguntas: h.items.split(' ').filter((x) => entra.has(x)).map(item) })).filter((h) => h.preguntas.length > 2).map((h) => ({ ...h, vale: h.preguntas.reduce((s, i) => s + VALOR[l][i.t], 0) }))  .sort((a, b) => porMinuto(b) - porMinuto(a)).reduce<(Hoja & { preguntas: Item[]; vale: number })[]>((x, h, k, todas) => {
  // Se empieza por la de líneas: es la más corta y se entiende viendo, así la primera sentada termina un tema entero.
  // La segunda de líneas no va pegada a la primera: entran otros temas en medio.
  if (h.id === 'pintura') x.unshift(h); else if (h.id !== 'pintura2') x.push(h);
  if (k === todas.length - 1) { const dos = todas.find((y) => y.id === 'pintura2')!; x.splice(Math.max(4, todas.indexOf(dos)), 0, dos); }
  return x;
}, []).map((h, k): HojaLista => ({ ...h, n: k + 1 }))]; })) as Record<Licencia, HojaLista[]>;
/** Minutos que toma leer una hoja y contestarla. */
export const minutosHoja = (h: HojaLista) => Math.ceil((SEGUNDOS.hoja + h.preguntas.reduce((s, i) => s + TARDA[i.f], 0)) / 60);
/** Las hojas que caben en media hora, contando que quien empieza falla y repite: unos 20 minutos si todo sale bien. Van por puntos por minuto, así que son las que más rinden. */
export const primeras = (lic: Licencia) => { let s = 0; return HOJAS_DE[lic].filter((h) => (s += minutosHoja(h)) <= 20); };
/** Los puntos que da una hoja la primera vez, si todo sale bien. Se redondea para abajo: nunca se promete de más. */
export const da = (...h: HojaLista[]) => Math.floor(PRIMERA * h.reduce((s, x) => s + x.vale, 0));
export const hojasDe = (lic: Licencia) => HOJAS_DE[lic];
export const vistas = (m: Memoria, h: HojaLista) => h.preguntas.filter((i) => m[i.id]).length;
/** Un tema largo se contesta en dos partes, para poder parar a la mitad. */
export const tanda = (x: Item[]) => (x.length > 12 ? x.slice(0, Math.ceil(x.length / 2)) : x);
/** Lo que toca de una hoja al seguirla: preguntas nuevas y, al final, las que hoy se fallaron y nunca llegaron a salir bien. */
export const alSeguir = (m: Memoria, h: HojaLista, hoy: number) => [...tanda(h.preguntas.filter((x) => !m[x.id])), ...h.preguntas.filter((x) => m[x.id] && /* lo que se falló y quedó pendiente vuelve aquí aunque ya sea otro día */ (m[x.id].u === hoy || h.preguntas.some((y) => !m[y.id])) && !seguidas(m[x.id])).slice(0, 5)];
/** Cuántas quedan de una hoja, contando las falladas de hoy que vuelven. */
export const faltanDe = (m: Memoria, h: HojaLista, hoy: number) => { const van = alSeguir(m, h, hoy), nuevas = h.preguntas.filter((x) => !m[x.id]).length; return nuevas + van.filter((x) => m[x.id]).length; };
/** Cuántas salieron bien la última vez. */
export const acertadas = (m: Memoria, lic: Licencia) => itemsDe(lic).filter((x) => m[x.id] && seguidas(m[x.id]) > 0).length;
export const hecha = (m: Memoria, h: HojaLista) => vistas(m, h) === h.preguntas.length;
/** Cuántas preguntas trae un repaso y cuántas tienen que juntarse para que toque uno antes de seguir con otra hoja (npm run simular). */
export const REPASO = 20, JUNTAS = 50;
/** Lo que conviene repasar: lo fallado, lo acertado una sola vez y lo que ya se está olvidando. Lo que se vio hace más rato va primero. */
export const porRepasar = (m: Memoria, lic: Licencia, hoy: number) => { const entra = new Set(itemsDe(lic).map((i) => i.id)); return Object.keys(m).filter((id) => entra.has(id) && (nivel(m, id, hoy) === 'casi' || (m[id].u < hoy && m[id].v <= hoy))).map(item); };
/** Cuánto sube la nota al volver a ver una pregunta, según las veces que salió bien seguidas. Si es de otro día, vale como si se supiera menos. */
const RINDE = [0.45, 0.25, 0.1, 0.04], rinde = (x: Marca, hoy: number) => RINDE[Math.max(0, Math.min(3, seguidas(x)) - (x.u < hoy ? 1 : 0))];
export type Paso = { k: 'hoja'; h: HojaLista } | { k: 'repaso'; items: Item[] } | { k: 'examen' };
/** Qué hacer ahora. Se avanza por hojas y cada tanto se mezcla lo de antes: así se queda. */
export function siguientePaso(m: Memoria, lic: Licencia, hoy: number, r: Azar, faltan: number | null = null, probado = false): Paso {
  const falta = hojasDe(lic).find((h) => !hecha(m, h)), repaso = (x: Item[]): Paso => ({ k: 'repaso', items: separar(revolver(x.slice(0, REPASO), r)) });
  // El día empieza con lo de ayer: recordarlo en días distintos es lo que más lo fija.
  const deAyer = porRepasar(m, lic, hoy).filter((i) => m[i.id].u < hoy && (m[i.id].v <= hoy || !seguidas(m[i.id])));
  if ((faltan === null || faltan > 1) && deAyer.length >= 5 && Object.values(m).filter((x) => x.u === hoy).length < REPASO) return repaso(deAyer);
  // Una hoja a medias se termina antes de repasar.
  if (falta && vistas(m, falta) > 0) return { k: 'hoja', h: falta };
  // Con todo visto y 75 puntos toca probarse, una vez al día.
  if (!falta && !probado && puntos(m, lic, hoy) >= META - 0.01) return { k: 'examen' };
  // Nunca dos repasos seguidos mientras quede una hoja sin ver: a quien falla mucho también le toca avanzar.
  const ultimas = Object.keys(m).slice(-8), deRepaso = ultimas.length === 8 && !hojasDe(lic).some((h) => { const ids = h.items.split(' '); return ultimas.every((x) => ids.includes(x)); });
  if (falta && deRepaso) return { k: 'hoja', h: falta };
  if (faltan !== null && faltan >= 0 && faltan <= 1) {
    // Con el examen encima manda el reloj: se hace lo que más puntos da por minuto, sin repetir lo que se acaba de ver.
    const entra = new Set(itemsDe(lic).map((i) => i.id)), va = (i: Item) => VALOR[lic][i.t] * rinde(m[i.id], hoy);
    const x = Object.keys(m).slice(0, -REPASO * 1.5).filter((id) => entra.has(id)).map(item).sort((a, b) => va(b) - va(a)).slice(0, REPASO), gana = x.reduce((s, i) => s + va(i), 0) / (REPASO * SEGUNDOS.repaso);
    if (x.length === REPASO && gana > (falta ? 0.45 * porMinuto(falta) : 0.0007)) return repaso(x);
    if (!falta && x.length === REPASO && puntos(m, lic, hoy) < META) return repaso(x);
    return falta ? { k: 'hoja', h: falta } : { k: 'examen' };
  }
  const rep = porRepasar(m, lic, hoy), viejas = rep.filter((i) => m[i.id].u < hoy).length;
  if (rep.length >= JUNTAS || viejas >= REPASO || (!falta && rep.length)) return repaso(rep);
  return falta ? { k: 'hoja', h: falta } : { k: 'examen' };
}
/** Minutos de estudio que faltan, más o menos, para llegar a unos puntos: hojas nuevas y repasos, intercalados. */
export function minutosPara(m: Memoria, lic: Licencia, hoy: number, meta = META) {
  let p = puntos(m, lic, hoy), s = 0; const cola: Item[] = porRepasar(m, lic, hoy).filter((i) => nivel(m, i.id, hoy) === 'casi');
  const repasa = (n: number) => { for (const i of cola.splice(0, n)) { if (p >= meta) return; p += VALOR[lic][i.t] * (seguidas(m[i.id] ?? { c: 1 } as Marca) || !m[i.id] ? 1 - PRIMERA : 1); s += SEGUNDOS.repaso; } };
  for (const h of hojasDe(lic)) {
    const nuevas = h.preguntas.filter((i) => !m[i.id]); if (!nuevas.length) continue; if (p >= meta) break;
    s += SEGUNDOS.hoja; for (const i of nuevas) { p += VALOR[lic][i.t] * PRIMERA; s += SEGUNDOS.nueva; cola.push(i); }
    while (cola.length >= JUNTAS && p < meta) repasa(REPASO);
  }
  repasa(cola.length);
  // Fallar también toma tiempo: se cuenta según cuántas le salen a la primera a esta persona. Ajustado con npm run simular.
  const x = Object.values(m), bien = (x.filter((y) => y.p).length + 5) / (x.length + 10);
  return Math.ceil((s / 60) * (2.4 - 1.2 * bien));
}

/** Una pregunta sirve de tarjeta si se puede contestar sin ver las opciones. */
export const esFicha = (i: Item) => i.f === 'senal' || i.f === 'velo' || (i.f === 'texto' && !/cuál(es)? de est[ao]s/i.test(i.txt.es[0]));
/** Tarjetas por ronda y días distintos en que hay que recordar algo para que se quede: con tres se gana casi todo (Rawson y Dunlosky, 2018). */
export const FICHAS = 10, DIAS_FICHA = 3;
/** Lo que conviene memorizar ahora de lo ya visto: primero lo fallado y luego lo que está por olvidarse. */
export function paraMemorizar(m: Memoria, lic: Licencia, hoy: number, fichas: Record<string, [number, number]> = {}): Item[] {
  const riesgo = (x: Marca) => (seguidas(x) ? 0 : 2) + 1 - plan.get_retrievability(tarjeta(x.u > hoy ? { ...x, u: hoy } : x), fecha(hoy), false);
  return itemsDe(lic).filter((i) => esFicha(i) && m[i.id] && fichas[i.id]?.[0] !== hoy && (!seguidas(m[i.id]) || (fichas[i.id]?.[1] ?? 0) < DIAS_FICHA || m[i.id].v <= hoy)).sort((a, b) => riesgo(m[b.id]) - riesgo(m[a.id])).slice(0, FICHAS);
}
/** Cuántas de las ya vistas conviene repasar hoy: baja a cero cuando se repasan. */
export const pendientes = (m: Memoria, lic: Licencia, hoy: number, fichas: Record<string, [number, number]> = {}) => itemsDe(lic).filter((i) => m[i.id] && fichas[i.id]?.[0] !== hoy && (m[i.id].u < hoy ? m[i.id].v <= hoy : !seguidas(m[i.id]))).length;
/** Lo que se va a estar olvidando en un día dado, empezando por lo más flojo. */
export const flojas = (m: Memoria, lic: Licencia, dia: number) => itemsDe(lic).filter((i) => m[i.id] && m[i.id].v <= dia).sort((a, b) => plan.get_retrievability(tarjeta(m[a.id]), fecha(dia), false) - plan.get_retrievability(tarjeta(m[b.id]), fecha(dia), false));

export type Azar = () => number;
export function azar(semilla: number): Azar {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function revolver<T>(x: readonly T[], r: Azar): T[] {
  const y = [...x];
  for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; }
  return y;
}
const separar = (x: Item[]): Item[] => {
  const y = [...x], z: Item[] = [];
  while (y.length) { const k = y.findIndex((i) => i.t !== z.at(-1)?.t); z.push(y.splice(k < 0 ? 0 : k, 1)[0]); }
  return z;
};
/** Examen de prueba con el mismo reparto por temas que describe la guía de estudio. */
export const armarExamen = (lic: Licencia, r: Azar): Item[] => separar(revolver(bloquesDe(lic).flatMap((t) => revolver(itemsDe(lic, t), r).slice(0, REPARTO[lic][t])), r));

export const numDia = (d: Date) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
export type Racha = { n: number; ultimo: number; mejor: number };
export const sumarDia = (r: Racha, hoy: number): Racha => {
  if (r.ultimo === hoy) return r;
  const n = r.ultimo === hoy - 1 ? r.n + 1 : 1;
  return { n, ultimo: hoy, mejor: Math.max(r.mejor, n) };
};
export const rachaViva = (r: Racha, hoy: number) => (r.ultimo >= hoy - 1 ? r.n : 0);

const raices = (s: string) => new Set((s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{4,}|\d+/g) ?? []).map((x) => x.slice(0, 5)));
/** Un artículo en trozos cortos: incisos, viñetas y oraciones. */
export const partir = (texto: string) => texto.split('\n').flatMap((l) => l.split(/ (?=• )|(?<=[a-záéíóú)]{2}[.;:]) (?=[A-ZÁÉÍÓÚ])/));
/** Donde contar palabras señala mal, el trozo se escoge a mano. */
export const A_MANO: Record<string, string> = { o34: 'calzada de la derecha', o35: 'separar de la circulación principal', o36: 'borde izquierdo de la calzada', o40: 'más restrictiva', o41: 'Altura máxima', o1: 'el que entre primero', o2: 'en sentido ascendente', o9: 'más de 40 kilómetros por hora', o8: 'Queda prohibida la circulación de peatones', o19: 'teniendo en cuenta especialmente la velocidad', o20: 'pavimento deslizante', o16: 'deslumbramiento', o10: 'Ambulancias', o11: 'carril situado más a la izquierda', o18: 'carreras, concursos o actividades similares, sin el permiso correspondiente por cada conductor', o7: 'No hay paso', o14: 'el conductor deberá adoptar', g13: 'Un máximo de 12', p3: 'mayores de 16', p8: 'veinticinco por ciento', c2: 'triángulos reflectivos', c3: 'En vías de dos sentidos', c4: 'Dos triángulos', n1: 'Llanta de repuesto', m12: 'Ligeros, de hasta', m13: 'Autobuses', d8: 'cincuenta kilómetros por hora', u7: 'más de dos minutos', b1: 'En las curvas', z4: 'en el carril derecho', z5: 'Se prohíbe terminantemente rebasar', g1: 'El peatón tiene derecho', x1: 'hasta estar seguro', x2: 'mayor jerarquía', x3: 'igual jerarquía', x4: 'glorietas o redondeles', x5: 'Tan pronto como se perciban', x7: 'perpendicular a la de', x8: 'Cuando los vehículos giren', x14: 'órdenes de los agentes', x15: 'hasta estar seguro', k1: 'residenciales de circulación', k2: 'caminos y vías locales', k3: 'arterias secundarias', k4: 'arterias principales', k5: 'En vías rápidas', k6: 'En autopistas', k7: 'En autopistas', k8: 'carreteras principales', k9: 'carreteras secundarias', k10: 'En caminos', v3: 'Para vehículos pesados', v4: 'Para vehículos pesados', r2: 'Cuando el conductor del vehículo al que', r3: 'No aumentar la velocidad', r4: 'cincuenta metros', r5: 'ochenta metros', r6: 'prohibido rebasar', r7: 'aunque indiquen rojo', r8: 'posicionarse con la anticipación', r12: 'ningún conductor deberá penetrar', e6: 'más de una fila', e8: 'hidrantes', e10: 'Para cargar combustible', l2: 'Las motocicletas que circulen', g2: 'en sentido contr', g7: 'número de identificación de la placa', g8: 'chaleco color anaranjado', p6: 'Tarjeta de circulación o fotocopia', p7: 'Por no portar licencia', p9: 'está prohibido el uso de teléfonos', r18: 'separación lateral', e12: 'Detener, parar o estacionar', w16: 'c) Semáforos', w17: 'señales de obras', w18: 'Señales verticales', d4: 'escape libre', d5: 'opaco', d10: 'colocación de la carga', n7: 'Extinguidor', n8: 'Cintas reflectivas', n10: 'ámbar', n3: 'Dos luces de freno', j10: 'Silenciador', u4: '0.40 metros', u11: 'al menos 50 metros', z3: 'parar en lugares no autorizados', b3: 'Túneles', b4: 'ferrocarril', b5: 'Curvas', b6: 'Cruces de peatones', n11: 'embarazadas', d12: 'sin silenciador', 'nueva-3': 'órdenes de los agentes', 'nueva-11': 'Cruces de peatones', 'nueva-15': 'Cuando el vehículo gire atravesando', 'nueva-18': 'Por excepción' };
/** El trozo de un artículo que contesta una pregunta: el que más palabras comparte con la respuesta. Si ninguno se parece bastante, −1 y no se resalta nada. */
export function clave(partes: string[], respuesta: string, id = '') {
  if (partes.length < 2) return -1;
  if (A_MANO[id]) return partes.findIndex((x) => x.includes(A_MANO[id]));
  const busca = [...raices(respuesta)], hay = partes.map(raices), peso = busca.map((r) => 1 / Math.max(1, hay.filter((x) => x.has(r)).length)), nota = hay.map((x) => busca.reduce((a, r, k) => a + (x.has(r) ? peso[k] : 0), 0)), orden = [...nota].sort((a, b) => b - a);
  return orden[0] >= 1.5 && orden[0] >= 1.4 * orden[1] ? nota.indexOf(orden[0]) : -1;
}
