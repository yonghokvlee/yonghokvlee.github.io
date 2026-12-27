import { deUnDia, grande, lugares, porVenir } from './agenda.ts';
import { km, PUNTOS, REGION, type Perfil, type Plan } from './elegir.ts';
import { desdeEdad, diaSemana, prudente, sumar, type Evento, type Idioma } from './logica.ts';

const llano = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
/** Palabras con las que se busca lo mismo. */
const IGUALES = [['tren', 'ferrocarril', 'train', 'railway', '기차', '철도'], ['piscina', 'acuatic', 'pool', 'water', 'swim', 'nadar', 'nata', 'agua', '수영', '물놀이'], ['animal', 'zoo', 'granja', 'farm', 'mariposa', 'butterfl', '동물', '농장'], ['juego', 'playground', 'arcade', '놀이'], ['techo', 'techad', 'lluvia', 'llueve', 'rain', 'indoor', '실내', '비'], ['taller', 'manualidad', 'pintar', 'pintura', 'arte', 'workshop', 'craft', 'paint', '만들기', '공방', '그림', '미술'], ['futbol', 'soccer', 'cancha', 'deport', 'sport', '축구', '운동'], ['foto', 'photo', 'jardin', 'garden', 'mirador', 'laguna', 'bosque', '전망', '정원', '사진'], ['cuento', 'story', '동화', '이야기']];
/** «Trenes», «tren» y «trencito» son lo mismo para quien busca. */
const raiz = (x: string) => (x.length > 5 && /[^aeiou]es$/.test(x) ? x.slice(0, -2) : x.length > 3 ? x.replace(/s$/, '') : x);
const tiene = (texto: string, palabra: string) => (/^(bus|car|art)$/.test(palabra) ? ` ${texto} `.includes(` ${palabra} `) : /[가-힣]{2}/.test(palabra) ? texto.includes(palabra) : /[가-힣]/.test(palabra) ? ` ${texto} `.includes(` ${palabra} `) : ` ${texto}`.includes(` ${palabra}`));
const limpio = (...x: (string | undefined)[]) => llano(x.filter(Boolean).join(' ')).replace(/[^a-z0-9ñ가-힣]+/g, ' ');

