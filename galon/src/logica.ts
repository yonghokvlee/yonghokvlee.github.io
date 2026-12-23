export type Idioma = 'es' | 'en' | 'ko';
export type Trio = [number, number, number];
export type Servicio = 'a' | 'c';
/** Índice en cada trío: 0 súper, 1 regular, 2 diésel. */
export type Comb = 0 | 1 | 2;
type DatosDepto = { a: Trio; c: (number | null)[] };
export type Datos = {
  version: 1;
  actualizado: string;
  /** Día en que un cambio de ley mueve todos los precios de golpe, como el fin de la exención del impuesto (Decreto 31-2026). Se edita en precios.json sin subir otra versión. */
  cambia?: string;
  capital: Record<string, Trio>;
  departamentos: Record<string, Record<string, DatosDepto>>;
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
    return x;
  } catch { return null; }
}

/** Cuánto se movió el promedio de la capital desde esa fecha. Pone al día los informes que salen después. */
function movido(d: Datos, desde: string, c: Comb) {
  const base = Object.keys(d.capital).sort().filter((f) => f <= desde).at(-1);
  return base ? d.capital[ultima(d.capital)][c] - d.capital[base][c] : 0;
}

export type Semana = { precio: number; cambio: number; mes: number; fecha: string };
/** Promedios de autoservicio en orden: los de la capital para Guatemala, los del informe nacional para el resto. */
export const serie = (d: Datos, dep: string, c: Comb) => (dep === 'Guatemala'
  ? Object.keys(d.capital).sort().map((f) => ({ f, v: d.capital[f][c] }))
  : Object.keys(d.departamentos).sort().map((f) => ({ f, v: d.departamentos[f][dep].a[c] })));
/** Promedio más reciente en autoservicio y su cambio contra el informe anterior y contra cuatro semanas antes. Menos de 5 centavos no se nota al pagar: cuenta como igual. */
export function semana(d: Datos, dep: string, c: Comb): Semana {
  const l = serie(d, dep, c), u = l.at(-1)!, cambio = r2(u.v - (l.at(-2) ?? u).v);
  const hace = Date.parse(u.f) - 28 * 864e5, m = l.filter((x) => Math.abs(Date.parse(x.f) - hace) <= 4 * 864e5).at(-1), mes = m ? r2(u.v - m.v) : 0;
  return { precio: u.v, cambio: Math.abs(cambio) < 0.05 ? 0 : cambio, mes: Math.abs(mes) < 0.05 ? 0 : mes, fecha: u.f };
}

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
  const promedio = r2((s === 'c' ? x.c[c] ?? x.a[c] + EXTRA_COMPLETO : x.a[c]) + movido(d, f, c));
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
export function fecha(f: string, i: Idioma) {
  const [, m, d] = f.split('-').map(Number);
  return i === 'ko' ? `${m}월 ${d}일` : i === 'en' ? `${MES.en[m - 1]} ${d}` : `${d} ${MES.es[m - 1]}`;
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
