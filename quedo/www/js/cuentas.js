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

export const nuevo = (idioma, moneda) => ({ v: 1, idioma, moneda, dias: [], km: 100, kmH: 8, kmOk: false, kmSup: false, vacio: false, piezas: piezasNuevas(moneda), fijo: 0, meta: 0, horas: 8, kmT: 0, oculto: false, visto: false, litro: 0, otra: 0, otraMes: 0, otraDia: 0, diasMes: 0, fijoD: 0, libres: {}, quitados: {}, plan: null, planU: null, cambios: [] });

const n2 = n => String(n).padStart(2, '0');
export const fecha = d => `${d.getFullYear()}-${n2(d.getMonth() + 1)}-${n2(d.getDate())}`;
export const aFecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const mas = (f, n) => { const d = aFecha(f); d.setDate(d.getDate() + n); return fecha(d); };
export const lunes = f => mas(f, -((aFecha(f).getDay() + 6) % 7));

// "85+60.5+25" → 170.5
export const sumar = t => Math.round(String(t).split('+').reduce((a, x) => a + (parseFloat(x) || 0), 0) * 100) / 100;

// Desgaste de la moto por kilómetro, según lo que cuesta y dura cada pieza
export const porKm = S => S.piezas.reduce((a, p) => a + p.costo / p.cada, 0);

// Km de un día según las horas: se preguntan una vez y de ahí van parejos con lo trabajado
// Sin horas (solo supo el total), se usa un día normal
export const kmDe = (S, min) => !min ? kmSinHoras(S) : Math.max(5, Math.round(S.km / (S.kmH || 8) * min / 300) * 5);

// Si nunca dijo cuántos km anda, vale más el promedio de sus días con horas que un supuesto
function kmSinHoras(S) { const L = S.kmSup ? S.dias.filter(d => d.min).slice(-12) : []; return L.length ? Math.max(5, Math.round(L.reduce((a, d) => a + d.km, 0) / L.length / 5) * 5) : S.km; }

// Días de trabajo por mes, para repartir la cuota: 26 mientras no haya historia
export function diasPorMes(S, hoy) {
  if (S.diasMes) return S.diasMes; // lo que dijo la persona manda
  const primero = S.dias[0]?.f; if (!primero) return 26;
  const largo = Math.round((aFecha(hoy) - aFecha(primero)) / 864e5) + 1; if (largo < 21) return 26;
  const v = Math.min(largo, 56), desde = mas(hoy, 1 - v), n = S.dias.filter(d => d.f >= desde && d.f <= hoy).length;
  return Math.min(30, Math.max(8, n / v * 30.4));
}

// Lo que carga un día de la cuota. Cuando los días del mes ya la cubrieron, los que siguen no cargan más
export const fijoDe = (S, f) => S.fijoD ? S.fijoD : redondo(S, Math.min(parteDelMes(S, f) || S.fijo / Math.round(diasPorMes(S, f)), Math.max(0, S.fijo - S.dias.reduce((a, d) => a + (d.f !== f && d.f.startsWith(f.slice(0, 7)) && d.cuota === S.fijo ? d.fijo : 0), 0))));
// Dentro de un mes todos los días cargan lo mismo, aunque el ritmo de trabajo cambie
const parteDelMes = (S, f) => Math.max(0, ...S.dias.filter(d => d.f !== f && d.f.startsWith(f.slice(0, 7)) && d.cuota === S.fijo).map(d => d.fijo));
// El desgaste y la cuota se guardan ya redondeados, para que los días sumen lo mismo que el mes y La moto
function redondo(S, x) { const e = MONEDAS[S.moneda].f < .3 ? 100 : 1; return Math.round(x * e) / e; }
const desgaste = (S, x, km) => redondo(S, x * km);

