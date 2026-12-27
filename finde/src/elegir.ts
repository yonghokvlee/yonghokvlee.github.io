import { prudente, diasEntre, familia, periodoEn, proxima, sumar, type Evento, type Periodo, diaSemana, seguro } from './logica.ts';

/** Centro aproximado de cada zona. Solo sirve para decir cerca, medio o lejos; no es una ubicación exacta. */
export const ZONAS: Record<string, [number, number]> = {
  'Zona 1': [14.640, -90.513], 'Zona 2': [14.655, -90.513], 'Zona 4': [14.622, -90.516], 'Zona 5': [14.625, -90.498], 'Zona 6': [14.661, -90.492],
  'Zona 7': [14.637, -90.547], 'Zona 8': [14.620, -90.529], 'Zona 9': [14.605, -90.518], 'Zona 10': [14.598, -90.507], 'Zona 11': [14.613, -90.550],
  'Zona 12': [14.583, -90.545], 'Zona 13': [14.588, -90.526], 'Zona 14': [14.580, -90.512], 'Zona 15': [14.604, -90.489], 'Zona 16': [14.610, -90.478],
  'Zona 17': [14.637, -90.455], 'Zona 18': [14.668, -90.455], 'Zona 21': [14.553, -90.547],
  Mixco: [14.633, -90.606], 'Villa Nueva': [14.527, -90.588], Amatitlán: [14.490, -90.619], 'San Miguel Petapa': [14.503, -90.555], 'San Lucas Sacatepéquez': [14.610, -90.657], 'Carretera a El Salvador': [14.545, -90.455], Fraijanes: [14.465, -90.441], 'San José Pinula': [14.546, -90.411], 'Antigua Guatemala': [14.557, -90.733], 'Ciudad Vieja': [14.523, -90.765],
};
/** Ciudades fuera de la capital y alrededores, para quien vive en otro departamento. */
export const DEPTOS: Record<string, [number, number]> = {
  Chimaltenango: [14.661, -90.820], Chiquimula: [14.797, -89.544], Coatepeque: [14.704, -91.862], Cobán: [15.470, -90.371], Cuilapa: [14.278, -90.299], Escuintla: [14.305, -90.785], Esquipulas: [14.566, -89.352], 'Flores, Petén': [16.930, -89.892], Guastatoya: [14.855, -90.069], Huehuetenango: [15.319, -91.471],
  Jalapa: [14.633, -89.989], Jutiapa: [14.291, -89.896], Mazatenango: [14.534, -91.503], Panajachel: [14.741, -91.159], Poptún: [16.331, -89.417], 'Puerto Barrios': [15.727, -88.594], 'Puerto San José': [13.925, -90.824], Quetzaltenango: [14.845, -91.518], Retalhuleu: [14.537, -91.678], 'Río Dulce': [15.659, -89.003],
  Salamá: [15.104, -90.318], 'San Marcos': [14.965, -91.795], 'Santa Cruz del Quiché': [15.030, -91.149], 'Santa Lucía Cotzumalguapa': [14.333, -91.023], Sololá: [14.774, -91.183], Totonicapán: [14.911, -91.361], Zacapa: [14.972, -89.530],
};
/** De qué departamento es cada ciudad, cuando no se llama igual: hay quien busca «Santa Rosa» y no «Cuilapa». */
export const DEPTO_DE: Record<string, string> = { Coatepeque: 'Quetzaltenango', Cobán: 'Alta Verapaz', Cuilapa: 'Santa Rosa', Esquipulas: 'Chiquimula', Guastatoya: 'El Progreso', Mazatenango: 'Suchitepéquez', Panajachel: 'Sololá', Poptún: 'Petén', 'Puerto Barrios': 'Izabal', 'Puerto San José': 'Escuintla', 'Río Dulce': 'Izabal', Salamá: 'Baja Verapaz', 'Santa Lucía Cotzumalguapa': 'Escuintla' };
/** Municipios donde hay algún lugar, pero que no se ofrecen al elegir la zona. */
const SITIOS: Record<string, [number, number]> = { 'Cantel, Quetzaltenango': [14.811, -91.455], 'Masagua, Escuintla': [14.201, -90.860], 'San Pedro Carchá, Alta Verapaz': [15.678, -90.320], 'Río Hondo, Zacapa': [15.043, -89.585], 'Santa Lucía Utatlán, Sololá': [14.795, -91.245], 'La Democracia, Escuintla': [14.231, -90.947], 'La Esperanza, Quetzaltenango': [14.872, -91.562], 'San Cristóbal Totonicapán': [14.918, -91.441], 'San José del Golfo': [14.763, -90.376], 'San Juan Ostuncalco': [14.868, -91.621], 'San Pedro Sacatepéquez, San Marcos': [14.966, -91.777], 'Santa Ana Huista': [15.682, -91.816], 'San Martín Zapotitlán, Retalhuleu': [14.606, -91.604], 'Guanagazapa, Escuintla': [14.087, -90.585], 'El Progreso, Jutiapa': [14.355, -89.849], 'Estanzuela, Zacapa': [14.998, -89.573], 'Taxisco, Santa Rosa': [14.070, -90.463], 'Santiago Sacatepéquez': [14.636, -90.677], 'Dolores, Petén': [16.514, -89.416] };
export const PUNTOS: Record<string, [number, number]> = { ...ZONAS, ...DEPTOS, ...SITIOS };
/** Lo guardaba una versión anterior: viven en otro departamento, sin decir en cuál. */
export const FUERA = 'fuera';
export function km(a: string, b: string): number | null {
  const x = PUNTOS[a], y = PUNTOS[b];
  return x && y ? Math.hypot((x[0] - y[0]) * 110.6, (x[1] - y[1]) * 107.7) : null;
}
const CAPITAL = 'Zona 1', PASEO = 45;
export const REGION = 60;
/** Kilómetros en línea recta hasta donde algo se siente «por aquí». */
export const AQUI = 25;
/** Lo que se puede proponer a quien vive ahí. Desde la capital no se mandan a otro departamento; desde otro departamento, a lo de su región y, si no hay nada, a lo más cercano. */
export function aMano(eventos: Evento[], zona: string | null): Evento[] {
  const lejos = (e: Evento) => km(zona && zona in PUNTOS ? zona : CAPITAL, e.zona) ?? 0;
  if (!zona || !(zona in DEPTOS)) return eventos.filter((e) => lejos(e) <= PASEO);
  const max = Math.max(REGION, Math.min(...eventos.filter((e) => e.fijo).map(lejos)) + 20);
  return eventos.filter((e) => lejos(e) <= max);
}
/** Para quien vive en otro departamento: cuántos lugares hay por ahí y cuál es el más cercano. */
export function region(eventos: Evento[], zona: string | null, hoy: string, fecha = hoy): { cerca: number; /** De esos, los que abren ese día. */ abren: number; /** Igual de cerca, pero en una zona con aviso oficial: están en la lista y no se recomiendan. */ conAviso: number; proximo: Evento; lejos: number; /** Queda más cerca, pero hay un aviso oficial y no se propone. */ evitado: Evento | null; /** Está ahí mismo, pero no publica a qué hora abre. */ sinHora: Evento | null } | null {
  if (!zona || !(zona in DEPTOS)) return null;
  const todos = eventos.filter((e) => e.fijo && e.cuando.some((p) => p.de)).map((e) => ({ e, k: km(zona, e.zona) ?? Infinity })).sort((a, b) => a.k - b.k), v = todos.filter((x) => prudente(x.e, zona, hoy));
  const aqui = v.filter((x) => x.k <= AQUI);
  return v.length ? { cerca: aqui.length, conAviso: todos.filter((x) => x.k <= AQUI).length - aqui.length, abren: aqui.filter((x) => periodoEn(x.e, fecha)).length, proximo: v[0].e, lejos: Math.round(v[0].k), evitado: todos[0].k < v[0].k ? todos[0].e : null, sinHora: eventos.find((e) => e.fijo && !e.cuando.some((p) => p.de) && prudente(e, zona, hoy) && (km(zona, e.zona) ?? Infinity) <= AQUI) ?? null } : null;
}
export type Perfil = { /** La del menor, si son varios: manda para saber desde cuándo le sirve. */ edad: number | null; /** Las de todos, de menor a mayor. */ edades?: number[]; zona: string | null; siesta: string | null; gratis: boolean };
export type Contexto = Perfil & { fecha: string; hoy: string; /** Minutos desde medianoche. */ ahora: number; lluvia: boolean; /** Para las listas: entra todo lo que todavía les puede servir, aunque hoy le quede grande a alguno. */ lista?: boolean; /** El primero que ya se les propuso para un día que viene: se respeta cuando llega. */ prometidos?: Record<string, string>; /** Qué salió entre los tres cada día. */ vistos?: Record<string, string[]>; /** Regresaron a esta idea: va de primera. */ primero?: string | null; /** Tipos de las últimas ideas que saltaron: la siguiente debe ser distinta. */ saltos?: string[]; /** Lo que la familia apartó, y hasta qué día. */ fuera?: Record<string, string> };
export type Razon = 'tuZona' | 'cerca' | 'techo' | 'siesta' | 'ultimo' | 'soloHoy' | 'peques' | 'nuevo';
export type Plan = { evento: Evento; periodo: Periodo; razones: Razon[]; puntos: number; /** Kilómetros aproximados entre el centro de las dos zonas. */ lejos?: number };

