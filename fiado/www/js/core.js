// Cuentas, fechas de pago y mensajes. Sin pantalla: se prueba con node.
export const DIA = 864e5;
export const hoy0 = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
export const nuevo = () => ({ v: 1, tienda: '', dueno: '', idioma: 'es', oculto: false, clientes: [], movs: [], respaldo: 0 });
export const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const dinero = c => { const n = Math.abs(c), q = Math.floor(n / 100).toString().replace(/\B(?=(\d{3})+$)/g, ','); return (c < 0 ? '-' : '') + 'Q' + q + (n % 100 ? '.' + String(n % 100).padStart(2, '0') : ''); };
export const movsDe = (db, cid) => db.movs.filter(m => m.cid === cid && !m.anulado).sort((a, b) => a.t - b.t);
export const saldo = (db, cid) => db.movs.reduce((s, m) => m.cid === cid && !m.anulado ? s + (m.tipo === 'fio' ? m.c : -m.c) : s, 0);
export const saldos = db => { const S = {}; for (const m of db.movs) if (!m.anulado) S[m.cid] = (S[m.cid] || 0) + (m.tipo === 'fio' ? m.c : -m.c); return S; };

// Desde cuándo debe: los pagos cubren primero lo más viejo.
export function debeDesde(db, cid) {
  const M = movsDe(db, cid); let pagado = M.filter(m => m.tipo === 'pago').reduce((s, m) => s + m.c, 0);
  for (const m of M) if (m.tipo === 'fio') { if (pagado >= m.c) pagado -= m.c; else return m.t; }
  return 0;
}
const ultimo = (a, m) => new Date(a, m + 1, 0).getDate();
// Días de pago de un cliente en un mes. La quincena cae el 15 y el último día.
function fechas(paga, a, m) {
  if (paga === 'mes') return [new Date(a, m, ultimo(a, m)).getTime()];
  if (paga === 'semana') { const o = []; for (let d = 1; d <= ultimo(a, m); d++) if (new Date(a, m, d).getDay() === 6) o.push(new Date(a, m, d).getTime()); return o; }
  if (paga === 'nose') return [];
  return [new Date(a, m, 15).getTime(), new Date(a, m, ultimo(a, m)).getTime()];
}
export function pagos(paga, ahora = Date.now()) {
  const h = hoy0(new Date(ahora)), d = new Date(h), F = [];
  for (const k of [-1, 0, 1]) { const x = new Date(d.getFullYear(), d.getMonth() + k, 1); F.push(...fechas(paga, x.getFullYear(), x.getMonth())); }
  F.sort((a, b) => a - b);
  return { antes: F.filter(f => f <= h).at(-1) ?? null, sigue: F.find(f => f > h) ?? null };
}
// Lo que pagaron este mes en los 10 días siguientes a un mensaje
export const trasMensaje = (db, ahora = Date.now()) => { const d = new Date(ahora), a = new Date(d.getFullYear(), d.getMonth(), 1).getTime(); return db.movs.reduce((s, m) => m.tras && !m.anulado && m.t >= a ? s + m.c : s, 0); };
const OTRA = 7; // si ya se le escribió y sigue debiendo, se vuelve a recordar a la semana
// A quién conviene cobrarle hoy y por qué.
export function tocaHoy(db, ahora = Date.now()) {
  const h = hoy0(new Date(ahora)), S = saldos(db), out = [];
  for (const c of db.clientes) {
    if (!(S[c.id] > 0)) continue;
    if (db.movs.some(m => m.cid === c.id && m.tipo === 'pago' && !m.ajuste && !m.anulado && m.t >= h)) continue; // hoy ya pagó algo
    const desde = debeDesde(db, c.id), dias = Math.round((h - hoy0(new Date(desde))) / DIA), aviso = c.aviso || 0;
    if (c.promesa) { if (hoy0(new Date(c.promesa)) > h) continue; if (aviso < hoy0(new Date(c.promesa)) || ahora - aviso > OTRA * DIA) { out.push({ c, s: S[c.id], por: hoy0(new Date(c.promesa)) < h ? 'promesaV' : 'promesa', dias, f: c.promesa }); } continue; }
    // Pasó su día de pago y no ha pagado: sigue en la lista, como atrasado, hasta que pague
    const p = pagos(c.paga || 'nose', ahora).antes, f = p === null ? null : pagos(c.paga, desde).sigue;
    if (f !== null) { if (f <= h && desde < p && (aviso < f || aviso < p || ahora - aviso > OTRA * DIA)) out.push({ c, s: S[c.id], por: f === h ? 'pago' : 'tarde', dias, f }); }
    else if (dias >= 30 && ahora - aviso > 14 * DIA) out.push({ c, s: S[c.id], por: 'viejo', dias });
  }
  const orden = { promesaV: 0, tarde: 0, promesa: 1, pago: 2, viejo: 3 }; out.sort((a, b) => orden[a.por] - orden[b.por] || (a.por === 'pago' || a.por === 'promesa' ? 0 : b.dias - a.dias) || b.s - a.s);
  // De las cuentas viejas, solo las cinco más atrasadas cada día: una lista de treinta no se cobra
  let v = 0; return out.filter(x => x.por !== 'viejo' || ++v <= 5);
}
export function resumen(db, ahora = Date.now()) {
  const h = hoy0(new Date(ahora)); let fio = 0, cobro = 0, n = 0;
  for (const m of [...db.movs, ...(db.idos || [])]) if (!m.anulado && m.t >= h && !m.inicial) { n++; if (m.tipo === 'fio') fio += m.c; else if (!m.devol) cobro += m.c; }
  const S = saldos(db); return { fio, cobro, n, total: Object.values(S).reduce((a, b) => a + Math.max(0, b), 0) };
}
// Lo que sigue sin pagarse de antes de una fecha: los pagos cubren primero lo más viejo
function atrasado(db, cid, antes) { const M = movsDe(db, cid), p = M.reduce((s, m) => m.tipo === 'pago' ? s + m.c : s, 0); return Math.max(0, M.reduce((s, m) => m.tipo === 'fio' && m.t <= antes ? s + m.c : s, 0) - p); }
// Resumen del mes: fiado, cobrado y cuentas viejas
export function mes(db, ahora = Date.now()) {
  const d = new Date(ahora), a = new Date(d.getFullYear(), d.getMonth(), 1).getTime(), S = saldos(db); let fio = 0, cobro = 0;
  for (const m of [...db.movs, ...(db.idos || [])]) if (!m.anulado && !m.inicial && m.t >= a && m.t <= ahora) m.tipo === 'fio' ? fio += m.c : m.devol ? 0 : cobro += m.c;
  const deben = db.clientes.filter(c => S[c.id] > 0).sort((x, y) => S[y.id] - S[x.id]);
  const viejas = deben.filter(c => ahora - debeDesde(db, c.id) > 30 * DIA);
  return { fio, cobro, total: deben.reduce((s, c) => s + S[c.id], 0), deben: deben.slice(0, 5).map(c => ({ c, s: S[c.id] })), viejas: viejas.length, viejasQ: viejas.reduce((s, c) => s + Math.min(S[c.id], atrasado(db, c.id, ahora - 30 * DIA)), 0) };
}
// Días seguidos cerrando el cuaderno. Se perdona un día (domingo o descanso).
export function cerrar(db, ahora = Date.now()) {
  const h = hoy0(new Date(ahora)), a = db.cerrado ? hoy0(new Date(db.cerrado)) : 0, dif = Math.round((h - a) / DIA);
  if (dif > 0) db.racha = dif <= 2 ? (db.racha || 0) + 1 : 1; db.cerrado = ahora; db.mejorRacha = Math.max(db.mejorRacha || 0, db.racha || 1); return db.racha;
}
export const racha = (db, ahora = Date.now()) => db.cerrado && Math.round((hoy0(new Date(ahora)) - hoy0(new Date(db.cerrado))) / DIA) <= 2 ? db.racha || 0 : 0;
// Avisos de los próximos 10 días, sin nombres ni cantidades porque se ven con el teléfono bloqueado.
export function avisos(db, ahora = Date.now()) {
  const h = new Date(hoy0(new Date(ahora))), S = saldos(db), out = [];
  for (let d = 0; d < 10; d++) {
    const dia = new Date(h.getFullYear(), h.getMonth(), h.getDate() + d), t0 = dia.getTime(), m = new Date(dia).setHours(8, 30), n = new Date(dia).setHours(18, 30);
    const cobra = db.clientes.filter(c => S[c.id] > 0 && (c.promesa ? hoy0(new Date(c.promesa)) === t0 : pagos(c.paga || 'nose', t0).antes === t0)).length;
    if (cobra && m > ahora) out.push({ id: 100 + d, t: m, que: 'cobro', n: cobra });
    if (n > ahora && !(d === 0 && (db.cerrado || 0) >= t0) && d < 4 && db.movs.length) out.push({ id: 200 + d, t: n, que: 'cierre' });
  }
  return out;
}
const saludo = d => d.getHours() < 12 ? 'Buenos días' : d.getHours() < 19 ? 'Buenas tardes' : 'Buenas noches';
// En el mensaje va el nombre, no el apodo del cuaderno: "Juan el del taller" -> "Juan"; "La de la esquina" -> sin nombre.
export const trato = n => /^(?:(la|el|los|las)\s|(hij[oa]|espos[oa]|mam[aá]|pap[aá]|niet[oa]|herman[oa]|suegr[oa]|cuñad[oa]|sobrin[oa]|prim[oa]|vecin[oa]|muchach[oa]|yerno|nuera|se[ñn]ora)\s+del?\s)/i.test(n) ? '' : n.replace(/\s+(la|el)\s+.*$/i, '').trim();
const firma = db => db.tienda ? `Le saludamos de ${db.tienda}.` : '';
// Tono según cuántas veces ya se le escribió desde su último pago.
// Lo que va entre paréntesis es una seña para el dueño: al cliente no se le manda
export const seña = n => n.replace(/\s*\([^)]*\)?/g, '').trim() || n;
export function mensaje(db, c, cual, ahora = Date.now()) {
  const d = new Date(ahora), Q = dinero(saldo(db, c.id)), i = `${saludo(d)}${trato(seña(c.nombre)) ? ', ' + trato(seña(c.nombre)) : ''}. ${firma(db)}`.trim();
  if (cual === 'recibo') { const p = movsDe(db, c.id).filter(m => m.tipo === 'pago' && !m.ajuste).at(-1), s = saldo(db, c.id); return `${i} Recibí su pago de ${dinero(p ? p.c : 0)}. ${s > 0 ? `Le quedan pendientes ${Q}.` : 'Su cuenta queda en cero.'} ¡Muchas gracias!`; }
  if (cual === 'cuenta') { const M = movsDe(db, c.id).slice(-8); return `${i} Le comparto su cuenta:\n${M.map(m => `${fechaCorta(m.t)}  ${m.tipo === 'fio' ? (m.nota || 'Fiado') : 'Su pago'}  ${m.tipo === 'fio' ? '' : '-'}${dinero(m.c)}`).join('\n')}\nTotal: ${Q}`; }
  const n = cual ?? Math.min(c.avisos || 0, 2);
  if (n === 0 && c.promesa && hoy0(new Date(c.promesa)) < hoy0(d)) return `${i} Habíamos quedado para el ${fechaCorta(c.promesa)} con su cuenta de ${Q}. ¿Será que puede pasar estos días? ¡Muchas gracias!`;
  if (n === 0) return `${i} Fíjese que tiene ${Q} pendientes en su cuenta. Cuando tenga un tiempito, aquí le esperamos. ¡Muchas gracias!`;
  if (n === 1) return `${i} Con mucha pena le molesto por su cuenta de ${Q}. ¿Será que me puede ayudar esta semana, aunque sea con un abono? Se lo voy a agradecer mucho.`;
  return `${i} Le escribo por su cuenta de ${Q}. Necesito surtir el negocio y su pago me ayudaría bastante. ¿Qué día le quedaría bien pasar? Gracias por su comprensión.`;
}
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
export const fechaLarga = t => { const d = new Date(t); return `${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}`; };
export const fechaCorta = t => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}`; };
// Los números de Guatemala tienen 8 dígitos.
export function telefono(s) { let n = String(s || '').replace(/\D/g, ''); if (n.startsWith('00')) n = n.slice(2); if (n.length === 8) return '502' + n; return n.length >= 10 && n.length <= 15 ? n : ''; }
// Sin número, WhatsApp muestra la lista de contactos y la persona escoge
export const enlace = (tel, txt) => `https://wa.me/${telefono(tel)}?text=${encodeURIComponent(txt)}`;
// Cuaderno dañado: se rescata lo que sí se puede leer, en vez de no abrir.
const buenosP = p => Object.fromEntries(Object.entries(p && typeof p === 'object' ? p : {}).filter(([, x]) => x && typeof x.n === 'string' && x.n && Number.isInteger(x.u) && x.u > 0 && Number.isFinite(x.t)));
// La misma línea dos veces (un archivo unido a mano) contaría doble
const unicos = L => { const v = new Set(); return L.filter(x => !(x?.id && v.has(x.id)) && (v.add(x?.id), true)); };
const ent = n => Number.isInteger(n) && n > 0;
// Un precio dañado en una cosa no puede dañar lo que se apunte después
function sanaItems(M) { for (const m of M) if (m.items) { if (!Array.isArray(m.items) || !m.items.length || !m.items.every(x => x && typeof x.n === 'string' && ent(x.c))) { delete m.items; continue; } for (const x of m.items) { if (!ent(x.u)) delete x.u; if (!(Number.isFinite(x.q) && x.q > 0)) x.q = 1; if (typeof x.p !== 'string') delete x.p; } } return M; }
export function sanar(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.clientes) || !Array.isArray(d.movs)) return null;
  const clientes = unicos(d.clientes.filter(c => c && typeof c.id === 'string' && typeof c.nombre === 'string')), ids = new Set(clientes.map(c => c.id));
  const movs = unicos(d.movs).filter(m => m && ids.has(m.cid) && Number.isInteger(m.c) && m.c > 0 && ['fio', 'pago'].includes(m.tipo) && Number.isFinite(m.t));
  sanaItems(movs);
  const x = { ...nuevo(), ...d, clientes, movs, precios: buenosP(d.precios) }; for (const k of ['tienda', 'dueno']) if (typeof x[k] !== 'string') x[k] = ''; if (!['es', 'en', 'ko'].includes(x.idioma)) x.idioma = 'es';
  return { db: x, perdidos: d.clientes.length - clientes.length + d.movs.length - movs.length };
}
// De varias versiones guardadas, la primera que abre; las que no, se devuelven para no botarlas.
export function rescatar(textos) {
  for (const [i, s] of textos.entries()) { if (!s) continue; let r = null; try { r = sanar(JSON.parse(s)); } catch { } if (r && (i === 0 || r.db.clientes.length)) return { ...r, cual: i }; }
  return null;
}
export const ultimoFio = (db, cid) => movsDe(db, cid).filter(m => m.tipo === 'fio' && !m.inicial).at(-1);
// Precio por unidad de la última vez que se fió ese producto
export function precio(db, p, llave = x => x) { const h = Object.hasOwn(db.precios || {}, p) && db.precios[p]; for (let i = db.movs.length - 1; i >= 0; i--) { const m = db.movs[i]; if (h && m.t < h.t) return h.u; if (m.anulado || !m.items) continue; const x = m.items.find(x => !x.solo && x.p && llave(x.p) === p && x.q > 0); if (x) return x.u || Math.round(x.c / x.q); } return h?.u || 0; }

