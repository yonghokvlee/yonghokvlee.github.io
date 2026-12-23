// Las cuentas del día. Sin pantalla ni teléfono, para poder probarlas solas.

// f: cuánto vale aproximadamente un quetzal en esa moneda. Solo sirve para proponer precios iniciales de la moto.
export const MONEDAS = {
  GTQ: { s: 'Q', f: 1 }, MXN: { s: '$', f: 2.4 }, USD: { s: '$', f: 0.13 }, HNL: { s: 'L', f: 3.4 },
  NIO: { s: 'C$', f: 4.8 }, CRC: { s: '₡', f: 65 }, DOP: { s: 'RD$', f: 8 }, COP: { s: '$', f: 520, p: 1 },
  PEN: { s: 'S/', f: 0.47 }, BOB: { s: 'Bs', f: 0.9 }, CLP: { s: '$', f: 120, p: 1 }, ARS: { s: '$', f: 190, p: 1 }, KRW: { s: '₩', f: 183 },
};
const PAIS = { GT: 'GTQ', MX: 'MXN', US: 'USD', SV: 'USD', EC: 'USD', PA: 'USD', HN: 'HNL', NI: 'NIO', CR: 'CRC', DO: 'DOP', CO: 'COP', PE: 'PEN', BO: 'BOB', CL: 'CLP', AR: 'ARS', KR: 'KRW' };
// Muchos teléfonos de Guatemala vienen en "español de Estados Unidos": la zona horaria dice mejor dónde está
const ZONA = { Guatemala: 'GT', Mexico_City: 'MX', Monterrey: 'MX', Merida: 'MX', Cancun: 'MX', Tijuana: 'MX', Hermosillo: 'MX', Chihuahua: 'MX', El_Salvador: 'SV', Tegucigalpa: 'HN', Managua: 'NI', Costa_Rica: 'CR', Panama: 'PA', Santo_Domingo: 'DO', Bogota: 'CO', Lima: 'PE', Guayaquil: 'EC', La_Paz: 'BO', Santiago: 'CL', Buenos_Aires: 'AR', Cordoba: 'AR', Seoul: 'KR', New_York: 'US', Chicago: 'US', Denver: 'US', Phoenix: 'US', Los_Angeles: 'US' };
export const monedaDe = (region, zona = '') => PAIS[ZONA[zona.split('/').at(-1)] || region] || 'GTQ';

const dosCifras = n => { const e = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.max(1, Math.round(n / e) * e); };
// Gasto y duración de cada pieza en una moto de trabajo de 125 cc. Son un punto de partida; la persona pone los suyos.
const PIEZAS = [['aceite', 90, 2500], ['trasera', 350, 12000], ['delantera', 300, 20000], ['cadena', 280, 15000], ['frenos', 90, 10000], ['servicio', 200, 6000]];
export const piezasNuevas = moneda => PIEZAS.map(([id, q, cada]) => ({ id, costo: dosCifras(q * MONEDAS[moneda].f), cada, km0: 0, desde: 0, propio: false }));

export const nuevo = (idioma, moneda) => ({ v: 1, idioma, moneda, dias: [], turno: null, km: 100, piezas: piezasNuevas(moneda), fijo: 0, meta: 0, horas: 8, oculto: false, aviso: null, visto: false, litro: 0, cambios: [] });

const n2 = n => String(n).padStart(2, '0');
export const fecha = d => `${d.getFullYear()}-${n2(d.getMonth() + 1)}-${n2(d.getDate())}`;
export const aFecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const mas = (f, n) => { const d = aFecha(f); d.setDate(d.getDate() + n); return fecha(d); };
export const lunes = f => mas(f, -((aFecha(f).getDay() + 6) % 7));

// "85+60.5+25" → 170.5
export const sumar = t => Math.round(String(t).split('+').reduce((a, x) => a + (parseFloat(x) || 0), 0) * 100) / 100;

// Desgaste de la moto por kilómetro, según lo que cuesta y dura cada pieza
export const porKm = S => S.piezas.reduce((a, p) => a + p.costo / p.cada, 0);

// Días de trabajo por mes, para repartir la cuota: 26 mientras no haya historia
export function diasPorMes(S, hoy) {
  const primero = S.dias[0]?.f; if (!primero) return 26;
  const largo = Math.round((aFecha(hoy) - aFecha(primero)) / 864e5) + 1; if (largo < 21) return 26;
  const v = Math.min(largo, 56), desde = mas(hoy, 1 - v), n = S.dias.filter(d => d.f >= desde && d.f <= hoy).length;
  return Math.min(30, Math.max(8, n / v * 30.4));
}

