// Reglas del cuchubal. Sin pantalla ni almacenamiento, para poder probarlas solas.
export const DAY = 864e5;
const at = (y, m, d) => new Date(y, m, d, 12);
const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
export const parseDate = s => { const [y, m, d] = s.split("-").map(Number); return at(y, m - 1, d); };
export const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const days = (a, b) => Math.round((at(b.getFullYear(), b.getMonth(), b.getDate()) - at(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);

/** Fecha del turno i (desde 0). freq: s = semana, q = quincena (15 y fin de mes), m = mes. */
export function turnDate(g, i) {
  const s = parseDate(g.start), y = s.getFullYear(), m = s.getMonth(), d = g.freq === "m" && g.day || s.getDate(); // day: el día acordado, aunque el primer mes sea más corto
  if (g.freq === "s") return at(y, m, d + 7 * i);
  if (g.freq === "m") { const n = at(y, m + i, 1); return at(n.getFullYear(), n.getMonth(), Math.min(d, lastDay(n.getFullYear(), n.getMonth()))); }
  const k = (d <= 15 ? 0 : 1) + i, n = at(y, m + Math.floor(k / 2), 1);
  return at(n.getFullYear(), n.getMonth(), k % 2 ? lastDay(n.getFullYear(), n.getMonth()) : 15);
}
/** Primera fecha de la ronda, si el turno k se entrega el día d. */
export function startFor(freq, d, k = 0) {
  const x = parseDate(d), y = x.getFullYear(), m = x.getMonth(), n = x.getDate(); if (freq === "s") return isoDate(at(y, m, n - 7 * k));
  if (freq === "m") { const p = at(y, m - k, 1); return isoDate(at(p.getFullYear(), p.getMonth(), Math.min(n, lastDay(p.getFullYear(), p.getMonth())))); }
  const h = 2 * m + (n <= 15 ? 0 : 1) - k, p = at(y, Math.floor(h / 2), 1); return isoDate(((h % 2) + 2) % 2 ? at(p.getFullYear(), p.getMonth(), lastDay(p.getFullYear(), p.getMonth())) : at(p.getFullYear(), p.getMonth(), 15));
}
export const finished = g => g.round >= g.members.length;
export const receiver = g => g.members[g.round];
/** Quienes deben poner en el turno r. Si el que recibe no pone, se le quita de la lista. */
export const payers = (g, r = g.round) => g.members.filter((m, i) => g.selfPays || i !== r);
export const isPaid = (g, id, r = g.round) => !!g.paid[r]?.[id];
export const paidList = (g, r = g.round) => payers(g, r).filter(m => isPaid(g, m.id, r));
export const pendingList = (g, r = g.round) => payers(g, r).filter(m => !isPaid(g, m.id, r));
export const pot = g => g.amount * payers(g, 0).length;
export const started = g => g.round > 0 || Object.values(g.paid).some(r => Object.keys(r).length);
export const daysLeft = (g, now = new Date(), r = g.round) => days(now, turnDate(g, r));

/** Cada pago guarda cuándo se anotó, por si después hay dudas. */
export function togglePaid(g, id, now = Date.now()) {
  if (finished(g)) return;
  const r = (g.paid[g.round] ??= {});
  if (r[id]) delete r[id]; else r[id] = now;
}
/** Turnos seguidos en que todos pagaron, contando el actual si ya está completo. */
export function streak(g) { let r = finished(g) || pendingList(g).length ? g.round - 1 : g.round, n = 0; while (r >= 0 && !pendingList(g, r).length) { n++; r--; } return n; }
/** Marca a todos; quien organiza quita después a los que faltan. */
export function payAll(g, now = Date.now()) { if (!finished(g)) { const r = (g.paid[g.round] ??= {}); for (const m of payers(g)) r[m.id] ??= now; } }
/** Cuenta de una persona: un renglón por turno ya cerrado, y el actual. at = cuándo se anotó, 0 si falta. */
export function account(g, id) {
  const out = []; for (let r = 0; r <= Math.min(g.round, g.members.length - 1); r++) if (payers(g, r).some(m => m.id === id)) out.push({ r, at: g.paid[r]?.[id] || 0 });
  return out;
}
/** Cambia de lugar dos turnos vecinos. Los que ya recibieron no se mueven. */
export function swapTurn(g, i, d) { const j = i + d, m = g.members; if (Math.min(i, j) < g.round || Math.max(i, j) >= m.length) return false; [m[i], m[j]] = [m[j], m[i]]; return true; }
/** Lo que de verdad se juntó en el turno r. */
export const received = (g, r) => g.amount * paidList(g, r).length;
/** Lo que quedó pendiente de turnos ya cerrados. Acompaña a la persona hasta que paga. */
export const debts = g => g.members.map(m => ({ m, rounds: Array.from({ length: Math.min(g.round, g.members.length) }, (_, r) => r).filter(r => payers(g, r).some(x => x.id === m.id) && !isPaid(g, m.id, r)) })).filter(d => d.rounds.length);
/** Anota o quita un pago de un turno que ya pasó. */
export function setPast(g, id, rounds, on, now = Date.now()) { for (const r of rounds) { const p = (g.paid[r] ??= {}); if (on) p[id] = now; else delete p[id]; } }
/** Lo que lleva puesto una persona y lo que pondrá en toda la ronda. */
export const saved = (g, id) => { let put = 0, all = 0; for (let r = 0; r < g.members.length; r++) if (payers(g, r).some(m => m.id === id)) { all += g.amount; if (g.paid[r]?.[id]) put += g.amount; } return { put, all }; };
/** Cifras de la ronda completa, para el recuerdo final. */
export const recap = g => ({ people: g.members.length, total: g.members.reduce((s, _, r) => s + received(g, r), 0), owed: debts(g).reduce((s, d) => s + d.rounds.length * g.amount, 0), full: g.members.filter((_, r) => !pendingList(g, r).length).length });
/** Renglones del recuerdo final. Si alguien quedó debiendo, no dice que todos cumplieron. */
export const recapRows = (g, t) => { const r = recap(g); return [r.owed ? t.rec4(money(r.owed)) : t.rec1(r.people), t.rec2(money(r.total)), t.rec3(r.full, r.people)]; };
/** Quien recibe no se debe a sí mismo: su parte queda anotada al entregar. */
export function closeRound(g, now = Date.now()) { if (!finished(g)) { if (g.selfPays) (g.paid[g.round] ??= {})[receiver(g).id] ??= now; (g.done ??= {})[g.round] = now; g.round++; } }
export function reopenRound(g) { if (g.round > 0) { g.round--; if (g.done) delete g.done[g.round]; } }

/** Avisos: solo el día antes y el día de cobro, a las 8 de la mañana. Nunca avisos para "volver a la app". */
export function reminders(groups, now = Date.now()) {
  const out = [];
  for (const g of groups) for (let i = g.round; i < Math.min(g.members.length, g.round + 6); i++) for (const b of [1, 0]) { const d = turnDate(g, i); d.setDate(d.getDate() - b); d.setHours(8, 0, 0, 0); if (+d > now) out.push({ g, i, before: b, at: d }); }
  return out.sort((a, b) => a.at - b.at).slice(0, 60);
}

/** Sorteo: la primera persona ("la mano") se queda si keepFirst. Usa azar criptográfico. */
export function raffle(members, keepFirst, rnd = n => { const max = Math.floor(2 ** 32 / n) * n; let x; do x = crypto.getRandomValues(new Uint32Array(1))[0]; while (x >= max); return x % n; }) {
  const head = keepFirst ? members.slice(0, 1) : [], a = members.slice(head.length);
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return [...head, ...a];
}

/** Lee nombres escritos o pegados: uno por línea o con comas, con teléfono opcional. */
export function parseMembers(text) {
  return text.split(/[\n,;]+/).map(l => l.replace(/^\s*(?:\d{1,2}\s*[.)-]\s+|\d{1,2}[.)]\s*|[-*•]\s*)/, "").replace(/[✅✔️☑]/gu, "").trim()).filter(Boolean).map(l => {
    const p = l.match(/(\+\d[\d\s-]{8,}\d|\b(?:502[\s-]?)?\d{4}[\s-]?\d{4})\s*$/), phone = p ? p[1].replace(/\D/g, "") : "";
    return { name: (p ? l.slice(0, p.index) : l).replace(/[\s:–-]+$/, "").trim().slice(0, 40), phone };
  }).filter(m => m.name).map((m, i, a) => { const same = x => x.name.toLowerCase() === m.name.toLowerCase(), k = a.slice(0, i).filter(same).length; return k ? { ...m, name: `${m.name.slice(0, 36)} ${k + 1}` } : m; }); // dos personas con el mismo nombre se distinguen
}
export const waPhone = p => { const d = (p || "").replace(/\D/g, ""); return d.length === 8 ? "502" + d : d.length >= 10 ? d : ""; };
export const waLink = (phone, text) => `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(text)}`;
export const money = n => "Q" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 });