// La gasolina de cada día. Al echar, lo que quedaba del tanque se junta con lo nuevo y todo se reparte en los días que va a alcanzar.
// Si dijo que lo nuevo era solo para ese día, no se junta: ese día paga lo suyo y nada más, y lo de antes queda para el próximo día sin gasolina propia.
// A las dos semanas lo de antes ya no puede seguir en el tanque: ahí sí se cobra.
// Cada parte se redondea y lo que falta pasa al día siguiente: 35 en dos días son 18 y 17
export function tanque(S) {
  let q = 0, n = 0, m = 0, pri = 0, ant = 0, cent = false; // lo que queda, para cuántos días, y de qué día viene
  const parte = (q, n) => n < 2 ? q : !S.moneda ? q / n : cent ? Math.round(q / n * 100) / 100 : redondo(S, q / n); // si lo que echó traía centavos, las partes también
  return S.dias.map((d, i) => {
    if (n && !(d.ech && (d.dura || 1) === 1) && d.f && mas(S.dias[pri].f, 35) < d.f) q = n = 0; // después de cinco semanas esa gasolina se gastó en días que no apuntó: no se le cobra a este
    let solo = 0; if (d.ech && n && (d.dura || 1) === 1) solo = d.ech; else if (d.ech) { ant = n ? q : 0; q = ant + d.ech; n = m = Math.max(d.dura || 1, ant ? n : 0); pri = i; cent = q % 1 > 0; }
    const g = !n || solo && d.f && mas(S.dias[pri].f, 14) >= d.f ? 0 : parte(q, n); if (n && (g || !solo)) { q -= g; n--; }
    const z = { queda: n ? parte(q, n) : 0, resto: n ? q : 0 }; return solo ? { g: g + solo, pri: i, ant: g, n: 1, ...z } : { g, pri, ant, n: m, ...z };
  });
}
// Lo que echó en un tiempo y lo que de eso sigue en el tanque: por eso lo gastado no es igual a lo que pagó en la bomba
export function bomba(S, desde, hasta) { const T = tanque(S), i = S.dias.findLastIndex(d => d.f <= hasta); return { echo: S.dias.filter(d => d.f >= desde && d.f <= hasta).reduce((a, d) => a + d.ech, 0), queda: i < 0 ? 0 : S.dias.slice(i + 1).length ? 0 : T[i].resto }; }
export const gasolina = S => tanque(S).map(x => x.g);
// hora: lo que deja una hora, ya sin gasolina ni desgaste. Sirve para comparar horarios: la cuota y otros gastos no dependen de ellos.
// real: lo que quedó, con todo restado, entre las horas. Es la que va junto a un total, para que la cuenta le dé a quien la saque
export function resumen(S, i, g = gasolina(S)) {
  const d = S.dias[i], neto = Math.round(d.ent - g[i] - d.moto - d.fijo - d.otro), costo = d.ent - neto; // sin centavos, para que los días sumen lo mismo que la semana
  return { ...d, gas: g[i], costo, neto, hora: d.min ? (neto + d.fijo + d.otro) / (d.min / 60) : 0, real: d.min ? neto / (d.min / 60) : 0, parte: d.ent ? neto / d.ent : 0 };
}
export const todos = S => { const g = gasolina(S); return S.dias.map((_, i) => resumen(S, i, g)); };
export function juntar(L) {
  const s = k => L.reduce((a, d) => a + d[k], 0), r = { n: L.length };
  for (const k of ['ent', 'gas', 'moto', 'fijo', 'otro', 'costo', 'neto', 'min', 'km']) r[k] = s(k);
  r.real = r.min ? L.reduce((a, d) => a + (d.min ? d.neto : 0), 0) / (r.min / 60) : 0; r.hora = r.min ? L.reduce((a, d) => a + (d.min ? d.neto + d.fijo + d.otro : 0), 0) / (r.min / 60) : 0; r.parte = r.ent ? r.neto / r.ent : 0; return r;
}
export const semana = (S, ini) => juntar(todos(S).filter(d => d.f >= ini && d.f <= mas(ini, 6)));

// ¿Queda gasolina pagada de antes para el día nuevo?
export const quedaGas = (S, f) => tanque({ moneda: S.moneda, dias: S.dias.filter(d => d.f < f) }).at(-1)?.queda || 0;
// Cuántos días alcanza lo que se echó, según lo que la persona gasta por día
export function sugerirDura(S, ech, f) {
  const L = S.dias.filter(d => d.f < f && d.ech), dias = L.reduce((a, d) => a + d.dura, 0); if (!ech) return 1;
  if (!L.length) return 0; // la primera vez lo dice la persona
  return Math.min(7, Math.max(1, Math.round(ech / (L.reduce((a, d) => a + d.ech, 0) / dias))));
}

// Guarda un día. Si ya existe esa fecha: sumar junta otra salida, si no la corrige.
export function apuntar(S, x, { sumar: junta = false, ahora = Date.now() } = {}) {
  const viejo = S.dias.find(d => d.f === x.f), F = x.fr && { ...x.fr };
  if (F && junta && viejo) { const V = viejo.fr || { [franjaDe(viejo.fin)]: { e: viejo.ent, min: viejo.min } }; for (const k in V) F[k] = { e: V[k].e + (F[k]?.e || 0), min: V[k].min + (F[k]?.min || 0) }; }
  const L = F && FR.filter(k => F[k]), d = { f: x.f, t: viejo?.t || ahora, ent: F ? L.reduce((a, k) => a + F[k].e, 0) : x.ent, ech: x.ech || 0, dura: x.ech ? x.dura || 1 : 1, min: F ? L.reduce((a, k) => a + F[k].min, 0) : x.min, km: x.km, otro: x.otro || 0, fin: F ? FIN[L.at(-1)] : x.fin ?? viejo?.fin ?? 18 }; if (F) d.fr = F; if (x.mano) d.mano = 1; if (d.otro && x.que?.length) d.que = x.que; // mano: los km los puso la persona
  if (junta && viejo) { for (const k of F ? ['ech', 'km', 'otro'] : ['ent', 'ech', 'min', 'km', 'otro']) d[k] += viejo[k]; d.dura = Math.max(viejo.dura, d.dura); }
  if (S.libres) delete S.libres[x.f];
  S.dias = S.dias.filter(q => q.f !== x.f); // corregir un día ya guardado no le cambia los precios ni la cuota con que se cerró
  d.moto = viejo?.km ? viejo.km === d.km ? viejo.moto : desgaste(S, viejo.moto / viejo.km, d.km) : desgaste(S, porKm(S), d.km);
  d.fijo = viejo ? viejo.fijo : fijoDe(S, x.f); const cu = viejo ? viejo.cuota : S.fijo; if (cu) d.cuota = cu;
  S.dias.push(d); S.dias.sort((a, b) => a.f < b.f ? -1 : 1);
  S.horas = Math.round(d.min / 30) / 2 || S.horas;
  return { dia: d };
}
// Si la cuota estaba mal, los días que se cerraron con ella se pueden pasar a la nueva
export const conCuota = (S, hoy) => S.dias.filter(d => d.f !== hoy && d.cuota && d.cuota !== S.fijo);
// Entre cuántos días se reparte de verdad la cuota este mes: lo mismo que dice el detalle de cada día
export const diasCuota = (S, hoy) => { const p = S.diasMes ? 0 : parteDelMes(S, hoy) || S.dias.find(d => d.f === hoy)?.fijo; return p ? Math.round(S.fijo / p) : Math.round(diasPorMes(S, hoy)); };
export function pasarCuota(S) { const L = S.dias.filter(d => d.cuota); for (const d of L) { d.fijo = 0; delete d.cuota; } if (S.fijo || S.fijoD) for (const d of L) { d.fijo = fijoDe(S, d.f); if (S.fijo) d.cuota = S.fijo; } }
// Al borrar o recuperar un día, lo que le tocaba de la cuota pasa a los demás del mismo mes
export function ajustarCuota(S, m) { if (!S.fijo) return; const L = S.dias.filter(d => d.f.startsWith(m) && d.cuota === S.fijo), p = Math.max(0, ...L.map(d => d.fijo)) || redondo(S, S.fijo / Math.round(diasPorMes(S, m + '-28'))); let q = S.fijo; for (const d of L) { d.fijo = Math.min(p, q); q = Math.round((q - d.fijo) * 100) / 100; } }
// Al cambiar precios o cuota, solo se recalcula el día de hoy. Lo ya cerrado no se mueve.
export function recalcularHoy(S, f) { const d = S.dias.find(q => q.f === f); if (d) { d.moto = desgaste(S, porKm(S), d.km); d.fijo = fijoDe(S, f); if (S.fijo) d.cuota = S.fijo; else delete d.cuota; } }

