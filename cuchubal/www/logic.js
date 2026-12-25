// Reglas del cuchubal. Sin pantalla ni almacenamiento, para poder probarlas solas.
//
// Un cuchubal: { id, name, amount, freq, start, day?, selfPays, people: [{ id, name, phone }],
//   turns: [id de persona, uno por turno], round, from, old: { turno: { id: cantidad } }, pays: [{ r, id, a, at }],
//   out: { turno: { a, at } }, how, draw?: { at, n, moved }, changes: [], rem: {} }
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
/** Lee una cantidad escrita a mano: "1,500", "Q 300", "250.50". */
export const toNumber = s => { const n = Number(String(s).replace(/[Qq\s,]/g, "")); return n > 0 && n < 1e7 ? Math.round(n * 100) / 100 : 0; };

/** Fecha del turno i (desde 0). freq: s = semana, q = quincena (15 y fin de mes), m = mes. */
export function turnDate(g, i) {
  const s = parseDate(g.start), y = s.getFullYear(), m = s.getMonth();
  const d = (g.freq === "m" && g.day) || s.getDate(); // day: el día acordado, aunque el primer mes sea más corto
  if (g.freq === "s") return at(y, m, d + 7 * i);
  if (g.freq === "m") { const n = at(y, m + i, 1); return at(n.getFullYear(), n.getMonth(), Math.min(d, lastDay(n.getFullYear(), n.getMonth()))); }
  const k = (d <= 15 ? 0 : 1) + i, n = at(y, m + Math.floor(k / 2), 1);
  return at(n.getFullYear(), n.getMonth(), k % 2 ? lastDay(n.getFullYear(), n.getMonth()) : 15);
}
/** Primera fecha de la ronda, si el turno k se entrega el día d. */
export function startFor(freq, d, k = 0) {
  const x = parseDate(d), y = x.getFullYear(), m = x.getMonth(), n = x.getDate();
  if (freq === "s") return isoDate(at(y, m, n - 7 * k));
  if (freq === "m") { const p = at(y, m - k, 1); return isoDate(at(p.getFullYear(), p.getMonth(), Math.min(n, lastDay(p.getFullYear(), p.getMonth())))); }
  const h = 2 * m + (n <= 15 ? 0 : 1) - k, p = at(y, Math.floor(h / 2), 1), second = ((h % 2) + 2) % 2;
  return isoDate(at(p.getFullYear(), p.getMonth(), second ? lastDay(p.getFullYear(), p.getMonth()) : 15));
}

export const finished = g => g.round >= g.turns.length;
export const person = (g, id) => g.people.find(p => p.id === id);
export const receiver = (g, r = g.round) => person(g, g.turns[r]);
export const daysLeft = (g, now = new Date(), r = g.round) => daysBetween(now, turnDate(g, r));
export const started = g => g.round > (g.from || 0) || g.pays.length > 0;
/** Lo que se junta en un turno si todos ponen. */
export const pot = g => g.amount * (g.turns.length - (g.selfPays ? 0 : 1));

/** Cuotas que le tocan a una persona en el turno r. */
const shares = (g, id, r) => g.turns.filter((p, i) => p === id && (g.selfPays || i !== r)).length;
export const due = (g, id, r = g.round) => r < (g.from || 0) ? g.old?.[r]?.[id] || 0 : g.amount * shares(g, id, r);
export const put = (g, id, r = g.round) => g.pays.reduce((s, p) => p.r === r && p.id === id ? s + p.a : s, 0);
export const lack = (g, id, r = g.round) => Math.max(0, due(g, id, r) - put(g, id, r));
/** Quienes ponen en este turno. Si el que recibe no pone, no sale. */
export const payers = (g, r = g.round) => g.people.filter(p => due(g, p.id, r) > 0);
export const paidList = (g, r = g.round) => payers(g, r).filter(p => !lack(g, p.id, r));
export const pendingList = (g, r = g.round) => payers(g, r).filter(p => lack(g, p.id, r));
export const received = (g, r = g.round) => g.pays.reduce((s, p) => p.r === r ? s + p.a : s, 0);