// La gasolina de cada día: lo que se echó, repartido entre los días de trabajo que alcanza
export function gasolina(S) {
  const g = S.dias.map(() => 0);
  S.dias.forEach((d, i) => { if (d.ech) for (let k = 0; k < (d.dura || 1) && i + k < g.length; k++) g[i + k] += d.ech / d.dura; });
  return g;
}
export function resumen(S, i, g = gasolina(S)) {
  const d = S.dias[i], costo = g[i] + d.moto + d.fijo + d.otro, neto = d.ent - costo;
  return { ...d, gas: g[i], costo, neto, hora: d.min ? neto / (d.min / 60) : 0, parte: d.ent ? neto / d.ent : 0 };
}
export const todos = S => { const g = gasolina(S); return S.dias.map((_, i) => resumen(S, i, g)); };
export function juntar(L) {
  const s = k => L.reduce((a, d) => a + d[k], 0), r = { n: L.length };
  for (const k of ['ent', 'gas', 'moto', 'fijo', 'otro', 'costo', 'neto', 'min', 'km']) r[k] = s(k);
  r.hora = r.min ? r.neto / (r.min / 60) : 0; r.parte = r.ent ? r.neto / r.ent : 0; return r;
}
export const semana = (S, ini) => juntar(todos(S).filter(d => d.f >= ini && d.f <= mas(ini, 6)));

// ¿Queda gasolina pagada de antes para el día nuevo?
export const quedaGas = (S, f) => {
  const L = S.dias.filter(d => d.f < f); let q = 0;
  L.forEach((d, i) => { if (d.ech && L.length - i < d.dura) q += d.ech / d.dura; }); return q;
};
// Cuántos días alcanza lo que se echó, según lo que la persona gasta por día
export function sugerirDura(S, ech, f) {
  const L = S.dias.filter(d => d.f < f && d.ech), dias = L.reduce((a, d) => a + d.dura, 0); if (!L.length || !ech) return 1;
  return Math.min(7, Math.max(1, Math.round(ech / (L.reduce((a, d) => a + d.ech, 0) / dias))));
}

// Guarda un día. Si ya existe esa fecha: sumar junta otra salida, si no la corrige.
export function apuntar(S, x, { sumar: junta = false, ahora = Date.now() } = {}) {
  const viejo = S.dias.find(d => d.f === x.f), d = { f: x.f, t: viejo?.t || ahora, ent: x.ent, ech: x.ech || 0, dura: x.ech ? x.dura || 1 : 1, min: x.min, km: x.km, otro: x.otro || 0, fin: x.fin ?? viejo?.fin ?? 18 };
  if (junta && viejo) { for (const k of ['ent', 'ech', 'min', 'km', 'otro']) d[k] += viejo[k]; d.dura = Math.max(viejo.dura, d.dura); }
  d.moto = porKm(S) * d.km; S.dias = S.dias.filter(q => q.f !== x.f);
  d.fijo = S.fijo / diasPorMes(S, x.f);
  S.dias.push(d); S.dias.sort((a, b) => a.f < b.f ? -1 : 1);
  S.horas = Math.round(d.min / 30) / 2 || S.horas;
  return { dia: d };
}
// Al cambiar precios o cuota, solo se recalcula el día de hoy. Lo ya cerrado no se mueve.
export function recalcularHoy(S, f) { const d = S.dias.find(q => q.f === f); if (d) { d.moto = porKm(S) * d.km; d.fijo = S.fijo / diasPorMes(S, f); } }

export function pieza(S, p) {
  const L = S.dias.filter(d => d.t > p.desde), kmApp = L.reduce((a, d) => a + d.km, 0), km = p.km0 + kmApp;
  const ult = S.dias.slice(-12), porDia = ult.length ? ult.reduce((a, d) => a + d.km, 0) / ult.length : S.km;
  return { km, parte: Math.min(1, km / p.cada), apartado: Math.min(p.costo, kmApp * p.costo / p.cada), dias: Math.max(0, Math.ceil((p.cada - km) / Math.max(1, porDia))) };
}
export const proxima = S => S.piezas.map(p => ({ p, ...pieza(S, p) })).sort((a, b) => a.dias - b.dias)[0];
export function cambiar(S, id, costo, f, ahora = Date.now()) {
  const p = S.piezas.find(q => q.id === id), antes = pieza(S, p);
  S.cambios.unshift({ id, f, costo, apartado: antes.apartado, km: antes.km }); p.costo = costo; p.propio = true; p.km0 = 0; p.desde = ahora; return antes;
}