/** Revisa un respaldo antes de aceptarlo: solo pasan los campos conocidos y bien formados. */
export function cleanBackup(x) {
  if (x?.app !== "cuchubal" || !Array.isArray(x.groups)) return null;
  const out = [];
  for (const g of x.groups) {
    if (!(g?.amount > 0) || !/^\d{4}-\d\d-\d\d$/.test(g.start) || !["s", "q", "m"].includes(g.freq) || !Array.isArray(g.members) || g.members.length < 2) return null;
    const members = g.members.map((m, i) => ({ id: "m" + i, name: String(m?.name || "").slice(0, 40) || "?", phone: String(m?.phone || "").replace(/\D/g, "") }));
    const idx = Object.fromEntries(g.members.map((m, i) => [m?.id, "m" + i])), paid = {};
    for (const [r, v] of Object.entries(g.paid || {})) if (/^\d+$/.test(r) && v && typeof v === "object") { paid[r] = {}; for (const id of Object.keys(v)) if (idx[id]) paid[r][idx[id]] = Number(v[id]) || 1; }
    out.push({ id: newId(), name: String(g.name || "Cuchubal").slice(0, 40), amount: Number(g.amount), freq: g.freq, start: g.start, selfPays: !!g.selfPays, members, round: Math.max(0, Math.min(members.length, Math.floor(Number(g.round)) || 0)), paid, done: Object.fromEntries(Object.entries(g.done || {}).filter(([r, v]) => /^\d+$/.test(r) && Number(v) > 0).map(([r, v]) => [r, Number(v)])), ...(idx[g.me] ? { me: idx[g.me] } : {}), ...(g.goal ? { goal: String(g.goal).slice(0, 30) } : {}), ...(g.day >= 1 && g.day <= 31 ? { day: Math.floor(Number(g.day)) } : {}), ...(g.draws > 0 && g.drawnAt > 0 ? { draws: Math.floor(Number(g.draws)), drawnAt: Number(g.drawnAt), kept: String(g.kept || "").slice(0, 40), moved: !!g.moved } : {}) });
  }
  return out;
}
export const newId = () => "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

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
