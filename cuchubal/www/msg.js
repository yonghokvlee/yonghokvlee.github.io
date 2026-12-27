// Los textos que salen por WhatsApp. Dicen siempre lo mismo que la pantalla: quién puso, quién falta y qué se debe.
import { DAY, due, lack, put, debts, person, receiver, turnDate, pot, money, finished, daysLeft, owedTo, account, received, shorts, toHand, gave, covered, pendingList, seats, tally, gone, fee, overdue, avisado, poniendose, resta, porDevolver, dicho, deHoy, debeme, demas, shares, parseDate, moved, limpia as enPaz, devuelta } from "./logic.js";
/** Los teléfonos viejos escriben "31 dic." con punto, y al final de una oración quedarían dos. */
export const limpia = s => s.replace(/(\p{L}{3})\.(?=[\s,]|$)/gu, "$1");
/** Con año cuando falta o pasó casi un año: en un cuchubal largo, "31 dic" puede ser dos fechas. */
export const day = (g, i, t, o) => { const d = turnDate(g, i); return limpia(d.toLocaleDateString(t.loc, { ...(o || { day: "numeric", month: "short" }), ...(Math.abs(d - Date.now()) > 330 * DAY || Date.now() - d > 180 * DAY ? { year: "numeric" } : {}) })).replace(/ de (?=20\d\d$)/, " "); };
export const join = (a, t) => (a.length > 1 ? a.slice(0, -1).join(", ") + t.and + a.at(-1) : a[0] || "");
/** Ya es momento de decir quién falta: antes, una cuota sin poner no es noticia y ver el nombre de uno ahí ofende. */
export const cerca = g => ({ s: 4, d: 7, q: 7, m: 10 })[g.freq], near = g => !finished(g) && daysLeft(g) <= cerca(g);
/** Todo lo que ya debería estar puesto: lo de turnos pasados y, si la fecha ya pasó, lo de este. */
export const pendiente = g => viejos(g).reduce((s, d) => s + d.a, 0) + (!finished(g) && daysLeft(g) < 0 ? pendingList(g).reduce((s, p) => s + lack(g, p.id), 0) : 0);
/** Se dice quién falta el mero día, si alguien ya puso, o cuando la fecha ya pasó. Antes nadie está atrasado. */
export const pending = g => !finished(g) && (daysLeft(g) < 0 || (daysLeft(g) === 0 && received(g) > 0));
/** De quién se dice en el grupo que quedó debiendo, y qué turnos: desde el mero día. Entregar unos días antes no atrasa a nadie. */
export const viejos = g => debts(g).map(d => { if (poniendose(g, d) || finished(g)) return d; const rounds = d.rounds.filter(x => overdue(g, x.r) || daysLeft(g, new Date(), x.r) <= 0); return rounds.length === d.rounds.length ? d : { ...d, rounds, a: Math.round(rounds.reduce((s, x) => s + x.a, 0) * 100) / 100 }; }).filter(d => d.a);
/** "debe Q500 del 15 dic", con la fecha del turno que quedó sin pagar. */
export const debtText = (g, d, t) => poniendose(g, d) ? t.alDiaOn(money(d.a)) : (d.rounds.some(x => overdue(g, x.r)) ? t.owesOn : t.lackOn)(money(d.a), d.rounds[0].r < (g.from || 0) && g.from !== 1 ? "" : day(g, d.rounds[0].r, t), d.rounds.length > 1);
export const corta = (at, t, conAno) => limpia(new Date(at).toLocaleDateString(t.loc, { day: "numeric", month: "short", ...(conAno || Math.abs(at - Date.now()) > 330 * DAY ? { year: "numeric" } : {}) })).replace(/ de (?=20\d\d$)/, " "), si = n => (n ? money(n) : "");
/** "se le descontó su cuota de Q250", o nada si no hubo descuento. */
export const neto = (o, t) => (o.own || o.net ? `, ${t.netOf(si(o.own), si(o.net))}` : "");
/** Lo que recibió, con la fecha de cada entrega: lo que llegó tarde se entregó otro día. */
export function entregas(o, t) {
  const m = new Map(), mas = o.more || [], pon = (a, at) => { const k = corta(at, t); m.set(k, Math.round(((m.get(k) || 0) + a) * 100) / 100); };
  const uno = Math.round((gave(o) - mas.reduce((s, x) => s + x.a, 0)) * 100) / 100; if (uno > 0) pon(uno, o.at); for (const x of mas) pon(x.a, x.at);
  return m.size > 1 ? t.gotMas(money(gave(o)), join([...m].map(([d, a]) => t.on(money(a), d)), t)) : t.gotOn(money(gave(o)), [...m.keys()][0] || corta(o.at, t));
}
/** El día de la última entrega de un turno. */
export const ultima = (o, t) => corta(o.more?.at(-1)?.at || o.at, t);
/** Lo que falta de un turno porque alguien nuevo se está poniendo al día no es una falta de nadie: se dice en un solo renglón. */
const porNuevo = (g, x) => { const l = debts(g).filter(d => poniendose(g, d) && d.rounds.some(y => y.r === x.r)); return l.reduce((s, d) => s + d.rounds.find(y => y.r === x.r).a, 0) >= x.a - .01 ? l : []; };
const alDia = (g, t) => { const m = new Map(); for (const x of shorts(g)) for (const d of porNuevo(g, x)) m.set(d.p, [...(m.get(d.p) || []), x.p.name]); return [...m].map(([p]) => { const d = debts(g).find(x => x.p === p), l = [...new Set(d.rounds.map(x => (x.r < (g.from || 0) ? t.before : receiver(g, x.r).name)))], c = d.rounds[0].a; return t.alDiaPara(p.name, money(d.a), join(l.length > 6 ? [...l.slice(0, 5), t.more(l.length - 5)] : l, t), l.length > 1 && l.length === d.rounds.length && d.rounds.every(x => x.a === c) ? money(c) : ""); }); };
/** Lo que falta entregar, salvo lo que ya dice el aviso de una entrega de hoy. */
export const shortLines = (g, t, imagen) => [...(imagen && finished(g) ? [] : cortos(g, t)), ...alDia(g, t), ...porDevolver(g).filter(h => !g.changes?.some(c => c.sale === h.id)).map(h => t.porDev(person(g, h.id).name, money(resta(h).a), devuelven(g, h, t))), ...demas(g).map(x => demasText(g, x, t, g.people.find(p => p.yo)?.name || t.orga))];
/** Lo que quien organiza puso por alguien que después se salió, y quién se lo devuelve. */
export const demasText = (g, x, t, quien) => t.demasL(quien, money(x.a), join(x.por.map(p => p.name), t) || t.otro, x.p.name, day(g, x.r, t));
const cortos = (g, t) => shorts(g).filter(x => (finished(g) || !g.told?.includes(x.r)) && !porNuevo(g, x).length).map(x => t.shortTo(x.p.name, money(x.a), day(g, x.r, t)) + aunNo(g, x.r, t));
/** Se entregó antes de la fecha y falta dinero: sin decir que deben, el grupo ve quiénes no han puesto. */
const aunNo = (g, r, t) => { const s = !shorts(g).some(x => x.r === r) || g.names === false || finished(g) || overdue(g, r) || daysLeft(g, new Date(), r) <= 0 ? [] : pendingList(g, r).map(p => p.name); return s.length ? " " + t.porPonerN(join(s, t)) : ""; };
/** Cómo quedó una entrega, con lo que se descontó, lo que falta y quién lo puso. Con more, lo que se le dio después. */
export function receiptText(g, r, t, more = 0) {
  const o = g.out[r], n = receiver(g, r).name, d = day(g, r, t), s = shorts(g).find(x => x.r === r), mio = covered(g, r), hay = toHand(g).find(x => x.r === r)?.a;
  return [more ? t.receiptMore(n, money(more), d) : t.receipt(n, money(gave(o)), d), !more && (o.own || o.net) && t.receiptNet(si(o.own), si(o.net)), s ? `${t.stillGets(money(s.a))}.` : completo(g, r, t), s && hay && `${t.listo(money(hay))}.`, mio && t.receiptMine(money(mio), g.people.find(p => p.yo)?.name)].filter(Boolean).join(" ");
}
/** La lista ya pasa al turno siguiente, así que aquí se dice si en este pusieron todos. */
const completo = (g, r, t) => { return !pendingList(g, r).length && !covered(g, r) && !((g.salidas || []).some(x => x.r > r && put(g, x.id, r)) && (g.hechos || []).some(h => h.c === "alta" && h.r > r && put(g, h.id, r))) ? t.receiptAll(Math.round(pot(g, r) / fee(g, r))) : t.receiptFull; };
/** Cuándo se sorteó, cuántas veces y si después hubo cambios. */
export const drawText = (g, t) => (g.draw.moved ? t.drawnMoved : t.drawn)(limpia(new Date(g.draw.at).toLocaleString(t.loc, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })), g.draw.n).replace(/\.?$/, ".");
/** Los avisos que el grupo todavía no ha visto. Quien pagó algo que debía de antes también sale: si no, la lista solo diría que le falta. */
export const news = (g, names, t, solo) => [...(g.changes || []).filter(c => (!solo || c.k === "orden" || ["alta", "relevo", "baja", "salida", "cuota", "fecha"].includes(c.c)) && !(finished(g) && (c.r !== undefined || c.k === "orden")) && (names || !c.p) && !(c.id && !lack(g, c.id, c.q)) && !(c.k === "cuota" && sigue(g).length)).map(c => cambio(g, c, t)).filter(Boolean), ...sigue(g).map(x => t.prox(money(fee(g, x.hasta)), day(g, x.hasta, t)) + "."), ...(names && !solo && !finished(g) ? atrasados(g, t) : [])];
/** Una cuota nueva que todavía no empieza: se dice en cada mensaje hasta que llegue su turno. */
const sigue = g => (g.antes || []).filter(x => x.hasta > g.round && x.hasta < g.turns.length);
/** Un cambio se guarda como dato y se redacta al mandarlo: mientras tanto pueden cambiar los nombres, las fechas o el idioma. */
function cambio(g, c, t) {
  if (c.r !== undefined) return receiptText(g, c.r, t, c.more) + aunNo(g, c.r, t); const n = i => person(g, i)?.name || "", d = r => (r < (g.from || 0) ? t.before : day(g, r, t));
  if (c.k === "orden") { const m = g.ord ? moved(g, g.ord).filter(i => i >= g.round) : []; return m.length === 2 ? t.swapNote(n(g.turns[m[0]]), d(m[0]), n(g.turns[m[1]]), d(m[1])) : m.length ? t.orden(m.map(i => `${n(g.turns[i])} (${d(i)})`).join(", ")) : ""; }
  if (c.k === "quitado") return t.quitado(n(c.id), money(c.a), d(c.q));
  if (c.k === "vuelta") return t.vueltaG(n(c.id), money(c.a), d(c.t));
  const h = c.h && (g.hechos || []).find(x => x.at === c.h && x.c === c.c && x.id === c.i); return h ? hechoText(g, { ...h, f: h.c === "alta" ? 0 : h.f }, t) : c.s || "";
}
function atrasados(g, t) {
  const m = new Map(), dia = new Map(); for (const p of g.pays) if (p.r < g.round && !p.off && !p.pub && !p.own && p.net === undefined && (g.out[p.r]?.tope >= 0 ? p.k > g.out[p.r].tope : (p.by || p.at) > (g.out[p.r]?.by || g.out[p.r]?.at || 0))) { m.set(p.id, (m.get(p.id) || 0) + p.a); dia.set(p.id, p.r < (g.from || 0) || (dia.has(p.id) && dia.get(p.id) !== p.r) ? -1 : p.r); }
  return [...m].map(([id, a]) => { const r = dia.get(id); return (r >= 0 && !lack(g, id, r) && a < due(g, id, r) ? t.pagoResto : t.pagoViejo)(person(g, id).name, money(a), r < 0 ? "" : day(g, r, t)); });
}
/** Cuánto se pone y para cuándo. Con números dobles, se dice por número. */
export const pone = (g, t) => (tally(g).d ? t.dueNum : t.dueBy)(money(fee(g)), day(g, g.round, t));
/** El nombre en la lista. Si alguien recibió y después otra persona siguió poniendo en su lugar, salen los dos. */
export const nombre = (s, t) => (s.p === s.q ? s.p.name : s.luego ? t.sigue(s.q.name, s.p.name) : t.sigue(s.p.name, s.q.name));
/** Quien ya no está y todavía debe. */
export const idos = (g, t) => { const l = gone(g); return l.length ? [t.idos(l.map(d => `${d.p.name} ${money(d.a)}`).join(", "))] : []; };
/** Cambios en el grupo: la cuota, quién entró y quién tomó el lugar de quién. */
export function hechoText(g, h, t, todo) {
  const d = h.r >= 0 && h.r < g.turns.length ? day(g, h.r, t) : "", n = i => person(g, i)?.name || "";
  if (h.c === "fecha") { const f = x => { const s = corta(parseDate(x), t); return h.de.slice(0, 4) === h.f.slice(0, 4) || s.includes(x.slice(0, 4)) ? s : corta(parseDate(x), t, true); }; return t.hFecha(f(h.de), f(h.f)); }
  if (h.c === "vuelta") return t.vuelta(n(h.id), money(h.a));
  if (h.c === "cobro") return t.hCobro(n(h.id), money(h.a), n(h.de));
  if (h.c === "devuelto") return h.q ? t.hDevDe(join(h.q.map(q => (q ? n(q) : g.people.find(p => p.yo)?.name || t.orga)), t), money(h.a), n(h.id)) : t.hDev(n(h.id), money(h.a));
  if (h.c === "regreso") return t.hRegreso(n(h.id), money(h.a), d);
  if (h.c === "sobra") return t.hSobra(n(h.id), money(h.a));
  if (h.c === "antes") return t.hAntes(money(h.a));
  if (h.c === "salida") return t.hSalida(n(h.id), h.n, si(h.p)) + (h.a ? " " + t.salDev(money(h.a), devuelven(g, { ...h, ok: 0, manoOk: 0, de: h.de.map(({ id, a }) => ({ id, a })) }, t, todo)) : "");
  if (h.c === "alta" && !g.turns.includes(h.id)) return t.hAltaFue(n(h.id));
  return h.c === "cuota" ? (d ? t.hCuota(money(h.a), d) : t.hMal(money(h.a), money(h.de))) : h.c === "alta" ? t.hAlta(n(h.id), h.f ? corta(parseDate(h.f), t) : day(g, g.turns.lastIndexOf(h.id), t), h.n, si(h.a)) : h.c === "relevo" ? t.hRelevo(n(h.de), n(h.id), d) + (todo && h.dev ? " " + t.hDev(n(h.de), money(h.dev)) : "") : t.hBaja(h.n);
}

