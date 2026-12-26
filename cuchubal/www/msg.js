// Los textos que salen por WhatsApp. Dicen siempre lo mismo que la pantalla: quién puso, quién falta y qué se debe.
import { DAY, due, lack, put, debts, person, receiver, turnDate, pot, money, finished, daysLeft, owedTo, account, received, shorts, toHand, gave, covered, pendingList, seats, tally, gone, fee, overdue, avisado } from "./logic.js";
/** Los teléfonos viejos escriben "31 dic." con punto, y al final de una oración quedarían dos. */
export const limpia = s => s.replace(/(\p{L}{3})\.(?=[\s,]|$)/gu, "$1");
/** Con año cuando falta o pasó casi un año: en un cuchubal largo, "31 dic" puede ser dos fechas. */
export const day = (g, i, t, o) => { const d = turnDate(g, i); return limpia(d.toLocaleDateString(t.loc, { ...(o || { day: "numeric", month: "short" }), ...(Math.abs(d - Date.now()) > 330 * DAY ? { year: "numeric" } : {}) })).replace(/ de (?=20\d\d$)/, " "); };
export const join = (a, t) => (a.length > 1 ? a.slice(0, -1).join(", ") + t.and + a.at(-1) : a[0] || "");
/** Ya es momento de decir quién falta: antes, una cuota sin poner no es noticia y ver el nombre de uno ahí ofende. */
export const cerca = g => ({ s: 4, q: 7, m: 10 })[g.freq], near = g => !finished(g) && daysLeft(g) <= cerca(g);
/** Se dice quién falta cuando ya se acerca la fecha y alguien ya puso, o si la fecha ya pasó. */
export const pending = g => !finished(g) && (daysLeft(g) < 0 || (near(g) && received(g) > 0));
/** "debe Q500 del 15 dic", con la fecha del turno que quedó sin pagar. */
export const debtText = (g, d, t) => (d.rounds.some(x => overdue(g, x.r)) ? t.owesOn : t.lackOn)(money(d.a), d.rounds[0].r < (g.from || 0) ? "" : day(g, d.rounds[0].r, t), d.rounds.length > 1);
export const corta = (at, t) => limpia(new Date(at).toLocaleDateString(t.loc, { day: "numeric", month: "short" })), si = n => (n ? money(n) : "");
/** "se le descontó su cuota de Q250", o nada si no hubo descuento. */
export const neto = (o, t) => (o.own || o.net ? `, ${t.netOf(si(o.own), si(o.net))}` : "");
/** Lo que falta entregar, salvo lo que ya dice el aviso de una entrega de hoy. */
export const shortLines = (g, t) => shorts(g).filter(x => !g.told?.includes(x.r)).map(x => t.shortTo(x.p.name, money(x.a), day(g, x.r, t), si(toHand(g).find(h => h.r === x.r)?.a)));
/** Cómo quedó una entrega, con lo que se descontó, lo que falta y quién lo puso. Con more, lo que se le dio después. */
export function receiptText(g, r, t, more = 0) {
  const o = g.out[r], n = receiver(g, r).name, d = day(g, r, t), s = shorts(g).find(x => x.r === r), mio = covered(g, r), hay = toHand(g).find(x => x.r === r)?.a;
  return [more ? t.receiptMore(n, money(more), d) : t.receipt(n, money(gave(o)), d), !more && (o.own || o.net) && t.receiptNet(si(o.own), si(o.net)), s ? `${t.stillGets(money(s.a))}.` : completo(g, r, t), s && hay && `${t.listo(money(hay))}.`, mio && t.receiptMine(money(mio))].filter(Boolean).join(" ");
}
/** La lista ya pasa al turno siguiente, así que aquí se dice si en este pusieron todos. */
const completo = (g, r, t) => { const { n, p } = tally(g, r); return p === n ? t.receiptAll(n) : t.receiptFull; };
/** Cuándo se sorteó, cuántas veces y si después hubo cambios. */
export const drawText = (g, t) => (g.draw.moved ? t.drawnMoved : t.drawn)(limpia(new Date(g.draw.at).toLocaleString(t.loc, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })), g.draw.n).replace(/\.?$/, ".");
/** Los avisos que el grupo todavía no ha visto. Quien pagó algo que debía de antes también sale: si no, la lista solo diría que le falta. */
export const news = (g, names, t) => [...(g.changes || []).filter(c => (names || !c.p) && !(c.id && !lack(g, c.id, c.q))).map(c => c.s), ...(names ? atrasados(g, t) : [])];
function atrasados(g, t) {
  const m = new Map(), dia = new Map(); for (const p of g.pays) if (p.r < g.round && !p.off && !p.pub && !p.own && p.net === undefined && (p.by || p.at) > (g.out[p.r]?.at || 0)) { m.set(p.id, (m.get(p.id) || 0) + p.a); dia.set(p.id, p.r < (g.from || 0) || (dia.has(p.id) && dia.get(p.id) !== p.r) ? -1 : p.r); }
  return [...m].map(([id, a]) => { const r = dia.get(id); return (r >= 0 && !lack(g, id, r) && a < due(g, id, r) ? t.pagoResto : t.pagoViejo)(person(g, id).name, money(a), r < 0 ? "" : day(g, r, t)); });
}
/** Cuánto se pone y para cuándo. Con números dobles, se dice por número. */
export const pone = (g, t) => (tally(g).d ? t.dueNum : t.dueBy)(money(fee(g)), day(g, g.round, t));
/** El nombre en la lista. Si alguien recibió y después otra persona siguió poniendo en su lugar, salen los dos. */
export const nombre = (s, t) => (s.p === s.q ? s.p.name : t.sigue(s.p.name, s.q.name));
/** Quien ya no está y todavía debe. */
export const idos = (g, t) => { const l = gone(g); return l.length ? [t.idos(l.map(d => `${d.p.name} ${money(d.a)}`).join(", "))] : []; };
/** Cambios en el grupo: la cuota, quién entró y quién tomó el lugar de quién. */
export function hechoText(g, h, t, todo) {
  const d = h.r >= 0 && h.r < g.turns.length ? day(g, h.r, t) : "", n = i => person(g, i)?.name || "";
  return h.c === "cuota" ? (d ? t.hCuota(money(h.a), d) : t.hMal(money(h.a), money(h.de))) : h.c === "alta" ? t.hAlta(n(h.id), day(g, g.turns.lastIndexOf(h.id), t), h.n, money(h.a)) : h.c === "relevo" ? t.hRelevo(n(h.de), n(h.id), d) + (todo && h.dev ? " " + t.hDev(n(h.de), money(h.dev)) : "") : t.hBaja(h.n);
}