/** Lo que cada quien debe de turnos que ya se entregaron. */
export const debts = g => g.people.map(p => {
  const rounds = []; for (let r = 0; r < Math.min(g.round, g.turns.length); r++) { const a = lack(g, p.id, r); if (a) rounds.push({ r, a }); }
  return { p, rounds, a: rounds.reduce((s, x) => s + x.a, 0) };
}).filter(d => d.a);
/** De quién es el dinero que falta del turno r: null si quien organiza ya lo puso de su bolsa; undefined si es de antes de usar la app. */
export const owedTo = (g, r) => (r < (g.from || 0) ? undefined : covered(g, r) > 0 ? null : receiver(g, r));
/** Lo que quien organiza puso de su bolsa en un turno y todavía no recupera. */
export const covered = (g, r) => Math.max(0, (g.out[r]?.a || 0) - received(g, r));
/** Lo que a cada quien le falta recibir de su turno. */
export const shorts = g => { const out = []; for (let r = g.from || 0; r < Math.min(g.round, g.turns.length); r++) { const a = pot(g) - (g.out[r]?.a || 0); if (a > .001) out.push({ r, a, p: receiver(g, r) }); } return out; };
/** Dinero que ya llegó de un turno cerrado y todavía no se le entrega a quien lo recibía. */
export const toHand = g => {
  const out = []; for (let r = g.from || 0; r < Math.min(g.round, g.turns.length); r++) { const a = Math.round((received(g, r) - (g.out[r]?.a || 0)) * 100) / 100; if (a > 0) out.push({ r, a, p: receiver(g, r) }); }
  return out;
};

/** Marca o desmarca la cuota de este turno. Una corrección tardía queda a la vista; un toque por error, no. */
export function toggle(g, id, now = Date.now()) {
  if (finished(g)) return;
  const falta = lack(g, id);
  if (falta) return void g.pays.push({ r: g.round, id, a: falta, at: now });
  unpay(g, id, g.round, now);
}
export function unpay(g, id, r, now = Date.now()) {
  const a = put(g, id, r); if (!a) return;
  if (g.pays.every(p => p.r !== r || p.id !== id || (p.by || p.at) > now - 10 * 60e3)) g.pays = g.pays.filter(p => p.r !== r || p.id !== id);
  else g.pays.push({ r, id, a: -a, at: now });
}
/** Reparte un pago: primero lo más atrasado, después este turno y, si sobra, los que vienen. */
export function split(g, id, amount) {
  const parts = []; for (let r = 0; r < g.turns.length && amount > 0; r++) { const a = Math.min(amount, lack(g, id, r)); if (a) { parts.push({ r, a }); amount -= a; } }
  return parts;
}
export function pay(g, id, amount, when = Date.now(), now = Date.now()) {
  const parts = split(g, id, amount); for (const x of parts) g.pays.push({ ...x, id, at: when, ...(when === now ? {} : { by: now }) });
  return parts;
}

/** Cierra el turno. La parte de quien recibe se descuenta sola: no se paga a sí mismo. */
export const selfLack = g => (g.selfPays ? lack(g, g.turns[g.round]) : 0);
/** Con discount, a quien recibe se le descuenta lo que debía: esa deuda queda pagada y el dinero, por entregar a quien le tocaba. */
export function close(g, amount, now = Date.now(), discount = false) {
  if (finished(g)) return;
  const id = g.turns[g.round], d = discount && debts(g).find(x => x.p.id === id);
  if (d) { for (const x of d.rounds) g.pays.push({ ...x, id, at: now, net: g.round }); amount += d.a; }
  const own = selfLack(g); if (own) g.pays.push({ r: g.round, id: g.turns[g.round], a: own, at: now, own: 1 });
  g.out[g.round] = { a: amount, at: now, ...(d ? { net: d.a } : {}) }; g.round++;
}
export function reopen(g) {
  if (g.round <= (g.from || 0)) return;
  g.round--; delete g.out[g.round]; g.pays = g.pays.filter(p => p.net !== g.round && (p.r !== g.round || !p.own));
}
export function handOver(g, r, now = Date.now()) { const x = toHand(g).find(h => h.r === r); if (x) { const o = g.out[r]; g.out[r] = { ...o, a: o.a + x.a, more: [...(o.more || []), { a: x.a, at: now }] }; } }

