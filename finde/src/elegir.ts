import { periodoEn, proxima, sumar, type Evento, type Periodo } from './logica.ts';

/** Centro aproximado de cada zona. Solo sirve para decir cerca, medio o lejos; no es una ubicación exacta. */
export const ZONAS: Record<string, [number, number]> = {
  'Zona 1': [14.640, -90.513], 'Zona 2': [14.655, -90.513], 'Zona 4': [14.622, -90.516], 'Zona 5': [14.625, -90.498], 'Zona 6': [14.661, -90.492],
  'Zona 7': [14.637, -90.547], 'Zona 8': [14.620, -90.529], 'Zona 9': [14.605, -90.518], 'Zona 10': [14.598, -90.507], 'Zona 11': [14.613, -90.550],
  'Zona 12': [14.583, -90.545], 'Zona 13': [14.588, -90.526], 'Zona 14': [14.580, -90.512], 'Zona 15': [14.604, -90.489], 'Zona 16': [14.610, -90.478],
  'Zona 17': [14.637, -90.455], 'Zona 18': [14.668, -90.455], 'Zona 21': [14.553, -90.547],
  Mixco: [14.633, -90.606], 'Villa Nueva': [14.527, -90.588], Amatitlán: [14.490, -90.619], 'San Miguel Petapa': [14.503, -90.555], 'San Lucas Sacatepéquez': [14.610, -90.657], 'Carretera a El Salvador': [14.545, -90.455],
};
export function km(a: string, b: string): number | null {
  const x = ZONAS[a], y = ZONAS[b];
  return x && y ? Math.hypot((x[0] - y[0]) * 110.6, (x[1] - y[1]) * 107.7) : null;
}
export type Perfil = { edad: number | null; zona: string | null; siesta: string | null; gratis: boolean };
export type Contexto = Perfil & { fecha: string; hoy: string; /** Minutos desde medianoche. */ ahora: number; lluvia: boolean; /** Qué salió entre los tres cada día. */ vistos?: Record<string, string[]> };
export type Razon = 'tuZona' | 'cerca' | 'techo' | 'siesta' | 'ultimo' | 'soloHoy' | 'peques';
export type Plan = { evento: Evento; periodo: Periodo; razones: Razon[]; puntos: number; /** Kilómetros aproximados entre el centro de las dos zonas. */ lejos?: number };

export const minutos = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3);
const RATO = 60; // lo mínimo que vale la pena quedarse
const siestaDe = (s: string | null) => s?.split('-').map((h) => +h * 60) as [number, number] | undefined;

