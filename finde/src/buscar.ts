import { lugares, porVenir } from './agenda.ts';
import type { Perfil, Plan } from './elegir.ts';
import type { Evento, Idioma } from './logica.ts';

const llano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
/** Palabras con las que se busca lo mismo. */
const IGUALES = [['tren', 'ferrocarril', 'train', 'railway', '기차', '철도'], ['piscina', 'acuatic', 'pool', 'water', 'swim', '수영', '물놀이'], ['animal', 'zoo', 'granja', 'farm', 'mariposa', 'butterfl', '동물', '농장'], ['juego', 'play', 'arcade', '놀이'], ['taller', 'manualidad', 'workshop', 'craft', '만들기', '공방'], ['cuento', 'story', '동화', '이야기']];
/** «Trenes», «tren» y «trencito» son lo mismo para quien busca. */
const raiz = (x: string) => (x.length > 5 && /[^aeiou]es$/.test(x) ? x.slice(0, -2) : x.length > 3 ? x.replace(/s$/, '') : x);
const tiene = (texto: string, palabra: string) => (/[가-힣]/.test(palabra) ? texto.includes(palabra) : ` ${texto}`.includes(` ${palabra}`));
const limpio = (...x: (string | undefined)[]) => llano(x.filter(Boolean).join(' ')).replace(/[^a-z0-9ñ가-힣]+/g, ' ');

/** Cuánto se parece un plan a lo que escribieron: 2 si lo dice el título o el lugar, 1 si lo dice lo demás, 0 si no. */
export function parecido(e: Evento, texto: string, i: Idioma): number {
  const palabras = limpio(texto).split(' ').filter((x) => x && !/^(de|del|la|las|el|los|en|para|con|the|of|in|for)$/.test(x)).map(raiz);
  if (!palabras.length) return 0;
  const alto = limpio(e.titulo[i], e.titulo.es, e.lugar, e.zona), bajo = limpio(e.gancho?.[i], e.gancho?.es, e.nota?.[i], e.nota?.es), vale = palabras.map((p) => { const v = IGUALES.find((g) => g.some((x) => p.startsWith(x))) ?? [p], cual = (x: string) => v.some((y) => tiene(x, y)); return cual(alto) || tiene(alto, p) ? 2 : cual(bajo) || tiene(bajo, p) ? 1 : 0; });
  return Math.min(...vale);
}
/** Busca en todo lo que hay, sin importar el filtro de gratis: primero lo que lo dice en el nombre y, de eso, lo más cercano. */
export function buscar(eventos: Evento[], texto: string, p: Perfil, i: Idioma, hoy: string, ahora: number): { plan: Plan; fecha: string }[] {
  const q = { ...p, gratis: false }, van = eventos.map((e) => ({ e, n: parecido(e, texto, i) })).filter((x) => x.n), nota = new Map(van.map((x) => [x.e.id, x.n])), l = van.map((x) => x.e);
  return [...porVenir(l, q, hoy, ahora).map(({ plan, fecha }) => ({ plan, fecha })), ...lugares(l, q, hoy, ahora).map((x) => ({ plan: x as Plan, fecha: x.fecha }))]
    .sort((a, b) => nota.get(b.plan.evento.id)! - nota.get(a.plan.evento.id)! || (a.plan.lejos ?? 0) - (b.plan.lejos ?? 0));
}
