export type Idioma = 'es' | 'en' | 'ko';
export type Trio = [number, number, number];
export type Servicio = 'a' | 'c';
/** Índice en cada trío: 0 súper, 1 regular, 2 diésel. */
export type Comb = 0 | 1 | 2;
/** El más barato y el más caro que encontró el Ministerio, por combustible. */
type Rangos = ([number, number] | null)[];
/** `c` y los rangos (`ra` autoservicio, `rc` servicio completo) solo vienen en el informe más reciente. */
type DatosDepto = { a: Trio; c?: (number | null)[]; ra?: Rangos; rc?: Rangos };
/** Rumbos de la capital, con las calles que la gente usa para ubicarse. */
export const RUMBOS = ['centro', 'zona10', 'atlantico', 'roosevelt', 'sancristobal', 'batres', 'petapa', 'villanueva', 'salvador'] as const;
export type Rumbo = (typeof RUMBOS)[number];
/** [marca, nombre, dirección, municipio, súper, regular, diésel, rumbo, longitud, latitud]. La posición es aproximada y puede faltar. */
export type Estacion = [string, string, string, string, number | null, number | null, number | null, string, number | null, number | null];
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
    const est = (l: any) => Array.isArray(l) && l.length > 0 && l.every((e) => Array.isArray(e) && e.length === 10 && [...e.slice(0, 4), e[7]].every((t) => typeof t === 'string') && e.slice(4, 7).every((n) => n === null || (typeof n === 'number' && n > 10 && n < 80)) && e.slice(8).every((n) => n === null || typeof n === 'number'));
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

/** Un precio anotado por la persona. `justo` es lo usual de ese día, para saber si era caro (0 si no había dato vigente); `gal` es 0 cuando solo vio el precio, sin echar; `est` va vacío si la guardó sin decir cuál. */
export type Carga = { id: number; f: string; comb: Comb; mun: string; dep?: string; precio: number; gal: number; justo: number; est?: string; serv?: Servicio;
  /** La persona no vio el precio y usó lo usual: sirve para el gasto, no para comparar gasolineras. */ supuesto?: boolean; /** El precio se trajo de otra nota de esa gasolinera; si cambia el lugar, el día o el combustible, ya no vale. */ traido?: boolean; /** Lo que quiera recordar: el vale, quién echó. */ nota?: string };