/** Si todavía da tiempo de ir, fuera de la siesta. */
export function alcanza(e: Evento, p: Periodo, c: Contexto): boolean {
  const desde = c.fecha === c.hoy ? c.ahora : 0, s = siestaDe(c.siesta);
  if (!p.de) return true;
  const ini = minutos(p.de);
  if (e.puntual) return ini >= desde && !(s && ini >= s[0] && ini < s[1]);
  const a = Math.max(ini, desde), b = p.a ? minutos(p.a) : 21 * 60;
  if (!s) return b - a >= RATO;
  return Math.min(b, s[0]) - a >= RATO || b - Math.max(a, s[1]) >= RATO;
}
export function evaluar(e: Evento, c: Contexto): Plan | null {
  const p = periodoEn(e, c.fecha);
  if (!p || (c.gratis && e.precio !== 0) || (c.edad !== null && e.edad && (c.edad < e.edad[0] || c.edad > e.edad[1])) || !alcanza(e, p, c)) return null;
  const r: Razon[] = [], d = c.zona ? km(c.zona, e.zona) : null;
  let n = 0;
  const ultima = !e.fijo && !proxima(e, sumar(c.fecha, 1));
  if (ultima && e.cuando.length === 1 && p.desde === p.hasta) { n += 4; r.push('soloHoy'); } else if (ultima) { n += 1; r.push('ultimo'); }
  if (d !== null) {
    if (d === 0) { n += 3; r.push('tuZona'); } else if (d < 4) { n += 3; r.push('cerca'); } else n += d < 9 ? 1 : -1;
  }
  if (c.lluvia) { n += e.techo ? 3 : e.techo === false ? -8 : -1; if (e.techo) r.push('techo'); }
  if (e.peques) { n += 3; r.push('peques'); }
  if (c.siesta && p.de) r.push('siesta');
  if (c.edad !== null && e.ideal) n += c.edad >= e.ideal[0] && c.edad <= e.ideal[1] ? 1 : -4;
  if (e.precio === 0) n += 1.5; else if (e.precio === null) n -= 1; else n -= Math.min(3, e.precio / 100); // sin precio publicado toca preguntar; lo caro no va de primero
  n += p.de ? 1 : -3;
  if (e.publicado) n -= 2;
  if (e.instagram) n += 1.5; // lo que más piden: ver la publicación de un toque
  return { evento: e, periodo: p, razones: r, puntos: n, ...(d === null ? {} : { lejos: Math.round(d) }) };
}
/** Solo recomendamos lo que tiene hora publicada, no le queda muy grande al peque y, si llueve, no está al aire libre. Lo demás va en la lista de abajo. */
const recomendable = (x: Plan, c: Contexto) => !!x.periodo.de && !(c.lluvia && x.evento.techo === false) && !(c.edad !== null && c.edad < Math.max(x.evento.desdeAntes ?? 0, (x.evento.ideal?.[0] ?? 0) - 2));
/** Lo que salió ayer baja más que lo de hace tres días, y lo del último mes un poco menos que lo nunca visto. El mismo día no cuenta: los tres no cambian al reabrir. */
export const MEMORIA = 28;
const CANSANCIO = [4, 2.5, 2, ...Array<number>(MEMORIA - 3).fill(2)];
const repetido = (x: Plan, c: Contexto) => (x.razones.includes('soloHoy') ? 0 : CANSANCIO.find((_, n) => c.vistos?.[sumar(c.fecha, -n - 1)]?.includes(x.evento.id)) ?? 0);
/** Un empujón de 0 a 2 que cambia cada día, para que no salgan siempre los mismos entre lugares parecidos. */
const turno = (id: string, fecha: string) => ([...`${id}${fecha}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) >>> 7) % 201 / 100;
const lugar = (e: Evento) => e.lugar.split(',')[0];
/** Tres planes distintos entre sí: no repite lugar y prefiere variar el tipo. */
export function elegir(eventos: Evento[], c: Contexto, cuantos = 3): Plan[] {
  const quedan = eventos.map((e) => evaluar(e, c)).filter((x): x is Plan => !!x && recomendable(x, c)), van: Plan[] = [];
  while (van.length < cuantos && quedan.length) {
    const nota = (x: Plan) => x.puntos + turno(x.evento.id, c.fecha) - repetido(x, c) - (van.some((v) => lugar(v.evento) === lugar(x.evento)) ? 5 : 0) - 4 * van.filter((v) => v.evento.categoria === x.evento.categoria).length;
    quedan.sort((a, b) => nota(b) - nota(a) || a.evento.id.localeCompare(b.evento.id));
    van.push(quedan.shift()!);
  }
  return van;
}
/** Un lugar que no salió hoy ni en los últimos días, para el barrilete sorpresa. Es el mismo durante todo el día. */
export function sorpresaDe(eventos: Evento[], c: Contexto, van: Plan[]): Plan | null {
  const ya = new Set([...van.map((x) => x.evento.id), ...Object.entries(c.vistos ?? {}).filter(([d]) => d >= sumar(c.fecha, -3)).flatMap(([, x]) => x)]), lugares = new Set(van.map((x) => lugar(x.evento)));
  const quedan = eventos.map((e) => evaluar(e, c)).filter((x): x is Plan => !!x && recomendable(x, c) && !ya.has(x.evento.id) && !lugares.has(lugar(x.evento))).sort((a, b) => b.puntos - a.puntos || a.evento.id.localeCompare(b.evento.id)).slice(0, 8);
  return quedan.length ? quedan[Math.floor(Date.parse(c.fecha) / 864e5) % quedan.length] : null;
}
/** Próximo día, dentro de una semana, con tres planes. */
export function otroDia(eventos: Evento[], c: Contexto): string | null {
  for (let i = 1; i <= 7; i++) { const fecha = sumar(c.fecha, i); if (elegir(eventos, { ...c, fecha, lluvia: false }).length === 3) return fecha; }
  return null;
}

/** Un plan distinto por día durante siete días; se salta los días en que nada nuevo sirve. */
export function semana(evs: Evento[], c: Contexto): { fecha: string; plan: Plan }[] {
  const van = new Set<string>();
  return Array.from({ length: 7 }, (_, n) => sumar(c.hoy, n)).flatMap((fecha) => {
    const plan = elegir(evs, { ...c, fecha, lluvia: false, vistos: {} }).find((x) => !van.has(x.evento.id));
    if (!plan) return [];
    van.add(plan.evento.id); return [{ fecha, plan }];
  });
}
