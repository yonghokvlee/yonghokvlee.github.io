export type Idioma = 'es' | 'en' | 'ko';
export type Trio = [number, number, number];
export type Servicio = 'a' | 'c';
/** Índice en cada trío: 0 súper, 1 regular, 2 diésel. */
export type Comb = 0 | 1 | 2;
/** `c` solo viene en el informe más reciente. */
type DatosDepto = { a: Trio; c?: (number | null)[] };
/** [marca, nombre, dirección, municipio, súper, regular, diésel] */
export type Estacion = [string, string, string, string, number | null, number | null, number | null];
export type Datos = {
  version: 1;
  actualizado: string;
  /** Día en que un cambio de ley mueve todos los precios de golpe, como el fin de la exención del impuesto (Decreto 31-2026). Se edita en precios.json sin subir otra versión. */
  cambia?: string;
  capital: Record<string, Trio>;
  departamentos: Record<string, Record<string, DatosDepto>>;
  baratas?: { fecha: string; a: Estacion[]; c: Estacion[] };
  referencia: { fecha: string; municipios: Record<string, [string, number, number, number][]> };
};
export type Lugar = { dep: string; mun: string };

/** El Ministerio indica que el servicio completo cuesta aproximadamente Q1.00 más que el autoservicio. */
export const EXTRA_COMPLETO = 1;
const ultima = (o: Record<string, unknown>) => Object.keys(o).sort().at(-1)!;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Devuelve los datos solo si están completos; así una descarga rota nunca reemplaza a una buena. */
export function leerDatos(x: any): Datos | null {
  try {
    if (x.version !== 1 || typeof x.actualizado !== 'string') return null;
    const trio = (t: any) => Array.isArray(t) && t.length === 3 && t.every((n) => typeof n === 'number' && n > 10 && n < 80);
    if (Object.keys(x.capital).length < 2 || !Object.values(x.capital).every(trio)) return null;
    const deps = Object.keys(x.referencia.municipios);
    if (deps.length !== 22 || !deps.every((d) => x.referencia.municipios[d].length && x.referencia.municipios[d].every((m: any) => typeof m[0] === 'string' && trio(m.slice(1))))) return null;
    if (!Object.keys(x.departamentos).length || !Object.values(x.departamentos).every((s: any) => deps.every((d) => trio(s[d]?.a)))) return null;
    // La lista de estaciones es un extra: si viene rota se quita, sin perder los precios
    const est = (l: any) => Array.isArray(l) && l.length > 0 && l.every((e) => Array.isArray(e) && e.length === 7 && e.slice(0, 4).every((t) => typeof t === 'string') && e.slice(4).every((n) => n === null || (typeof n === 'number' && n > 10 && n < 80)));
    if (x.baratas && !(typeof x.baratas.fecha === 'string' && est(x.baratas.a) && est(x.baratas.c))) { const { baratas, ...y } = x; return y; }
    return x;
  } catch { return null; }
}

/** Cuánto se movió el promedio de la capital desde esa fecha. Pone al día los informes que salen después. */
function movido(d: Datos, desde: string, c: Comb) {
  const base = Object.keys(d.capital).sort().filter((f) => f <= desde).at(-1);
  return base ? d.capital[ultima(d.capital)][c] - d.capital[base][c] : 0;
}

