import { AQUI, DEPTOS, evaluar, km, REGION, type Contexto, type Perfil, type Plan } from './elegir.ts';
import { desdeEdad, diasEntre, proxima, prudente, sumar, type Evento } from './logica.ts';

export type Agendado = { fecha: string; plan: Plan; /** Sigue abierto más de cuatro días: no hay que correr. */ largo: boolean };
const DE_SIEMPRE = 120; // lo que está menos de cuatro meses es de temporada; lo demás es un lugar de siempre
const fin = (e: Evento) => e.cuando.reduce((m, p) => (p.hasta > m ? p.hasta : m), '');
const deSiempre = (e: Evento) => !!e.fijo && diasEntre(e.cuando.reduce((m, p) => (p.desde < m ? p.desde : m), '9999-12-31'), fin(e)) >= DE_SIEMPRE;

/** Próxima fecha a la que todavía da tiempo de llegar. */
export function siguiente(e: Evento, c: Contexto): Plan & { fecha: string } | null {
  for (let f = proxima(e, c.hoy); f; f = proxima(e, sumar(f, 1))) {
    const plan = evaluar(e, { ...c, fecha: f });
    if (plan) return { ...plan, fecha: f };
    if (f > sumar(c.hoy, 14)) return null;
  }
  return null;
}
const contexto = (p: Perfil, hoy: string, ahora: number): Contexto => ({ edad: p.edad, edades: p.edades, zona: p.zona, gratis: p.gratis, siesta: null, hoy, ahora, fecha: hoy, lluvia: false, lista: true });
/** Lo que le queda grande al peque va después de lo que ya es para su edad. */
export const grande = (e: Evento, p: Perfil) => (p.edad === null ? 0 : Math.max(0, desdeEdad(e) - p.edad));
/** Le sirve a alguno de los niños. Lo demás se ve aparte, al final. Con un bebé cuenta también lo que va desde un año. */
export const paraEllos = (e: Evento, p: Perfil) => { const v = p.edades?.length ? p.edades : p.edad === null ? [] : [p.edad]; return !v.length || ((!e.edad || v.some((n) => n >= e.edad![0] && n <= e.edad![1])) && desdeEdad(e) <= Math.max(1, ...v)); };
/** El orden dentro de un mismo día: lo que ya es para su edad, lo que dice la hora y lo que queda más a mano. */
const enElDia = (p: Perfil, hoy: string) => (a: Plan, b: Plan) => region(a, p, hoy) - region(b, p, hoy) || grande(a.evento, p) - grande(b.evento, p) || +!a.periodo.de - +!b.periodo.de || tramo(a) - tramo(b) || (a.periodo.de ?? '').localeCompare(b.periodo.de ?? '') || (a.lejos ?? 0) - (b.lejos ?? 0) || a.evento.id.localeCompare(b.evento.id);
/** Para quien vive en otro departamento lo cercano va primero, aunque otro lugar sea más justo para su edad. */
const region = ({ evento, lejos: k = 0 }: Plan, p: Perfil, hoy: string) => !prudente(evento, p.zona, hoy) ? 3 : !p.zona || !(p.zona in DEPTOS) ? 0 : (k <= AQUI ? 0 : k <= REGION ? 1 : 2);
const tramo = ({ lejos: k = 0 }: Plan) => (k <= 6 ? 0 : k <= 14 ? 1 : 2);
/** Todos los eventos con fecha, del más próximo al más lejano. Los lugares que abren todo el año no entran. */
export function porVenir(eventos: Evento[], p: Perfil, hoy: string, ahora: number): Agendado[] {
  const c = contexto(p, hoy, ahora);
  return eventos.filter((e) => !deSiempre(e)).flatMap((e) => {
    const x = siguiente(e, c);
    return x ? [{ fecha: x.fecha, plan: x, largo: diasEntre(x.fecha, fin(e)) > 4 }] : [];
  }).sort((a, b) => a.fecha.localeCompare(b.fecha) || enElDia(p, hoy)(a.plan, b.plan));
}