// Comparación con los días anteriores: hace falta un poco de historia para que diga algo cierto
export function comparar(S, f) {
  const L = todos(S), d = L.find(q => q.f === f), antes = L.filter(q => q.f < f && q.min).slice(-20); if (!d?.min || antes.length < 3) return null;
  return d.hora - juntar(antes).hora;
}
// El día de la semana que más deja por hora, y el que menos
export function mejorDia(S) {
  const g = Array.from({ length: 7 }, () => []); for (const d of todos(S).slice(-84)) if (d.min) g[aFecha(d.f).getDay()].push(d);
  const L = g.map((x, dia) => ({ dia, n: x.length, hora: x.length ? juntar(x).hora : 0 })).filter(x => x.n >= 3).sort((a, b) => b.hora - a.hora);
  return L.length >= 3 && L[0].hora > L.at(-1).hora * 1.1 ? { mejor: L[0], peor: L.at(-1) } : null;
}
export const horaFin = S => { const L = S.dias.slice(-10).map(d => d.fin).sort((a, b) => a - b); return L.length ? L[L.length >> 1] : null; };

// Una copia dañada o de otra app no debe borrar nada
export function leerCopia(texto) {
  const S = JSON.parse(texto), num = Number.isFinite; if (S?.v !== 1 || !Array.isArray(S.dias) || !Array.isArray(S.piezas) || !MONEDAS[S.moneda]) throw new Error('copia');
  if (!S.dias.every(d => /^\d{4}-\d\d-\d\d$/.test(d.f) && ['t', 'ent', 'ech', 'dura', 'min', 'km', 'otro', 'moto', 'fijo'].every(k => num(d[k])))) throw new Error('copia');
  const ids = PIEZAS.map(p => p[0]); if (!S.piezas.every(p => ids.includes(p.id) && num(p.costo) && p.cada > 0 && num(p.km0) && num(p.desde))) throw new Error('copia');
  const base = nuevo('es', S.moneda), r = {}; for (const k in base) r[k] = typeof S[k] === typeof base[k] || base[k] === null ? S[k] : base[k];
  r.turno = num(S.turno?.ini) ? { ini: S.turno.ini } : null; r.aviso = [true, false].includes(S.aviso) ? S.aviso : null;
  r.cambios = (Array.isArray(S.cambios) ? S.cambios : []).filter(c => ids.includes(c.id) && num(c.costo) && num(c.apartado) && num(c.km) && /^\d{4}-\d\d-\d\d$/.test(c.f)); return r;
}
export const csv = (S, cab) => '\ufeff' + [cab.split(','), ...todos(S).map(d => [d.f, d.ent, ...[d.gas, d.moto, d.fijo, d.otro, d.neto].map(x => x.toFixed(2)), (d.min / 60).toFixed(1), d.km])].map(l => l.join(',')).join('\r\n');

export const kmTotal = (S, hasta = '9') => S.dias.reduce((a, d) => a + (d.f <= hasta ? d.km : 0), 0);
// Lo más interesante que se puede decir de este día. Solo cosas ciertas; si no hay nada, null.
export function novedad(S, f) {
  const L = todos(S), i = L.findIndex(d => d.f === f), d = L[i], antes = L.slice(0, i).filter(x => x.min); if (!d || d.neto <= 0) return null;
  if (antes.length >= 5 && d.min >= 180 && d.hora > Math.max(...antes.map(x => x.hora))) return { k: 'recHora', hora: d.hora };
  if (antes.length >= 5 && d.neto > Math.max(...antes.map(x => x.neto))) return { k: 'recDia' };
  const l = lunes(f), w = semana(S, l), v = semana(S, mas(l, -7)); if (v.n >= 3 && w.neto > v.neto && w.neto - d.neto <= v.neto && !L.slice(i + 1).some(x => x.f <= mas(l, 6))) return { k: 'pasoSem', q: v.neto };
  if (S.meta && w.neto >= S.meta && w.neto - d.neto < S.meta) return { k: 'cumplida', m: S.meta };
  const c = comparar(S, f); return c === null ? null : { k: 'comp', c, base: Math.abs(d.hora - c) };
}

