// Reglas del cuchubal. Sin pantalla ni almacenamiento, para poder probarlas solas.
//
// Un cuchubal: { id, name, amount, freq, start, day?, selfPays, people: [{ id, name, phone }],
//   people[].desde: desde qué turno pone quien entró a medio camino y no se puso al día. people[].yo: es quien organiza.
//   antes: [{ hasta, a }] cuotas anteriores: los turnos menores que hasta se juntaron con a. amount es la de ahora.
//   fechas: [{ hasta, start, day? }] los turnos menores que hasta conservan las fechas que tenían; start es la de ahora.
//   relevos: [{ r, de, a, at }] desde el turno r, a paga y recibe en el lugar de de. Lo de antes sigue a nombre de de.
//   salidas: [{ id, r }] un lugar que se quitó en el turno r sin que nadie lo tomara. En los turnos de antes sigue contando, solo por lo que de verdad puso.
//   dice: { id: turno + 1 } quien dice que ya pagó y todavía no se ha visto el dinero. No cuenta como pago; se borra cuando ya no debe nada. dioAntes: lo que ya se entregó de deudas de antes de usar la app.
//   hechos: [{ at, c: "cuota" | "alta" | "relevo" | "baja" | "salida", ... }] para los movimientos.
//   turns: [id de persona, uno por turno], round, from, old: { turno: { id: cantidad } },
//   pays: [{ r, id, a, at, k, by?, note?, off?, own?, net? }], out: { turno: { a, at, own?, net?, more?, dev? } }, how, draw?: { at, n, moved }, changes: [{ r?, s }], rem: {} }
// k une las partes de un mismo pago. off: cuándo se quitó; un pago quitado no cuenta, pero queda en los movimientos.
// En una entrega, a es lo que se le reconoce a quien recibe; own y net, la parte que no se le dio en la mano porque era su cuota o su deuda.
// Una persona puede tener dos números: aparece dos veces en turns y debe dos cuotas.
// from: en qué turno se empezó a usar la app. De los turnos anteriores solo se sabe lo que está en old.
export const DAY = 864e5;
const at = (y, m, d) => new Date(y, m, d, 12);
const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
export const parseDate = s => { const [y, m, d] = s.split("-").map(Number); return at(y, m - 1, d); };
export const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const daysBetween = (a, b) => Math.round((at(b.getFullYear(), b.getMonth(), b.getDate()) - at(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
export const newId = () => "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const money = n => "Q" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const r2 = n => Math.round(n * 100) / 100;
/** Lee una cantidad escrita a mano: "1,500", "Q 300", "250.50", "250,50". */
export const toNumber = s => { let x = String(s).replace(/[Qq\s]/g, "").replace(/^(\d{4,})[.,](\d\d)\d$/, "$1.$2"); x = /[.,]\d{1,2}$/.test(x) ? x.replace(/[.,](?=.*[.,])/g, "").replace(",", ".") : x.replace(/[.,]/g, ""); const n = Number(/^0[.,]\d+$/.test(String(s).trim()) ? String(s).trim().replace(",", ".") : x); return n > 0 && n < 1e7 ? Math.round(n * 100) / 100 : 0; };

/** Fecha del turno i (desde 0). freq: s = semana, d = cada 14 días, q = quincena (15 y fin de mes), m = mes. */
export function turnDate(g, i) {
  const de = (g.fechas || []).find(x => i < x.hasta) || g, s = parseDate(de.start), y = s.getFullYear(), m = s.getMonth();
  const d = (g.freq === "m" && de.day) || s.getDate(); // day: el día acordado, aunque el primer mes sea más corto
  if (g.freq === "s" || g.freq === "d") return at(y, m, d + (g.freq === "s" ? 7 : 14) * i);
  if (g.freq === "m") { const n = at(y, m + i, 1); return at(n.getFullYear(), n.getMonth(), Math.min(d, lastDay(n.getFullYear(), n.getMonth()))); }
  const k = (d <= 15 ? 0 : 1) + i, n = at(y, m + Math.floor(k / 2), 1);
  return at(n.getFullYear(), n.getMonth(), k % 2 ? lastDay(n.getFullYear(), n.getMonth()) : 15);
}
/** Primera fecha de la ronda, si el turno k se entrega el día d. */
export function startFor(freq, d, k = 0) {
  const x = parseDate(d), y = x.getFullYear(), m = x.getMonth(), n = x.getDate();
  if (freq === "s" || freq === "d") return isoDate(at(y, m, n - (freq === "s" ? 7 : 14) * k));
  if (freq === "m") { const p = at(y, m - k, 1); return isoDate(at(p.getFullYear(), p.getMonth(), Math.min(n, lastDay(p.getFullYear(), p.getMonth())))); }
  const h = 2 * m + (n <= 15 ? 0 : 1) - k, p = at(y, Math.floor(h / 2), 1), second = ((h % 2) + 2) % 2;
  return isoDate(at(p.getFullYear(), p.getMonth(), second ? lastDay(p.getFullYear(), p.getMonth()) : 15));
}

/** Cada cuánto se junta, si se escogió mal. Solo en el primer turno: después cambiaría fechas que ya pasaron. */
export function setFreq(g, f) { if (g.round || f === g.freq) return false; const v = isoDate(turnDate(g, 0)); g.freq = f; g.fechas = []; g.start = v; if (f === "m") g.day = parseDate(v).getDate(); else delete g.day; if (f === "q") g.start = isoDate(turnDate(g, 0)); return true; }
/** Mueve la fecha del turno de ahora y de los que siguen. Los que ya se entregaron con la app conservan la suya. */
export function moverFecha(g, v) {
  const r = g.round, antes = (g.fechas || []).find(x => r - 1 < x.hasta) || g; g.fechas = (g.fechas || []).filter(x => x.hasta < r);
  if (r > 0) g.fechas.push({ hasta: r, start: antes.start, ...(antes.day ? { day: antes.day } : {}) });
  const de = isoDate(turnDate(g, r)); g.start = startFor(g.freq, v, r); if (g.freq === "m") g.day = parseDate(v).getDate();
  const f = isoDate(turnDate(g, r)); if (f !== de) hecho(g, { c: "fecha", r, de, f });
}

export const finished = g => g.round >= g.turns.length;
export const person = (g, id) => g.people.find(p => p.id === id);
export const receiver = (g, r = g.round) => person(g, g.turns[r]);
export const daysLeft = (g, now = new Date(), r = g.round) => daysBetween(now, turnDate(g, r));
export const started = g => g.round > (g.from || 0) || g.pays.length > 0;
/** La cuota de cada turno: si el grupo la cambió, los turnos de antes conservan la suya. */
export const fee = (g, r = g.round) => (g.antes || []).find(x => r < x.hasta)?.a ?? g.amount;
/** Quién pone por el lugar i en el turno r. Con un relevo, quien se fue responde por lo de antes y quien entró por lo que sigue. */
export function holder(g, i, r = g.round) {
  let id = g.turns[i]; const l = g.relevos || [];
  for (const x of l) if (id === x.de && r >= x.r) id = x.a;
  for (const x of [...l].reverse()) if (id === x.a && r < x.r) id = x.de;
  return id;
}
/** De quién era en el turno r un lugar que después se quitó, si en ese turno todavía existía. */
const antesDeSalir = (g, r) => (g.salidas || []).filter(x => r < x.r).map(x => { let id = x.id; for (const y of [...(g.relevos || [])].reverse()) if (id === y.a && r < y.r) id = y.de; return id; });
/** Cuotas que le tocan a una persona en el turno r. */
export const shares = (g, id, r = g.round) => (r < (person(g, id)?.desde || 0) ? 0 : g.turns.filter((_, i) => holder(g, i, r) === id && (g.selfPays || i !== r)).length);
export const due = (g, id, r = g.round) => r < (g.from || 0) ? g.old?.[r]?.[id] || 0 : r2(fee(g, r) * shares(g, id, r) + (antesDeSalir(g, r).includes(id) ? Math.max(0, put(g, id, r) - fee(g, r) * shares(g, id, r)) : 0));
/** Lo que se junta en un turno si todos ponen. */
export const pot = (g, r = Math.min(g.round, g.turns.length - 1)) => r2(fee(g, r) * g.turns.filter((_, i) => (g.selfPays || i !== r) && r >= (person(g, holder(g, i, r))?.desde || 0)).length + [...new Set(antesDeSalir(g, r))].reduce((s, id) => s + Math.max(0, put(g, id, r) - fee(g, r) * shares(g, id, r)), 0));
/** De la cuota de este turno: cuántas ya están completas y cuántas son. Quien tiene dos números cuenta dos veces, igual que en la lista. */
export const tally = (g, r = g.round) => { let n = 0, p = 0; for (const x of g.people) { const k = shares(g, x.id, r); n += k; p += Math.min(k, Math.floor((put(g, x.id, r) + .001) / fee(g, r))); } return { n, p, d: n > payers(g, r).length }; };
export const put = (g, id, r = g.round) => g.pays.reduce((s, p) => p.r === r && p.id === id && !p.off ? s + p.a : s, 0);
export const lack = (g, id, r = g.round) => Math.max(0, r2(due(g, id, r) - put(g, id, r)));
/** Quienes ponen en este turno. Si el que recibe no pone, no sale. */
export const payers = (g, r = g.round) => g.people.filter(p => due(g, p.id, r) > 0);
export const paidList = (g, r = g.round) => payers(g, r).filter(p => !lack(g, p.id, r));
export const pendingList = (g, r = g.round) => payers(g, r).filter(p => lack(g, p.id, r));
export const received = (g, r = g.round) => g.pays.reduce((s, p) => p.r === r && !p.off ? s + p.a : s, 0);

/** Lo que cada quien debe de turnos que ya se entregaron. */
export const debts = g => g.people.map(p => {
  const rounds = []; for (let r = 0; r < Math.min(g.round, g.turns.length); r++) { const a = lack(g, p.id, r); if (a) rounds.push({ r, a }); }
  return { p, rounds, a: r2(rounds.reduce((s, x) => s + x.a, 0)) };
}).filter(d => d.a);
/** De quién es el dinero que falta del turno r: null si quien organiza ya puso todo eso de su bolsa; undefined si es de antes de usar la app. */
export const owedTo = (g, r, id) => { if (r < (g.from || 0)) return undefined; const c = covered(g, r); if (!(c > 0)) return receiver(g, r); const nuevo = x => (g.hechos || []).some(h => h.c === "alta" && h.id === x && h.r > r), viejos = pendingList(g, r).filter(p => !nuevo(p.id)).reduce((s, p) => s + lack(g, p.id, r), 0); return (id && nuevo(id) && viejos >= c - .01) || viejos > c + .01 ? receiver(g, r) : null; }; // lo que puso quien organiza era por quienes ya estaban, no por quien entró después
/** Quiénes cambiaron de fecha respecto a un orden anterior. */
export const moved = (g, antes) => g.turns.flatMap((id, i) => (antes[i] === id ? [] : [i]));
/** Lo que quien organiza puso de su bolsa en un turno y todavía no recupera. */
export const covered = (g, r) => Math.max(0, r2(dado(g, r) - received(g, r)));
/** Lo que salió por el turno r, menos lo que ya regresó porque alguien se salió (dev). */
const dado = (g, r) => r2((g.out[r]?.a || 0) - (g.out[r]?.dev || 0));
/** Lo que quien organiza puso por alguien que después se salió: ya no lo debe nadie de la lista y lo tiene quien recibió ese turno. */
export const demas = g => { const l = []; for (let r = g.from || 0; r < Math.min(g.round, g.turns.length); r++) { const a = Math.min(covered(g, r), r2(dado(g, r) - pot(g, r))); if (a > .001) l.push({ r, a, p: receiver(g, r), por: (g.salidas || []).filter(x => r < x.r && put(g, x.id, r) < fee(g, r) && !devuelta(g, x.id, r)).map(x => person(g, x.id)).filter((x, i, m) => m.indexOf(x) === i) }); } return l; };
/** Esa cuota sí se puso, y después se le devolvió. */
export const devuelta = (g, id, r) => g.pays.some(p => p.id === id && p.r === r && p.off && p.sale);
/** Ya le regresaron esa parte a quien organiza. */
export function regresa(g, r, now = Date.now()) { const x = demas(g).find(y => y.r === r); if (!x) return; g.out[r].dev = r2((g.out[r].dev || 0) + x.a); hecho(g, { c: "regreso", id: x.p.id, r, a: x.a, at: now }); }
/** Nadie le debe nada a nadie. */
export const limpia = g => !debts(g).length && !shorts(g).length && !toHand(g).length && !porDevolver(g).length && !demas(g).length && !prestado(g).length;
/** Ya pasó la fecha del turno r. Entregar antes de la fecha no vuelve deudor a quien todavía está a tiempo. */
export const overdue = (g, r) => r < (g.from || 0) || daysLeft(g, new Date(), r) < 0;
/** Lo que a cada quien le falta recibir de su turno. */
export const shorts = g => { const out = []; for (let r = g.from || 0; r < Math.min(g.round, g.turns.length); r++) { const a = r2(pot(g, r) - (g.out[r]?.a || 0)); if (a > .001) out.push({ r, a, p: receiver(g, r) }); } return out; };
/** Dinero que ya llegó de un turno cerrado y todavía no se le entrega a quien lo recibía. */
export const toHand = g => {
  const out = []; for (let r = g.from || 0; r < Math.min(g.round, g.turns.length); r++) { const a = r2(Math.min(received(g, r), pot(g, r)) - (g.out[r]?.a || 0)); if (a > 0) out.push({ r, a, p: receiver(g, r) }); }
  return out;
};

/** Anota un pago; las partes que cubren varios turnos llevan la misma k. */
export function add(g, id, parts, x = {}) { const k = g.pays.reduce((m, p) => Math.max(m, p.k || 0), 0) + 1; for (const p of parts) g.pays.push({ ...p, id, k, at: Date.now(), ...x }); if (g.dice && !avisado(g, id)) delete g.dice[id]; return k; }
/** Los pagos que se pueden quitar de un turno: los que no salieron de una entrega. */
const mine = (g, id, r) => g.pays.filter(p => p.r === r && p.id === id && !p.off && !p.own && p.net === undefined);
/** Si la cuota de este turno vino de un solo pago que no cubre nada más, otro toque la quita. Si no, hay que escoger qué pago quitar. */
export const single = (g, id, r = g.round) => { const l = mine(g, id, r); return l.length === 1 && g.pays.filter(p => p.k === l[0].k && p.id === id).length === 1; };
/** El dinero que quien organiza debe tener ahora en la mano, y de quién es cada parte. Lo que puso de su bolsa (mio) va aparte: no se resta, porque lo que hay en la mano es de otros. */
export function inHand(g) {
  const l = []; let antes = 0; for (let r = 0; r < (g.from || 0); r++) antes += received(g, r); antes = r2(antes - (g.dioAntes || 0)); if (antes > 0) l.push({ k: "antes", a: r2(antes) });
  for (let r = g.from || 0; r < g.turns.length; r++) { const a = r2(received(g, r) - dado(g, r)); if (a) l.push({ k: r >= g.round ? "turno" : a > 0 ? "entregar" : "suyo", r, a }); }
  for (const h of porDevolver(g)) if (resta(h).mano) l.push({ k: "devolver", r: h.r, id: h.id, a: h.mano });
  for (const h of prestado(g)) l.push({ k: "prestado", id: h.id, de: h.de, a: -debeme(h) });
  const suma = f => r2(l.filter(f).reduce((s, x) => s + x.a, 0)); return { a: suma(x => x.a > 0), mio: Math.abs(suma(x => x.a < 0)), l };
}
/** Dice que ya pagó, pero quien organiza todavía no ve el dinero. */
export const avisado = (g, id) => !!g.dice?.[id] && (debts(g).some(d => d.p.id === id) || deHoy(g, id));
/** Lo que dijo que pagó es de este turno, no de uno que ya se entregó. En dice va el turno en que lo dijo, más uno. */
export const deHoy = (g, id) => g.dice?.[id] === g.round + 1 && !finished(g) && lack(g, id) > 0;
/** Cuánto dice que pagó. */
export const dicho = (g, id) => r2((debts(g).find(d => d.p.id === id)?.a || 0) + (deHoy(g, id) ? lack(g, id) : 0));
/** Lo que quien organiza le devolvió de su bolsa a alguien que se fue, y quien entró todavía le debe. */
export const prestado = g => (g.hechos || []).filter(h => h.c === "relevo" && h.mio && !h.ok);
/** Lo que todavía le debe a quien organiza. */
export const debeme = h => r2(h.dev - (h.cobrado || 0));
/** Quien entró le paga a quien organiza, todo o una parte. */
export function cobrar(g, h, a, at = Date.now()) { h.cobrado = r2((h.cobrado || 0) + a); if (debeme(h) <= 0) h.ok = at; hecho(g, { c: "cobro", id: h.id, de: h.de, a, at, ...(at < Date.now() - DAY / 2 ? { by: Date.now() } : {}) }); }
/** Lo que falta devolverle a quien se salió: cada quien le devuelve lo suyo cuando puede. */
export const resta = h => { const de = h.de.filter(x => !x.ok), mano = h.manoOk ? 0 : h.mano; return { de, mano, a: h.ok ? 0 : r2(mano + de.reduce((s, x) => s + x.a, 0)) }; };
/** Marca como devuelta la parte de cada quien (y la de quien organiza, con mano). Devuelve cuánto fue. */
export function devolver(g, h, ids, mano, now = Date.now()) { const antes = resta(h).a; for (const x of h.de) if (ids.includes(x.id)) x.ok ||= now; if (mano) h.manoOk ||= now; const a = r2(antes - resta(h).a); if (!resta(h).a) h.ok = now; if (a) hecho(g, { c: "devuelto", id: h.id, a, at: now, ...(ids.length ? { q: [...ids, ...(mano ? [""] : [])] } : {}), ...(h.k ? { k: h.k } : {}) }); return a; }
/** Se anotó por error que ya se le había devuelto: vuelve a quedar pendiente. */
export function noDevuelto(g, at, id) {
  const x = (g.hechos || []).find(h => h.c === "devuelto" && h.at === at && h.id === id), s = x && !g.turns.includes(id) && g.hechos.findLast(h => h.c === (x.k ? "sobra" : "salida") && h.id === id && h.at <= at && (!x.k || h.k === x.k));
  const q = x?.q || [""]; if (!s || (q.includes("") && !s.manoOk && q.length > 1)) return false;
  for (const i of q) if (i) for (const y of s.de) { if (y.id === i) delete y.ok; } else if (s.manoOk) delete s.manoOk; else { s.mano = r2(s.mano + x.a); s.a = r2(s.a + x.a); }
  delete s.ok; g.hechos = g.hechos.filter(h => h !== x); return true;
}
/** Lo que quien ya recibió le devolvió a gente que se salió. */
export const devolvio = (g, id) => r2((g.hechos || []).reduce((s, h) => s + (h.c === "salida" ? h.de.reduce((q, x) => q + (x.ok && (!id || x.id === id) ? x.a : 0), 0) : 0), 0));
/** A quien falta devolverle dinero: se salió sin relevo, o la cuota bajó y ya había adelantado de más. */
export const porDevolver = g => (g.hechos || []).filter(h => (h.c === "salida" || h.c === "sobra") && resta(h).a > 0);
/** Marca o desmarca la cuota de este turno. Lo que se quita siempre queda a la vista en los movimientos. */
export function toggle(g, id, now = Date.now()) {
  if (finished(g)) return; const a = lack(g, id);
  if (a) return void add(g, id, [{ r: g.round, a }], { at: now });
  const p = single(g, id) && mine(g, id, g.round)[0]; if (p) p.off = now;
}
/** Recién anotado y todavía no visto por el grupo. */
export const fresh = (p, now = Date.now()) => !p.pub && !p.by && !p.note && (p.by || p.at) > now - 2 * 60e3;
export const tapped = (g, id) => mine(g, id, g.round)[0];
/** Quita un pago entero, con todas sus partes. Siempre queda a la vista en los movimientos. Lo que se hizo con ese dinero (devolver lo que sobraba, entregar lo de antes) se quita con él. */
export function unpay(g, id, k, now = Date.now()) {
  const fuera = !g.turns.includes(id) && (g.salidas || []).some(x => x.id === id), l = g.pays.filter(p => p.k === k && p.id === id && !p.off);
  for (const p of l) {
    const o = g.out[p.r], mano = o ? Math.max(0, r2(received(g, p.r) - o.a)) : 0; p.off = now; if (o && !p.own && p.k <= (o.tope ?? p.k)) o.mine = r2(Math.min(o.a, (o.mine || 0) + Math.max(0, p.a - mano))); // quien organiza terminó poniendo esa parte
    if (fuera && g.old?.[p.r]?.[id]) g.old[p.r][id] = put(g, id, p.r); // quien ya se salió no vuelve a deber
    if (fuera) for (const h of g.hechos || []) if (h.c === "salida" && h.id === id) { let q = p.a; for (const x of h.de) if (!x.ok && q > 0 && (p.r < (g.from || 0) || x.id === g.turns[p.r])) { const a = Math.min(x.a, q); x.a = r2(x.a - a); h.a = r2(h.a - a); q = r2(q - a); } h.de = h.de.filter(y => y.a > 0); }
  }
  let ya = 0; for (let r = 0; r < (g.from || 0); r++) ya += received(g, r); let menos = r2((g.dioAntes || 0) - ya);
  if (menos > 0) { g.dioAntes = r2(ya); for (const h of [...(g.hechos || [])].reverse()) if (h.c === "antes" && menos > 0) { const a = Math.min(h.a, menos); h.a = r2(h.a - a); menos = r2(menos - a); } g.hechos = g.hechos.filter(h => h.c !== "antes" || h.a > 0); }
  if (!fuera) jala(g, id); // lo que queda completa primero este turno
  if (g.hechos) g.hechos = g.hechos.filter(h => !((h.c === "sobra" || h.c === "devuelto") && h.k === k && h.id === id)); }
/** Los pagos de una persona, uno por uno, el más reciente primero. */
export function payments(g, id) {
  const m = new Map(); for (const p of g.pays) if ((!id || p.id === id) && p.at) { const c = p.id + ":" + p.k + ":" + (p.own ? "o" : ""); if (m.has(c)) { const x = m.get(c); x.a = r2(x.a + p.a); x.parts.push(p); } else m.set(c, { ...p, parts: [p] }); }
  for (const x of m.values()) if (x.off && x.parts.some(p => !p.off)) { delete x.off; delete x.sale; } // una parte se devolvió y el resto sigue contando
  return [...m.values()].sort((a, b) => b.at - a.at);
}
/** Reparte un pago: primero lo más atrasado, después este turno y, si sobra, los que vienen. Se redondea en cada paso para no dejar un pago de Q0.00. */
export function split(g, id, amount) {
  const parts = []; for (let r = 0; r < g.turns.length && amount > 0; r++) { const a = Math.min(amount, lack(g, id, r)); if (a) { parts.push({ r, a }); amount = r2(amount - a); } }
  return parts;
}
export function pay(g, id, amount, when = Date.now(), now = Date.now(), note = "") {
  const parts = split(g, id, amount); if (parts.length) add(g, id, parts, { at: when, by: now, ...(note ? { note } : {}) });
  return parts;
}

/** Lo que quien recibe no ha puesto de su propia cuota. */
export const selfLack = g => (g.selfPays ? lack(g, g.turns[g.round]) : 0);
/** Cierra el turno. cash es lo que se le dio en la mano. Su propia cuota, si no la había puesto, se le descuenta;
    con discount, también lo que debía: esa deuda queda pagada y el dinero, por entregar a quien le tocaba. */
export function close(g, cash, now = Date.now(), discount = false, by = 0) {
  if (finished(g)) return;
  const r = g.round, id = g.turns[r], d = discount && debts(g).find(x => x.p.id === id), falta = selfLack(g), net = d ? d.a : 0;
  if (d) add(g, id, d.rounds, { at: now, net: r });
  const own = Math.max(0, Math.min(falta, r2(pot(g) - cash - net))); if (own) add(g, id, [{ r, a: own }], { at: now, own: 1 }); // si se le dio más, la parte que no se le descontó la sigue debiendo
  else if (falta && !net && r2(received(g, r) + falta) === pot(g)) add(g, id, [{ r, a: falta }], { at: now, own: 1 }); // los demás ya pusieron y se le dio completo: es que sí la había puesto
  g.out[r] = { a: r2(cash + own + net), at: now, tope: g.pays.reduce((m, p) => Math.max(m, p.k || 0), 0), ...(by && by !== now ? { by } : {}), ...(own ? { own } : {}), ...(net ? { net } : {}) }; const m = covered(g, r); if (m) g.out[r].mine = m; g.round++;
}
/** Lo que de verdad se le puso en la mano. */
export const gave = o => r2(o.a - (o.own || 0) - (o.net || 0));
/** Quien recibió el último turno ya le devolvió su parte a alguien que se salió después: esa entrega ya no se deshace. */
export const conDevuelto = g => (g.salidas || []).filter(x => x.r >= g.round).map(x => x.id).filter(id => (g.hechos || []).some(h => h.c === "salida" && h.id === id && h.de.some(y => y.ok && y.id === g.turns[g.round - 1])));
export function reopen(g) {
  if (g.round <= (g.from || 0)) return;
  g.round--; hecho(g, { c: "vuelta", id: g.turns[g.round], r: g.round, a: gave(g.out[g.round]) }); delete g.out[g.round]; g.pays = g.pays.filter(p => p.net !== g.round && (p.r !== g.round || !p.own)); g.changes = (g.changes || []).filter(c => c.r !== g.round); g.told = (g.told || []).filter(r => r !== g.round);
  // Lo que alguien que se salió puso en ese turno ya no lo tiene quien recibió: volvió a manos de quien organiza.
  for (const h of porDevolver(g)) { const x = h.c === "salida" && h.de.find(y => y.id === g.turns[g.round] && !y.ok), a = x ? Math.min(x.a, put(g, h.id, g.round)) : 0; if (a > 0) { saca(g, h.id, g.round, a, Date.now()); x.a = r2(x.a - a); if (h.manoOk) { h.a = r2(h.a - h.mano); h.mano = 0; delete h.manoOk; } /* lo que ya devolvió quien organiza queda en su propio movimiento */ h.mano = r2(h.mano + a); h.de = h.de.filter(y => y.a > 0); } }
  for (const p of g.people) acomoda(g, p.id); // si la cuota bajó en medio, lo que sobra sigue contando
}
/** Cambia lo que alguien debía de antes de usar la app. Lo que ya pagó de eso no se pierde. */
export function setOld(g, id, a) {
  let r = Object.keys(g.old).map(Number).find(i => g.old[i][id]); if (r === undefined) { r = g.from - 1; while (r > 0 && g.turns[r] === id) r--; }
  (g.old[r] ??= {})[id] = Math.max(a, put(g, id, r)); if (!g.old[r][id]) delete g.old[r][id];
}
export const oldDebt = (g, id) => Object.values(g.old).reduce((s, o) => s + (o[id] || 0), 0);
export function handOver(g, r, now = Date.now(), cuanto, by) { const x = toHand(g).find(h => h.r === r); if (x) { const o = g.out[r], a = Math.min(r2(pot(g, r) - o.a), cuanto || x.a), m = r2(a - x.a); g.out[r] = { ...o, a: r2(o.a + a), more: [...(o.more || []), { a, at: now, ...(by ? { by } : {}), ...(m > 0 ? { mine: m } : {}) }] }; } }

/** Cambia dos turnos entre sí. Los que ya recibieron no se mueven. */
export function swap(g, i, j) {
  if (i === j || Math.min(i, j) < g.round || Math.max(i, j) >= g.turns.length || g.turns[i] === g.turns[j] || (Math.min(i, j) === g.round && (later(g, g.turns[i]) || later(g, g.turns[j])))) return false;
  (g.swaps ??= []).push({ at: Date.now(), a: g.turns[i], r: j, b: g.turns[j], q: i });
  [g.turns[i], g.turns[j]] = [g.turns[j], g.turns[i]]; for (const p of g.people) { acomoda(g, p.id); jala(g, p.id); } return true; /* si quien recibe no pone, lo que ya había puesto pasa a su próxima cuota */
}
const hecho = (g, x) => (g.hechos ??= []).push({ at: Date.now(), ...x });
const vivos = (g, id, r) => g.pays.filter(p => p.r === r && p.id === id && !p.off);
/** Si la cuota bajó y alguien ya había puesto más, lo que sobra pasa a sus turnos siguientes. */
function acomoda(g, id) {
  for (let r = g.round; r < g.turns.length - 1; r++) {
    let sobra = r2(put(g, id, r) - due(g, id, r)); if (sobra <= 0) continue;
    for (const p of vivos(g, id, r).reverse()) { if (sobra <= 0) break; let q = r + 1; while (q < g.turns.length - 1 && !due(g, id, q)) q++; const a = Math.min(sobra, p.a); if (a === p.a) p.r = q; else { p.a = r2(p.a - a); g.pays.push({ ...p, r: q, a }); } sobra = r2(sobra - a); }
  }
  // Lo que ya no cabe en ningún turno sigue siendo de quien lo puso: se le devuelve.
  const u = g.turns.length - 1, m = new Map(), now = Date.now(); let demas = r2(put(g, id, u) - due(g, id, u)); if (g.round > u || demas <= 0) return;
  for (const p of vivos(g, id, u).reverse()) { if (demas <= 0) break; const a = Math.min(demas, p.a); if (a === p.a) Object.assign(p, { off: now, sale: 1 }); else { p.a = r2(p.a - a); g.pays.push({ ...p, a, off: now, sale: 1 }); } demas = r2(demas - a); m.set(p.k, r2((m.get(p.k) || 0) + a)); }
  for (const [k, a] of m) hecho(g, { c: "sobra", id, r: g.round, k, a, mano: a, de: [] });
}
/** Si la cuota subió, lo que alguien ya había adelantado completa primero este turno. */
function jala(g, id) {
  for (let r = g.round; r < g.turns.length - 1; r++) for (let q = r + 1; q < g.turns.length; q++) for (const p of vivos(g, id, q)) {
    const f = lack(g, id, r); if (!f) break; if (p.a <= f) p.r = r; else { p.a = r2(p.a - f); g.pays.push({ ...p, r, a: f }); }
  }
}
/** Cambia la cuota. cual: "mal" si se escribió mal (vale desde el principio; quien se marcó con el círculo puso la cuota correcta, y lo que se escribió con su cantidad no se toca), "este" o "sigue" si el grupo la cambió. */
export function setFee(g, a, cual) {
  const v = fee(g); if (!(a > 0) || (a === v && a === g.amount)) return false;
  if (cual === "mal") {
    const d = []; for (let r = g.from || 0; r < g.turns.length; r++) for (const p of g.people) { const n = due(g, p.id, r); if (n && !lack(g, p.id, r)) d.push([p.id, r]); }
    const luego = (g.antes || []).filter(x => x.hasta > g.round); if (luego.length) { luego[0].a = a; g.antes = luego; } else { g.amount = a; g.antes = []; } // un cambio ya acordado para después sigue en pie
    for (const [id, r] of d) { let x = r2(due(g, id, r) - put(g, id, r)); const l = vivos(g, id, r).filter(y => (!y.by || y.auto) && !y.note), p = l.at(-1); if (x > 0) for (const y of g.pays) if (p && y !== p && y.k === p.k && y.id === id && !y.off && y.r > r && !d.some(z => z[0] === id && z[1] === y.r)) { const m = Math.min(y.a, x); y.a = r2(y.a - m); p.a = r2(p.a + m); x = r2(x - m); } /* lo que se había corrido al bajar la cuota vuelve a su turno */ if (x === 0) continue; if (l.length > 1 && Math.abs(l.reduce((s, y) => s + y.a, 0) + x - l.reduce((s, y) => s + r2(y.a * a / v), 0)) < .01) for (const y of l) y.a = r2(y.a * a / v); else if (p && p.a + x > 0) p.a = r2(p.a + x); }
  } else {
    const r = g.round + (cual === "sigue" ? 1 : 0), w = r ? fee(g, r - 1) : v; g.antes = (g.antes || []).filter(x => x.hasta < r); g.hechos = (g.hechos || []).filter(h => h.c !== "cuota" || h.r < r); if (r) g.antes.push({ hasta: r, a: w }); g.amount = a;
  }
  g.antes = (g.antes || []).filter(x => fee(g, x.hasta) !== x.a); /* si volvió a ser la misma, no hay cambio que anunciar */ g.pays = g.pays.filter(p => p.a > 0); for (const p of g.people) { jala(g, p.id); acomoda(g, p.id); }
  hecho(g, { c: "cuota", de: v, a, r: cual === "mal" ? -1 : g.round + (cual === "sigue" ? 1 : 0) }); return true;
}
const nuevo = (g, name) => { let k = 0; while (person(g, "p" + k)) k++; const usados = new Set(g.people.map(p => p.name.toLowerCase())); let n = name, i = 2; while (usados.has(n.toLowerCase())) n = `${name} (${i++})`; const p = { id: "p" + k, name: n, phone: "" }; g.people.push(p); return p; };
/** Lo que recibe cada quien de aquí en adelante, si a todos les toca lo mismo; si no, 0. */
export const parejo = g => { const l = g.turns.map((_, i) => i).filter(i => i >= Math.min(g.round, g.turns.length - 1)).map(i => pot(g, i)); return l.every(a => a === l[0]) ? l[0] : 0; };
/** Agrega a alguien al final. Con alDia, también pone lo de los turnos que ya pasaron; sin eso, pone desde este turno. */
export function join(g, name, alDia) {
  const p = nuevo(g, name), f = g.from || 0; g.turns.push(p.id); g.ord?.push(p.id);
  if (!alDia) p.desde = g.round; else if (f) (g.old[f - 1] ??= {})[p.id] = r2(Array.from({ length: f }, (_, r) => fee(g, r)).reduce((s, a) => s + a, 0));
  for (const x of g.people) acomoda(g, x.id);
  hecho(g, { c: "alta", id: p.id, n: g.turns.length, a: parejo(g), r: g.round, f: isoDate(turnDate(g, g.turns.length - 1)), ...(alDia ? { d: 1 } : {}) }); return p;
}
/** Lo que alguien nuevo tendría que poner por los turnos que ya pasaron. */
export const catchUp = g => { let a = 0; for (let r = 0; r < g.round; r++) a += fee(g, r); return r2(a); };
/** Quien ya tiene un relevo para un turno que sigue (pasa al volver a un turno anterior). */
export const later = (g, id) => (g.relevos || []).find(x => (x.de === id || x.a === id) && x.r > g.round);
/** Alguien toma el lugar de otra persona desde este turno. Lo que quien se va ya puso, recibió o debe de antes sigue a su nombre. */
export function replace(g, id, name, dev = 0, mio = false) {
  const r = g.round, de = person(g, id), pp = puesto(g, id).antes; if (later(g, id)) return null; const p = nuevo(g, name); if (de.desde > r) p.desde = de.desde;
  for (let i = r; i < g.turns.length; i++) { if (g.turns[i] === id) g.turns[i] = p.id; if (g.ord?.[i] === id) g.ord[i] = p.id; }
  (g.relevos ??= []).push({ r, de: id, a: p.id, at: Date.now() });
  for (const x of g.pays) if (x.id === id && x.r >= r && !x.off) { x.id = p.id; x.de ??= de.name; } // la cuota de ese lugar ya está puesta: no se cobra dos veces
  hecho(g, { c: "relevo", de: id, id: p.id, r, ...(pp ? { antes: pp } : {}), ...(dev > 0 ? { dev, ...(mio ? { mio: 1 } : {}) } : {}) }); if (g.dice) delete g.dice[id]; return p;
}
/** Se puede quitar a alguien solo mientras no se haya entregado ningún turno y no haya puesto nada. Después, ver salir(). */
export const canLeave = (g, id) => !g.round && new Set(g.turns).size > 2 && !g.pays.some(p => p.id === id) && !Object.values(g.old || {}).some(o => o[id]) && !g.turns.slice(0, g.round).includes(id) && !(g.relevos || []).some(x => x.a === id || x.de === id);
export function leave(g, id) {
  if (!canLeave(g, id)) return false; hecho(g, { c: "baja", n: person(g, id).name, r: g.round });
  g.turns = g.turns.filter(x => x !== id); if (g.ord) g.ord = g.ord.filter(x => x !== id); g.people = g.people.filter(p => p.id !== id); g.swaps = (g.swaps || []).filter(s => s.a !== id && s.b !== id); g.hechos = g.hechos.filter(h => h.id !== id && h.de !== id); return true;
}
/** Lo que pasaría si alguien se sale y nadie toma su lugar: cuánto puso, quién lo recibió, qué parte sigue en la mano. null si ya recibió, porque entonces tiene que seguir poniendo. */
export function salir(g, id) {
  if (finished(g) || later(g, id)) return null; const mios = g.turns.map((x, i) => (x === id ? i : -1)).filter(i => i >= 0), n = mios.length, f = g.from || 0;
  if (!n || mios[0] < g.round || new Set(g.turns).size < 3 || g.turns.length - n <= g.round) return null;
  const de = []; let mano = 0; const suma = (p, a) => { if (!(a > 0)) return; const x = de.find(y => y.p === p); if (x) x.a = r2(x.a + a); else de.push({ p, a: r2(a) }); };
  // Lo que ya puso y todavía no se entrega está en la mano de quien organiza (saca). Quien entró después y se puso al día no había puesto nada antes de usar la app.
  const saca = [], tarde = (g.hechos || []).some(x => x.c === "alta" && x.id === id); let antes = -(g.dioAntes || 0); for (let r = 0; r < f; r++) antes += received(g, r); antes = Math.max(0, r2(antes));
  for (let r = 0; r < g.round; r++) if (r >= (person(g, id).desde || 0)) {
    const p = put(g, id, r), h = r2(Math.min(p, r < f ? antes : toHand(g).find(x => x.r === r)?.a || 0)); if (h > 0) { saca.push({ r, a: h }); mano += h; if (r < f) antes = r2(antes - h); }
    if (r >= f || !tarde) suma(receiver(g, r), (r < f ? fee(g, r) * n - lack(g, id, r) : p) - h); else for (let q = 0, falta = r2(p - h); q < f; q++) { const a = q === f - 1 ? falta : r2((p - h) / f); suma(receiver(g, q), a); falta = r2(falta - a); }
  }
  for (let r = g.round; r < g.turns.length; r++) mano += put(g, id, r);
  return { n, de, saca, mano: r2(mano), a: r2(mano + de.reduce((s, x) => s + x.a, 0)) };
}
/** Lo que alguien ya puso en los turnos entregados, también en los de antes de usar la app. Quien ya recibió no tiene nada que reclamar de esos. */
export function puesto(g, id) {
  const f = g.from || 0, n = g.turns.filter(x => x === id).length, tarde = (g.hechos || []).some(x => (x.c === "alta" || x.c === "relevo") && x.id === id), ya = g.turns.slice(0, f).includes(id); let a = 0, antes = 0;
  for (let r = 0; r < g.round; r++) { const x = r >= f || tarde ? put(g, id, r) : ya ? 0 : Math.max(0, fee(g, r) * n - lack(g, id, r)); a += x; if (r < f) antes += x; }
  return { a: r2(a), antes: r2(antes) };
}
/** Aparta una cantidad de lo que alguien puso en un turno, para devolvérsela. */
function saca(g, id, r, a, now) { for (const p of vivos(g, id, r).reverse()) { if (a <= 0) break; const x = Math.min(a, p.a); if (x === p.a) Object.assign(p, { off: now, sale: 1 }); else { p.a = r2(p.a - x); g.pays.push({ ...p, a: x, off: now, sale: 1 }); } a = r2(a - x); } }
/** Quita el lugar de alguien que se sale. Los turnos ya entregados quedan como fueron; los que iban después reciben una fecha antes. */
export function retirar(g, id) {
  const s = salir(g, id); if (!s) return false; const r = g.round, now = Date.now();
  for (const x of s.saca) saca(g, id, x.r, x.a, now); for (let q = 0; q < (g.from || 0); q++) if (g.old?.[q]?.[id] && !(g.old[q][id] = put(g, id, q))) delete g.old[q][id]; // se va sin recibir: ya no debe nada
  for (const p of g.pays) if (p.id === id && p.r >= r && !p.off) { p.off = now; p.sale = 1; }
  for (let i = g.turns.length - 1; i >= r; i--) if (g.turns[i] === id) { g.turns.splice(i, 1); for (const p of g.pays) if (p.r > i && !(p.id === id && p.off)) p.r--; (g.salidas ??= []).push({ id, r }); }
  for (const p of g.pays) if (!(p.id === id && p.off)) p.r = Math.min(p.r, g.turns.length - 1); // quien ya había adelantado todo tiene de más en el último
  for (const p of g.people) acomoda(g, p.id); if (g.dice) delete g.dice[id]; if (g.ord) g.ord = g.ord.filter((x, i) => i < r || x !== id);
  hecho(g, { c: "salida", id, r, n: g.turns.length, p: parejo(g), a: s.a, mano: s.mano, de: s.de.map(x => ({ id: x.p.id, a: x.a })) });
  for (const x of demas(g)) if (x.p.yo) g.out[x.r].dev = r2((g.out[x.r].dev || 0) + x.a); // se lo puso a sí mismo: no hay a quién cobrarle
  return true;
}
/** Quien entró a medio camino y se está poniendo al día: lo que le falta no es un atraso. */
export const poniendose = (g, d) => { const h = (g.hechos || []).find(x => x.c === "alta" && x.d && x.id === d.p.id); return !!h && d.rounds.every(x => x.r < h.r); };
/** Los renglones de la lista. p: de quién es el turno; q: quién pone por él ahora; first: primer renglón de q; ok: la cuota de ese renglón ya está; parte y falta: lo que lleva y lo que le falta a ese renglón. */
export function seats(g) {
  const end = finished(g), r = Math.min(g.round, g.turns.length - 1), v = new Map();
  return g.turns.map((id, i) => {
    const q = holder(g, i, r), first = !v.has(q), x = v.get(q) || { k: 0, dicho: 0, llenos: end ? 0 : Math.floor((put(g, q) + .001) / fee(g)), falta: end ? 0 : lack(g, q) }; v.set(q, x);
    const pone = !end && (g.selfPays || i !== r) && due(g, q) > 0, ok = pone && (x.k++ < x.llenos || !x.falta), dice = pone && !ok, parte = dice && !x.dicho ? r2(put(g, q) - x.llenos * fee(g)) : 0; if (dice) x.dicho = 1;
    return { i, p: person(g, id), q: person(g, q), ...((g.relevos || []).some(y => y.a === id && r < y.r) ? { luego: 1 } : {}), first, ok, falta: dice ? r2(fee(g) - parte) : 0, parte };
  });
}
/** Quienes estuvieron y ya no: su cuenta se sigue pudiendo ver y mandar. */
export const past = g => { const s = new Set(seats(g).flatMap(x => [x.p, x.q])); return g.people.filter(p => !s.has(p) && !later(g, p.id)); };
/** Los que ya no están y todavía deben de cuando estaban. */
export const gone = g => { const s = new Set(seats(g).map(x => x.q)); return debts(g).filter(d => !s.has(d.p)); };

/** Sorteo con azar criptográfico. Con keepFirst, el número 1 no entra. */
export function raffle(list, keepFirst, rnd = n => { const max = Math.floor(2 ** 32 / n) * n; let x; do x = crypto.getRandomValues(new Uint32Array(1))[0]; while (x >= max); return x % n; }) {
  const head = keepFirst ? list.slice(0, 1) : [], a = list.slice(head.length);
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return [...head, ...a];
}

/** La cuenta de una persona, turno por turno, hasta el actual (y los que ya adelantó). */
export function account(g, id) {
  const out = [];
  for (let r = 0; r < g.turns.length; r++) {
    const d = due(g, id, r), p = put(g, id, r); if (!d || (r > g.round && !p)) continue;
    out.push({ r, due: d, put: p, pays: g.pays.filter(x => x.r === r && x.id === id && !x.off) });
  }
  return out;
}
/** Todo lo anotado, por día; dentro del día, lo último que se anotó va primero. */
export const history = g => [...payments(g).flatMap(p => [{ ...p, k: "pay" }, ...(p.off && !p.sale ? [{ ...p, k: "off", at: p.off, by: 0 }] : [])]), ...Object.entries(g.out).flatMap(([r, o]) => { const more = o.more || []; return [{ ...o, more: 0, a: r2(o.a - more.reduce((s, x) => s + x.a, 0)) }, ...more].map(x => ({ k: "out", r: +r, id: g.turns[r], ...x })); }), ...(g.swaps || []).map(x => ({ k: "swap", ...x })), ...(g.hechos || []).map(x => ({ ...x, k: "hecho" }))].sort((a, b) => isoDate(new Date(b.at)).localeCompare(isoDate(new Date(a.at))) || (b.by || b.at) - (a.by || a.at));

/** Avisos: solo el día antes y el día de cobro, a las 8 de la mañana. */
export function reminders(groups, now = Date.now()) {
  const out = [];
  for (const g of groups) for (let i = g.round; i < Math.min(g.turns.length, g.round + 6); i++) for (const b of [1, 0]) { const d = turnDate(g, i); d.setDate(d.getDate() - b); d.setHours(8, 0, 0, 0); if (+d > now) out.push({ g, i, before: b, at: d }); }
  return out.sort((a, b) => a.at - b.at).slice(0, 60);
}
export const waPhone = p => { const d = (p || "").replace(/\D/g, ""); return d.length === 8 ? "502" + d : d.length >= 10 ? d : ""; };
export const waLink = (phone, text) => `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(text)}`;

/** Revisa un respaldo antes de aceptarlo: solo pasan los campos conocidos y bien formados. */
export function cleanBackup(x) {
  if (x?.app !== "cuchubal" || x.v !== 2 || !Array.isArray(x.groups)) return null;
  const str = (s, n) => String(s ?? "").slice(0, n), int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
  const out = [];
  for (const g of x.groups) {
    if (!(g?.amount > 0) || !/^\d{4}-\d\d-\d\d$/.test(g.start) || !["s", "d", "q", "m"].includes(g.freq) || !Array.isArray(g.people) || !Array.isArray(g.turns)) return null;
    const people = g.people.map((p, i) => ({ id: "p" + i, name: str(p?.name, 80) || "?", phone: str(p?.phone, 20).replace(/\D/g, ""), ...(p?.yo ? { yo: 1 } : {}), ...(p?.nota ? { nota: str(p.nota, 160) } : {}), ...(p?.desde > 0 ? { desde: Math.floor(p.desde) } : {}) }));
    const ids = new Map(g.people.map((p, i) => [p?.id, "p" + i])), turns = g.turns.map(i => ids.get(i)), n = turns.length;
    if (n < 2 || n > 60 || turns.includes(undefined)) return null;
    const round = int(g.round, 0, n), from = int(g.from, 0, round), old = {}, res = {};
    for (const [r, l] of Object.entries(g.old || {})) if (+r < from && l && typeof l === "object") old[+r] = Object.fromEntries(Object.entries(l).filter(([i, a]) => ids.has(i) && a > 0).map(([i, a]) => [ids.get(i), Number(a)]));
    for (const [r, o] of Object.entries(g.out || {})) if (+r >= 0 && +r < round && o?.a >= 0) res[+r] = { a: Number(o.a), at: Number(o.at) || 0, ...(o.tope >= 0 ? { tope: Number(o.tope) } : {}), ...(o.by > 0 ? { by: Number(o.by) } : {}), ...(o.pub ? { pub: 1 } : {}), ...(o.net > 0 ? { net: Number(o.net) } : {}), ...(o.dev > 0 ? { dev: Number(o.dev) } : {}), ...(o.mine > 0 ? { mine: Number(o.mine) } : {}), ...(o.own > 0 ? { own: Number(o.own) } : {}), ...(Array.isArray(o.more) ? { more: o.more.filter(m => m?.a > 0).map(m => ({ a: Number(m.a), at: Number(m.at) || 0, ...(m.by > 0 ? { by: Number(m.by) } : {}), ...(m.mine > 0 ? { mine: Number(m.mine) } : {}) })) } : {}) };
    const pays = (Array.isArray(g.pays) ? g.pays : []).filter(p => ids.has(p?.id) && p.r >= 0 && p.r < (p.off ? 60 : n) && p.a > 0).map((p, i) => ({ r: Math.floor(p.r), id: ids.get(p.id), a: Number(p.a), at: Number(p.at) || 0, k: Math.floor(p.k) || 1e6 + i, ...(p.pub ? { pub: 1 } : {}), ...(p.sale ? { sale: 1 } : {}), ...(p.off > 0 ? { off: Number(p.off) } : {}), ...(p.note ? { note: str(p.note, 160) } : {}), ...(p.own ? { own: 1 } : {}), ...(p.net >= 0 ? { net: Number(p.net) } : {}), ...(p.by > 0 ? { by: Number(p.by) } : {}), ...(p.auto ? { auto: 1 } : {}), ...(p.de ? { de: str(p.de, 80) } : {}) }));
    const lista = v => (Array.isArray(v) ? v : []).filter(x => x && typeof x === "object"), num = v => Number(v) || 0, lista2 = v => (Array.isArray(v) ? v.filter(y => y === "" || ids.has(y)) : []);
    out.push({ id: newId(), name: str(g.name, 60) || "Cuchubal", amount: Number(g.amount), freq: g.freq, start: g.start, ...(g.day >= 1 && g.day <= 31 ? { day: Math.floor(g.day) } : {}), selfPays: !!g.selfPays, people, turns, round, from, old, pays, out: res, how: str(g.how, 120), ...(g.names === false ? { names: false } : {}), changes: [], rem: {}, sent: 1, ...(g.dice && typeof g.dice === "object" ? { dice: Object.fromEntries(Object.keys(g.dice).filter(i => ids.has(i)).map(i => [ids.get(i), int(g.dice[i], 1, 99)])) } : {}), ...(g.dioAntes > 0 ? { dioAntes: Number(g.dioAntes) } : {}), ...(["es", "en", "ko"].includes(g.lang) ? { lang: g.lang } : {}), ...(g.vos ? { vos: 1 } : {}), ...(lista(g.antes).length ? { antes: lista(g.antes).filter(w => w.hasta > 0 && w.a > 0).map(w => ({ hasta: Math.floor(w.hasta), a: num(w.a) })) } : {}), ...(lista(g.fechas).length ? { fechas: lista(g.fechas).filter(w => w.hasta > 0 && /^\d{4}-\d\d-\d\d$/.test(w.start)).map(w => ({ hasta: Math.floor(w.hasta), start: w.start, ...(w.day >= 1 && w.day <= 31 ? { day: Math.floor(w.day) } : {}) })) } : {}), ...(lista(g.relevos).length ? { relevos: lista(g.relevos).filter(w => ids.has(w.de) && ids.has(w.a)).map(w => ({ r: int(w.r, 0, n), de: ids.get(w.de), a: ids.get(w.a), at: num(w.at) })) } : {}), ...(lista(g.salidas).length ? { salidas: lista(g.salidas).filter(w => ids.has(w.id)).map(w => ({ id: ids.get(w.id), r: int(w.r, 0, n) })) } : {}), ...(lista(g.hechos).length ? { hechos: lista(g.hechos).filter(w => (w.c === "cuota" && w.a > 0) || (w.c === "alta" && ids.has(w.id)) || (w.c === "relevo" && ids.has(w.id) && ids.has(w.de)) || (w.c === "baja" && w.n) || (w.c === "fecha" && [w.de, w.f].every(x => /^\d{4}-\d\d-\d\d$/.test(x))) || (w.c === "antes" && w.a > 0) || (["vuelta", "sobra", "devuelto", "regreso"].includes(w.c) && ids.has(w.id)) || (w.c === "cobro" && ids.has(w.id) && ids.has(w.de)) || (w.c === "salida" && ids.has(w.id))).map(w => ({ at: num(w.at), c: w.c, r: int(w.r, -1, n), ...(w.c === "cuota" ? { de: num(w.de), a: num(w.a) } : w.c === "baja" ? { n: str(w.n, 80) } : w.c === "antes" ? { a: num(w.a) } : w.c === "fecha" ? { de: w.de, f: w.f } : ["vuelta", "cobro", "devuelto", "regreso"].includes(w.c) ? { id: ids.get(w.id), a: num(w.a), ...(lista2(w.q).length ? { q: lista2(w.q).map(y => (y ? ids.get(y) : "")) } : {}), ...(w.k > 0 ? { k: num(w.k) } : {}), ...(w.de ? { de: ids.get(w.de) } : {}), ...(w.by > 0 ? { by: num(w.by) } : {}) } : w.c === "salida" || w.c === "sobra" ? { id: ids.get(w.id), ...(w.k > 0 ? { k: num(w.k) } : {}), n: int(w.n, 0, 60), p: num(w.p), a: num(w.a), mano: num(w.mano), de: lista(w.de).filter(y => ids.has(y.id)).map(y => ({ id: ids.get(y.id), a: num(y.a), ...(y.ok > 0 ? { ok: num(y.ok) } : {}) })), ...(w.manoOk > 0 ? { manoOk: num(w.manoOk) } : {}), ...(w.ok > 0 ? { ok: num(w.ok) } : {}) } : { id: ids.get(w.id), ...(w.c === "alta" ? { n: int(w.n, 0, 60), a: num(w.a), ...(/^\d{4}-\d\d-\d\d$/.test(w.f) ? { f: w.f } : {}) } : {}), ...(w.de ? { de: ids.get(w.de) } : {}), ...(w.d ? { d: 1 } : {}), ...(w.antes > 0 ? { antes: num(w.antes) } : {}), ...(w.dev > 0 ? { dev: num(w.dev), ...(w.mio ? { mio: 1 } : {}), ...(w.cobrado > 0 ? { cobrado: num(w.cobrado) } : {}), ...(w.ok > 0 ? { ok: num(w.ok) } : {}) } : {}) }) })) } : {}), swaps: (Array.isArray(g.swaps) ? g.swaps : []).filter(w => ids.has(w?.a) && ids.has(w.b) && turns[w.r] && turns[w.q]).map(w => ({ at: Number(w.at) || 0, a: ids.get(w.a), r: Math.floor(w.r), b: ids.get(w.b), q: Math.floor(w.q) })), ...(g.draw?.at > 0 ? { draw: { at: Number(g.draw.at), n: int(g.draw.n, 1, 99), moved: !!g.draw.moved } } : {}) });
  }
  return out;
}

/* Anuncios. Un anuncio de pantalla completa solo sale DESPUÉS de terminar algo, nunca al abrir,
   al salir, al marcar pagos ni al cobrar. Límites más estrictos que los de Google. */
// Apagados en la primera versión: se encienden cuando haya muchos usuarios (ver docs).
export const AD = { ON: false, FREE_SHARES: 1, GAP: 3 * 60e3, PER_DAY: 4 };
export function canInterstitial(a, now) {
  if ((a.done || 0) <= AD.FREE_SHARES) return false;
  if (a.last && now - a.last < AD.GAP) return false;
  return !(a.day === isoDate(new Date(now)) && a.count >= AD.PER_DAY);
}
export function countInterstitial(a, now) {
  const d = isoDate(new Date(now)); if (a.day !== d) { a.day = d; a.count = 0; }
  a.count++; a.last = now;
}