export type Punto = { f: string; v: number; est: boolean };
/** Promedios de autoservicio en orden. Los de la capital salen cada semana; los de cada departamento, días después y a veces nunca. Los huecos se llenan con la capital más la diferencia habitual con el departamento, y quedan marcados como estimados: así el error medio baja de Q1.28 a Q0.46 por galón. */
export function serie(d: Datos, dep: string, c: Comb): Punto[] {
  const cap = Object.keys(d.capital).sort().map((f) => ({ f, v: d.capital[f][c], est: false }));
  if (dep === 'Guatemala') return cap;
  const dia = (f: string) => Date.parse(f) / 864e5, base = (f: string) => cap.filter((x) => x.f <= f).at(-1) ?? cap[0];
  const inf = Object.keys(d.departamentos).sort().map((f) => ({ f, v: d.departamentos[f][dep].a[c], dif: d.departamentos[f][dep].a[c] - base(f).v }));
  const medio = inf.map((x) => x.dif).sort((a, b) => a - b)[inf.length >> 1], ok = inf.filter((x) => Math.abs(x.dif - medio) <= 2.5);
  if (!ok.length) return cap.map((x) => ({ ...x, est: true }));
  return cap.map((x) => {
    const justo = ok.find((o) => Math.abs(dia(o.f) - dia(x.f)) <= 2);
    if (justo) return { f: x.f, v: justo.v, est: false };
    const a = ok.filter((o) => o.f < x.f).at(-1), b = ok.find((o) => o.f > x.f), k = a && b ? (dia(x.f) - dia(a.f)) / (dia(b.f) - dia(a.f)) : 0;
    return { f: x.f, v: r2(x.v + (a ? a.dif + (b ? (b.dif - a.dif) * k : 0) : b!.dif)), est: true };
  });
}
export type Semana = { precio: number; cambio: number; mes: number; fecha: string; est: boolean };
/** Promedio más reciente en autoservicio y su cambio contra la semana anterior y contra cuatro semanas antes. Menos de 5 centavos no se nota al pagar: cuenta como igual. */
export function semana(d: Datos, dep: string, c: Comb): Semana {
  const l = serie(d, dep, c), u = l.at(-1)!, cambio = r2(u.v - (l.at(-2) ?? u).v);
  const hace = Date.parse(u.f) - 28 * 864e5, m = l.filter((x) => Math.abs(Date.parse(x.f) - hace) <= 4 * 864e5).at(-1), mes = m ? r2(u.v - m.v) : 0;
  return { precio: u.v, cambio: Math.abs(cambio) < 0.05 ? 0 : cambio, mes: Math.abs(mes) < 0.05 ? 0 : mes, fecha: u.f, est: u.est };
}

/** Una carga de combustible anotada por la persona. `justo` es la referencia de ese día, para saber si pagó de más. */
export type Carga = { id: number; f: string; comb: Comb; mun: string; precio: number; gal: number; justo: number };
export const pagado = (x: Carga) => r2(x.precio * x.gal);
/** Lo gastado en el mes de `hoy` (AAAA-MM-DD) y cuánto fue contra la referencia. */
export function resumen(l: Carga[], hoy: string) {
  const m = l.filter((x) => x.f.slice(0, 7) === hoy.slice(0, 7));
  return { n: m.length, total: r2(m.reduce((a, x) => a + pagado(x), 0)), gal: r2(m.reduce((a, x) => a + x.gal, 0)), dif: r2(m.reduce((a, x) => a + (x.precio - x.justo) * x.gal, 0)) };
}
/** Fecha de hoy en Guatemala. */
export const hoyEs = (ahora: number) => new Date(ahora - 6 * 36e5).toISOString().slice(0, 10);

/** Qué cifra mostrar para el tanque de la persona: la de la semana, o la del mes si la semana casi no se nota (menos de Q5) y el mes dice más. En una moto pasa seguido. */
export function noticia(w: Semana, tanque: number): { de: 'semana' | 'mes' | 'nada'; monto: number } {
  const sem = w.cambio * tanque, mes = w.mes * tanque;
  if (Math.abs(sem) < 5 && Math.abs(mes) > Math.abs(sem)) return { de: 'mes', monto: mes };
  return sem ? { de: 'semana', monto: sem } : { de: 'nada', monto: 0 };
}

export type Nivel = 'bueno' | 'normal' | 'algo' | 'caro';
export type Veredicto = { nivel: Nivel; justo: number; promedio: number; dif: number; estimado: boolean; fecha: string };
/** Compara un precio con la referencia oficial del municipio y con el promedio que se cobra en el departamento. */
export function veredicto(d: Datos, l: Lugar, c: Comb, s: Servicio, precio: number): Veredicto {
  const m = d.referencia.municipios[l.dep].find((x) => x[0] === l.mun) ?? d.referencia.municipios[l.dep][0];
  const mov = movido(d, d.referencia.fecha, c);
  const justo = r2((m[c + 1] as number) + mov + (s === 'c' ? EXTRA_COMPLETO : 0));
  const f = ultima(d.departamentos), x = d.departamentos[f][l.dep];
  const promedio = r2((s === 'c' ? x.c?.[c] ?? x.a[c] + EXTRA_COMPLETO : x.a[c]) + movido(d, f, c));
  const techo = Math.max(justo, promedio);
  const nivel: Nivel = precio <= justo + 0.1 ? 'bueno' : precio <= techo + 0.2 ? 'normal' : precio <= techo + 1 ? 'algo' : 'caro';
  return { nivel, justo, promedio, dif: r2(precio - justo), estimado: ultima(d.capital) > d.referencia.fecha, fecha: d.referencia.fecha };
}
const alto = (n: Nivel) => n === 'algo' || n === 'caro';
/** Si con el otro servicio la conclusión cambia de cara a no caro (o al revés), devuelve ese otro nivel para preguntar. */
export function conOtroServicio(d: Datos, l: Lugar, c: Comb, s: Servicio, precio: number): Nivel | null {
  const n = veredicto(d, l, c, s === 'a' ? 'c' : 'a', precio).nivel;
  return alto(n) !== alto(veredicto(d, l, c, s, precio).nivel) ? n : null;
}
/** ¿Se escribió mal? Más de 35 % lejos del precio esperado. */
export const raro = (v: Veredicto, precio: number) => Math.abs(precio / v.justo - 1) > 0.35;