/** Lugares que abren todo el año, del más cercano al más lejano. Así la lista nunca queda vacía entre un evento y otro. */
export function lugares(eventos: Evento[], p: Perfil, hoy: string, ahora: number): (Plan & { fecha: string })[] {
  const c = contexto(p, hoy, ahora);
  return eventos.filter((e) => deSiempre(e)).flatMap((e) => siguiente(e, c) ?? []).sort((a, b) => region(a, p, hoy) - region(b, p, hoy) || grande(a.evento, p) - grande(b.evento, p) || (a.lejos ?? 0) - (b.lejos ?? 0) || b.puntos - a.puntos || a.evento.id.localeCompare(b.evento.id));
}
/** Todo lo de un día: lo que solo es entonces, lo de varios días que también está abierto y los lugares de siempre. */
export function deUnDia(eventos: Evento[], p: Perfil, fecha: string, hoy: string, ahora: number): { conFecha: Plan[]; varios: Plan[]; siempre: Plan[] } {
  const c = { ...contexto(p, hoy, ahora), fecha }, todos = eventos.flatMap((e) => evaluar(e, c) ?? []).sort(enElDia(p, hoy)), largo = (e: Evento) => diasEntre(proxima(e, hoy) ?? fecha, fin(e)) > 4;
  return { conFecha: todos.filter((x) => !deSiempre(x.evento) && !largo(x.evento)), varios: todos.filter((x) => !deSiempre(x.evento) && largo(x.evento)), siempre: todos.filter((x) => deSiempre(x.evento)).sort((a, b) => region(a, p, hoy) - region(b, p, hoy) || grande(a.evento, p) - grande(b.evento, p) || (a.lejos ?? 0) - (b.lejos ?? 0)) };
}
/** Centros comerciales. El Instagram es el que enlaza el sitio oficial de cada uno; sin ese enlace no se pone. */
export const CENTROS: { nombre: string; zona: string; en: RegExp; instagram?: string; /** Fuera de la capital: solo se muestra a quien vive cerca. */ depto?: true }[] = [
  { nombre: 'Interplaza Villalobos', zona: 'Villa Nueva', en: /Interplaza Villalobos/, instagram: 'interplazavillalobos' },
  { nombre: 'Parque Las Américas', zona: 'Zona 14', en: /Parque Las Américas/, instagram: 'parquelasamericas' },
  { nombre: 'Ciudad Cayalá', zona: 'Zona 16', en: /Ciudad Cayalá|Cardales de Cayalá/, instagram: 'ciudadcayala' },
  { nombre: 'Oakland Place', zona: 'Zona 10', en: /Oakland Place/, instagram: 'oaklandplace.gt' },
  { nombre: 'Galerías La Pradera', zona: 'Zona 10', en: /La Pradera/, instagram: 'lapradera_gt' },
  { nombre: 'Naranjo Mall', zona: 'Mixco', en: /Naranjo Mall/, instagram: 'naranjomallgt' },
  { nombre: 'Metronorte', zona: 'Zona 17', en: /Metronorte/, instagram: 'metronortegt' },
  { nombre: 'Portales', zona: 'Zona 17', en: /Portales/, instagram: 'portalesgt' },
  { nombre: 'Pradera Concepción', zona: 'Carretera a El Salvador', en: /Pradera Concepción/, instagram: 'pradera_concepcion' },
  { nombre: 'Condado Concepción', zona: 'Carretera a El Salvador', en: /Condado Concepción/, instagram: 'condadoconcepcion' },
  { nombre: 'Pradera Vistares', zona: 'Zona 12', en: /Vistares/, instagram: 'praderavistares' },
  { nombre: 'Tikal Futura', zona: 'Zona 11', en: /Tikal Futura/, instagram: 'cctikalfutura' },
  { nombre: 'Spazio', zona: 'Zona 15', en: /Spazio/ },
  { nombre: 'Pradera Xela', zona: 'Quetzaltenango', en: /Pradera Xela/, depto: true },
  { nombre: 'Pradera Huehuetenango', zona: 'Huehuetenango', en: /Pradera Huehuetenango/, depto: true },
  { nombre: 'Pradera Chimaltenango', zona: 'Chimaltenango', en: /Pradera Chimaltenango/, depto: true },
  { nombre: 'Pradera Escuintla', zona: 'Escuintla', en: /Pradera Escuintla/, depto: true },
  { nombre: 'Pradera Chiquimula', zona: 'Chiquimula', en: /Pradera Chiquimula/, depto: true },
  { nombre: 'Pradera Zacapa', zona: 'Zacapa', en: /Pradera Zacapa/, depto: true },
  { nombre: 'Pradera Puerto Barrios', zona: 'Puerto Barrios', en: /Pradera Puerto Barrios/, depto: true },
  { nombre: 'Interplaza Xela', zona: 'La Esperanza, Quetzaltenango', en: /Interplaza Xela/, instagram: 'interplazaxela', depto: true },
  { nombre: 'Interplaza Escuintla', zona: 'Escuintla', en: /Interplaza Escuintla/, instagram: 'interplaza_escuintla', depto: true },
  { nombre: 'Metroplaza 4 Caminos', zona: 'San Cristóbal Totonicapán', en: /Metroplaza 4 Caminos/, instagram: 'metroplaza4caminos', depto: true },
  { nombre: 'Metroplaza Jutiapa', zona: 'Jutiapa', en: /Metroplaza Jutiapa/, instagram: 'metroplaza.jutiapa', depto: true },
  { nombre: 'Metroplaza Mundo Maya', zona: 'Flores, Petén', en: /Metroplaza Mundo Maya/, instagram: 'metroplaza.mundomaya', depto: true },
  { nombre: 'Plaza Américas', zona: 'Mazatenango', en: /Plaza Américas/, instagram: 'plaza.americas', depto: true },
];
/** Lo que hay en cada centro comercial, con juegos fijos incluidos. Primero los que quedan más cerca. */
export function porCentro(eventos: Evento[], p: Perfil, hoy: string, ahora: number, /** Solo lo que abre este día. */ dia: string | null = null) {
  const c = contexto(p, hoy, ahora), cual = (e: Evento, x = c) => { if (!dia) return siguiente(e, x); const v = evaluar(e, { ...x, fecha: dia }); return v && { ...v, fecha: dia }; };
  return CENTROS.map((x) => ({ ...x, dePago: p.gratis ? eventos.filter((e) => x.en.test(e.lugar) && paraEllos(e, p) && cual(e, { ...c, gratis: false })).length : 0, otraEdad: p.edad !== null && eventos.some((e) => x.en.test(e.lugar) && cual(e, { ...c, edad: null, edades: [] })), lejos: p.zona ? km(p.zona, x.zona) : null, planes: eventos.filter((e) => x.en.test(e.lugar)).flatMap((e) => cual(e) ?? []).sort((a, b) => a.fecha.localeCompare(b.fecha) || +!!a.evento.fijo - +!!b.evento.fijo) }))
    .filter((x) => (x.depto ? (x.planes.length || x.dePago || x.otraEdad) && x.lejos !== null && x.lejos <= REGION : x.planes.length || x.instagram)).sort((a, b) => (a.lejos ?? 0) - (b.lejos ?? 0) || b.planes.length - a.planes.length);
}