/** La lista para el grupo. Tiene la forma que la gente ya usa, y si se pierde el teléfono se puede volver a pegar en la app. */
export function sheetText(g, t, names = true) {
  const n = g.turns.length, end = finished(g), old = debts(g), L = [`*${g.name}*`], vistos = new Set(); let ticks = 0;
  L.push(end ? `${money(g.amount)} ${t.freq[g.freq]}. ${t.end}` : `${money(fee(g))} ${t.freq[g.freq]}, ${t.turn(g.round + 1, n)}`);
  if (!end) L.push(`${t.getsLine(receiver(g).name, money(pot(g)), day(g, g.round, t))}.`);
  if (!end) L.push(`${pone(g, t)}.`);
  for (const c of [...news(g, names, t), ...shortLines(g, t)]) L.push(c);
  L.push("");
  for (const s of seats(g)) {
    const { i, q, ok, falta, parte } = s, d = s.first && old.find(x => x.p === q); ticks += ok;
    const x = names ? [d && debtText(g, d, t), falta && parte && t.putP(money(parte)), falta && pending(g) && t.shortOf(money(falta))].filter(Boolean) : [];
    if (names && !ok && !vistos.has(q) && avisado(g, q.id) && (d || falta)) { vistos.add(q); x.push(t.porConf); }
    L.push(`${i + 1}. ${nombre(s, t)}${ok ? " ✅" : ""}${x.length ? ": " + x.join(", ") : ""} (${(i < g.round ? (shorts(g).some(h => h.r === i) ? t.gotPart : t.gotD) : t.getsD)(day(g, i, t))})`);
  }
  if (names) L.push(...idos(g, t));
  L.push("");
  if (ticks) { const c = tally(g); L.push(t.tickMeans(day(g, g.round, t)) + ` ${t.paidOf(c.p, c.n, c.d)}. ${t.gathered(money(received(g)), money(pot(g)))}.`); }
  if (g.draw && !end && !g.round) L.push(drawText(g, t));
  if (!names && old.length) L.push(t.oldTotal(money(old.reduce((s, d) => s + d.a, 0))));
  if (g.how) L.push(`${t.payTo}: ${g.how}`);
  return L.join("\n").trim();
}
/** Lo que acompaña a la imagen: corto, porque la imagen ya trae la lista. */
export function caption(g, t, names = false) {
  const todas = debts(g), conf = names ? g.people.filter(p => avisado(g, p.id)) : [], old = todas.filter(d => !conf.includes(d.p)), falta = pending(g) ? pendingList(g).filter(p => !conf.includes(p)).map(p => p.name + (put(g, p.id) ? ` ${money(lack(g, p.id))}` : "")) : [];
  const L = [`*${g.name}*`, finished(g) ? t.end : `${t.getsLine(receiver(g).name, money(pot(g)), day(g, g.round, t))}. ${pone(g, t)}.`, ...news(g, names, t), ...shortLines(g, t)];
  if (names && falta.length) L.push(`${t.faltan(falta.join(", "))}.`);
  if (conf.length) L.push(`${t.confL(conf.map(p => `${p.name} ${money((todas.find(d => d.p === p)?.a || 0) + (near(g) ? lack(g, p.id) : 0) || lack(g, p.id))}`).join(", "))}.`);
  if (g.draw && !g.round && !finished(g)) L.push(drawText(g, t));
  if (!names && old.length) L.push(`${t.oldTotal(money(old.reduce((s, d) => s + d.a, 0)))}.`);
  if (names) for (const [k, l] of [[t.deben, old.filter(d => d.rounds.some(x => overdue(g, x.r)))], [t.porPonerDe, old.filter(d => !d.rounds.some(x => overdue(g, x.r)))]]) if (l.length) L.push(`${k(l.map(d => `${d.p.name} ${money(d.a)}`).join(", "))}.`);
  if (g.how) L.push(`${t.payTo}: ${g.how}`);
  return L.join("\n");
}
/** Recordatorio para una persona: lo vencido por un lado y, si todavía no vence, la próxima cuota aparte. */
export function remindText(g, id, t) {
  const p = person(g, id), d = debts(g).find(x => x.p.id === id), n = finished(g) ? 0 : daysLeft(g), falta = finished(g) ? 0 : lack(g, id), L = [], long = { day: "numeric", month: "long" };
  if (avisado(g, id)) return [t.ask.conf(p.name, money((d?.a || 0) + (d && n > 0 ? 0 : falta)), g.name), g.how && `${t.payTo}: ${g.how}`, t.ask.bye].filter(Boolean).join("\n");
  if (!d) L.push(t.ask[falta && receiver(g) === p ? "self" : n > 0 ? "before" : n ? "late" : "today"](p.name, money(falta), g.name, falta ? day(g, g.round, t, long) : "", falta ? receiver(g).name : ""));
  else {
    L.push(t.ask.old(p.name, money(d.a + (n <= 0 ? falta : 0)), g.name));
    for (const { r, a } of d.rounds) { const w = owedTo(g, r); L.push(`${r < (g.from || 0) ? t.before : day(g, r, t)}: ${money(a)}${w ? `, ${t.forWho(w.name)}` : w === null ? `, ${t.iCovered}` : ""}`); }
    if (falta && n <= 0) L.push(`${day(g, g.round, t)}: ${money(falta)}`); else if (falta) L.push(t.ask.next(money(falta), day(g, g.round, t)));
  }
  if (falta && put(g, id)) L.push(t.ask.part(money(put(g, id))));
  if (d && !finished(g) && receiver(g) === p) L.push(t.ask.gets(money(pot(g)), day(g, g.round, t)));
  for (const x of shorts(g)) if (x.p === p) L.push(t.ask.mine(money(x.a), day(g, x.r, t)));
  if (g.how) L.push(`${t.payTo}: ${g.how}`);
  L.push(t.ask.bye); return L.join("\n");
}
/** Cada pago con su fecha: "Q200 el 25 dic, Q300 el 24 dic". Es lo que resuelve un "yo ya pagué". */
export const paysText = (x, t) => { const a = x.pays.filter(p => p.at); return a.length ? a.map(p => (p.by || p.own || p.net >= 0 ? t.on : t.marcado)(money(p.a), corta(p.at, t)) + (p.own || p.net >= 0 ? ` (${t.desc})` : p.note ? ` (${p.note})` : "")).join(", ") : money(x.put); };
/** La cuenta completa de una persona, para que la compare con la suya. */
export function accountText(g, id, t) {
  const p = person(g, id), L = [t.acctHead(p.name, g.name)];
  for (const x of account(g, id)) L.push(`${x.r < (g.from || 0) ? t.before : day(g, x.r, t)}: ${x.put >= x.due ? "✅ " + paysText(x, t) : x.put ? `${paysText(x, t)}. ${t.missing(money(x.due - x.put))}` : x.r === g.round && daysLeft(g) > 0 ? t.porPoner(money(x.due)) : `${t.sinPago} ${t.missing(money(x.due))}`}`);
  g.turns.forEach((q, i) => { if (q !== id) return; const o = g.out[i], s = shorts(g).find(x => x.r === i); L.push(o ? t.gotOn(money(gave(o)), corta(o.at, t)) + neto(o, t) + (s ? `. ${t.stillGets(money(s.a))}${toHand(g).some(h => h.r === i) ? `. ${t.listo(money(toHand(g).find(h => h.r === i).a))}` : ""}` : "") : i < g.round ? t.gotBefore : t.getsOn(money(pot(g, i)), day(g, i, t))); });
  for (const h of g.hechos || []) if (h.dev && h.de === id) L.push(t.devuelto(money(h.dev), corta(h.at, t))); else if (h.mio && !h.ok && h.id === id) L.push(t.meDebe(money(h.dev), person(g, h.de).name));
  const debe = debts(g).find(x => x.p.id === id)?.a || 0; if (debe) L.push(`${t.acctTotal(money(debe + (near(g) ? lack(g, id) : 0)))}.`);
  if (avisado(g, id)) L.push(t.acctConf);
  L.push(t.acctBye); return L.join("\n");
}