export const conEdades = (v: number[]) => { const edades = [...new Set(v)].sort((a, b) => a - b); return { edades, edad: edades[0] ?? null }; };
export const minutos = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3);
const RATO = 60; // lo mínimo que vale la pena quedarse
const YA = 120; // lo que abre dentro de este rato todavía es un plan para salir ahora
const siestaDe = (s: string | null) => s?.split('-').map((h) => +h * 60) as [number, number] | undefined;

/** Si todavía da tiempo de ir, fuera de la siesta. */
export function alcanza(e: Evento, p: Periodo, c: Contexto): boolean {
  const desde = c.fecha === c.hoy ? c.ahora : 0, s = siestaDe(c.siesta) ?? (p.pausa?.map(minutos) as [number, number] | undefined);
  if (!p.de) return true;
  const ini = minutos(p.de);
  if (e.puntual) return ini >= desde && !(s && ini >= s[0] && ini < s[1]);
  const a = Math.max(ini, desde), b = p.a ? minutos(p.a) : 21 * 60;
  if (!s) return b - a >= RATO;
  return Math.min(b, s[0]) - a >= RATO || b - Math.max(a, s[1]) >= RATO;
}
/** Minutos que faltan para que abra o empiece; 0 si ya se puede ir. */
export function espera(p: Periodo, c: Pick<Contexto, 'fecha' | 'hoy' | 'ahora'>): number {
  if (c.fecha !== c.hoy || !p.de) return 0;
  const [x, y] = p.pausa?.map(minutos) ?? [0, 0];
  return Math.max(0, minutos(p.de) - c.ahora, c.ahora >= x && c.ahora < y ? y - c.ahora : 0);
}
/** El dato tiene más de un año. Lo de hace unos meses solo se confirma. */
const antiguo = (e: Evento, hoy: string) => !!e.publicado && diasEntre(e.publicado, hoy) > 365;
const ninos = (c: Perfil) => (c.edades?.length ? c.edades : c.edad === null ? [] : [c.edad]);
export function evaluar(e: Evento, c: Contexto): Plan | null {
  const p = periodoEn(e, c.fecha);
  if (!p || (c.gratis && (e.precio !== 0 || e.adulto || e.adentro)) || (e.edad && (c.lista ? ninos(c).length > 0 && ninos(c).every((n) => n > e.edad![1]) : ninos(c).some((n) => n < e.edad![0] || n > e.edad![1]))) || !alcanza(e, p, c)) return null;
  const r: Razon[] = [], d = c.zona ? km(c.zona, e.zona) : null;
  let n = 0;
  const ultima = !e.fijo && !proxima(e, sumar(c.fecha, 1));
  if (ultima && e.cuando.length === 1 && p.desde === p.hasta) { n += 8; r.push('soloHoy'); } else if (ultima) { n += 4; r.push('ultimo'); } else if (!e.fijo) n += 2; // un evento con fecha se va; el parque de siempre sigue ahí mañana
  if (d !== null) {
    if (d === 0) { n += 3; r.push('tuZona'); } else if (d < 4) { n += 3; r.push('cerca'); } else n += d < 9 ? 1 : -1 - Math.max(0, d - 12) / 4;
  }
  if (c.lluvia) { n += e.techo ? 3 : e.techo === false ? -8 : -1; if (e.techo) r.push('techo'); }
  if (e.peques) { n += 3; r.push('peques'); }
  if (c.siesta && p.de) r.push('siesta');
  if (c.edad !== null && e.ideal) n += c.edad < e.ideal[0] ? -5 * (e.ideal[0] - c.edad) : Math.max(...ninos(c)) > e.ideal[1] ? -4 : 1; // primero lo que ya es para su edad
  if (e.precio === 0) n += 1.5; else if (e.precio === null) n -= e.compra ? 0.5 : 2; else n -= Math.min(3, (familia(e, ninos(c)) ?? e.precio * 2) / 40); // sin precio publicado toca preguntar; lo caro no va de primero
  n += p.de ? 1 : -3;
  if (e.publicado) n -= antiguo(e, c.hoy) ? 4 : 1;
  if (e.dudoso) n -= 2;
  if (e.instagram) n += 1.5; // lo que más piden: ver la publicación de un toque
  return { evento: e, periodo: p, razones: r, puntos: n, ...(d === null ? {} : { lejos: Math.round(d) }) };
}
/** Minutos entre que se abre la app y cierra el lugar. Una cita o lo que no dice a qué hora cierra no cuenta. */
const queda = ({ evento: e, periodo: p }: Plan, c: Contexto) => (c.fecha !== c.hoy || e.puntual || !p.a ? Infinity : minutos(p.a) - c.ahora);
/** Solo recomendamos lo que tiene hora publicada, no le queda muy grande al peque y, si llueve, sabemos que es bajo techo. Lo demás va en la lista de abajo. */
const recomendable = (x: Plan, c: Contexto) => !!x.periodo.de && prudente(x.evento, c.zona, c.hoy) && !(queda(x, c) < RATO + 2 * (x.lejos ?? 0)) && !(c.lluvia && !x.evento.techo && !x.evento.enMall) && !((c.edad ?? 6) < Math.max(x.evento.desdeAntes ?? 0, (x.evento.ideal?.[0] ?? 0) - (c.edad === null ? 0 : 2)));
/** Cuántos días se recuerda lo que ya salió: lo que nunca ha salido es nuevo para la familia. */
export const MEMORIA = 120;
/** Un lugar de siempre descansa unas tres semanas después de salir; un evento de varios días, una semana. El mismo día no cuenta: los tres no cambian al reabrir. */
function repetido({ evento: e, razones }: Plan, c: Contexto): number {
  if (razones.includes('soloHoy')) return 0;
  const n = Array.from({ length: 28 }, (_, k) => k + 1).find((k) => c.vistos?.[sumar(c.fecha, -k)]?.includes(e.id));
  if (n && e.fijo && c.zona && c.zona in DEPTOS) return 3; // con tan pocos cerca, el que queda a mano puede volver a salir
  return !n ? 0 : e.fijo ? 20 - n / 2 : Math.max(2, 9 - n);
}
const visto = (id: string, c: Contexto) => Object.entries(c.vistos ?? {}).some(([d, x]) => d < c.fecha && x.includes(id));
/** Un empujón de 0 a 2 que cambia cada día, para que no salgan siempre los mismos entre lugares parecidos. */
const turno = (id: string, fecha: string) => ([...`${id}${fecha}`].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) >>> 7) % 201 / 100;
/** Cuántos años le faltan para que el plan sea para su edad. */
const sobra = (e: Evento, c: Contexto) => (c.edad === null ? 0 : Math.max(0, (e.ideal?.[0] ?? 0) - c.edad));
const lugar = (e: Evento) => e.lugar.split(',')[0];
const MANANA = 8 * 60 + 30; // para otro día se supone que salen por la mañana
/** El primero tiene que resolver la salida solo: se puede ir ya, queda a mano, dice cuánto cuesta y tiene datos de este año. */
const dudas = ({ evento: e, periodo: p, lejos }: Plan, c: Contexto) => (espera(p, c.fecha === c.hoy ? c : { fecha: c.fecha, hoy: c.fecha, ahora: MANANA }) > YA ? 40 : 0) + Math.max(0, (lejos ?? 0) - 4) * 1.4 + (e.precio === null ? 11 : 0) + (seguro(e, c.hoy, p) ? 0 : 6) + (antiguo(e, c.hoy) ? 6 : 0) + (e.previa && c.fecha === c.hoy ? 12 : 0) + (sobra(e, c) ? 5 : 0) + (e.categoria === 'museo' && !e.peques ? 5 : 0) + (e.foto || e.imagen ? 0 : 3) + (queda({ evento: e, periodo: p } as Plan, c) < 120 ? 10 : 0);
/** Tres planes distintos entre sí: no repite lugar y prefiere variar el tipo. Los lugares nuevos se reparten de uno en uno para que alcancen semanas. */
export function elegir(eventos: Evento[], c: Contexto, cuantos = 3): Plan[] {
  const quedan = eventos.filter((e) => !(c.fuera?.[e.id] && c.fuera[e.id] >= c.fecha)).map((e) => evaluar(e, c)).filter((x): x is Plan => !!x && recomendable(x, c)), van: Plan[] = [];
  const conHistoria = Object.keys(c.vistos ?? {}).some((d) => d < c.fecha), nuevo = (x: Plan) => conHistoria && !visto(x.evento.id, c);
  // De lo cercano y sin dudas que todavía no ha salido, primero lo que menos le queda grande.
  const tope = 12 + (c.zona && c.zona in DEPTOS && quedan.length ? Math.min(...quedan.map((x) => dudas(x, c))) : 0), minimo = Math.min(9, ...quedan.filter((x) => dudas(x, c) < tope).map((x) => sobra(x.evento, c))), sobran = quedan.filter((x) => !sobra(x.evento, c) && !repetido(x, c)).length;
  const depto = !!c.zona && c.zona in DEPTOS; // con pocos lugares por ahí, primero se agotan los de cerca
  while (van.length < cuantos && quedan.length) {
    const ya = van.some(nuevo), ultimo = van.length === cuantos - 1;
    // Lo que ya se les mostró hoy se queda mientras todavía sirva.
    const nota = (x: Plan) => x.puntos + (c.vistos?.[c.fecha]?.includes(x.evento.id) ? 6 : 0) + (!van.length && c.prometidos?.[c.fecha] === x.evento.id ? 30 : 0) + turno(x.evento.id, c.fecha) - repetido(x, c) - (van.length ? 0 : dudas(x, c) + 12 * Math.max(0, sobra(x.evento, c) - minimo)) - (van.length && sobran >= cuantos && sobra(x.evento, c) ? 8 : 0) + (!van.length && x.evento.id === c.primero ? 1000 : 0) - (van.length ? 0 : 9 * (c.saltos ?? []).filter((k) => k === x.evento.categoria).length) - (van.some((v) => lugar(v.evento) === lugar(x.evento)) ? 5 : 0) - 4 * van.filter((v) => v.evento.categoria === x.evento.categoria).length - (van.length && depto && (x.lejos ?? 0) > AQUI && quedan.some((q) => (q.lejos ?? 99) <= AQUI) ? 30 : 0)
      + (nuevo(x) ? (ya && x.evento.fijo ? -6 : ultimo && !ya ? 12 : 0) : 0);
    quedan.sort((a, b) => nota(b) - nota(a) || a.evento.id.localeCompare(b.evento.id));
    const x = quedan.shift()!;
    van.push(nuevo(x) ? { ...x, razones: [...x.razones, 'nuevo'] } : x);
  }
  return van;
}
/** Los tres de un día que todavía no llega: cuenta lo que saldría antes, para que al ver la semana no se repita siempre lo mismo. */
export function elegirDia(eventos: Evento[], c: Contexto, desde: string): Plan[] {
  const vistos = { ...c.vistos };
  for (let f = desde; f < c.fecha; f = sumar(f, 1)) vistos[f] ??= elegir(eventos, { ...c, fecha: f, lluvia: false, vistos }).slice(0, f === desde ? 3 : 1).map((x) => x.evento.id); // de los días de en medio, solo el primero: lo demás de esos días quizá ni lo vean, y lo cercano no debe gastarse
  return elegir(eventos, { ...c, vistos });
}
/** Un plan distinto para el sábado y otro para el domingo de esta semana. El sábado queda solo el domingo, y el domingo ninguno. */
export function finde(eventos: Evento[], c: Contexto, desde: string): { fecha: string; plan: Plan }[] {
  const falta = (7 - diaSemana(desde)) % 7, dias = [falta - 1, falta].filter((k) => k > 0).map((k) => sumar(desde, k)), van: { fecha: string; plan: Plan }[] = [];
  for (const fecha of dias) {
    const [plan] = elegirDia(eventos.filter((e) => !van.some((v) => v.plan.evento.id === e.id)), { ...c, fecha, lluvia: false }, desde);
    if (plan) van.push({ fecha, plan });
  }
  return van;
}
/** Próximo día, dentro de una semana, con tres planes y los mismos filtros; si no hay, el primero que tenga más que este. */
export function otroDia(eventos: Evento[], c: Contexto): string | null {
  const dias = Array.from({ length: 7 }, (_, k) => sumar(c.fecha, k + 1)).map((fecha) => ({ fecha, n: elegir(eventos, { ...c, fecha }).length })), aqui = elegir(eventos, c).length;
  return (dias.find((x) => x.n === 3) ?? dias.find((x) => x.n > aqui))?.fecha ?? null;
}