export function leerRespaldo(txt) {
  const d = JSON.parse(txt);
  if (!d || d.v !== 1 || !Array.isArray(d.clientes) || !Array.isArray(d.movs)) throw new Error('formato');
  if (d.clientes.some(c => typeof c.id !== 'string' || typeof c.nombre !== 'string')) throw new Error('formato');
  const ids = new Set(d.clientes.map(c => c.id));
  if (d.movs.some(m => !ids.has(m.cid) || !Number.isInteger(m.c) || m.c <= 0 || !['fio', 'pago'].includes(m.tipo) || !Number.isFinite(m.t))) throw new Error('formato');
  d.clientes = unicos(d.clientes); d.movs = unicos(d.movs); sanaItems(d.movs); return { ...nuevo(), ...d, precios: buenosP(d.precios) };
}

// Lo más bonito que pasó hoy, siempre cierto: quién quedó en cero, si entró más de lo que se fió, o que nada quedó sin apuntar.
export function frase(db, ahora = Date.now()) {
  const h = hoy0(new Date(ahora)), S = saldos(db), r = resumen(db, ahora), hoy = db.movs.filter(m => !m.anulado && m.t >= h);
  const cero = [...new Set(hoy.filter(m => m.tipo === 'pago' && !m.ajuste).map(m => m.cid))].filter(i => !S[i]).map(i => db.clientes.find(c => c.id === i)?.nombre).filter(Boolean);
  if (cero.length === 1) return ['frCero', { n: cero[0] }];
  if (cero.length) return ['frCeros', { n: cero.length }];
  if (r.cobro > r.fio) return ['frMas', {}];
  const antes = db.movs.reduce((n, m) => m.anulado || m.t >= h - 6 * DIA ? n : n + (m.tipo === 'fio' ? m.c : -m.c), 0);
  if (antes > 0 && r.total < antes) return ['frBaja', { q: dinero(antes - r.total) }];
  return ['frTodo', {}];
}