export const pagado = (x: Carga) => r2(x.precio * x.gal);
/** Los galones y las diferencias se suman ya redondeados, para que cuadren con los que se ven en cada nota. Lo gastado en el mes de `hoy` (AAAA-MM-DD) y cuánto fue contra la referencia. */
export function resumen(l: Carga[], hoy: string) {
  const m = l.filter((x) => x.gal > 0 && x.f.slice(0, 7) === hoy.slice(0, 7));
  return { n: m.length, total: r2(m.reduce((a, x) => a + pagado(x), 0)), gal: r2(m.reduce((a, x) => a + r2(x.gal), 0)), dif: r2(m.reduce((a, x) => a + (x.justo && !x.supuesto ? r2(porGal(x.precio - x.justo, x.gal)) : 0), 0)), comparadas: m.filter((x) => x.justo && !x.supuesto).length };
}
/** Lee 45.50, 45,50, 1,000, 1,234.50 y 1.234,50. Con tres cifras después del signo son miles; con una o dos, centavos; con más, es un dedazo. Lo que no es número cuenta como cero, y lo negativo también. */
export function numero(x: string): number {
  if (x.includes('-')) return 0;
  const y = x.replace(/[^\d.,]/g, ''), i = Math.max(y.lastIndexOf('.'), y.lastIndexOf(',')), solo = (z: string) => z.replace(/[.,]/g, '');
  if (i < 0) return Number(y);
  const antes = y.slice(0, i), cola = y.slice(i + 1);
  if (cola.length > 3) return 0;
  const mixto = /[.,]/.test(antes) && !antes.includes(y[i]);
  return Number(!mixto && (antes.includes(y[i]) || (cola.length === 3 && Number(antes) > 0)) ? solo(y) : `${solo(antes) || 0}.${cola || 0}`);
}
/** El municipio; con su departamento cuando hay otro que se llama igual, como San José. */
/** La misma fecha n meses antes o después; el 31 pasa al último día si el mes es más corto. */
export const otroMes = (f: string, n: number) => { const [a, m, dd] = f.split('-').map(Number), fin = new Date(Date.UTC(a, m + n, 0)).getUTCDate(); return new Date(Date.UTC(a, m - 1 + n, Math.min(dd, fin))).toISOString().slice(0, 10); };
/** Con `ciudad`, la capital lleva su nombre completo: «Guatemala» solo se leía como todo el país. */
export const nombreDe = (d: Datos, l: Lugar, ciudad?: string) => (ciudad && l.dep === 'Guatemala' && l.mun === 'Guatemala' ? ciudad : Object.values(d.referencia.municipios).filter((x) => x.some((m) => m[0] === l.mun)).length > 1 ? `${l.mun}, ${l.dep}` : l.mun);
/** Dinero con separador de miles. */
export const plata = (n: number) => `Q${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Contra lo usual: más barato, igual o más caro. El mismo criterio en todas las pantallas. */
export const contra = (dif: number) => (r2(dif) < -0.05 ? -1 : r2(dif) > 0.2 ? 1 : 0);
/** Primero lo que ubica: municipio si no es la capital, zona, y después la calle. */
export const direccion = (e: Estacion) => { const z = /,?\s*Zona (\d+)/i.exec(e[2]); return [e[3] === 'Guatemala' ? '' : e[3], z ? `zona ${z[1]}` : '', (z ? e[2].replace(z[0], '') : e[2]).replace(/^[\s,]+|[\s,]+$/g, '').replace(/\s*,\s*,/g, ',')].filter(Boolean).join(', ').replace(/^z/, 'Z'); };
/** De la más nueva a la más vieja. */
export const porFecha = (a: Carga, b: Carga) => b.f.localeCompare(a.f) || b.id - a.id;
/** Si una nota es de este departamento. Las viejas no guardaban cuál era. */
export const esDe = (d: Datos, dep: string, x: Carga) => (x.dep ? x.dep === dep : !!d.referencia.municipios[dep]?.some((m) => m[0] === x.mun));
/** Lo usual para el combustible y el servicio corregidos en una nota, el día en que se anotó. */
export const usualDe = (d: Datos, l: Lugar, x: Carga) => (x.justo ? usualAl(d, { ...x, f: ultima(d.capital), justo: veredicto(d, l, x.comb, x.serv ?? 'a', x.precio).techo }, x.f) : 0);
/** Lo usual de una nota al cambiarle el día: se mueve lo mismo que se movió el promedio de la capital entre las dos fechas. */
export function usualAl(d: Datos, x: Carga, f: string): number {
  const fs = Object.keys(d.capital).sort(), de = (y: string) => d.capital[fs.filter((z) => z <= y).at(-1) ?? fs[0]][x.comb];
  return x.justo ? r2(x.justo + de(f) - de(x.f)) : 0;
}
/** Las gasolineras que anotó la persona en este departamento, de la más barata a la más cara. Las de más de dos semanas antes que la última, o de antes de que se movieran los precios, van al final y no compiten: su precio ya no dice cuál conviene. */
export function mias(d: Datos, dep: string, l: Carga[], c: Comb, s: Servicio): { id: number; est: string; mun?: string; precio: number; f: string; dif: number; vieja: boolean }[] {
  const r = new Map<string, { id: number; est: string; mun?: string; precio: number; f: string; dif: number }>();
  for (const x of [...l].sort(porFecha)) if (x.est !== undefined && !x.supuesto && esDe(d, dep, x) && x.justo && x.comb === c && (x.serv ?? s) === s && !r.has(sinTilde(x.est))) r.set(sinTilde(x.est), { id: x.id, est: x.est, mun: x.mun, precio: x.precio, f: x.f, dif: r2(x.precio - x.justo) });
  const l2 = [...r.values()], u = l2.map((x) => x.f).sort().at(-1)!, fs = Object.keys(d.capital).sort(), semanal = (f: string) => d.capital[fs.filter((z) => z <= f).at(-1) ?? fs[0]][c];
  return l2.map((x) => ({ ...x, vieja: Date.parse(u) - Date.parse(x.f) > 14 * 864e5 || Math.abs(semanal(u) - semanal(x.f)) > 0.1 })).sort((a, b) => Number(a.vieja) - Number(b.vieja) || a.precio - b.precio);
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
/** `techo` es lo que se cobra en la zona: lo mayor entre la referencia y el promedio. `limite` es hasta dónde sigue siendo normal, y no se aleja del precio más alto que halló el informe en el departamento; pasado `caro`, está caro. `dif` va contra el techo. */
export type Veredicto = { nivel: Nivel; justo: number; promedio: number; techo: number; limite: number; caro: number; dif: number; estimado: boolean; /** Lo usual salió del promedio del departamento, no de un dato del municipio. */ deTodos: boolean; fecha: string };
/** Compara un precio con la referencia oficial del municipio y con el promedio que se cobra en el departamento. */
export function veredicto(d: Datos, l: Lugar, c: Comb, s: Servicio, precio: number): Veredicto {
  const m = d.referencia.municipios[l.dep].find((x) => x[0] === l.mun) ?? d.referencia.municipios[l.dep][0];
  const mov = movido(d, d.referencia.fecha, c);
  const justo = r2((m[c + 1] as number) + mov + (s === 'c' ? EXTRA_COMPLETO : 0));
  const f = ultima(d.departamentos), x = d.departamentos[f][l.dep];
  const promedio = r2((s === 'c' ? x.c?.[c] ?? x.a[c] + EXTRA_COMPLETO : x.a[c]) + movido(d, f, c));
  const techo = Math.max(justo, promedio), tope = (s === 'c' ? x.rc : x.ra)?.[c]?.[1], limite = tope ? Math.min(r2(techo + 0.2), Math.max(r2(techo + 0.1), r2(tope + movido(d, f, c)))) : r2(techo + 0.2), caro = r2(techo + 1);
  // En la capital el promedio de autoservicio sale tal cual del informe semanal: no es un estimado
  const nivel: Nivel = precio <= justo + 0.1 && contra(precio - techo) < 0 ? 'bueno' : precio <= limite ? 'normal' : precio <= caro ? 'algo' : 'caro';
  return { nivel, justo, promedio, techo, deTodos: techo === promedio, limite, caro, dif: r2(precio - techo), estimado: ultima(d.capital) > (techo !== promedio ? d.referencia.fecha : s === 'a' && l.dep === 'Guatemala' && promedio === d.capital[ultima(d.capital)][c] ? ultima(d.capital) : f), fecha: ultima(d.capital) };
}
/** ¿Se escribió mal? Más de 35 % lejos del precio esperado. */
export const raro = (v: Veredicto, precio: number) => Math.abs(precio / v.justo - 1) > 0.35;
/** ¿Demasiado barato para ese combustible? En los informes de 2026 ninguna gasolinera estuvo Q5 abajo del promedio de su departamento: casi siempre quedó marcado otro combustible o se fue un dedo. */
export const muyBajo = (v: Veredicto) => v.dif < -5;

/** La diferencia por esos galones, con los centavos ya redondeados: la misma cuenta en todas las pantallas. */
export const porGal = (dif: number, gal: number) => (Math.round(dif * 100) * gal) / 100;
export const q = (n: number) => plata(Math.abs(n));
const MES = { es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
/** Los espacios son duros: una fecha no se parte en dos renglones. */
export function fecha(f: string, i: Idioma, conAno = false) {
  const [a, m, d] = f.split('-').map(Number);
  return (i === 'ko' ? `${conAno ? `${a}년 ` : ''}${m}월 ${d}일` : i === 'en' ? `${MES.en[m - 1]} ${d}${conAno ? `, ${a}` : ''}` : `${d} ${MES.es[m - 1]}${conAno ? ` ${a}` : ''}`).replace(/ /g, '\u00a0');
}
/** Días entre la fecha del dato y hoy en Guatemala. */
export const dias = (f: string, ahora: number) => Math.floor((ahora - 6 * 36e5 - Date.parse(f + 'T00:00:00Z')) / 864e5);
/** El Ministerio publica los lunes por la tarde: con 7 días o más ya debería haber otro informe. Con el de una semana antes, el límite queda más de Q1 arriba en uno de cada cinco casos (historial 2025-2026) y diría que está bien un precio caro. Por eso desde `VENCE` días la app deja de opinar; los dos o tres de margen son lo que a veces se atrasa el informe. */
export const VENCE = 10;
export type Frescura = 'nuevo' | 'espera' | 'viejo';
export function frescura(d: Datos, ahora: number): { estado: Frescura; dias: number; ley: boolean } {
  const u = ultima(d.capital), n = dias(u, ahora), ley = !!d.cambia && u < d.cambia && dias(d.cambia, ahora) >= 0;
  return { estado: ley || n >= VENCE ? 'viejo' : n < 7 ? 'nuevo' : 'espera', dias: n, ley };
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
  'Quiché/Santo Tomás Chichicastenango': 'chichi', 'Guatemala/Guatemala': 'ciudad de guatemala city capital zona 과테말라시티 과테말라 시티 수도', 'Petén/Flores': 'santa elena', 'Suchitepéquez/Mazatenango': 'mazate', 'Escuintla/Santa Lucía Cotzumalguapa': 'santa lucia cotz',
};
/** Sin tildes, espacios ni letras dobles: «puerto barios» y «villanueva» también encuentran. */
const llana = (s: string) => sinTilde(s).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
/** ¿`a` es `b` con una sola letra de más, de menos o cambiada? */
const casi = (a: string, b: string) => { let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j <= 1; };
/** Municipios que coinciden con lo escrito, con o sin tildes; primero los que empiezan igual. Si ninguno coincide, los parecidos. */
export function buscar(d: Datos, texto: string): Lugar[] {
  const k = sinTilde(texto.trim());
  const todos = Object.entries(d.referencia.municipios).flatMap(([dep, ms]) => ms.map((m) => ({ dep, mun: m[0] })));
  const puntos = (x: Lugar) => (sinTilde(x.mun).startsWith(k) ? 0 : sinTilde(APODOS[`${x.dep}/${x.mun}`] ?? '').includes(k) ? 1 : sinTilde(x.dep) === k ? 0.5 : sinTilde(`${x.mun} ${x.dep}`).includes(k) ? 2 : 3);
  const bien = todos.map((x) => ({ x, n: k ? puntos(x) : 0 })).filter((y) => y.n < 3).sort((a, b) => a.n - b.n).map((y) => y.x), l = llana(k);
  if (bien.length || l.length < 4) return bien;
  const parecidos = todos.filter((x) => llana(x.mun).includes(l));
  return parecidos.length ? parecidos : todos.filter((x) => casi(llana(x.mun), l) || casi(llana(x.mun).slice(0, l.length), l));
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

/** Las estaciones más baratas de la capital que venden ese combustible, de menor a mayor precio. Con una lista vencida no hay ninguna, salvo que se pida con otro `plazo` para nombrarlas sin precio. */
export function estaciones(d: Datos, c: Comb, s: Servicio, ahora: number, plazo = VENCE): Estacion[] {
  if (!d.baratas || dias(d.baratas.fecha, ahora) >= plazo) return [];
  return d.baratas[s].filter((e) => e[4 + c] !== null).sort((a, b) => precioDe(a, c) - precioDe(b, c));
}
export const precioDe = (e: Estacion, c: Comb) => e[4 + c] as number;
/** El precio más bajo de cada rumbo que tiene alguna estación en la lista. */
export const porRumbo = (l: Estacion[], c: Comb) => RUMBOS.flatMap((r) => { const v = l.filter((e) => e[7] === r).map((e) => precioDe(e, c)); return v.length ? [{ r, v: Math.min(...v), n: v.length }] : []; });
/** Las de la lista de servicio completo que cobran igual que lo usual en autoservicio. */
export const atiendenIgual = (d: Datos, l: Lugar, c: Comb, ahora: number) => { const a = veredicto(d, l, c, 'a', 30).techo; return estaciones(d, c, 'c', ahora).filter((e) => precioDe(e, c) <= a + 0.05); };
export type Aqui = { lon: number; lat: number };
/** Kilómetros por calle, aproximados: la línea recta más un 30 %. */
const trecho = (a: Aqui, lon: number, lat: number) => Math.max(0.1, Math.hypot((lon - a.lon) * 111.3 * Math.cos((a.lat * Math.PI) / 180), (lat - a.lat) * 110.6) * 1.3);
export const km = (yo: Aqui, e: Estacion) => (e[8] === null || e[9] === null ? null : trecho(yo, e[8], e[9]));
/** [departamento, cabecera, longitud, latitud], para saber cuál le queda más cerca a quien está fuera de la capital. */
const CABECERAS: [string, string, number, number][] = [['Alta Verapaz', 'Cobán', -90.371, 15.47], ['Baja Verapaz', 'Salamá', -90.318, 15.103], ['Chimaltenango', 'Chimaltenango', -90.819, 14.661], ['Chiquimula', 'Chiquimula', -89.545, 14.8], ['El Progreso', 'Guastatoya', -90.069, 14.854], ['Escuintla', 'Escuintla', -90.785, 14.305], ['Guatemala', 'Guatemala', -90.513, 14.628], ['Huehuetenango', 'Huehuetenango', -91.471, 15.32], ['Izabal', 'Puerto Barrios', -88.595, 15.728], ['Jalapa', 'Jalapa', -89.989, 14.634], ['Jutiapa', 'Jutiapa', -89.896, 14.291], ['Petén', 'Flores', -89.893, 16.93], ['Quetzaltenango', 'Quetzaltenango', -91.518, 14.845], ['Quiché', 'Santa Cruz del Quiché', -91.149, 15.03], ['Retalhuleu', 'Retalhuleu', -91.677, 14.536], ['Sacatepéquez', 'Antigua Guatemala', -90.734, 14.557], ['San Marcos', 'San Marcos', -91.795, 14.965], ['Santa Rosa', 'Cuilapa', -90.299, 14.278], ['Sololá', 'Sololá', -91.183, 14.772], ['Suchitepéquez', 'Mazatenango', -91.503, 14.534], ['Totonicapán', 'Totonicapán', -91.361, 14.911], ['Zacapa', 'Zacapa', -89.53, 14.972]];
export const cabeceraCerca = (yo: Aqui): Lugar => { const [dep, mun] = [...CABECERAS].sort((a, b) => trecho(yo, a[2], a[3]) - trecho(yo, b[2], b[3]))[0]; return { dep, mun }; };
/** Lo que queda del ahorro después de pagar la gasolina de ir y volver. Primero la que más conviene; si a ninguna vale la pena desviarse, la más cercana. */
export function convienen(l: Estacion[], c: Comb, yo: Aqui, usual: number, tanque: number, rinde: number, minimo: number) {
  const r = l.map((e) => { const k = km(yo, e); return { e, km: k, neto: k === null ? null : r2((usual - precioDe(e, c)) * tanque - ((2 * k) / rinde) * usual) }; }), vale = r.some((x) => x.neto !== null && x.neto >= minimo);
  return { vale, orden: r.sort((a, b) => (vale ? (b.neto ?? -1e9) - (a.neto ?? -1e9) : (a.km ?? 1e9) - (b.km ?? 1e9))) };
}
/** El más barato, el promedio y el más caro del departamento en el último informe, más lo que se movió la capital desde entonces, igual que el límite. */
export function rango(d: Datos, dep: string, c: Comb, s: Servicio): { min: number; medio: number; max: number; fecha: string; estimado: boolean } | null {
  const f = ultima(d.departamentos), x = d.departamentos[f][dep], v = (s === 'c' ? x.rc : x.ra)?.[c], medio = (s === 'c' ? x.c : x.a)?.[c], m = r2(movido(d, f, c));
  return Array.isArray(v) && v.length === 2 && v.every((n) => n > 10 && n < 80) && medio ? { min: r2(v[0] + m), medio: r2(medio + m), max: r2(v[1] + m), fecha: ultima(d.capital), estimado: f < ultima(d.capital) } : null;
}

/** Departamentos con los que se comparte límite. */
const VECINOS: Record<string, string[]> = { 'Alta Verapaz': ['Baja Verapaz', 'Quiché', 'Petén', 'Izabal'], 'Baja Verapaz': ['Alta Verapaz', 'El Progreso', 'Guatemala'], Chimaltenango: ['Guatemala', 'Sacatepéquez', 'Sololá', 'Quiché', 'Escuintla'], Chiquimula: ['Zacapa', 'Jalapa', 'Jutiapa'], 'El Progreso': ['Guatemala', 'Zacapa', 'Baja Verapaz', 'Jalapa'], Escuintla: ['Guatemala', 'Santa Rosa', 'Suchitepéquez', 'Sacatepéquez'], Guatemala: ['Sacatepéquez', 'Chimaltenango', 'Escuintla', 'Santa Rosa', 'El Progreso', 'Baja Verapaz', 'Jalapa'], Huehuetenango: ['Quetzaltenango', 'Totonicapán', 'San Marcos', 'Quiché'], Izabal: ['Zacapa', 'Petén', 'Alta Verapaz'], Jalapa: ['El Progreso', 'Jutiapa', 'Chiquimula', 'Santa Rosa', 'Guatemala'], Jutiapa: ['Santa Rosa', 'Jalapa', 'Chiquimula'], Petén: ['Izabal', 'Alta Verapaz'], Quetzaltenango: ['Totonicapán', 'San Marcos', 'Retalhuleu', 'Sololá', 'Huehuetenango'], Quiché: ['Totonicapán', 'Chimaltenango', 'Alta Verapaz', 'Huehuetenango', 'Sololá'], Retalhuleu: ['Quetzaltenango', 'Suchitepéquez', 'San Marcos'], Sacatepéquez: ['Guatemala', 'Chimaltenango', 'Escuintla'], 'San Marcos': ['Quetzaltenango', 'Huehuetenango', 'Retalhuleu'], 'Santa Rosa': ['Guatemala', 'Jutiapa', 'Escuintla', 'Jalapa'], Sololá: ['Totonicapán', 'Quetzaltenango', 'Chimaltenango', 'Suchitepéquez', 'Quiché'], Suchitepéquez: ['Retalhuleu', 'Escuintla', 'Sololá', 'Quetzaltenango'], Totonicapán: ['Quetzaltenango', 'Quiché', 'Sololá', 'Huehuetenango'], Zacapa: ['Chiquimula', 'El Progreso', 'Izabal'] };
/** Desde cuánto por galón vale la diferencia entre dos departamentos, y hasta qué edad del informe. En los informes de 2026, una diferencia de Q0.30 o más seguía del mismo lado 3 de cada 4 veces en los 16 días siguientes; después baja. */
const SE_NOTA_VECINO = 0.3, VECINO_VENCE = 16;
/** Para quien va a salir del departamento: en cuáles vecinos el promedio es más bajo (`dif` negativa) o más alto que aquí, de la mayor ventaja a la menor. La capital sale siempre que convenga, porque casi todos pasan por ahí. Con `todos`, el país entero y también donde da casi igual. La lista de la capital se compara con `usual`, lo que la persona ve como usual en su lugar. */
export function vecinos(d: Datos, dep: string, c: Comb, s: Servicio, ahora: number, todos = false, usual?: number): { fecha: string; lista: { dep: string; dif: number; precio: number; enLista?: boolean }[] } {
  const f = ultima(d.departamentos), mov = movido(d, f, c), de = (x: string) => (s === 'c' ? d.departamentos[f][x]?.c : d.departamentos[f][x]?.a)?.[c], aqui = de(dep);
  return { fecha: ultima(d.capital), lista: aqui && dias(f, ahora) <= VECINO_VENCE ? (todos ? Object.keys(VECINOS).filter((x) => x !== dep) : [...new Set([...VECINOS[dep], ...(dep === 'Guatemala' ? [] : ['Guatemala'])])]).flatMap((x) => {
    const v = de(x), dif = v ? r2(v - aqui) : 0, mejor = x === 'Guatemala' ? estaciones(d, c, s, ahora)[0] : undefined, enLista = mejor ? r2(precioDe(mejor, c) - (usual ?? aqui + mov)) : 0;
    // En la capital hay nombres: vale más el precio de la lista que el promedio
    if (mejor && enLista <= -SE_NOTA_VECINO) return [{ dep: x, dif: enLista, precio: precioDe(mejor, c), enLista: true }];
    return v && (todos || (VECINOS[dep].includes(x) && Math.abs(dif) >= SE_NOTA_VECINO)) ? [{ dep: x, dif, precio: r2(v + mov) }] : [];
  }).sort((a, b) => a.dif - b.dif) : [] };
}

/** Qué pasó la semana siguiente, desde 2022, cuando el promedio de la capital se movió Q0.30 o más: [subió, siguió igual, bajó], por combustible y según hubiera subido o bajado. Sale de tests/historial.json. */
const DESPUES: Record<Comb, { sube: [number, number, number]; baja: [number, number, number] }> = { 0: { sube: [39, 15, 18], baja: [15, 9, 55] }, 1: { sube: [43, 14, 18], baja: [17, 8, 54] }, 2: { sube: [42, 16, 17], baja: [15, 9, 65] } };
/** Hacia dónde suele ir la próxima semana y en cuántas de cada diez veces. Con un cambio chico el historial no dice nada útil y devuelve null. */
export function suele(d: Datos, c: Comb): { va: 'sube' | 'baja'; de10: number; veces: number; vino: 'sube' | 'baja' } | null {
  const f = Object.keys(d.capital).sort(), x = d.capital[f.at(-1)!][c] - d.capital[f.at(-2)!][c];
  if (Math.abs(x) < 0.295) return null;
  const vino = x > 0 ? 'sube' : 'baja', t = DESPUES[c][vino], veces = t[0] + t[1] + t[2], n = vino === 'sube' ? t[0] : t[2];
  return { va: vino, de10: Math.round((n / veces) * 10), veces, vino };
}
/** Lo gastado en cada uno de los últimos seis meses, del más viejo al actual. */
export function porMes(l: Carga[], hoy: string): { f: string; mes: number; total: number }[] {
  const [a, m] = hoy.split('-').map(Number);
  return Array.from({ length: 6 }, (_, i) => { const f = new Date(Date.UTC(a, m - 6 + i, 1)).toISOString().slice(0, 7); return { f, mes: Number(f.slice(5)), total: r2(l.filter((x) => x.f.startsWith(f)).reduce((s, x) => s + pagado(x), 0)) }; });
}
export const nombreMes = (m: number, i: Idioma) => (i === 'ko' ? `${m}월` : MES[i][m - 1]);
