import { abrir, ITEMS, POR_ID } from '../data/banco.ts';
import { MATERIAS } from '../data/materias.ts';
import type { Materia } from '../data/tipos.ts';
import { DE_SUBTEMA, estado, SUBTEMA, type Estado } from './alcance.ts';
import { CERCA } from './dias.ts';
import { mezclar, type Azar } from './azar.ts';
import { deTema, POR_TEMA, ESPERA, parecidas, type Memoria } from './repaso.ts';

/** Un subtema de la guía. */
export type Paso = { m: Materia; t: number; s: number };
/** Cuántas acertó la primera vez que las vio, por prueba. Es un conteo, no una nota: con pocas respuestas no se puede calcular una. */
export function aLaPrimera(mem: Memoria, mats: Materia[]): Record<string, { bien: number; n: number }> {
  const r = Object.fromEntries(mats.map((m) => [m, { bien: 0, n: 0 }]));
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i && r[i.m]) { r[i.m].n++; r[i.m].bien += f.p ?? (f.c >= 2 ? 1 : 0); } }
  return r;
}
/** Qué día se practicó cada tema por última vez, por `m-t-s`. */
export type Hechos = Record<string, number>;
export const clave = (x: Paso) => `${x.m}-${x.t}-${x.s}`;
/** El orden en que conviene aprender, donde no es el de la guía: primero lo que hace falta para lo que sigue. */
const ANTES: Record<string, number[]> = { 'qui-5': [1, 2, 0, 3, 4], 'qui-1': [2, 4, 0, 5, 3, 1], 'qui-3': [1, 0, 2, 3, 4, 5], 'fis-2': [0, 1, 3, 2], 'mat-1': [0, 2, 1, 3, 4], 'mat-2': [4, 0, 7, 5, 6, 3, 2, 1] };
/** Temas que casi no sirven de base para otros: van al final de su unidad y, con poco tiempo, no entran. Quien tenía cuatro semanas empezaba por los números de Babilonia. */
const AL_FINAL = new Set('mat-0-3 mat-0-2 mat-1-4 mat-2-1 mat-4-3 mat-4-2 mat-3-4 mat-6-4 mat-7-5 mat-8-5 mat-10-0 mat-10-7 fis-1-4 fis-3-3 fis-8-2 qui-0-2 qui-0-3 qui-4-0 qui-5-5 qui-6-7 qui-7-4 qui-7-5 bio-0-1 bio-3-1 bio-3-5 bio-4-9 bio-6-6 bio-6-7 bio-8-2 bio-8-10 len-1-6 len-2-6 len-2-7 len-4-8 len-4-9 len-5-14'.split(' '));
/** Lo que hay que saber antes de cada tema. Si falló uno y no ha visto su base, primero va la base: a quien no entendía los moles le tocaban los números cuánticos antes que las partículas del átomo. `*` es el resto de la unidad. */
const PRE: Record<string, string> = Object.fromEntries(`
fis-5-* fis-5-0; fis-5-0 fis-1-0 fis-2-3; fis-6-0 fis-5-0 fis-1-2; fis-6-3 fis-6-1 fis-6-2; fis-7-* fis-7-0; fis-8-* fis-7-0; fis-2-2 fis-2-3; fis-2-3 fis-2-1; fis-3-0 fis-2-3; fis-3-1 fis-2-3; fis-3-2 fis-4-0; fis-4-0 fis-2-3; fis-1-1 fis-1-0; fis-1-2 fis-1-1; fis-1-3 fis-1-1; fis-1-4 fis-1-2 fis-1-3
qui-3-2 qui-3-1; qui-3-3 qui-3-1; qui-3-4 qui-3-1; qui-4-* qui-4-2; qui-4-2 qui-3-4 qui-3-5; qui-6-0 qui-3-3 qui-5-1; qui-4-0 qui-3-4; qui-5-2 qui-5-1; qui-5-0 qui-5-2; qui-5-3 qui-5-2; qui-5-4 qui-5-0; qui-6-1 qui-6-0; qui-6-3 qui-6-0; qui-7-1 qui-7-0; qui-7-2 qui-5-0 qui-7-1; qui-7-4 qui-7-3
mat-0-1 mat-0-0; mat-2-7 mat-2-4; mat-4-0 mat-2-4; mat-5-0 mat-2-4 mat-2-7; mat-7-2 mat-5-0; mat-1-1 mat-1-2; mat-1-2 mat-1-0; mat-1-3 mat-1-1; mat-1-4 mat-1-1; mat-4-1 mat-4-0; mat-4-2 mat-4-3; mat-5-1 mat-6-3; mat-6-3 mat-6-0; mat-6-4 mat-6-0; mat-5-2 mat-5-0; mat-5-5 mat-5-0; mat-6-0 mat-4-1; mat-6-1 mat-4-0; mat-6-2 mat-6-0; mat-7-1 mat-7-0; mat-7-2 mat-7-0; mat-7-3 mat-7-0; mat-7-4 mat-7-0; mat-9-3 mat-9-2; mat-3-0 mat-2-7; mat-9-4 mat-9-3; mat-10-4 mat-10-3; mat-10-6 mat-10-5
bio-2-1 bio-2-0; bio-6-2 bio-6-1; bio-6-3 bio-6-1; bio-6-4 bio-6-1; bio-6-5 bio-6-0; bio-8-8 bio-8-5
mat-0-4 mat-0-1; mat-7-5 mat-5-4; mat-8-5 mat-8-3; mat-10-7 mat-10-1; qui-5-5 qui-2-4; qui-6-8 qui-6-5; qui-7-5 qui-7-0; bio-4-10 bio-4-8`.trim().split(/[;\n]/).map((l) => { const [k, ...v] = l.trim().split(' '); return [k, v.join(' ')]; }));
export const previos = (k: string): string[] => (PRE[k] ?? PRE[k.replace(/\d+$/, '*')] ?? '').split(' ').filter((x) => x && x !== k);
const turno = (m: Materia, t: number, s: number) => { const i = ANTES[`${m}-${t}`]?.indexOf(s) ?? -1; return (i < 0 ? s : i) + (AL_FINAL.has(`${m}-${t}-${s}`) ? 50 : 0); };
/** Días que descansa un tema practicado antes de volver a salir como sugerencia. Sin esto, a quien le cuesta le tocaban siempre los mismos. */
const DESCANSO = 6;
/** Para la persona, «practicado» pide además haber acertado en dos días distintos: lo que sale bien a los minutos de leerlo todavía es memoria corta. Una fallada que ya salió prueba lo mismo, porque solo se da por buena otro día. */
export const alaVista = (mem: Memoria, ids: string[]): Estado => { const e = estado(mem, ids); return e === 2 && new Set(ids.filter((id) => mem[id]).map((id) => visto(mem[id]))).size < 2 && !ids.some((id) => mem[id]?.p === 0) ? 1 : e; };
/** Los cuadros que ve la persona: una pregunta suelta de ubicar o de un simulacro no cuenta como haber visto el tema. */
export const avance = (mem: Memoria, hechos: Hechos, m: Materia): Estado[][] => DE_SUBTEMA[m].map((l, t) => l.map((ids, s) => { const v = alaVista(mem, ids); return v === 1 && hechos[clave({ m, t, s })] === undefined ? 0 : v; }));
/** Cuánto baja una unidad por cada tema suyo de estos días. Las 12 preguntas señalan bien a la primera la mitad de las veces: así, si no era esa, al otro día se prueba con la siguiente. */
const SEGUIDO = 0.5;
/** Mientras se está en la prueba recién ubicada, la unidad empezada se sigue hasta terminarla. Saltar de unidad cada día se sentía como dar vueltas y dejaba huecos en todas. */
const CORRIDO = 1000;
/** Hasta cuántos temas de una unidad van de corrido. Ortografía trae 13: una semana entera de tildes aburría a cualquiera. */
const DE_CORRIDO = 5, CON_PRISA = 3;
/** Si en dos temas de la unidad acertó a la primera tres de cada cuatro, ya la sabe bastante: no hace falta llevarlo por todos. La ubicación se equivoca de unidad más o menos la mitad de las veces, y esta es la salida. */
const YA_SABE = 0.75;
const yaSabe = (mem: Memoria, m: Materia, t: number, hechos: Hechos) => { const l = DE_SUBTEMA[m][t].filter((_, s) => hechos[clave({ m, t, s })] !== undefined), v = l.flat().filter((id) => mem[id]?.p !== undefined); return l.length > 1 && v.filter((id) => mem[id].p).length >= YA_SABE * v.length; };
/** Volver a un tema ya practicado que no salió bien pesa menos que abrir uno nuevo: si no, a quien le cuesta se le van dos meses en los mismos. */
const OTRA_VEZ = 0.35;
/** Una unidad donde no queda nada fallado pesa menos que una con un tema que sí falló: lo primero que la persona espera ver es eso. */
const SIN_FALLA = 0.6;
/** Qué tan seguido acierta, por dificultad, quien sabe una unidad y quien no (contando las que se atinan). Son supuestos, no medidas: con respuestas de personas habría que ajustarlos. */
const SABE = [0, 0.9, 0.78, 0.62], NO_SABE = [0, 0.5, 0.35, 0.27], SOSPECHA = 0.25;
/** Qué tan probable es que cada unidad esté floja, según lo contestado la primera vez. Una sola falla pesa poco; dos en la misma unidad, mucho. */
export function flojas(mem: Memoria, m: Materia): number[] {
  const l = MATERIAS[m].pesos.map(() => Math.log(SOSPECHA / (1 - SOSPECHA)));
  for (const id in mem) { const i = POR_ID.get(id), f = mem[id]; if (i?.m === m) l[i.t] += (f.p ?? (f.c >= 2 ? 1 : 0)) ? Math.log(NO_SABE[i.d] / SABE[i.d]) : Math.log((1 - NO_SABE[i.d]) / (1 - SABE[i.d])); }
  return l.map((x) => 1 / (1 + Math.exp(-Math.max(-3, Math.min(3, x)))));
}
/** Desde qué sospecha una unidad se toma desde el principio. */
const FLOJA = 0.6;
/** Con menos de la mitad acertada a la primera, o si todavía no se sabe nada de ella, a la prueba entera le falta base: ahí también se va en orden, desde lo primero. */
const enCero = (mem: Memoria, m: Materia) => { const { bien, n } = aLaPrimera(mem, [m])[m]; return n < 6 || bien < n / 2; };
/** La base más honda que todavía no sabe. En una unidad floja solo cuenta haberla leído: una acertada de cuatro opciones pudo ser suerte, y se llegaba al producto punto sin haber visto los vectores. */
export function baseDe(mem: Memoria, x: Paso, hechos: Hechos): Paso | undefined {
  let falta: Paso | undefined, ks = previos(clave(x)); const sospecha = flojas(mem, x.m), cero = enCero(mem, x.m);
  for (let i = 0; i < 6; i++) { const k = ks.find((y) => hechos[y] === undefined && (cero || sospecha[+y.split('-')[1]] >= FLOJA || !preguntas(y).some((id) => mem[id] && !mem[id].e))); if (!k) break; const [m, t, s] = k.split('-'); falta = { m: m as Materia, t: +t, s: +s }; ks = previos(k); }
  return falta;
}
const preguntas = (k: string): string[] => { const [m, t, s] = k.split('-'); return DE_SUBTEMA[m as Materia]?.[+t]?.[+s] ?? []; };
/** Por dónde seguir. Primero la unidad: la que más pesa en la guía y más floja está. Después su tema: el que falló, luego lo que no ha visto. No repite lo que se practicó en estos días: de lo fallado se encargan los repasos. Uno por unidad, para no dar tres casi iguales. */
export type Sugerido = Paso & { mal: number; vio: number; /** Va primero porque es la base de este otro, que falló. */ antes?: Paso };
/** Cuántos temas seguidos se queda en la prueba recién ubicada, o recién hecha en un simulacro. Sin esto, al segundo día ya tocaba otra y lo que se acababa de encontrar quedaba a medias. */
export const FOCO = 5;
/** `x`: el tema con el que hay que empezar, por lo que falló en el simulacro. */
/** Un tema que ya se le dijo que venía: se cumple tal cual, sin cambiarlo por el que va antes. */
export type Anunciado = Paso & { antes?: Paso; ya?: boolean };
export type Foco = { m: Materia | ''; n: number; /** Lo que el inicio ya anunció, en orden: `x`, `y` y `z`. Con dos, el tercero que se veía en la lista desaparecía sin haberlo hecho. */ x?: Anunciado; y?: Anunciado; z?: Anunciado; /** Temas vistos de todo un poco desde que terminó la última tanda. */ libre?: number };
/** Desde qué parte acertada a la primera una prueba ya no necesita tandas propias. */
const VA_BIEN = 0.75;
/** Cómo sigue la concentración después de un tema. Al terminar una tanda va la prueba que ubicó y todavía no ha empezado; si no hay, unos temas de todo un poco, y otra tanda de la que más le cuesta. Antes, después de cinco temas se perdía: quien dijo que le costaba Matemática no volvía a ver una semana suya, y la que ubicó después esperaba quince días. */
export function trasTema(foco: Foco, mem: Memoria, mats: Materia[], ubicadas: Materia[], hechos: Hechos, /** De qué prueba fue el tema que acaba de terminar. */ hizo: Materia | '' = foco.m): Foco {
  // Un tema de otra prueba no gasta la tanda: si no, la de Química se iba en Biología y Física.
  if (foco.n && hizo !== foco.m) return { m: foco.m, n: foco.n };
  if (foco.n > 1) return { m: foco.m, n: foco.n - 1 };
  const pr = aLaPrimera(mem, mats), temas = (m: Materia) => Object.keys(hechos).filter((k) => k.startsWith(m)).length, tasa = (m: Materia) => pr[m].bien / Math.max(1, pr[m].n), cuesta = mats.filter((m) => ubicadas.includes(m) && tasa(m) < VA_BIEN);
  const nueva = cuesta.find((m) => m !== foco.m && temas(m) < 2), libre = foco.n ? 0 : (foco.libre ?? 0) + 1, otra = libre >= FOCO ? [...cuesta].sort((a, b) => temas(a) * (tasa(a) + 0.3) - temas(b) * (tasa(b) + 0.3))[0] : undefined, va = nueva ?? otra;
  return va ? { m: va, n: FOCO } : { m: foco.m, n: 0, libre };
}
/** Después de un simulacro: de la unidad donde se perdieron más puntos y que más pesa, el primer tema que falló. Con solo el porcentaje, una de una fallada en «Otras culturas» le ganaba a dos de dos en ecuaciones. Una sugerencia que no se preguntó ahí parecía un error. */
export function peorDe(m: Materia, res: { id: string; bien: boolean }[]): Paso | undefined {
  const u = MATERIAS[m].pesos.map((peso, t) => { const l = res.filter((x) => POR_ID.get(x.id)?.t === t && SUBTEMA.has(x.id)), mal = l.filter((x) => !x.bien); return { mal, v: mal.length ? peso * (mal.length + mal.length / l.length) : 0 }; }).sort((a, b) => b.v - a.v)[0];
  if (!u?.mal.length) return undefined; const va = u.mal.map((x) => SUBTEMA.get(x.id)!).sort((a, b) => +AL_FINAL.has(a) - +AL_FINAL.has(b))[0], [, t, s] = va.split('-'); return { m, t: +t, s: +s };
}
/** Por dónde empezar una unidad que la persona escoge: lo que falló; si no, lo primero que no ha visto. */
export function primeroDe(mem: Memoria, m: Materia, t: number, hechos: Hechos): Paso {
  const v = (s: number) => (hechos[clave({ m, t, s })] !== undefined ? 2 : DE_SUBTEMA[m][t][s].some((id) => mem[id]?.e) ? 0 : 1);
  return { m, t, s: DE_SUBTEMA[m][t].map((_, s) => s).sort((a, b) => v(a) - v(b) || turno(m, t, a) - turno(m, t, b))[0] };
}
/** Los temas que todavía no practicó, y cuántos alcanza a ver con dos al día. */
export function alcanza(mem: Memoria, mats: Materia[], hechos: Hechos, dias: number | null): { faltan: number; caben: number; prisa: boolean } {
  const faltan = mats.flatMap((m) => avance(mem, hechos, m).flat()).filter((v) => !v).length, caben = Math.min(faltan, (dias ?? Infinity) * 2);
  return { faltan, caben, prisa: caben < faltan };
}
/** Días que puede esperar una prueba: la primera vez y, después, entre un tema y otro. */
const ESTRENO = 3, CADA = 7;
/** `dias`: los que faltan para la prueba, o null. Si no alcanza para todo, en cada unidad se ve lo principal y se pasa a la otra. */
export function siguientes(mem: Memoria, mats: Materia[], hoy: number, cuantos = 3, hechos: Hechos = {}, foco: Foco = { m: '', n: 0 }, dias: number | null = null): Sugerido[] {
  // Un día antes ya no se empieza por la base: se vuelve a lo que falló.
  const vispera = dias !== null && dias <= 1;
  const corrido = alcanza(mem, mats, hechos, dias).prisa ? CON_PRISA : DE_CORRIDO, primero = Math.min(hoy, ...Object.values(hechos));
  // Cada prueba se gana por separado: la que lleva días sin tocarse va subiendo. Antes, a quien le costaba Matemática nunca le llegaba Física.
  const olvido = (m: Materia) => { const n = hoy - Math.max(primero, ...Object.keys(hechos).filter((k) => k.startsWith(m)).map((k) => hechos[k])); return n > 2 ? 1 + 1.5 * Math.min(8, n - 2) : 1; };
  const enCurso = Object.keys(hechos).reduce((a, k) => (a && hechos[a] > hechos[k] ? a : k), '').replace(/-\d+$/, '');
  const pr = aLaPrimera(mem, mats), l: (Sugerido & { v: number })[] = [];
  for (const m of mats) {
    const { pesos } = MATERIAS[m], total = pesos.reduce((a, b) => a + b, 0), nivel = (pr[m].bien + 1.2) / (pr[m].n + 2), urge = 1 + 2 * Math.max(0, 0.8 - nivel), floja = flojas(mem, m), cero = enCero(mem, m), sabemos = pr[m].n ? 1 : 0.5; // De una prueba sin ninguna respuesta no se sabe nada: primero lo que ya se vio fallar.
    // En orden, pero lo que ya salió bien al ubicarse va después de lo que falta: ofrecerlo antes parecía un error.
    const orden = (y: { k: number; mal: number; vio: number }) => (y.k === 2 ? 2 : +(y.vio > 0 && !y.mal));
    DE_SUBTEMA[m].forEach((ss, t) => {
      const temas = ss.flatMap((ids, s) => {
        if (estado(mem, ids) === 2) return [];
        const vistas = ids.filter((id) => mem[id]), ultimo = hechos[clave({ m, t, s })], practicado = ultimo !== undefined, mal = vistas.filter((id) => mem[id].e).length;
        return [{ s, mal, vio: vistas.length, k: mal && !practicado ? 0 : practicado ? 2 : 1, descansa: practicado && hoy - ultimo < DESCANSO }];
      }), fila = temas.filter((y) => !y.descansa).sort((a, b) => (cero || floja[t] >= FLOJA ? orden(a) - orden(b) : a.k - b.k) || turno(m, t, a.s) - turno(m, t, b.s)), x = fila[0], base = vispera ? undefined : x?.mal || (x && (cero || floja[t] >= FLOJA)) ? baseDe(mem, { m, t, s: x.s }, hechos) : undefined;
      const sigue = enCurso === `${m}-${t}` && ss.filter((_, s) => hechos[clave({ m, t, s })] !== undefined).length < corrido && !(fila[0] && AL_FINAL.has(clave({ m, t, s: fila[0].s }))) && foco.m === m && foco.n > 0 && !yaSabe(mem, m, t, hechos), y = fila[1];
      if (x) l.push({ m, t, s: x.s, mal: x.mal, vio: x.vio, ...(base ? { ...base, mal: 0, vio: 0, ...(x.mal ? { antes: { m, t, s: x.s } } : {}) } : {}), v: (pesos[t] / total) * floja[t] * urge * sabemos * (x.k === 2 ? OTRA_VEZ : 1) * (x.mal ? 1 : SIN_FALLA) * (temas.length / ss.length) * (AL_FINAL.has(clave({ m, t, s: x.s })) ? 0.3 : 1) * olvido(m) * (sigue && x.k !== 2 ? CORRIDO : SEGUIDO ** ss.filter((_, s) => hoy - (hechos[clave({ m, t, s })] ?? -99) < 4).length) });
      // Lo que viene después en la misma unidad, para que se vea el camino.
      if (sigue && y && y.k !== 2) l.push({ m, t, s: y.s, mal: y.mal, vio: y.vio, v: 1 });
    });
  }
  for (const [fija, v] of [[foco.x, 99], [foco.y, 98], [foco.z, 97]] as const) if (fija && mats.includes(fija.m) && preguntas(clave(fija)).length) { const base = vispera || fija.ya ? undefined : baseDe(mem, fija, hechos), vistas = preguntas(clave(fija)).filter((id) => mem[id]); l.push({ ...(base ?? { m: fija.m, t: fija.t, s: fija.s }), mal: base ? 0 : vistas.filter((id) => mem[id].e).length, vio: base ? 0 : vistas.length, ...(base ? { antes: { m: fija.m, t: fija.t, s: fija.s } } : fija.antes ? { antes: fija.antes } : {}), v }); }
  // Aun concentrada en una prueba, ninguna otra pasa muchos días sin tocarse: a los tres de empezar ya vio algo de todas, y después vuelve cada semana.
  const sola = (m: Materia) => { const d = Object.keys(hechos).filter((k) => k.startsWith(m)).map((k) => hechos[k]); return d.length ? hoy - Math.max(...d) >= CADA : hoy - primero >= ESTRENO; };
  // A días de la prueba, volver a lo que falló va antes que un tema nuevo: es lo que el inicio le aconseja.
  const cerca = dias !== null && dias <= CERCA, va = (x: Sugerido & { v: number }) => (cerca && (x.mal || x.antes) ? 4 : x.v === 99 ? 3 : x.v === 98 ? 2.5 : x.v === 97 ? 2.2 : sola(x.m) ? 2 : +(foco.n > 0 && x.m === foco.m));
  // De la prueba que toca por turno entra un solo tema: con tres seguidos parecía que se había olvidado la que más cuesta.
  const una = new Set<Materia>(), rango = new Map(l.sort((a, b) => b.v - a.v).map((x) => { let k = va(x); if (k === 2) { if (una.has(x.m)) k = +(foco.n > 0 && x.m === foco.m); una.add(x.m); } return [x, k] as const; }));
  l.sort((a, b) => rango.get(b)! - rango.get(a)! || b.v - a.v); for (let i = l.length - 1; i > 0; i--) if (l.slice(0, i).some((x) => clave(x) === clave(l[i]))) l.splice(i, 1);
  // La última sugerencia es de otra prueba: se insiste en la floja, pero las demás también piden 61.
  const sale = l.slice(0, cuantos), ajena = l.find((x) => x.m !== sale[0].m); if (ajena && cuantos > 1 && sale.every((x) => x.m === sale[0].m)) sale[sale.length - 1] = ajena;
  return sale.map(({ v: _, ...x }) => x);
}
/** Si de verdad falló algo de este tema. El que se había anunciado como «Después» también puede llevar una base antes, y decía «no te salió» de algo que nunca se preguntó. */
export const fallo = (mem: Memoria, x: Paso) => preguntas(clave(x)).some((id) => mem[id]?.e);
/** De qué tema fallado es la base este: así se entiende por qué va primero algo que salió bien o que nadie le preguntó. */
export function sostiene(mem: Memoria, x: Paso): Paso | undefined {
  const k = clave(x), sube = (y: string, n = 0): boolean => n < 6 && previos(y).some((z) => z === k || sube(z, n + 1));
  for (const [t, ss] of DE_SUBTEMA[x.m].entries()) for (const [s] of ss.entries()) { const y = { m: x.m, t, s }; if (fallo(mem, y) && sube(clave(y))) return y; }
  return undefined;
}
/** Lo que ya leyó y más le costó: al menos dos falladas sin resolver y que no sea el mismo día. Volvía solo en los repasos, y a quien sacó 2 de 5 nadie le ofrecía leerlo otra vez. */
export function costo(mem: Memoria, mats: Materia[], hechos: Hechos, hoy: number): (Paso & { mal: number }) | undefined {
  return mats.flatMap((m) => DE_SUBTEMA[m].flatMap((ss, t) => ss.map((ids, s) => ({ m, t, s, mal: ids.filter((id) => mem[id]?.e).length })))).filter((x) => x.mal > 1 && hoy - (hechos[clave(x)] ?? hoy) >= 1).sort((a, b) => b.mal - a.mal || hechos[clave(a)] - hechos[clave(b)])[0];
}
/** Hasta cuántos repasos acompañan a un tema. Con más, lo que se escogió quedaba enterrado. */
export const REPASOS = 3;
/** Días que pasan antes de que un repaso repita una pregunta. */
const SIN_REPETIR = 5, FALLADA = 2;
/** Solo de temas que ya leyó: preguntar en un repaso algo que nunca se explicó desanima. Lo que falló en la ubicación o en un simulacro vuelve como tema. */
const leido = (id: string, hechos: Hechos) => { const k = SUBTEMA.get(id); return !k || hechos[k] !== undefined; };
const toca = (mem: Memoria, mats: Materia[], hoy: number, r: Azar, hechos: Hechos) => mezclar(Object.keys(mem).filter((id) => { const i = POR_ID.get(id); return i && mats.includes(i.m) && mem[id].v <= hoy && leido(id, hechos); }), r).sort((a, b) => (mem[b].e ?? 0) - (mem[a].e ?? 0) || (mem[a].e ? (mem[a].f ?? 0) - (mem[b].f ?? 0) : 0) || mem[a].c - mem[b].c);
const otra = (id: string, m: Materia) => +!id.startsWith(m), visto = (f: Memoria[string]) => f.v - ESPERA[f.c];
/** Las que salen con otros números cada vez. Los balanceos y los nombres de compuestos vienen de una tabla y son siempre iguales: contados como cálculo, volvía la misma ecuación cinco veces en una semana. */
const CAMBIA = new Map<string, boolean>(), cambia = (id: string) => { let v = CAMBIA.get(id); if (v === undefined) { v = !!POR_ID.get(id)?.calc && new Set(Array.from({ length: 6 }, (_, k) => abrir(id, k * 13 + 1).q)).size > 1; CAMBIA.set(id, v); } return v; };
/** Para repasar un tema se pregunta otra cosa del mismo tema: con la misma pregunta se aprende la respuesta y no el tema. Primero una que no ha visto; si no hay, la que hace más tiempo no sale; si todas son de hace poco, ninguna. */
const hermana = (mem: Memoria, id: string, hoy: number): string | undefined => {
  const i = POR_ID.get(id)!, k = SUBTEMA.get(id); if (!k || cambia(id)) return id;
  const [m, t, s] = k.split('-'), c = DE_SUBTEMA[m as Materia][+t][+s].filter((x) => x !== id).sort((a, b) => +parecidas(POR_ID.get(a)!, i) - +parecidas(POR_ID.get(b)!, i));
  // Lo que falló vuelve tal cual a los dos días, porque eso se le promete a la persona. Antes de eso, otra del mismo tema.
  return (mem[id].e && visto(mem[id]) <= hoy - FALLADA ? id : undefined) ?? c.find((x) => !mem[x]) ?? [id, ...c].filter((x) => visto(mem[x]) <= hoy - SIN_REPETIR).sort((a, b) => visto(mem[a]) - visto(mem[b]))[0];
};
/** Los repasos: de cada tema uno solo, y cambiado por otra pregunta suya. `por` dice cuál le tocaba, para que esa también descanse. */
function cambiados(mem: Memoria, ids: string[], cuantos: number, hoy: number, menos: string[] = []): { ids: string[]; por: Record<string, string> } {
  const sale: string[] = [], por: Record<string, string> = {}, temas = new Set<string | undefined>();
  for (const id of ids) { const k = SUBTEMA.get(id); if (sale.length >= cuantos || (k && temas.has(k))) continue; const x = hermana(mem, id, hoy); if (!x || menos.includes(x) || sale.includes(x)) continue; temas.add(k); sale.push(x); if (x !== id) por[x] = id; }
  return { ids: sale, por };
}
/** La que se cambió por otra vuelve en una semana, sin contar como acertada. Si estaba fallada, mañana: con la semana, algunas no volvían nunca. */
export const descansar = (mem: Memoria, id: string | undefined, hoy: number): Memoria => (id && mem[id] ? { ...mem, [id]: { ...mem[id], v: hoy + (mem[id].e ? 1 : 7) } } : mem);
/** La práctica: primero todo lo del tema que dice el botón y al final unos repasos de otros días, primero los de la misma prueba. */
export function practica(mem: Memoria, x: Paso, mats: Materia[], hoy: number, r: Azar, hechos: Hechos): { ids: string[]; propias: number; por: Record<string, string> } {
  // Lo que acertó hoy mismo, al ubicarse o en un simulacro, ya se vio: preguntarlo otra vez a los minutos no enseña nada.
  const todas = DE_SUBTEMA[x.m][x.t][x.s], quedan = todas.filter((id) => !(mem[id] && !mem[id].e && visto(mem[id]) === hoy));
  // Guarda dos sin mostrar para los repasos: si el primer día salen todas, después solo se puede preguntar lo mismo. Con números que cambian no hace falta.
  const cuantas = todas.some(cambia) ? POR_TEMA : hechos[clave(x)] !== undefined ? POR_TEMA : Math.max(3, Math.min(POR_TEMA, todas.length - 2)); // Al volver al tema ya salen también las guardadas: con las mismas tres se aprendía la respuesta.
  const suyas = deTema(mem, x.m, x.t, hoy, r, quedan.length >= 3 ? quedan : todas, cuantas);
  const rep = cambiados(mem, toca(mem, mats, hoy, r, hechos).filter((id) => SUBTEMA.get(id) !== clave(x)).sort((a, b) => otra(a, x.m) - otra(b, x.m)), REPASOS, hoy, suyas);
  // Lo que ya contestó hoy o ayer, al ubicarse, va al final: si la práctica abre con eso no se sabe si aprendió o si se acuerda.
  const reciente = (id: string) => +(!!mem[id] && visto(mem[id]) >= hoy - 1); suyas.sort((a, b) => reciente(a) - reciente(b));
  return { ids: [...suyas, ...rep.ids], propias: suyas.length, por: rep.por };
}
/** Solo repasos, para cuando ya no queda tema por empezar. Si nada toca hoy, lo que toca más pronto. */
export function repasos(mem: Memoria, mats: Materia[], hoy: number, r: Azar, hechos: Hechos, cuantos = 8): { ids: string[]; por: Record<string, string> } {
  const l = toca(mem, mats, hoy, r, hechos); return cambiados(mem, [...l, ...Object.keys(mem).filter((id) => POR_ID.has(id) && mats.includes(id.slice(0, 3) as Materia) && !l.includes(id)).sort((a, b) => +leido(b, hechos) - +leido(a, hechos) || mem[a].v - mem[b].v)], cuantos, hoy);
}