/** Cambia dos turnos entre sí. Los que ya recibieron no se mueven. */
export function swap(g, i, j) {
  if (i === j || Math.min(i, j) < g.round || Math.max(i, j) >= g.turns.length) return false;
  (g.swaps ??= []).push({ at: Date.now(), a: g.turns[i], r: j, b: g.turns[j], q: i });
  [g.turns[i], g.turns[j]] = [g.turns[j], g.turns[i]]; return true;
}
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
    out.push({ r, due: d, put: p, pays: g.pays.filter(x => x.r === r && x.id === id) });
  }
  return out;
}
/** Todo lo anotado, lo más reciente primero. */
export const history = g => [...g.pays.filter(p => !p.own && p.at).map(p => ({ ...p, k: "pay" })), ...Object.entries(g.out).flatMap(([r, o]) => { const more = o.more || []; return [{ ...o, a: o.a - more.reduce((s, x) => s + x.a, 0) }, ...more].map(x => ({ k: "out", r: +r, id: g.turns[r], ...x })); }), ...(g.swaps || []).map(x => ({ k: "swap", ...x }))].sort((a, b) => b.at - a.at);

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
    if (!(g?.amount > 0) || !/^\d{4}-\d\d-\d\d$/.test(g.start) || !["s", "q", "m"].includes(g.freq) || !Array.isArray(g.people) || !Array.isArray(g.turns)) return null;
    const people = g.people.map((p, i) => ({ id: "p" + i, name: str(p?.name, 40) || "?", phone: str(p?.phone, 20).replace(/\D/g, "") }));
    const ids = new Map(g.people.map((p, i) => [p?.id, "p" + i])), turns = g.turns.map(i => ids.get(i)), n = turns.length;
    if (n < 2 || n > 60 || turns.includes(undefined)) return null;
    const round = int(g.round, 0, n), from = int(g.from, 0, round), old = {}, res = {};
    for (const [r, l] of Object.entries(g.old || {})) if (+r < from && l && typeof l === "object") old[+r] = Object.fromEntries(Object.entries(l).filter(([i, a]) => ids.has(i) && a > 0).map(([i, a]) => [ids.get(i), Number(a)]));
    for (const [r, o] of Object.entries(g.out || {})) if (+r >= 0 && +r < round && o?.a >= 0) res[+r] = { a: Number(o.a), at: Number(o.at) || 0, ...(o.net > 0 ? { net: Number(o.net) } : {}), ...(Array.isArray(o.more) ? { more: o.more.filter(m => m?.a > 0).map(m => ({ a: Number(m.a), at: Number(m.at) || 0 })) } : {}) };
    const pays = (Array.isArray(g.pays) ? g.pays : []).filter(p => ids.has(p?.id) && p.r >= 0 && p.r < n && Number.isFinite(p.a)).map(p => ({ r: Math.floor(p.r), id: ids.get(p.id), a: Number(p.a), at: Number(p.at) || 0, ...(p.own ? { own: 1 } : {}), ...(p.net >= 0 ? { net: Number(p.net) } : {}), ...(p.by > 0 ? { by: Number(p.by) } : {}) }));
    out.push({ id: newId(), name: str(g.name, 40) || "Cuchubal", amount: Number(g.amount), freq: g.freq, start: g.start, ...(g.day >= 1 && g.day <= 31 ? { day: Math.floor(g.day) } : {}), selfPays: !!g.selfPays, people, turns, round, from, old, pays, out: res, how: str(g.how, 120), changes: [], rem: {}, sent: 1, swaps: (Array.isArray(g.swaps) ? g.swaps : []).filter(w => ids.has(w?.a) && ids.has(w.b) && turns[w.r] && turns[w.q]).map(w => ({ at: Number(w.at) || 0, a: ids.get(w.a), r: Math.floor(w.r), b: ids.get(w.b), q: Math.floor(w.q) })), ...(g.draw?.at > 0 ? { draw: { at: Number(g.draw.at), n: int(g.draw.n, 1, 99), moved: !!g.draw.moved } } : {}) });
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
