import { deUnDia, lugares, porVenir } from './agenda.ts';
import { km, REGION, type Perfil, type Plan } from './elegir.ts';
import type { Evento, Idioma } from './logica.ts';

const llano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
/** Palabras con las que se busca lo mismo. */
const IGUALES = [['tren', 'ferrocarril', 'train', 'railway', '기차', '철도'], ['piscina', 'acuatic', 'pool', 'water', 'swim', 'nadar', 'nata', 'agua', '수영', '물놀이'], ['animal', 'zoo', 'granja', 'farm', 'mariposa', 'butterfl', '동물', '농장'], ['juego', 'playground', 'arcade', '놀이'], ['techo', 'techad', 'lluvia', 'llueve', 'rain', 'indoor', '실내', '비'], ['taller', 'manualidad', 'pintar', 'pintura', 'arte', 'workshop', 'craft', 'paint', '만들기', '공방', '그림', '미술'], ['cuento', 'story', '동화', '이야기']];
/** «Trenes», «tren» y «trencito» son lo mismo para quien busca. */
const raiz = (x: string) => (x.length > 5 && /[^aeiou]es$/.test(x) ? x.slice(0, -2) : x.length > 3 ? x.replace(/s$/, '') : x);
const tiene = (texto: string, palabra: string) => (/[가-힣]{2}/.test(palabra) ? texto.includes(palabra) : /[가-힣]/.test(palabra) ? ` ${texto} `.includes(` ${palabra} `) : ` ${texto}`.includes(` ${palabra}`));
const limpio = (...x: (string | undefined)[]) => llano(x.filter(Boolean).join(' ')).replace(/[^a-z0-9ñ가-힣]+/g, ' ');

const claves = (texto: string) => limpio(texto).split(' ').filter((x) => x && !/^(de|del|la|las|el|los|en|para|con|bajo|the|of|in|for)$/.test(x));
/** Cuánto se parece un plan a lo que escribieron: 2 si lo dice el título o el lugar, 1 si lo dice lo demás, 0 si no. */
export function parecido(e: Evento, texto: string, i: Idioma): number {
  const palabras = claves(texto).map(raiz);
  if (!palabras.length) return 0;
  const alto = limpio(e.titulo[i], e.titulo.es, e.lugar, e.zona, e.icono), bajo = limpio(e.gancho?.[i], e.gancho?.es, e.nota?.[i], e.nota?.es, e.techo ? 'techo' : '', e.techo === false ? 'aire libre outdoor 야외' : '', e.precio === 0 && !e.adulto ? 'gratis free 무료' : '').replace(/piscinas? de pelotas|ball pit|볼풀/g, 'pelotas'), vale = palabras.map((p) => { const v = IGUALES.find((g) => g.some((x) => p.startsWith(x))) ?? [p], cual = (x: string) => v.some((y) => tiene(x, y)); return cual(alto) || tiene(alto, p) ? 2 : cual(bajo) || tiene(bajo, p) ? 1 : 0; });
  return Math.min(...vale);
}
/** Busca en todo lo que hay: primero lo que abre el día que ya habían elegido, después lo que queda a menos de una hora, lo que lo dice en el nombre y lo más cercano. */
export function buscar(eventos: Evento[], texto: string, p: Perfil, i: Idioma, hoy: string, ahora: number, dia: string | null = null): { plan: Plan; fecha: string }[] {
  const zonas = new Set(eventos.flatMap((e) => limpio(e.zona).split(' '))), esZona = claves(texto).every((x) => zonas.has(x)); // «Antigua» es el lugar, no las locomotoras antiguas
  const van = eventos.map((e) => ({ e, n: parecido(e, texto, i) })).filter((x) => x.n > (esZona ? 1 : 0)), nota = new Map(van.map((x) => [x.e.id, x.n])), l = van.map((x) => x.e), lejos = (e: Evento) => km(p.zona ?? 'Zona 1', e.zona) ?? 999, eseDia = dia ? deUnDia(l, p, dia, hoy, ahora) : null, si = eseDia ? [...eseDia.conFecha, ...eseDia.varios, ...eseDia.siempre] : [], abre = new Set(si.map((x) => x.evento.id)), otros = l.filter((e) => !abre.has(e.id));
  return [...si.map((plan) => ({ plan, fecha: dia! })), ...porVenir(otros, p, hoy, ahora).map(({ plan, fecha }) => ({ plan, fecha })), ...lugares(otros, p, hoy, ahora).map((x) => ({ plan: x as Plan, fecha: x.fecha }))]
    .sort((a, b) => +abre.has(b.plan.evento.id) - +abre.has(a.plan.evento.id) || +(lejos(a.plan.evento) > REGION) - +(lejos(b.plan.evento) > REGION) || nota.get(b.plan.evento.id)! - nota.get(a.plan.evento.id)! || lejos(a.plan.evento) - lejos(b.plan.evento));
}