/** Cuántas preguntas trae la ubicación de una prueba. Con 12 encontraba la unidad floja casi igual de seguido que con 8 (tests), y se hacía larga antes del primer tema. */
export const CUANTAS = 8;
/** La siguiente pregunta de la ubicación. Va de una prueba a la vez y se acomoda a lo contestado: pasa por las unidades que más pesan y vuelve a las que fallaron con otro tema, más fácil, para distinguir un tropiezo de algo que no se sabe. Nunca dos del mismo tema ni dos seguidas de la misma unidad: la explicación de una daba la respuesta de la otra. Repartir 16 preguntas entre cuatro pruebas encontraba la unidad floja 5 de cada 100 veces. */
export function otraDeUbicar(mem: Memoria, m: Materia, hechas: string[], r: Azar): string | undefined {
  if (hechas.length >= CUANTAS) return undefined;
  // Tres sin acertar (con dos encontraba menos la unidad floja): la que sigue es de las fáciles. Ocho «No sé» seguidos no dicen nada más y desaniman.
  const seguidas = hechas.length > 2 && hechas.slice(-3).every((id) => mem[id] && !mem[id].p);
  const { pesos } = MATERIAS[m], floja = flojas(mem, m), ya = hechas.map((id) => POR_ID.get(id)!), temas = new Set(hechas.map((id) => SUBTEMA.get(id)));
  const unidades = pesos.map((p, t) => { const n = ya.filter((i) => i.t === t).length; return { t, n, v: n > (p * pesos.length >= pesos.reduce((a, b) => a + b, 0) ? 3 : 1) ? 0 : p * (n ? floja[t] * (floja[t] > 0.93 ? 0.3 : 1) : 0.4) * (0.95 + 0.1 * r()) }; }).sort((a, b) => b.v - a.v);
  for (const seguida of [false, true]) for (const { t, n } of unidades) {
    if (!seguida && ya.at(-1)?.t === t) continue;
    const c = ITEMS.filter((i) => i.m === m && i.t === t && !i.facil && !mem[i.id] && SUBTEMA.has(i.id) && !temas.has(SUBTEMA.get(i.id)) && !(i.fija && (i.fija.l || i.fija.q.length > 110)) && !ya.some((x) => parecidas(x, i)));
    if (c.length) return c.map((i) => ({ i, k: Math.abs(i.d - (seguidas ? 1 : !ya.length ? 1.5 : n ? 1.6 : 2)) + 0.5 * r() })).sort((a, b) => a.k - b.k)[0].i.id;
  }
  return undefined;
}