/** Quiénes tienen lo que había puesto alguien que se salió. */
export const devuelven = (g, h, t, yo) => join([...resta(h).de.map(x => `${person(g, x.id)?.name || ""} ${money(x.a)}`), ...(resta(h).mano ? [t.salMano(money(h.mano), yo ? "" : g.people.find(p => p.yo)?.name)] : [])], t);
/** La lista para el grupo. Tiene la forma que la gente ya usa, y si se pierde el teléfono se puede volver a pegar en la app. */
export function sheetText(g, t, names = true) {
  const n = g.turns.length, end = finished(g), old = viejos(g), L = [`*${g.name}*`]; let ticks = 0;
  L.push(end ? `${money(g.amount)} ${t.freq[g.freq]}. ${t.end}` : `${money(fee(g))} ${t.freq[g.freq]}, ${t.turn(g.round + 1, n)}`);
  if (!end) L.push(`${t.getsLine(receiver(g).name, money(pot(g)), day(g, g.round, t))}.`);
  if (!end) L.push(`${pone(g, t)}.`);
  for (const c of [...news(g, names, t), ...shortLines(g, t)]) L.push(c);
  L.push("");
  for (const s of seats(g)) {
    const { i, q, ok, falta, parte } = s, d = s.first && old.find(x => x.p === q); ticks += ok;
    const x = names ? [d && debtText(g, d, t), falta && parte && t.putP(money(parte)), falta && pending(g) && t.shortOf(money(falta))].filter(Boolean) : [];
    if (names && !ok && avisado(g, q.id) && (d || deHoy(g, q.id))) x.push(t.porConf);
    L.push(`${i + 1}. ${nombre(s, t)}${ok ? " ✅" : ""}${x.length ? ": " + x.join(", ") : ""} (${(i < g.round ? (shorts(g).some(h => h.r === i) ? t.gotPart : g.out[i] && ultima(g.out[i], t) !== day(g, i, t) ? d => t.gotDia(d, ultima(g.out[i], t)) : t.gotD) : t.getsD)(day(g, i, t))})`);
  }
  if (names) L.push(...idos(g, t));
  L.push("");
  if (ticks) { const c = tally(g); L.push(t.tickMeans(day(g, g.round, t)) + ` ${t.paidOf(c.p, c.n, c.d)}. ${t.gathered(money(received(g)), money(pot(g)))}.`); }
  if (g.draw && !end && !g.round) L.push(drawText(g, t));
  if (!names && pendiente(g)) L.push(t.oldTotal(money(pendiente(g))));
  if (g.how && !(end && enPaz(g))) L.push(`${t.payTo}: ${g.how}`);
  return L.join("\n").trim();
}
/** Lo que acompaña a la imagen: solo lo principal, porque la imagen ya trae la lista y los avisos. */
export const caption = (g, t) => [`*${g.name}*`, finished(g) ? t.end : `${t.getsLine(receiver(g).name, money(pot(g)), day(g, g.round, t))}. ${pone(g, t)}.`, g.how && !(finished(g) && enPaz(g)) && `${t.payTo}: ${g.how}`].filter(Boolean).join("\n");
/** Recordatorio para una persona: lo vencido por un lado y, si todavía no vence, la próxima cuota aparte. */
/** "la Mari" se saluda "Hola, Mari". */
const saludo = (n, t) => (t.loc.startsWith("es") ? n.replace(/^(?:la|el)\s+(?=\p{L})/u, "") : n);
export function remindText(g, id, t) {
  const p = { ...person(g, id) }, yo = person(g, id); p.name = saludo(p.name, t); const d = debts(g).find(x => x.p.id === id), n = finished(g) ? 0 : daysLeft(g), falta = finished(g) ? 0 : lack(g, id), L = [], long = { day: "numeric", month: "long" };
  if (avisado(g, id)) return [t.ask.conf(p.name, money(dicho(g, id)), g.name), g.how && `${t.payTo}: ${g.how}`, t.ask.bye].filter(Boolean).join("\n");
  if (!d) L.push(t.ask[falta && receiver(g) === yo ? "self" : n > 0 ? "before" : n ? "late" : "today"](p.name, money(falta), g.name, falta ? day(g, g.round, t, long) : "", receiver(g) === yo ? (n < 0 ? 1 : "") : falta && !receiver(g).yo ? receiver(g).name : ""));
  else {
    L.push(t.ask.old(p.name, money(d.a + (n <= 0 ? falta : 0)), g.name));
    for (const { r, a } of d.rounds) { const w = owedTo(g, r, id); L.push(`${r < (g.from || 0) ? (poniendose(g, d) ? t.nuevoDebe(money(a)) : `${t.before}: ${money(a)}`) : `${day(g, r, t)}: ${money(a)}`}${w ? `, ${w.yo ? t.aMi : t.forWho(w.name)}` : w === null ? `, ${t.iCovered}` : ""}`); }
    if (falta && n <= 0) L.push(`${day(g, g.round, t)}: ${money(falta)}`); else if (falta) L.push(t.ask.next(money(falta), day(g, g.round, t)));
  }
  if (falta && !d && shares(g, id) > 1) L.push(t.varios(shares(g, id), money(due(g, id))));
  if (falta && !d && receiver(g) === yo && shares(g, id) === 1 && g.turns.filter(x => x === id).length > 1) L.push(t.otroNum);
  if (falta && put(g, id)) L.push(t.ask.part(money(put(g, id))));
  if (d && !finished(g) && receiver(g) === yo) L.push(t.ask.gets(money(pot(g)), day(g, g.round, t)));
  for (const x of shorts(g)) if (x.p === yo) L.push(t.ask.mine(money(x.a), day(g, x.r, t)));
  for (const h of porDevolver(g)) for (const x of resta(h).de) if (x.id === id) L.push(t.leDevuelve(money(x.a), person(g, h.id).name));
  if (g.how) L.push(`${t.payTo}: ${g.how}`);
  L.push(t.ask.bye); return L.join("\n");
}
/** Cada pago con su fecha: "Q200 el 25 dic, Q300 el 24 dic". Es lo que resuelve un "yo ya pagué". */
export const paysText = (x, t) => { const a = x.pays.filter(p => p.at); return a.length ? a.map(p => (p.by || p.own || p.net >= 0 ? t.on : t.marcado)(money(p.a), corta(p.at, t)) + (p.own || p.net >= 0 ? ` (${t.desc})` : [p.de && t.pusoDe(p.de), p.note].filter(Boolean).length ? ` (${[p.de && t.pusoDe(p.de), p.note].filter(Boolean).join(", ")})` : "")).join(", ") : money(x.put); };
/** Los turnos que alguien dejó sin poner antes de salirse. */
export const sinPagar = (g, id) => { const s = (g.salidas || []).find(x => x.id === id), l = []; if (s && !g.turns.includes(id)) for (let r = Math.max(g.from || 0, person(g, id).desde || 0); r < s.r; r++) if (!put(g, id, r) && !devuelta(g, id, r)) l.push(r); return l; };
/** La cuenta completa de una persona, para que la compare con la suya. */
export function accountText(g, id, t) {
  if (t.cuenta) t = { ...t, ...t.cuenta };
  const p = person(g, id), L = [(p.yo ? t.acctYo : t.acctHead)(p.name, g.name)];
  for (const x of account(g, id)) L.push(x.r < (g.from || 0) && !x.put && poniendose(g, { p, rounds: [x] }) ? t.nuevoDebe(money(x.due)) : `${x.r < (g.from || 0) && g.from !== 1 ? t.before : day(g, x.r, t)}: ${x.put >= x.due ? "✅ " + paysText(x, t) : x.put ? `${paysText(x, t)}. ${t.missing(money(x.due - x.put))}` : x.r === g.round && daysLeft(g) > 0 ? t.porPoner(money(x.due)) : t.missing(money(x.due))}${x.put < x.due && owedTo(g, x.r, id) === null && x.r < g.round ? `, ${t.iCovered}` : ""}`);
  for (const x of g.pays) if (x.de === p.name && !x.off) L.push(t.quedoPara(money(x.a), day(g, x.r, t), person(g, x.id).name));
  g.turns.forEach((q, i) => { if (q !== id) return; const o = g.out[i], s = shorts(g).find(x => x.r === i); L.push(o ? entregas(o, t) + neto(o, t) + (s ? `. ${t.stillGets(money(s.a))}${toHand(g).some(h => h.r === i) ? `. ${t.listo(money(toHand(g).find(h => h.r === i).a))}` : ""}` : "") : i < g.round ? t.acctBefore : t.getsOn(money(pot(g, i)), day(g, i, t))); });
  for (const h of g.hechos || []) if ((h.c === "salida" || h.c === "sobra") && h.id === id && h.a) { if (resta(h).a) L.push((h.c === "sobra" ? t.acctSobra : t.acctSale)(money(resta(h).a))); } else if (h.c === "devuelto" && h.id === id) L.push(t.devuelto(money(h.a), corta(h.at, t))); else if (h.c === "salida" && resta(h).de.some(x => x.id === id)) L.push(t.leDevuelve(money(h.de.find(x => x.id === id).a), person(g, h.id).name)); else if (h.dev && h.de === id) L.push(t.devuelto(money(h.dev), corta(h.at, t))); else if (h.mio && !h.ok && h.id === id) L.push(t.meDebe(money(debeme(h)), person(g, h.de).name)); else if (h.dev && !h.mio && h.id === id) L.push(t.leDio(money(h.dev), person(g, h.de).name));
  for (const r of sinPagar(g, id)) L.push(t.noPuso(day(g, r, t)));
  for (const h of g.hechos || []) if (h.c === "relevo" && h.de === id) { if (h.antes) L.push(t.antesPuso(money(h.antes))); L.push(t.hRelevo(p.name, person(g, h.id).name, day(g, h.r, t))); }
  const debe = debts(g).find(x => x.p.id === id)?.a || 0; if (debe) L.push(`${!finished(g) && daysLeft(g) > 0 && lack(g, id) ? t.acctVencido(money(debe)) : t.acctTotal(money(debe + (finished(g) ? 0 : lack(g, id))))}.`);
  if (avisado(g, id)) L.push(t.acctConf);
  if (!p.yo) L.push(t.acctBye); return L.join("\n");
}