// En cuántos días suele pagar: cada pago cubre primero lo más viejo. Con menos de dos pagos todavía no se sabe.
export function sueleTardar(db, cid) {
  const M = movsDe(db, cid), F = M.filter(m => m.tipo === 'fio').map(m => ({ ...m, q: m.c })), P = M.filter(m => m.tipo === 'pago' && !m.devol && !m.ajuste); if (P.length < 2) return null;
  // Un abono del mismo día a algo que sigue sin pagarse no dice todavía cómo paga
  let q = 0, d = 0;
  for (const p of P) { let r = p.c; for (const f of F) { if (!r || f.t > p.t) break; const u = Math.min(f.q, r); f.q -= u; r -= u; if (!f.inicial) { q += u; d += u * Math.round((hoy0(new Date(p.t)) - hoy0(new Date(f.t))) / DIA); } } }
  const n = q ? Math.round(d / q) : null; return n === 0 && F.reduce((a, f) => a + f.q, 0) > q ? null : n;
}
// Lo apuntado un día, y el día anterior o siguiente en que se apuntó algo
export const delDia = (db, d) => db.movs.filter(m => !m.anulado && !m.inicial && hoy0(new Date(m.t)) === d).sort((a, b) => b.t - a.t);
export const otroDia = (db, d, k) => { let x = 0; for (const m of [...db.movs, ...(db.idos || [])]) { if (m.anulado || m.inicial) continue; const y = hoy0(new Date(m.t)); if (k < 0 ? y < d && y > x : y > d && (!x || y < x)) x = y; } return x; };
export const deHoy = (db, ahora = Date.now()) => db.movs.filter(m => !m.anulado && !m.inicial && m.t >= hoy0(new Date(ahora))).sort((a, b) => b.t - a.t);
// Lo que le debían al terminar cada una de las últimas 8 semanas; la última es hoy.
export function semanas(db, ahora = Date.now()) {
  const M = db.movs.filter(m => !m.anulado); if (!M.length) return []; const ini = Math.min(...M.map(m => m.t)), h = new Date(hoy0(new Date(ahora))), out = [];
  for (let k = 0; k < 8; k++) { const dia = new Date(h.getFullYear(), h.getMonth(), h.getDate() - 7 * k).getTime(), f = k ? dia + DIA - 1 : ahora; if (f < ini) break; const S = saldos({ movs: M.filter(m => m.t <= f) }); out.unshift({ t: dia, q: Object.values(S).reduce((a, b) => a + Math.max(0, b), 0) }); }
  return out;
}