export function pieza(S, p) {
  const L = S.dias.filter(d => d.t > p.desde && !(d.f < p.desdeF)), kmApp = L.reduce((a, d) => a + d.km, 0), km = Math.max(0, p.km0 + kmApp); // si borra un día que ya estaba contado, no baja de cero
  const ult = S.dias.filter(d => d.t > (S.kmT || 0)).slice(-12), porDia = ult.length >= (S.kmT ? 5 : 1) ? ult.reduce((a, d) => a + d.km, 0) / ult.length : S.km; // si acaba de decir cuánto anda en un día normal, eso manda
  return { km, aprox: L.some(d => !d.mano), parte: Math.min(1, km / p.cada), apartado: (p.ya || 0) + Math.max(0, kmApp - (p.yaKm || 0)) * p.costo / p.cada, dias: Math.max(0, Math.ceil((p.cada - km) / Math.max(1, porDia))) };
}
export const proxima = S => S.piezas.map(p => ({ p, ...pieza(S, p) })).sort((a, b) => a.dias - b.dias)[0];
// Lo juntado en las demás piezas se queda tal como se ve
const congelar = (S, J, id) => S.piezas.filter(q => q.id !== id).map(q => { const x = { id: q.id, ya: q.ya, yaKm: q.yaKm, a: J.de[q.id], b: pieza(S, q).km - q.km0 }; q.ya = x.a; q.yaKm = x.b; return x; });
export function cambiar(S, id, costo, f, ahora = Date.now()) {
  if (S.cambios.find(c => c.id === id)?.f === f) quitarCambio(S, id); // dos veces el mismo día es una corrección
  const p = S.piezas.find(q => q.id === id), J = juntado(S), antes = { ...pieza(S, p), apartado: J.de[id] }, de = { costo: p.costo, propio: p.propio, km0: p.km0, desde: p.desde, desdeF: p.desdeF, ya: p.ya, yaKm: p.yaKm };
  const otras = congelar(S, J, id);
  S.cambios.unshift({ id, f, costo, apartado: antes.apartado, uso: Math.min(antes.apartado, costo), km: antes.km, de, otras }); p.costo = costo; p.propio = true; p.km0 = 0; p.ya = Math.max(0, antes.apartado - costo); p.yaKm = 0; /* lo que sobró queda para la próxima */ p.desde = ahora; p.desdeF = f; return antes;
}