/** «Q10 por carro» habla del parqueo, no de carritos para jugar. */
const sinCarro = (x?: string) => x?.replace(/[^.;,]*(parqueo|(por|en) (el )?carro|parking|\bdrive\b|per car|주차|차로)[^.;,]*/gi, ' ');
/** Lo que se dice de otro modo: «비 올 때» es lluvia, «키즈카페» un lugar de juegos techado, «14구역» la zona 14. */
const comoSea = (x: string) => x.replace(/비가?\s*(오|올|와)[가-힣]*(\s*(날|때|요)[가-힣]*)?/g, '비').replace(/키즈\s*카페|키카/g, '실내 놀이').replace(/(\d+)\s*구역/g, 'zona $1').replace(/안티구?과|안티구아/g, 'antigua').replace(/코반/g, 'coban').replace(/셸라|케찰테낭고/g, 'quetzaltenango').replace(/에스쿠인틀라/g, 'escuintla');
const claves = (texto: string) => limpio(comoSea(texto)).split(' ').filter((x) => x && !/^(de|del|la|las|el|los|en|para|con|bajo|dias?|days?|cuando|when|곳|데|장소|donde|que|hay|un|una|al?|y|ir|cerca|lugar|lugares|the|of|in|for|where|to|an|near|places?|tardes?|noche|afternoon|morning|evening|on|오후|오전|bonit[oa]s?|lind[oa]s?|nice|pretty)$/.test(x));
/** Cuánto se parece un plan a lo que escribieron: 3 si está en el nombre, 2 si lo dice el lugar o un sinónimo del nombre, 1 si lo dice lo demás, 0 si no. */
export function parecido(e: Evento, texto: string, i: Idioma): number {
  const palabras = claves(texto).map(raiz);
  if (!palabras.length) return 0;
  const nombre = limpio(e.titulo[i], e.titulo.es), alto = limpio(e.titulo[i], e.titulo.es, e.lugar, e.zona, e.icono), bajo = limpio(sinCarro(e.gancho?.[i]), sinCarro(e.gancho?.es), sinCarro(e.nota?.[i]), sinCarro(e.nota?.es), e.instagram ? 'instagram 인스타' : '', e.precio !== null && e.precio <= 20 && (e.adulto ?? 0) <= 25 ? 'barato economico cheap 저렴 싼' : '', (e.edad || e.ideal) && desdeEdad(e) <= 1 ? 'bebe baby 아기' : '', /aire|parque/.test(e.categoria) ? 'correr corra run 뛰어놀기' : '', e.techo || (e.techo === null && e.enMall) ? 'techo' : '', e.techo === false ? 'aire libre outdoor 야외' : '', e.precio === 0 && !e.adulto ? 'gratis free 무료' : '').replace(/piscinas? de pelotas|ball pit|볼풀/g, 'pelotas'), vale = palabras.map((p) => { const v = IGUALES.find((g) => g.some((x) => p.startsWith(x))) ?? [p], cual = (x: string) => v.some((y) => tiene(x, y)); return tiene(nombre, p) ? 3 : cual(alto) || tiene(alto, p) ? 2 : cual(bajo) || tiene(bajo, p) ? 1 : 0; });
  return Math.min(...vale);
}
/** Una letra de más, de menos o cambiada. */
function casi(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1);
}
const GRATIS = /(^|\s)(gratis|gratuit[oa]s?|free|무료|공짜)(?=\s|$)/gi;
const DIAS = [/^(domingos?|sundays?|일요일)$/, /^(lunes|mondays?|월요일)$/, /^(martes|tuesdays?|화요일)$/, /^(miercoles|wednesdays?|수요일)$/, /^(jueves|thursdays?|목요일)$/, /^(viernes|fridays?|금요일)$/, /^(sabados?|saturdays?|토요일)$/];
/** «Zoológico domingo» es el zoológico, para el domingo que viene. */
export function conDia(x: string, hoy: string): { texto: string; dia: string | null } {
  let dia: string | null = null;
  const texto = x.split(/\s+/).filter((w) => {
    const v = llano(w).replace(/[^a-z가-힣]/g, ''), n = DIAS.findIndex((d) => d.test(v)), mas = /^(hoy|today|오늘)$/.test(v) ? 0 : /^(manana|tomorrow|내일)$/.test(v) ? 1 : n < 0 ? null : (n - diaSemana(hoy) + 7) % 7;
    if (mas === null) return true;
    dia ??= sumar(hoy, mas); return false;
  }).join(' ');
  return { texto, dia };
}
export type Hallazgo = { planes: { plan: Plan; fecha: string }[]; /** Lo que se entendió, si había una letra mal. */ enVez?: string; /** La zona que escribieron, si ahí no hay nada: se muestra lo más cercano. */ vacia?: string };
/** Busca en todo lo que hay: primero lo que abre el día que ya habían elegido, después lo que queda a menos de una hora, lo que lo dice en el nombre y lo más cercano. */
export function buscar(eventos: Evento[], pedido: string, perfil: Perfil, i: Idioma, hoy: string, ahora: number, elegido: string | null = null): Hallazgo {
  const { texto: sinDia, dia: dicho } = conDia(pedido, hoy), dia = dicho ?? elegido, texto = sinDia.replace(GRATIS, ' '), sinPagar = texto !== sinDia, p = sinPagar ? { ...perfil, gratis: true } : perfil; // «gratis» es lo mismo que el botón Gratis, no una palabra de la nota
  if ((dicho || sinPagar) && !claves(texto).length) return { planes: ordenar(eventos, new Map(), p, hoy, ahora, dia).filter((x) => !dicho || x.fecha === dia) };
  const c = claves(texto).join(' '), punto = Object.keys(PUNTOS).find((z) => claves(z).join(' ') === c || claves(z.split(',')[0]).join(' ') === c), esa = !punto ? [] : eventos.filter((e) => e.zona === punto || (!/^Zona /.test(punto) && limpio(e.zona, e.lugar).includes(claves(punto.split(',')[0]).join(' '))));
  if (punto) return esa.length ? { planes: ordenar(esa, new Map(esa.map((e) => [e.id, 2])), p, hoy, ahora, dia) } : { vacia: punto, planes: ordenar(eventos.filter((e) => e.fijo && (km(punto, e.zona) ?? 999) <= 12), new Map(), { ...p, zona: punto }, hoy, ahora, dia).slice(0, 6) };
  const zonas = new Set(eventos.flatMap((e) => limpio(e.zona).split(' '))), esZona = claves(texto).every((x) => zonas.has(x)); // «Antigua» es el lugar, no las locomotoras antiguas
  const van = (x: string) => eventos.map((e) => ({ e, n: parecido(e, x, i) })).filter((y) => y.n > (esZona ? 1 : 0)), directo = van(texto);
  if (directo.length || !c) return { planes: ordenar(directo.map((x) => x.e), new Map(directo.map((x) => [x.e.id, x.n])), p, hoy, ahora, dia) };
  const vocabulario = [...new Set([...IGUALES.flat(), ...eventos.flatMap((e) => limpio(e.titulo[i], e.titulo.es, e.lugar, e.zona).split(' '))])].filter((x) => x.length > 3);
  const bien = claves(texto).map((x) => (x.length < 4 || vocabulario.some((v) => v.startsWith(raiz(x))) ? x : vocabulario.find((v) => casi(x, v)) ?? vocabulario.find((v) => casi(raiz(x), v)) ?? x)).join(' ');
  const otra = bien === c ? [] : van(bien);
  return otra.length ? { enVez: bien, planes: ordenar(otra.map((x) => x.e), new Map(otra.map((x) => [x.e.id, x.n])), p, hoy, ahora, dia) } : { planes: [] };
}
function ordenar(l: Evento[], nota: Map<string, number>, p: Perfil, hoy: string, ahora: number, dia: string | null): Hallazgo['planes'] {
  const lejos = (e: Evento) => km(p.zona ?? 'Zona 1', e.zona) ?? 999, eseDia = dia ? deUnDia(l, p, dia, hoy, ahora) : null, si = eseDia ? [...eseDia.conFecha, ...eseDia.varios, ...eseDia.siempre] : [], abre = new Set(si.map((x) => x.evento.id)), otros = l.filter((e) => !abre.has(e.id)), n = (x: { plan: Plan }) => nota.get(x.plan.evento.id) ?? 0;
  return [...si.map((plan) => ({ plan, fecha: dia! })), ...porVenir(otros, p, hoy, ahora).map(({ plan, fecha }) => ({ plan, fecha })), ...lugares(otros, p, hoy, ahora).map((x) => ({ plan: x as Plan, fecha: x.fecha }))]
    .sort((a, b) => +abre.has(b.plan.evento.id) - +abre.has(a.plan.evento.id) || +(lejos(a.plan.evento) > REGION) - +(lejos(b.plan.evento) > REGION) || +!!grande(a.plan.evento, p) - +!!grande(b.plan.evento, p) || +prudente(b.plan.evento, p.zona, hoy) - +prudente(a.plan.evento, p.zona, hoy) || n(b) - n(a) || lejos(a.plan.evento) - lejos(b.plan.evento));
}