// Esta semana frente a la pasada, contando solo hasta el mismo día para que sea parejo
export function contraPasada(S, ini, hasta) {
  const corte = mas(ini, 6) < hasta ? mas(ini, 6) : hasta, L = todos(S), t = (a, b) => juntar(L.filter(d => d.f >= a && d.f <= b)), v = t(mas(ini, -7), mas(corte, -7)), w = t(ini, corte);
  return v.n >= 2 && w.n ? w.neto - v.neto : null;
}

// ---- mes ----
export const delMes = (S, m, hasta = '9') => todos(S).filter(d => d.f.startsWith(m) && d.f <= hasta);
export const otroMes = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1, 12); return fecha(d).slice(0, 7); };
// Este mes frente al anterior. Si el mes no ha terminado, el anterior se corta en el mismo día
export function contraMes(S, m, hoy) {
  const v = otroMes(m, -1), corte = hoy.startsWith(m) ? v + hoy.slice(7) : '9', a = juntar(delMes(S, v, corte)), b = juntar(delMes(S, m));
  return a.n >= 3 && b.n ? { dif: b.neto - a.neto, antes: a, parcial: corte !== '9' } : null;
}

// ---- cuánto rinde la gasolina ----
export const GALON = ['GTQ', 'HNL', 'USD', 'COP', 'PEN', 'DOP'];
// Gasto de gasolina por km en los últimos 30 días de trabajo, y en los 30 de antes
export function rinde(S) {
  const L = todos(S).filter(d => d.km > 0), g = X => { const r = juntar(X); return X.length >= 5 && r.gas > 0 ? r.gas / r.km : 0; }, xkm = g(L.slice(-30)), antes = L.length >= 45 ? g(L.slice(-60, -30)) : 0;
  return xkm ? { xkm, cambio: antes ? xkm / antes - 1 : null, rinde: S.litro ? S.litro / xkm : 0 } : null;
}

// ---- qué parte del día trabajó para la moto ----
// Días de trabajo del año que se van en gasolina, repuestos y cuota, si todos fueran como este
export function diasMoto(d, porMes = 26) {
  const T = porMes * 12, q = d.ent > 0 ? Math.min(1, T / d.ent) : 0, dias = k => Math.round(d[k] * q), r = { total: Math.round(T), gas: dias('gas'), moto: dias('moto'), fijo: dias('fijo') };
  return { ...r, n: Math.min(r.total, r.gas + r.moto + r.fijo) };
}
// La moto del mes: cuánto cuesta el mes entero y cuánto falta para pagarla con lo que va haciendo.
// El costo se calcula con lo de antes del mes (o con el primer día) para que no se mueva; así lo que falta solo baja.
export function mesMoto(S, hoy) {
  const T = todos(S), u = T.slice(-30); if (!u.length) return null; const m = hoy.slice(0, 7), L = T.filter(d => d.f.startsWith(m)), antes = T.filter(d => d.f < m).slice(-30), [a, b] = m.split('-').map(Number), N = new Date(a, b, 0).getDate();
  const g = L.findIndex(d => d.gas), base = juntar(antes.length >= 5 ? antes : [...antes, ...L.slice(0, g < 0 ? 1 : g + 1)]), ini = T[0].f.startsWith(m) ? +T[0].f.slice(8) : 1, dias = Math.max(1, Math.round((antes.length >= 5 ? diasPorMes({ dias: antes }, antes.at(-1).f) : 26) * (N - ini + 1) / N));
  const gas = base.gas / base.n * dias, moto = base.moto / base.n * dias, fijo = S.fijo, costo = gas + moto + fijo, r = juntar(u);
  let ac = 0, libre = null; const celdas = L.map(d => { const x = ac, e = Math.max(0, d.ent - d.otro); ac += e; if (libre === null && ac >= costo) libre = d.f; return e > 0 ? Math.min(1, Math.max(0, (costo - x) / e)) : 1; });
  const falta = Math.max(0, costo - ac), hora = r.min ? r.ent / (r.min / 60) : 0;
  return { m, dias, gas, moto, fijo, costo, hecho: ac, suyo: Math.max(0, ac - costo), falta, libre, faltan: libre || !r.ent ? 0 : Math.max(1, Math.ceil(falta / (r.ent / r.n))), horas: hora ? Math.max(1, Math.ceil(falta / hora)) : 0, hora, celdas };
}