// Precio o duración nuevos: lo juntado hasta ayer se queda como estaba
export function precioPieza(S, id, k, n, hoy) {
  const p = S.piezas.find(q => q.id === id), Z = { ...S, dias: S.dias.filter(d => d.f !== hoy) }, x = pieza(Z, p), J = juntado(S), deHoy = pieza(S, p).apartado - x.apartado; congelar(S, J, id); p.ya = Math.max(0, J.de[id] - deHoy); p.yaKm = x.km - p.km0; p[k] = n; if (k === 'costo') p.propio = true; recalcularHoy(S, hoy);
}
// Quita el último cambio de una pieza y la deja como estaba
export function quitarCambio(S, id) { const i = S.cambios.findIndex(c => c.id === id); if (i < 0 || !S.cambios[i].de) return; const c = S.cambios[i], p = S.piezas.find(p => p.id === id), suyo = p.costo !== c.costo && p.costo; Object.assign(p, { desdeF: undefined, ...c.de }); if (suyo) { p.costo = suyo; p.propio = true; } // el precio que corrigió después se queda
  for (const x of c.otras || []) { const q = S.piezas.find(p => p.id === x.id); if (q.ya === x.a && q.yaKm === x.b) { q.ya = x.ya; q.yaKm = x.yaKm; } } S.cambios.splice(i, 1);
}
// Los km desde el último cambio que dice la persona, sin contar dos veces los que ya sumó la app
export function ponerKm(S, id, n) { const p = S.piezas.find(q => q.id === id); p.km0 = n - (pieza(S, p).km - p.km0) || .001; } // nunca cero justo: cero quiere decir que no se sabe
// Lo juntado en cada pieza, repartido para que sume lo mismo que los días, menos lo que ya se usó en cambios
export function juntado(S) {
  const R = S.piezas.map(p => pieza(S, p).apartado), e = MONEDAS[S.moneda].f < .3 ? 100 : 1, r = R.reduce((a, x) => a + x, 0) * e, tot = Math.max(0, Math.round((S.dias.reduce((a, d) => a + d.moto, 0) - S.cambios.reduce((a, c) => a + (c.uso ?? c.apartado), 0)) * e));
  const f = r ? tot / r : 0, V = R.map(x => Math.floor(x * e * f)), falta = Math.max(0, tot - V.reduce((a, x) => a + x, 0)), o = R.map((x, i) => i).sort((a, b) => R[b] * e * f % 1 - R[a] * e * f % 1); for (let i = 0; i < falta; i++) V[o[i % o.length]]++; for (let i = V.reduce((a, x) => a + x, 0) - tot; i > 0; i--) V[V.indexOf(Math.max(...V))]--;
  return { total: tot / e, de: Object.fromEntries(S.piezas.map((p, i) => [p.id, V[i] / e])) };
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
// Lo que deja una hora según el día de la semana (0 = domingo). Es lo que sí se puede comparar cuando solo se sabe el total del día
export const porDia = S => { const L = todos(S).filter(d => d.min).slice(-84); return Array.from({ length: 7 }, (_, dia) => { const X = L.filter(d => aFecha(d.f).getDay() === dia); return { dia, n: X.length, hora: X.length > 1 ? juntar(X).hora : undefined }; }); };
export const horaFin = S => { const L = S.dias.slice(-10).map(d => d.fin).sort((a, b) => a - b); return L.length ? L[L.length >> 1] : null; };

// Una copia dañada o de otra app no debe borrar nada
export function leerCopia(texto) {
  const S = JSON.parse(texto), num = Number.isFinite; if (S?.v !== 1 || !Array.isArray(S.dias) || !Array.isArray(S.piezas) || !MONEDAS[S.moneda]) throw new Error('copia');
  if (!S.dias.every(d => /^\d{4}-\d\d-\d\d$/.test(d.f) && ['t', 'ent', 'ech', 'dura', 'min', 'km', 'otro', 'moto', 'fijo'].every(k => num(d[k])))) throw new Error('copia');
  const ids = PIEZAS.map(p => p[0]); if (!S.piezas.every(p => ids.includes(p.id) && num(p.costo) && p.cada > 0 && num(p.km0) && num(p.desde))) throw new Error('copia');
  const base = nuevo('es', S.moneda), r = {}; for (const k in base) r[k] = typeof S[k] === typeof base[k] || base[k] === null ? S[k] : base[k];
  r.libres = r.libres || {}; r.quitados = r.quitados || {}; if (!Array.isArray(r.plan) || !r.plan.every(c => /^[0-6]\|[0-3]$/.test(c))) r.plan = null; if (!Array.isArray(r.planU) || !r.planU.every(c => /^[0-6]\|[0-3]$/.test(c))) r.planU = null;
  if (!S.dias.every(d => !d.fr || Object.entries(d.fr).every(([k, q]) => FR.includes(k) && num(q.e) && q.min > 0) && Object.keys(d.fr).length)) throw new Error('copia');
  r.cambios = (Array.isArray(S.cambios) ? S.cambios : []).filter(c => ids.includes(c.id) && num(c.costo) && num(c.apartado) && num(c.km) && /^\d{4}-\d\d-\d\d$/.test(c.f)); return r;
}
// Lo guardado en el teléfono puede dañarse. De todas las copias se toma la más nueva que esté completa; si ninguna lo está,
// se salvan los días que sí se entienden. mal: 'copia' (vino de una más vieja), 'parte' (faltan días), 'nada' (no se pudo leer)
export function rescatar(textos) {
  const T = textos.filter(x => x), G = []; if (!T.length) return { S: null };
  for (const x of T) try { const S = leerCopia(x), o = JSON.parse(x); G.push({ S: { ...S, ...(o.junto ? { junto: true } : {}) }, g: +o.g || 0, x }); } catch { }
  const entera = G.sort((a, b) => b.g - a.g)[0]; if (entera) return { S: entera.S, mal: T[0] !== entera.x && !G.some(q => q.x === T[0]) ? 'copia' : '' };
  let mejor = null;
  for (const x of T) try {
    const o = JSON.parse(x), num = n => Number.isFinite(n) && n >= 0, D = Array.isArray(o?.dias) ? o.dias : [], base = nuevo(['es', 'en', 'ko'].includes(o.idioma) ? o.idioma : 'es', MONEDAS[o.moneda] ? o.moneda : 'GTQ'), vistos = new Set();
    const dias = D.filter(d => d && /^\d{4}-\d\d-\d\d$/.test(d.f) && num(d.ent) && !vistos.has(d.f) && vistos.add(d.f)).map(d => { const n = { f: d.f }; for (const k of ['t', 'ent', 'ech', 'min', 'km', 'otro', 'moto', 'fijo']) n[k] = num(d[k]) ? d[k] : 0; n.dura = num(d.dura) && d.dura >= 1 ? d.dura : 1; n.fin = num(d.fin) ? d.fin : 18; const E = d.fr && Object.entries(d.fr); if (E?.length && E.every(([k, q]) => FR.includes(k) && num(q?.e) && q.min > 0)) n.fr = d.fr; return n; }).sort((a, b) => a.f < b.f ? -1 : 1);
    for (const k of ['km', 'kmH', 'fijo', 'meta', 'horas', 'litro', 'otra', 'otraMes', 'otraDia', 'diasMes', 'fijoD']) if (num(o[k]) && (o[k] || !/^k/.test(k))) base[k] = o[k]; for (const k of ['kmOk', 'kmSup', 'vacio', 'oculto', 'visto', 'junto']) if (o[k] === true) base[k] = true;
    for (const f of Object.keys(o.libres || {})) if (/^\d{4}-\d\d-\d\d$/.test(f)) base.libres[f] = 1;
    if (Array.isArray(o.piezas)) base.piezas = base.piezas.map(b => { const q = o.piezas.find(z => z?.id === b.id); return q && num(q.costo) && q.cada > 0 && Number.isFinite(q.km0) && num(q.desde) ? q : b; });
    if (!mejor || dias.length > mejor.S.dias.length) mejor = { S: { ...base, dias }, falta: D.length - dias.length, sinDias: !Array.isArray(o?.dias) };
  } catch { }
  return !mejor || mejor.sinDias || !mejor.S.dias.length && mejor.falta ? { S: null, mal: 'nada' } : { S: mejor.S, mal: mejor.falta ? 'parte' : '', falta: mejor.falta };
}
export const csv = (S, cab) => '\ufeff' + [cab.split(','), ...todos(S).map(d => [d.f, d.ent, ...[d.gas, d.moto, d.fijo, d.otro, d.neto].map(x => x.toFixed(2)), (d.min / 60).toFixed(1), d.km])].map(l => l.join(',')).join('\r\n');

// Lo más interesante que se puede decir de este día. Solo cosas ciertas; si no hay nada, null.
export function novedad(S, f) {
  const L = todos(S), i = L.findIndex(d => d.f === f), d = L[i], antes = L.slice(0, i).filter(x => x.min); if (!d || d.neto <= 0) return null;
  const otros = L.filter(x => x !== d); // un récord lo es contra todos, también los que apuntó después
  if (antes.length >= 5 && d.min >= 180 && d.hora > Math.max(...otros.filter(x => x.min).map(x => x.hora))) return { k: 'recHora', hora: d.hora };
  if (antes.length >= 5 && d.neto > Math.max(...otros.map(x => x.neto))) return { k: 'recDia' };
  const l = lunes(f), w = semana(S, l), v = semana(S, mas(l, -7)); if (v.n >= 3 && w.neto > v.neto && w.neto - d.neto <= v.neto && !L.slice(i + 1).some(x => x.f <= mas(l, 6))) return { k: 'pasoSem', q: v.neto };
  const va = juntar(L.filter(x => x.f >= l && x.f <= f)).neto; if (S.meta && va >= S.meta && va - d.neto < S.meta) return { k: 'cumplida', m: S.meta };
  const c = comparar(S, f); return c === null ? null : { k: 'comp', c, base: Math.abs(d.hora - c) };
}

// Esta semana frente a la pasada, contando solo hasta el mismo día para que sea parejo
export function contraPasada(S, ini, hasta) {
  const corte = mas(ini, 6) < hasta ? mas(ini, 6) : hasta, L = todos(S), t = (a, b) => juntar(L.filter(d => d.f >= a && d.f <= b)), v = t(mas(ini, -7), mas(corte, -7)), w = t(ini, corte);
  const X = L.filter(d => d.f >= mas(ini, -7) && d.f <= corte), con = X.filter(d => d.cuota).length; if (con && con < X.length) return null; // agregó la cuota a media semana: no es que haya ganado menos
  return v.n >= 2 && w.n ? w.neto - v.neto : null;
}

// ---- mes ----
export const delMes = (S, m, hasta = '9') => todos(S).filter(d => d.f.startsWith(m) && d.f <= hasta);
// El mes es la suma de sus días, igual que en el calendario. falta: lo de la cuota que esos días no alcanzaron a cubrir
export function totalMes(S, m) { const L = delMes(S, m), cuota = L.at(-1)?.cuota || 0, j = juntar(L); return { ...j, cuota, falta: Math.max(0, cuota - j.fijo) }; }
// Los gastos redondeados de modo que lo que hizo menos los gastos dé exactamente lo que quedó
export function lineas(d) {
  const K = ['gas', 'moto', 'fijo', 'otro'].filter(k => d[k] >= .5), v = {}; let f = Math.round(d.ent) - Math.round(d.neto); for (const k of K) f -= v[k] = Math.round(d[k]);
  for (; f && K.length; f -= Math.sign(f)) { const e = k => (d[k] - v[k]) * Math.sign(f), m = [...K].sort((x, y) => e(y) - e(x))[0], a = e(m) > .01 ? m : ['moto', 'fijo', 'gas'].find(k => K.includes(k)) || K[0]; v[a] += Math.sign(f); } return v; // el quetzal que falta o sobra va donde más se redondeó
}
// Los de un solo día van como se escribieron, con sus centavos
export const exactas = d => Object.fromEntries(['gas', 'moto', 'fijo', 'otro'].filter(k => d[k] >= .5).map(k => [k, Math.round(d[k] * 100) / 100]));
export const otroMes = (m, n) => { const [a, b] = m.split('-').map(Number), d = new Date(a, b - 1 + n, 1, 12); return fecha(d).slice(0, 7); };
// Este mes frente al anterior. Si el mes no ha terminado, el anterior se corta en el mismo día
export function contraMes(S, m, hoy) {
  const v = otroMes(m, -1), corte = hoy.startsWith(m) ? v + hoy.slice(7) : '9', a = corte === '9' ? totalMes(S, v) : juntar(delMes(S, v, corte)), b = totalMes(S, m);
  return a.n >= 3 && b.n ? { dif: b.neto - a.neto, antes: a, parcial: corte !== '9' } : null;
}

// ---- cuánto rinde la gasolina ----
export const GALON = ['GTQ', 'HNL', 'USD', 'COP', 'PEN', 'DOP'];
// Gasto de gasolina por km en los últimos 30 días de trabajo, y en los 30 de antes
export function rinde(S) {
  const L = todos(S).filter(d => d.km > 0), g = Y => { const X = Y.filter(d => d.gas > 0), r = juntar(X); return X.length >= 5 && r.gas > 0 ? r.gas / r.km : 0; }, xkm = g(L.slice(-30)), antes = L.length >= 45 ? g(L.slice(-60, -30)) : 0;
  return xkm ? { xkm, cambio: antes ? xkm / antes - 1 : null, rinde: S.litro ? S.litro / xkm : 0 } : null;
}

// ---- ratos del día: cuál deja más por hora ----
export const FR = ['m', 'd', 't', 'n']; // mañana, mediodía, tarde, noche
export const franjaDe = h => h >= 5 && h < 11 ? 'm' : h >= 11 && h < 15 ? 'd' : h >= 15 && h < 18 ? 't' : 'n';
const FIN = { m: 11, d: 15, t: 18, n: 21 };
const conRatos = (S, hasta = '9') => todos(S).filter(d => d.fr && d.f <= hasta).slice(-120);
// Gasolina y desgaste de ese día por minuto: así la hora de un horario cuadra con lo que dice el día. La cuota no cuenta porque se paga igual
const gastoMin = d => d.min ? (d.ent - d.neto - d.fijo - d.otro) / d.min : 0;
// x: lo ganado en dos horarios que no se pudo separar; cuenta para el día, pero no para comparar horarios
const con = (d, k) => d.fr[k] && !d.fr[k].x;
const medir = (L, k) => { const X = L.filter(d => con(d, k)), min = X.reduce((a, d) => a + d.fr[k].min, 0); return X.length ? { k, n: X.length, hora: X.reduce((a, d) => a + d.fr[k].e - gastoMin(d) * d.fr[k].min, 0) / (min / 60) } : { k, n: 0 }; };
export const porRato = (S, hasta) => { const L = conRatos(S, hasta); return FR.map(k => medir(L, k)); };
export function mapa(S) { const L = conRatos(S); return Array.from({ length: 7 }, (_, w) => { const X = L.filter(d => aFecha(d.f).getDay() === w); return FR.map(k => medir(X, k)); }); }
// El total del día menos lo ya apuntado. Si entre medias trabajó otro horario, lo que queda se reparte por horas y se marca
export const LARGO = { m: 6, d: 4, t: 3, n: 4 };
export function repartir(F, k, medio, min) { const z = F[k], L = medio.reduce((a, q) => a + LARGO[q], 0), h = min || L * 60, de = q => Math.round(h * LARGO[q] / L), r = { ...F }; let queda = z.e; for (const q of medio) { const e = Math.round(z.e * de(q) / (h + z.min)); r[q] = { e, min: de(q), x: 1 }; queda -= e; } r[k] = { e: Math.round(queda * 100) / 100, min: z.min, x: 1 }; return r; }
// Un día contra lo de antes: lo de hoy si trabajó ese rato; si no, lo que ha dejado otras veces
export function ratos(S, f) {
  const P = porRato(S, f), L = conRatos(S, f), d = L.find(x => x.f === f); if (!d) return P;
  return P.map(p => con(d, p.k) ? { ...medir([d], p.k), n: p.n } : { ...p, viejo: p.n > 0 });
}
// Entre semana y viernes a domingo se miran aparte, porque la calle es otra
const finde = w => w === 0 || w >= 5, grupo = (S, w) => { const T = conRatos(S), L = T.filter(d => finde(aFecha(d.f).getDay()) === finde(w)); return { T, L, P: FR.map(k => medir(L, k)) }; };
export const PROBADO = 3; // veces que hay que haber trabajado un rato para calcular algo con él
// Lo que se espera de cada rato: lo de ese mismo día si ya lo probó bastante; si no, lo de los días parecidos. null si casi no lo ha trabajado
export function espera(S) { const G = [grupo(S, 1), grupo(S, 5)]; const T = porRato(S); return mapa(S).map((W, w) => W.map((c, y) => { const p = G[finde(w) ? 1 : 0].P[y]; return c.n >= PROBADO ? c.hora : p.n >= PROBADO ? p.hora : c.n && T[y].n >= PROBADO ? T[y].hora : null; })); }
// ¿Es diferencia o suerte? Como se mira todos los días, tarde o temprano la suerte parece una diferencia: por eso el listón es alto.
// Medido con scripts/suerte.mjs. 1: de verdad deja más; 0: ya hay bastante y van parejos; -1: todavía no se sabe
export const VECES = 6;
export function deVerdad(A, B) {
  if (A.length < VECES || B.length < VECES) return -1; const m = X => X.reduce((x, y) => x + y, 0) / X.length, a = m(A), b = m(B), ss = (X, c) => X.reduce((x, y) => x + (y - c) ** 2, 0);
  const n = A.length + B.length, sd = Math.max(Math.sqrt((ss(A, a) + ss(B, b)) / (n - 2)), Math.abs(a) * .1), e = sd * Math.sqrt(1 / A.length + 1 / B.length);
  return a - b > (2.8 + 8 / n) * e ? 1 : a - b < a * .12 && A.length >= 10 && B.length >= 10 ? 0 : -1;
}
// Qué rato conviene un día. seguro: la diferencia no parece suerte; parejo: ya hay bastante apuntado y dejan casi lo mismo
export function consejo(S, f) {
  const T = porRato(S).filter(x => x.n), w = aFecha(f).getDay(); if (!T.length) return { k: 'd', vacio: true };
  if (T.length === 1) { const [x, y] = [grupo(S, 5), grupo(S, 1)].map(g => g.P.find(p => p.k === T[0].k)); return { k: T[0].k, hora: T[0].hora, n: T[0].n, probar: true, dos: x.n >= PROBADO && y.n >= PROBADO ? [x.hora, y.hora] : null }; }
  const { T: H, L, P } = grupo(S, w), hay = P.filter(x => x.n), firme = L => L.filter(x => x.n >= 2).length > 1 ? L.filter(x => x.n >= 2) : L, propio = hay.filter(x => x.n >= 2).length > 1, [a, b] = firme(propio ? hay : T).sort((a, b) => b.hora - a.hora);
  const todas = (X, k) => X.filter(d => con(d, k)).map(d => medir([d], k).hora), z1 = propio ? deVerdad(todas(L, a.k), todas(L, b.k)) : -1, z = z1 === -1 && P.filter(x => x.n >= PROBADO).length > 1 ? deVerdad(todas(H, a.k), todas(H, b.k)) : z1; // si a estos días les falta historia, vale la de toda la semana, siempre que apunten a lo mismo
  const M = mapa(S)[w], de = k => M[FR.indexOf(k)], reves = propio && de(a.k).n > 0 && de(b.k).n > 0 && de(a.k).hora < de(b.k).hora;
  return { reves, k: a.k, hora: a.hora, n: a.n, otra: b.k, horaOtra: b.hora, nOtra: b.n, propio, finde: finde(w), dias: [...new Set(L.map(d => aFecha(d.f).getDay()))], seguro: z === 1, parejo: z === 0 && a.hora - b.hora < a.hora * .12 };
}
// El rato de hoy contra los mismos ratos de antes: el que más se salió de lo normal
export function contraSiempre(S, f) {
  const L = conRatos(S, f), d = L.at(-1); if (d?.f !== f) return null; const A = L.slice(0, -1);
  return FR.filter(k => con(d, k)).map(k => { const u = medir(A, k); return { k, n: u.n, dif: medir([d], k).hora - u.hora, base: Math.abs(u.hora) }; }).filter(x => x.n >= 2).sort((a, b) => Math.abs(b.dif) - Math.abs(a.dif))[0] || null;
}
// Algo que contar del día: un rato nuevo en el mapa, o el mejor que ha tenido
export function novedadRato(S, f) {
  const L = conRatos(S, f), d = L.at(-1); if (!d || d.f !== f || L.length < 2) return null; const w = aFecha(f).getDay(), A = L.slice(0, -1), ks = FR.filter(k => con(d, k)).map(k => ({ k, q: medir([d], k).hora }));
  for (const { k, q } of ks) { const X = A.filter(x => con(x, k)); if (X.length >= 3 && conRatos(S).filter(x => x.f !== f && con(x, k)).every(x => medir([x], k).hora < q)) return { k: 'mejorRato', f: k, q }; }
  for (const { k, q } of ks) if (!A.some(x => x.fr[k] && aFecha(x.f).getDay() === w)) return { k: 'nuevoRato', f: k, q };
  return null;
}

// ---- armar la semana ----
// Lo que cambió de su semana se guarda como cambios: si después apunta o borra días, lo demás sigue a lo nuevo
export const planGuardado = S => { const u = planUsual(S); if (!S.plan) return u; const v = S.planU || u; return [...u.filter(c => !v.includes(c) || S.plan.includes(c)), ...S.plan.filter(c => !v.includes(c) && !u.includes(c))].sort(); };
// El punto de partida es lo que de verdad pasó en los últimos 7 días apuntados. Un rato se escribe "día|rato"
const ultimos = S => { const L = conRatos(S), f = L.at(-1)?.f; return f ? L.filter(d => d.f > mas(f, -7)) : []; };
// Días de esa misma semana que solo tienen el total: no se pueden mover de horario
export const sinHorario = S => { const f = conRatos(S).at(-1)?.f; return f ? S.dias.filter(d => !d.fr && d.f > mas(f, -7) && d.f <= f).length : 0; };
export const hayPlan = S => { const L = conRatos(S); return L.length >= 5 && L[0].f <= mas(L.at(-1).f, -6); };
export const planUsual = S => ultimos(S).flatMap(d => FR.flatMap((k, y) => d.fr[k] ? [`${aFecha(d.f).getDay()}|${y}`] : [])).sort();
// Solo se suma o se resta lo que cambia. El rato que quita vale las horas que de verdad trabajó, y el que pone en su lugar dura lo mismo
function sumador(S, E) {
  const U = ultimos(S), r = juntar(U), u = planUsual(S), H = {}, Y = [0, 1, 2, 3].map(() => []); for (const d of U) FR.forEach((k, y) => { if (d.fr[k]) { H[`${aFecha(d.f).getDay()}|${y}`] = d.fr[k].min / 60; Y[y].push(d.fr[k].min / 60); } });
  const q = c => E[c[0]][c[2]] ?? r.hora;
  return sel => {
    if (!sel.length) return { neto: -r.fijo - r.otro, horas: 0, fijo: r.fijo + r.otro }; let hm = 0, menos = 0, n = 0; const N = []; for (const c of u) if (!sel.includes(c)) { hm += H[c]; menos += q(c) * H[c]; n++; } for (const c of sel) if (!(c in H)) N.push(c);
    // cambia uno por otro: dura lo mismo. Agrega uno más: dura lo que ese horario le suele durar
    const h = u.length ? r.min / 60 / u.length : 3, dura = c => n >= N.length ? hm / n : Y[c[2]].length ? Y[c[2]].reduce((a, x) => a + x, 0) / Y[c[2]].length : h;
    return { neto: r.neto - menos + N.reduce((a, c) => a + q(c) * dura(c), 0), horas: r.min / 60 - hm + N.reduce((a, c) => a + dura(c), 0), fijo: r.fijo + r.otro };
  };
}
export const sumaPlan = (S, E, sel) => sumador(S, E)(sel);
// La misma cantidad de ratos en los mismos días, puestos donde más dejan; nunca más de tres en un día.
// Se parte de los ratos que mejor pagan y de cómo trabaja ahora, y se cambia de uno en uno mientras el total suba
export function planMejor(S, sel) {
  const E = espera(S), total = sumador(S, E), us = planUsual(S), fijos = sel.filter(c => E[c[0]][c[2]] === null), dias = [...new Set(sel.map(c => c[0]))].sort(), N = sel.length;
  const L = dias.flatMap(w => FR.map((_, y) => ({ c: `${w}|${y}`, q: E[w][y] }))).filter(x => x.q !== null).sort((a, b) => b.q - a.q || (a.c < b.c ? -1 : 1)).map(x => x.c);
  const cuenta = (R, w) => R.filter(c => c[0] === w).length, armar = orden => {
    const R = [...fijos]; for (const w of dias) if (!cuenta(R, w)) { const c = orden.find(c => c[0] === w); if (c) R.push(c); }
    for (const c of orden) if (R.length < N && !R.includes(c) && cuenta(R, c[0]) < 3) R.push(c); if (R.length < N) return null;
    for (let v = total(R).neto, sube = true; sube;) {
      sube = false; let mejor = null;
      for (let i = fijos.length; i < R.length; i++) for (const c of L) if (!R.includes(c) && (c[0] === R[i][0] || cuenta(R, c[0]) < 3 && cuenta(R, R[i][0]) > 1)) { const Z = [...R]; Z[i] = c; const z = total(Z).neto; if (z > v + .01) { v = z; mejor = Z; } }
      if (mejor) { R.splice(0, R.length, ...mejor); sube = true; }
    } return R;
  };
  const C = [armar(L), armar([...us.filter(c => L.includes(c)), ...L.filter(c => !us.includes(c))])].filter(Boolean); if (!C.length) return [...sel].sort();
  return C.sort((a, b) => total(b).neto - total(a).neto)[0].sort();
}

// ---- desde cuánto conviene un pedido ----
// Antes de cinco días, o sin ninguna gasolina apuntada, el número saldría de un supuesto: no se enseña
export const hayMinimo = S => S.dias.length >= 5 && S.dias.some(d => d.ech);
// Un pedido conviene si deja por minuto al menos lo que ya deja una hora de ese rato, después de la gasolina y el desgaste de esos km.
// Minutos supuestos: 12 de recoger y entregar, y 3 por km. Si regresa sin pedido (vacio), esos km se cuentan de ida y vuelta. Sin k, el promedio de todas sus horas.
export function minimo(S, k) {
  const L = todos(S).filter(d => d.min && !d.sup).slice(-30), r = juntar(L), p = k && porRato(S).find(x => x.k === k), hora = p?.n >= PROBADO ? p.hora : r.min && (r.ent - r.gas - r.moto) / (r.min / 60); if (!r.km || !(hora > 0)) return null;
  const cg = juntar(L.filter(d => d.gas > 0)), base = { hora, km: r.moto / r.km + (cg.km ? cg.gas / cg.km : 0) }, r2 = S.vacio ? 2 : 1, f = q => { const min = 12 + 3 * q * r2; return { min, q: Math.ceil(hora * min / 60 + base.km * q * r2) }; }; f.base = base; f.propio = p?.n >= PROBADO; return f;
}

// ---- a qué horario se le fue la semana ----
// Horas, lo que dejó cada hora y el total de cada horario. resto: días apuntados solo con el total
export function porHorario(S, desde, hasta) {
  const T = todos(S).filter(d => d.f >= desde && d.f <= hasta), L = T.filter(d => d.fr);
  return { F: FR.map(k => ({ ...medir(L, k), min: L.reduce((a, d) => a + (con(d, k) ? d.fr[k].min : 0), 0) })).filter(x => x.n), resto: T.filter(d => !d.fr || Object.values(d.fr).every(q => q.x)).length };
}