export const q = (n: number) => `Q${Math.abs(n).toFixed(2)}`;
/** Monto de un año llenando una vez por semana, redondeado: es una idea del tamaño, no una cuenta exacta. */
export const anual = (porTanque: number) => `Q${(Math.round((Math.abs(porTanque) * 52) / 10) * 10).toLocaleString('en-US')}`;
const MES = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
export function fecha(f: string, i: Idioma, conAno = false) {
  const [a, m, d] = f.split('-').map(Number);
  return i === 'ko' ? `${conAno ? `${a}년 ` : ''}${m}월 ${d}일` : i === 'en' ? `${MES.en[m - 1]} ${d}${conAno ? `, ${a}` : ''}` : `${d} ${MES.es[m - 1]}${conAno ? ` ${a}` : ''}`;
}
/** Días entre la fecha del dato y hoy en Guatemala. */
export const dias = (f: string, ahora: number) => Math.floor((ahora - 6 * 36e5 - Date.parse(f + 'T00:00:00Z')) / 864e5);
/** El Ministerio publica los lunes por la tarde: con 7 días o más, el precio de la calle ya pudo cambiar. Con 14, el cambio semanal dejó de ser noticia. */
export type Frescura = 'nuevo' | 'espera' | 'viejo';
export function frescura(d: Datos, ahora: number): { estado: Frescura; dias: number; ley: boolean } {
  const u = ultima(d.capital), n = dias(u, ahora), ley = !!d.cambia && u < d.cambia && dias(d.cambia, ahora) >= 0;
  return { estado: ley || n >= 14 ? 'viejo' : n < 7 ? 'nuevo' : 'espera', dias: n, ley };
}
/** Si la última semana se movió Q1 o más, es el doble de probable que cambie otra vez antes del próximo informe (historial 2022-2026). */
export function movida(d: Datos, c: Comb) {
  const f = Object.keys(d.capital).sort();
  return Math.abs(d.capital[f.at(-1)!][c] - d.capital[f.at(-2)!][c]) >= 1;
}
export const sinTilde = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Nombres que la gente usa y que no aparecen en la lista oficial. */
const APODOS: Record<string, string> = {
  'Quetzaltenango/Quetzaltenango': 'xela xelaju', 'Huehuetenango/Huehuetenango': 'huehue', 'Retalhuleu/Retalhuleu': 'reu', 'Escuintla/San José': 'puerto san jose',
  'Quiché/Santo Tomás Chichicastenango': 'chichi', 'Guatemala/Guatemala': 'ciudad capital zona', 'Petén/Flores': 'santa elena', 'Suchitepéquez/Mazatenango': 'mazate', 'Escuintla/Santa Lucía Cotzumalguapa': 'santa lucia cotz',
};
/** Municipios que coinciden con lo escrito, con o sin tildes; primero los que empiezan igual. */
export function buscar(d: Datos, texto: string): Lugar[] {
  const k = sinTilde(texto.trim());
  const todos = Object.entries(d.referencia.municipios).flatMap(([dep, ms]) => ms.map((m) => ({ dep, mun: m[0] })));
  const puntos = (x: Lugar) => (sinTilde(x.mun).startsWith(k) ? 0 : (APODOS[`${x.dep}/${x.mun}`] ?? '').includes(k) ? 1 : sinTilde(`${x.mun} ${x.dep}`).includes(k) ? 2 : 3);
  return todos.map((x) => ({ x, n: k ? puntos(x) : 0 })).filter((y) => y.n < 3).sort((a, b) => a.n - b.n).map((y) => y.x);
}

type TextoAviso = { comb: string[]; avisoT: (c: string, x: string, s: boolean) => string; avisoC: (n: number, x: string, s: boolean, l: string, p: string) => string };
/** Qué avisar cuando llega un informe más nuevo que el último avisado. Si el precio no se movió, solo devuelve la fecha para no volver a revisarlo. */
export function avisoDe(d: Datos, p: Lugar & { comb: Comb; tanque: number }, avisado: string, t: TextoAviso): { fecha: string; titulo?: string; cuerpo?: string } | null {
  const w = semana(d, p.dep, p.comb);
  if (w.fecha <= avisado) return null;
  if (!w.cambio) return { fecha: w.fecha };
  const sube = w.cambio > 0;
  return { fecha: w.fecha, titulo: t.avisoT(t.comb[p.comb], q(w.cambio), sube), cuerpo: t.avisoC(p.tanque, q(w.cambio * p.tanque), sube, p.dep, q(w.precio)) };
}

export type Rumbo = 'sube' | 'igual' | 'baja';
export const rumbo = (n: number): Rumbo => (Math.abs(n) < 0.05 ? 'igual' : n > 0 ? 'sube' : 'baja');
/** Qué pasó la semana siguiente, desde 2022, cuando el promedio de la capital se movió Q0.30 o más: [subió, siguió igual, bajó], por combustible y según hubiera subido o bajado. Sale de tests/historial.json. */
const DESPUES: Record<Comb, { sube: [number, number, number]; baja: [number, number, number] }> = { 0: { sube: [39, 15, 18], baja: [15, 9, 55] }, 1: { sube: [43, 14, 18], baja: [17, 8, 54] }, 2: { sube: [42, 16, 17], baja: [15, 9, 65] } };
/** Hacia dónde suele ir la próxima semana y en cuántas de cada diez veces. Con un cambio chico el historial no dice nada útil y devuelve null. */
export function suele(d: Datos, c: Comb): { va: Rumbo; de10: number; veces: number; vino: 'sube' | 'baja' } | null {
  const f = Object.keys(d.capital).sort(), x = d.capital[f.at(-1)!][c] - d.capital[f.at(-2)!][c];
  if (Math.abs(x) < 0.295) return null;
  const vino = x > 0 ? 'sube' : 'baja', t = DESPUES[c][vino], veces = t[0] + t[1] + t[2], n = vino === 'sube' ? t[0] : t[2];
  return { va: vino, de10: Math.round((n / veces) * 10), veces, vino };
}
/** Una apuesta sin dinero sobre el próximo informe de la capital. `app` es lo que decía el historial ese día. */
export type Adivina = { base: string; comb: Comb; va: Rumbo; app: Rumbo | null; fue?: Rumbo; cambio?: number; vista?: boolean };
/** Resuelve las que ya tienen informe nuevo. Devuelve la misma lista si no hay nada que resolver. */
export function resolver(l: Adivina[], d: Datos): Adivina[] {
  const f = Object.keys(d.capital).sort();
  let cambia = false;
  const n = l.map((x) => {
    const sig = x.fue || !d.capital[x.base] ? undefined : f.find((y) => Date.parse(y) - Date.parse(x.base) >= 4 * 864e5);
    if (!sig) return x;
    cambia = true;
    const cambio = r2(d.capital[sig][x.comb] - d.capital[x.base][x.comb]);
    return { ...x, fue: rumbo(cambio), cambio };
  });
  return cambia ? n : l;
}
/** Aciertos de la persona y del historial, y cuántas lleva seguidas. La lista va de la más nueva a la más vieja. */
export function marcador(l: Adivina[]) {
  const h = l.filter((x) => x.fue), falla = h.findIndex((x) => x.va !== x.fue), a = h.filter((x) => x.app);
  return { total: h.length, bien: h.filter((x) => x.va === x.fue).length, seguidas: falla < 0 ? h.length : falla, app: a.filter((x) => x.app === x.fue).length, appTotal: a.length };
}
/** Lo gastado en cada uno de los últimos seis meses, del más viejo al actual. */
export function porMes(l: Carga[], hoy: string): { mes: number; total: number }[] {
  const [a, m] = hoy.split('-').map(Number);
  return Array.from({ length: 6 }, (_, i) => { const f = new Date(Date.UTC(a, m - 6 + i, 1)).toISOString().slice(0, 7); return { mes: Number(f.slice(5)), total: r2(l.filter((x) => x.f.startsWith(f)).reduce((s, x) => s + pagado(x), 0)) }; });
}
export const nombreMes = (m: number, i: Idioma) => (i === 'ko' ? `${m}월` : MES[i][m - 1]);
