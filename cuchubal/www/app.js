import * as L from "./logic.js";
import { readList, turnToday } from "./read.js";
import { LANGS, VOS } from "./i18n.js";
import { I } from "./icons.js";
import { drawCard } from "./card.js";
import { corta, limpia, entregas, devuelven, sheetText, caption, remindText, accountText, receiptText, neto, debtText, hechoText, near, day, join, viejos, demasText, sinPagar, pendiente } from "./msg.js";
import { atBreak, preload } from "./ads.js";
import * as D from "./store.js";

const $ = document.getElementById("app");
const abrio = await D.carga(), S = { ads: {}, fmt: "img", ...(abrio.s || {}), groups: abrio.s?.groups || [] }; let alarmT;
if (S.names === false) S.groups.forEach(g => { g.names = false; }); delete S.names; // antes era una sola opción para todos los cuchubales
/** Si el mensaje para el grupo dice quién falta. Cada cuchubal decide lo suyo. */
const conNombres = g => g.names !== false;
/** Si el teléfono no deja guardar (sin espacio o bloqueado), la app sigue abierta y lo dice. */
let sinGuardar = false;
const save = () => { try { D.guarda(S); sinGuardar = false; } catch { if (!sinGuardar) setTimeout(() => toast(t.nosave), 50); sinGuardar = true; } clearTimeout(alarmT); alarmT = setTimeout(alarms, 400); };
S.lang = LANGS[S.lang] ? S.lang : ({ ko: "ko", en: "en" })[(navigator.language || "").slice(0, 2)] || "es";
let t = LANGS[S.lang], view = { p: "home" }, draft = null, busy = false;

/** Lo que sale al grupo va en el idioma del grupo, no en el de quien lleva la cuenta: español, o coreano si los nombres están en coreano. */
const idioma = g => g.lang || (S.lang === "ko" && g.people.filter(p => /[가-힣]/.test(p.name)).length > g.people.length / 2 ? "ko" : "es"), tg = g => (idioma(g) === "es" && g.vos ? VOS : LANGS[idioma(g)]);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const grp = () => S.groups.find(g => g.id === view.g), native = () => !!window.Capacitor?.isNativePlatform?.(), plug = n => window.capacitorExports.registerPlugin(n);
const wday = (g, i) => day(g, i, t, { weekday: "short", day: "numeric", month: "short" });
const rel = n => (n === 0 ? t.today : n === 1 ? t.tomorrow : n > 1 ? t.inn(n) : t.ago(-n));
const plain = n => L.money(n).slice(1);
const stamp = at => corta(at, t);
const btn = (a, label, cls = "") => `<button type="button" class="${cls}" data-a="${a}">${label}</button>`;
const icon = (a, i, label) => `<button type="button" class="ic" data-a="${a}" aria-label="${esc(label)}">${I[i]}</button>`;
const head = (title, back, right = "") => `<header>${back ? icon(back, "back", t.back) : ""}<h1>${esc(title)}</h1>${right}</header>`;
const idiomas = (a, now) => `<div class="langs" role="group">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([k, n]) => `<button type="button" data-a="${a}:${k}" aria-pressed="${now === k}">${n}</button>`).join("")}</div>`, langs = () => idiomas("lang", S.lang);
const seg = (a, opts, now) => `<div class="seg">${opts.map(([k, l]) => `<button type="button" data-a="${a}:${k}" aria-pressed="${now === k}">${l}</button>`).join("")}</div>`;
/** Una parte por persona, llena la de quien ya puso. */
const ring = (n, p) => {
  const gap = n > 1 ? Math.min(7, 90 / n) : 0, a = 360 / n, pt = d => { const r = (d - 90) * Math.PI / 180; return `${(50 + 44 * Math.cos(r)).toFixed(2)} ${(50 + 44 * Math.sin(r)).toFixed(2)}`; };
  return `<span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path class="${i < p ? "on" : ""}" d="M${pt(i * a + gap / 2)}A44 44 0 ${a - gap > 180 ? 1 : 0} 1 ${pt((i + 1) * a - gap / 2)}"/>`).join("")}</svg></span>`;
};

/** El ejemplo ya va a medias, con lo que pasa de verdad: uno atrasado, uno que puso una parte. */
function example() {
  const d = new Date(), g = { id: L.newId(), ex: 1, name: t.ex.name, amount: 500, freq: "q", selfPays: true, people: t.ex.who.map((name, i) => ({ id: "p" + i, name, phone: "" })), turns: t.ex.who.map((_, i) => "p" + i), round: 0, from: 0, old: {}, pays: [], out: {}, how: t.ex.how, changes: [], rem: {}, sent: 1 };
  g.start = L.startFor("q", L.isoDate(d), 2); if (L.daysLeft(g, d, 2) > 12) g.start = L.startFor("q", L.isoDate(d), 3);
  for (let r = 0; r < 2; r++) { const w = +L.turnDate(g, r); g.people.forEach((p, i) => { if (r === 1 && i === 6) return; L.add(g, p.id, [{ r, a: 500 }], { at: w }); }); g.out[r] = { a: L.received(g, r), at: w }; g.round++; }
  [0, 1, 2, 4].forEach(i => L.add(g, "p" + i, [{ r: 2, a: 500 }])); L.add(g, "p5", [{ r: 2, a: 300 }]);
  return g;
}

const segs = (n, p) => `<span class="segs" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < p ? "on" : ""}"></i>`).join("")}</span>`;

const pages = {
  roto() {
    const n = S.groups.length, e = abrio.estado, quien = S.groups.map(g => g.name).join(", ");
    return `${head(t.rotoH[e])}<main><p>${e === "anterior" ? t.rotoAntes(limpia(new Date(abrio.at).toLocaleString(t.loc, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })), abrio.at > 0) : e === "partes" ? t.rotoPartes(esc(quien), n) : t.rotoNada}</p><p class="hint">${t.rotoGuardado}</p><div class="foot">${btn("rotoya", n ? t.rotoVer : t.rotoPegar, "go")}${btn("restore", t.restore, "alt")}${btn("rotomanda", t.rotoManda, "link")}</div></main>`;
  },
  home() {
    if (!S.groups.length) return `<section class="cover"><div class="top"><h1>${t.app}</h1>${langs()}</div><p class="lead">${t.lead}</p><button type="button" class="demo" data-a="demo" aria-label="${t.demoLabel}"></button><div class="acts">${btn("new", t.make, "go")}${btn("example", t.tryit, "link")}</div><p class="fine">${t.nomoney}</p><p class="fine">${btn("restore", t.restore)} ${btn("priv", t.priv)}</p></section>`;
    return `${head(t.mine)}<main><ul class="groups">${S.groups.map(g => {
      const f = L.finished(g), { n, p: q } = L.tally(g), p = f ? g.turns.length : q, tarde = !f && L.daysLeft(g) < 0, o = pendiente(g);
      return `<li><button type="button" data-a="open:${g.id}">${ring(f ? g.turns.length : n, p)}<span><b>${esc(g.name)}</b><small>${f ? t.end : `${esc(t.gets + " " + L.receiver(g).name)}, ${tarde ? `<span class="due">${rel(L.daysLeft(g))}</span>` : rel(L.daysLeft(g))}`}</small>${o ? `<small class="due">${t.oldTotal(L.money(o))}</small>` : f && !L.limpia(g) ? `<small class="due">${t.quedan}</small>` : ""}</span>${I.go}</button></li>`;
    }).join("")}</ul>${sinGuardar ? `<div class="note"><p>${t.nosave}</p></div>` : ""}<div class="foot">${btn("new", t.neu, "go")}</div></main>`;
  },
  new() {
    return `${head(t.newH, draft.fix || draft.again ? "group" : "home")}<main><form data-f="new" novalidate><label for="who">${t.whoL}</label><textarea id="who" name="who" rows="7" placeholder="${t.whoPh}" autocapitalize="words" autocomplete="off" spellcheck="false">${esc(draft.text)}</textarea><p id="heard" aria-live="polite">${heard(draft.text)}</p><p class="err" role="alert">${draft.err || ""}</p>${draft.juntos ? btn("separar", t.separar(draft.juntos), "alt") : ""}${draft.text && !draft.fix ? btn("vaciar", t.vaciar, "link quita") : ""}<div class="foot"><button class="go">${t.next}</button></div></form></main>`;
  },
  check() {
    const d = draft, n = d.rows.length, g = asGroup(d), k = d.k, now = d.rows[k], v = d.amount, marks = d.rows.filter(r => r.paid).length, nombre = `<label>${t.nameL}<input data-d="name" maxlength="80" value="${esc(d.name)}" placeholder="${esc(mes(d))}" autocomplete="off"></label>`;
    return `${head(t.checkH, draft.again ? "group" : "back1")}<main><p class="sum">${sum(d)}</p>${marks && d.ask ? `<fieldset class="marcas"><legend>${t.marksL(marks)}</legend>${seg("marks", [["paid", t.marksPaid], ["got", t.marksGot]], d.marcado ? d.marks : "")}</fieldset>` : ""}${dobles(d).map(([n, k]) => `<div class="note"><p>${esc(t.doble(n, k))}</p>${btn("mismo:" + n.toLowerCase(), t.doble1, "link")}${btn("otro:" + n.toLowerCase(), t.doble2, "link")}</div>`).join("")}${[...d.avisos, ...(debenHoy(d).length ? [t.debeHoy(algunos(debenHoy(d)))] : []), ...debePartes(d)].map(x => `<div class="note"><p>${esc(x)}</p></div>`).join("")}${d.skipped.length ? `<p class="hint">${t.skipped(esc(d.skipped.map(x => x.slice(0, 50)).join("”, “")))}</p>` : ""}${!k && d.rows.some(r => r.late) ? `<div class="note"><p>${esc(t.debeUno(join(d.rows.filter(r => r.late).map(r => `${r.name} ${r.late > 0 ? L.money(r.late) : v ? L.money(-r.late * v) : ""}`.trim()), t)))}</p></div>` : ""}
    <fieldset><legend>${t.per}</legend>${v && !d.chips ? "" : `<div class="chips seis">${[20, 50, 100, 200, 500, 1000].map(x => `<button type="button" data-a="amt:${x}" aria-pressed="${v === x}">${L.money(x)}</button>`).join("")}</div>`}<span class="box q"><i>Q</i><input data-d="amount" inputmode="decimal" value="${v ? plain(v) : d.falta ? esc(d.crudo || "") : ""}" placeholder="${t.other}" aria-label="${t.per}"></span><p class="err" role="alert">${d.falta ? (d.falta > 1 ? t.muchoVal : d.crudo ? t.needVal : t.needAmount) : ""}</p></fieldset>
    <fieldset><legend>${t.freqL}</legend>${seg("freq", [["s", t.s], ["q", t.q], ["m", t.m]], d.sinFreq ? "" : d.freq === "d" ? "q" : d.freq)}${!d.sinFreq && "qd".includes(d.freq) ? seg("freq", [["q", t.q15], ["d", t.d14]], d.freq) : ""}</fieldset>
    <div class="dos"><label>${t.whoNow}<select data-d="k">${d.rows.map((r, i) => `<option value="${i}" ${i === k ? "selected" : ""}>${i + 1}. ${esc(r.name)}</option>`).join("")}</select></label><label>${t.dateNow}<input data-d="first" type="date" value="${L.isoDate(L.turnDate(g, k))}"></label></div>
    ${nombre}
    <label>${t.quienSoy}<select data-d="yo"><option value="">${t.nadie}</option>${uniq(d.rows).map(r => `<option value="${d.rows.indexOf(r)}" ${r.yo ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></label>
    ${k ? `<fieldset><legend>${t.oldL}</legend><p class="hint">${t.oldHint}</p><div class="chips">${uniq(d.rows).map(r => `<button type="button" data-a="late:${d.rows.indexOf(r)}" aria-pressed="${!!r.late}">${esc(r.name)}</button>`).join("")}</div>${d.rows.filter(r => r.late).map(r => `<label class="debe"><span>${esc(r.name)}</span><span class="box q"><i>Q</i><input data-d="debe" data-i="${d.rows.indexOf(r)}" inputmode="decimal" value="${r.late > 0 ? plain(r.late) : v ? plain(-r.late * v * d.rows.filter(x => same(x, r)).length) : ""}" placeholder="0"></span></label>`).join("")}</fieldset>` : ""}
    <section class="order"><h2>${t.orderH}</h2>${k || n < 3 ? "" : btn("draw", d.draw ? t.again2 : t.raffle, "alt")}${k || n < 3 ? "" : `<label class="chk"><input type="checkbox" data-d="keep" ${d.keep ? "checked" : ""}><span>${t.keep(esc(d.rows[0].name))}</span></label>`}<p class="hint">${t.editHint} ${d.draw ? (d.draw.moved ? t.sorteoMov : t.drawnAs(d.draw.n)) : t.swapHint}</p>${d.rows.some(r => marcaDe(r, d)) ? `<p class="hint">${t.marcaHint}</p>` : ""}${order(d.rows.map((r, i) => ({ name: r.name, sub: i < k ? t.gotD(wday(g, i)) : wday(g, i), marca: marcaDe(r, d), got: i < k, now: i === k })), k, d.sel, true)}</section>
    <details ${d.mas ?? !!d.how ? "open" : ""}><summary data-a="mas">${t.mas}</summary><label>${t.how}<input data-d="how" maxlength="120" value="${esc(d.how || "")}" placeholder="${t.howPh}" autocomplete="off"></label>
    <label class="chk"><input type="checkbox" data-d="self" ${d.self ? "checked" : ""}><span>${t.self}</span></label></details>
    <div class="foot">${btn("create", t.create, "go")}</div></main>`;
  },
  group() {
    const g = grp(), tools = btn("turns", t.turns, "link") + icon("opts", "gear", t.opts), end = L.finished(g), old = L.debts(g);
    if (end) return `${head(g.name, "home", tools)}<main class="conlista"><section class="now end"><div><h2>${t.end}</h2><p>${old.length ? t.oldTotal(L.money(old.reduce((s, d) => s + d.a, 0))) : L.limpia(g) ? t.allClear : t.quedan}</p></div></section>${avisos(g)}${llegado(g)}${old.length ? `<ul class="mem">${old.map(d => fila(g, d.p, d, true)).join("")}</ul>` : ""}<section><h3>${t.finTotal(L.money(Object.values(g.out).reduce((s, o) => s + L.gave(o) - (o.dev || 0), 0) - L.devolvio(g)), Object.keys(g.out).length)}</h3>${order(entregados(g), g.round)}</section>${copia(g)}<div class="foot two">${btn("again", t.again, "alt")}${btn("send", t.send, "go")}</div></main>`;
    // Siempre en el orden de los turnos: nada cambia de lugar bajo el dedo.
    const { n, p, d: dobles } = L.tally(g), ps = L.seats(g).filter(s => s.first && L.due(g, s.q.id)).map(s => s.q), full = p === n, left = L.daysLeft(g), rest = old.filter(d => !ps.includes(d.p)), suma = L.received(g), mano = L.inHand(g), ade = mano.l.reduce((s, x) => s + (x.k === "turno" && x.r > g.round ? x.a : 0), 0), faltan = L.pendingList(g), varios = ps.length > 1 ? `<div class="varios">${faltan.length > 1 ? btn("todos", t.todos, "link") : ""}</div>` : ""; // el lugar del botón se queda: la lista no se mueve bajo el dedo
    return `${head(g.name, "home", tools)}<main class="conlista"><section class="now"><div><small>${t.gets}</small><h2>${esc(L.receiver(g).name)}</h2><p>${L.money(L.pot(g))}, ${wday(g, g.round)} <span class="${left < 0 ? "due" : ""}">${rel(left)}</span></p></div></section>${g.round + 1 < g.turns.length && L.daysLeft(g, new Date(), g.round + 1) <= 0 ? `<div class="note"><p>${esc(t.otroTurno(day(g, g.round, t), L.receiver(g).name, day(g, g.round + 1, t)))}</p></div>` : ""}${avisos(g)}
    <div class="bar${full ? " ok" : ""}"><strong>${full ? I.tick : ""}${suma ? `${t.paidOf(p, n, dobles)}<br>${t.gathered(L.money(suma), L.money(L.pot(g)))}` : t.tapwho(L.money(L.fee(g)))}</strong>${segs(n, p)}</div>
    ${mano.a !== suma || mano.mio ? `<button type="button" class="mano" data-a="log">${mano.a !== suma ? `<span>${t.mano(L.money(mano.a), ade ? L.money(ade) : "")}</span>` : ""}${mano.mio ? `<span>${t.puso(L.money(mano.mio))}</span>` : ""}${I.go}</button>` : ""}${ps.length > 8 ? varios : ""}<ul class="mem">${ps.map(x => fila(g, x, old.find(d => d.p === x))).join("")}${rest.map(d => fila(g, d.p, d, true)).join("")}</ul>${ps.length > 8 ? "" : varios}${llegado(g)}${copia(g)}
    <div class="foot two${full ? " igual" : ""}">${full ? btn("close", t.closeA(L.money(suma)), "go") + btn("send", t.send, "alt") : btn("close", t.close, "alt") + btn("send", I.send + t.send, "go")}</div></main>`;
  },
  send() {
    const g = grp(), f = S.fmt;
    return `${head(t.sendH, view.from || "group")}<main>${seg("fmt", [["img", t.asImg], ["txt", t.asTxt]], f)}${S.lang !== "es" || idioma(g) !== "es" ? `<div class="gl"><span>${t.glang}</span>${idiomas("glang", idioma(g))}</div>` : ""}${f === "img" ? `<canvas id="cv" role="img" aria-label="${t.asImg}"></canvas>` : `<div class="bubble">${fmt(sheetText(g, tg(g), conNombres(g)))}</div>`}
    ${L.finished(g) ? "" : `<label>${t.how}<input data-c="how" maxlength="120" value="${esc(g.how || "")}" placeholder="${t.howPh}" autocomplete="off"></label>`}
    ${!L.debts(g).length && !(near(g) || L.received(g)) ? "" : `<label class="chk"><input type="checkbox" data-c="names" ${conNombres(g) ? "checked" : ""}><span>${t.names}</span></label>`}${conNombres(g) && !L.finished(g) && (ocultas(g).length || (!viejos(g).length && L.daysLeft(g) > 0)) ? `<p class="hint">${t.desdeCuando(day(g, ocultas(g)[0] ?? g.round, t))}</p>` : ""}${conNombres(g) && !L.finished(g) && L.daysLeft(g) < 0 && L.pendingList(g).length ? `<div class="note"><p>${t.atrasado(day(g, g.round, t))}</p></div>` : ""}
    <div class="foot">${btn("share", I.send + t.openWa, "go")}${view.nueva ? btn("group", t.verLista, "alt") : ""}</div></main>`;
  },
  person() {
    const g = grp(), p = L.person(g, view.m), end = L.finished(g), old = L.debts(g).find(d => d.p === p), falta = (old?.a || 0) + (end || (old && L.daysLeft(g) > 0) ? 0 : L.lack(g, p.id)), i = g.turns.map((id, k) => id === p.id ? k : -1).filter(k => k >= 0), rows = L.account(g, p.id), amt = view.amt ?? falta, fuera = L.past(g).includes(p), urge = old || falta, pagos = L.payments(g, p.id).filter(x => !x.off);
    return `${head(p.name, view.from || "group")}<main><section class="state ${old ? "due" : falta ? "" : "ok"}"><h2>${!falta && fuera ? t.salioYa : falta ? (!old && !end && L.daysLeft(g) > 0 ? t.proxCuota : t.owes)(L.money(falta)) : t.clear}</h2><p>${i.map(k => k < g.round ? (g.out[k] ? entregas(g.out[k], t) + neto(g.out[k], t) + (L.shorts(g).some(x => x.r === k) ? `. <b class="due">${t.stillGets(L.money(L.shorts(g).find(x => x.r === k).a))}</b>` : "") : t.gotBefore) : t.getsOn(L.money(L.pot(g, k)), wday(g, k))).join("<br>")}</p>${L.avisado(g, p.id) ? `<p>${t.diceNota}</p>` : ""}${(g.hechos || []).filter(h => h.dev && h.de === p.id).map(h => `<p>${esc(hechoText(g, h, t, true))}</p>`).join("")}${(g.hechos || []).filter(h => ["salida", "sobra", "devuelto", "regreso"].includes(h.c) && h.id === p.id && (h.c !== "sobra" || L.resta(h).a)).map(h => `<p>${esc(hechoText(g, h, t, true))}</p>`).join("")}${(g.hechos || []).filter(h => h.c === "devuelto" && h.q?.includes(p.id)).map(h => `<p>${esc(hechoText(g, h, t, true))}</p>`).join("")}${L.porDevolver(g).flatMap(h => L.resta(h).de.filter(x => x.id === p.id).map(x => `<p>${esc(t.leDevuelve(L.money(x.a), L.person(g, h.id).name))}</p>`)).join("")}${sinPagar(g, p.id).map(r => `<p>${t.noPuso(day(g, r, t))}</p>`).join("")}</section>${L.toHand(g).filter(x => x.p === p).map(x => porDar(g, x)).join("")}
    ${falta || view.amt !== undefined ? `<form data-f="pay" class="pay2" novalidate><label>${t.payL}<span class="box q"><i>Q</i><input name="amt" inputmode="decimal" value="${amt ? plain(amt) : ""}"></span></label><label>${t.payD}<input name="when" type="date" value="${L.isoDate(new Date())}" max="${L.isoDate(new Date())}"></label><label class="todo">${t.nota}<input name="note" maxlength="160" placeholder="${t.notaPh}" autocomplete="off"></label><p class="hint" id="covers">${covers(g, p.id, amt)}</p><p class="err" role="alert"></p><button class="go">${t.payOk}</button></form>` : ""}${falta && !p.yo ? btn("dice", L.avisado(g, p.id) ? t.diceNo : t.diceSi, "link") : ""}<label>${t.notaDe}<input data-c="mnota" maxlength="160" value="${esc(p.nota || "")}" placeholder="${t.notaDePh}" autocomplete="off"></label>
    ${rows.length ? `<h3>${t.accH}</h3><ul class="acct">${rows.map(x => `<li><span>${x.r < g.from ? t.before : wday(g, x.r)}</span><span class="${x.put >= x.due ? "ok" : x.r < g.round ? "due" : ""}">${x.put >= x.due ? `${L.money(x.put)} ${I.tick}` : `${x.put ? t.partOf(L.money(x.put), L.money(x.due - x.put)) : (x.r === g.round && L.daysLeft(g) > 0 ? t.porPoner : t.missing)(L.money(x.due))}${x.r < g.round && x.r >= g.from ? `<small>${L.owedTo(g, x.r, p.id) ? esc(t.forWho(L.owedTo(g, x.r, p.id).name)) : t.forYou}</small>` : ""}`}</span></li>`).join("")}</ul>` : ""}
    ${pagos.length ? `<h3>${t.paysH}</h3><ul class="acct pagos">${pagos.map(x => `<li><span><b>${L.money(x.a)}</b>, ${stamp(x.at)}${x.note ? `, ${esc(x.note)}` : ""}${x.de ? `, ${esc(t.pusoDe(x.de))}` : ""}${x.own || x.net >= 0 ? `<small>${t.desc}</small>` : `<small>${partes(g, x.parts)}</small>`}</span>${x.own || x.net >= 0 ? "" : btn(`unpay:${x.k}`, t.undoPay, "link quita")}</li>`).join("")}</ul>` : ""}${falta || fuera || end || view.amt !== undefined || !L.split(g, p.id, 1e9).length ? "" : btn("ahead", t.ahead, "link")}
    <label>${t.fname}<input data-c="mname" maxlength="80" value="${esc(p.name)}" autocomplete="off"></label>${fuera || end ? "" : `<p class="hint">${t.fnameHint}</p>`}<label class="chk" ${fuera ? "hidden" : ""}><input type="checkbox" data-c="yo" ${p.yo ? "checked" : ""}><span>${t.soyyo}</span></label><label>${t.fphone}<input data-c="mphone" inputmode="tel" maxlength="20" value="${esc(p.phone)}" autocomplete="off"></label>${g.from ? `<label>${t.debia}<span class="box q"><i>Q</i><input data-c="mold" inputmode="decimal" value="${L.oldDebt(g, p.id) ? plain(L.oldDebt(g, p.id)) : ""}" placeholder="0"></span></label>` : ""}${fuera && !end && (g.salidas || []).some(x => x.id === p.id) ? btn("volver", deshacible(g, p.id) ? t.salUndo : t.salOtra, "link") : ""}${!end && g.turns.includes(p.id) ? btn("baja", t.baja, "link quita") : ""}
    <div class="foot${urge && !p.yo ? " two par" : ""}">${urge && !p.yo ? btn("rem:" + p.id, I.send + t.remind1, "alt") : ""}${btn("acct", I.send + t.sendAcct, "alt")}</div></main>`;
  },
  turns() {
    const g = grp();
    return `${head(t.turns, "group", btn("log:turns", t.log, "link"))}<main>${!L.finished(g) ? `<div class="cambia">${view.mover ? `<p class="hint">${t.swapHint}</p>` : ""}${g.turns.length - g.round > 1 ? btn("mover", view.mover ? t.moverYa : t.mover, "link") : ""}${view.mover || g.ex ? "" : btn("alta", t.altaB, "link")}${view.mover || !L.started(g) ? "" : btn("opts:turns", t.pasarFecha, "link")}</div>` : ""}${order([...entregados(g), ...g.turns.slice(g.round).map((id, i) => ({ id, name: L.person(g, id).name, now: !i, sub: wday(g, g.round + i), amt: L.money(L.pot(g, g.round + i)) }))], view.mover ? g.round : g.turns.length, view.sel)}${L.past(g).length ? `<section><h3>${t.pasados}</h3>${L.past(g).map(p => btn("person:" + p.id, esc(p.name), "link")).join("")}</section>` : ""}${g.round > g.from ? btn("undo", esc(t.undo(L.receiver(g, g.round - 1).name)), "link") : ""}<div class="foot">${btn("send:turns", I.send + t.sendTurns, "go")}</div></main>`;
  },
  log() {
    const g = grp(), h = L.history(g);
    const m = L.inHand(g), que = { antes: () => t.mAntes, turno: x => t.mTurno(day(g, x.r, t)), entregar: x => t.mEntregar(L.receiver(g, x.r).name, day(g, x.r, t)), suyo: x => t.mSuyo(day(g, x.r, t), quienFalto(g, x.r)), devolver: x => t.mDevolver(L.person(g, x.id).name), prestado: x => t.mPrest(L.person(g, x.id).name, L.person(g, x.de).name) }, lista = l => (l.length ? `<ul class="cuenta">${l.map(x => `<li><span>${esc(que[x.k](x))}</span><b>${L.money(Math.abs(x.a))}</b></li>`).join("")}</ul>` : "");
    return `${head(t.log, view.from || "group")}<main>${h.length ? `<section class="state"><small>${t.manoH}</small><h2>${L.money(m.a)}</h2>${m.a ? "" : `<p>${t.mNada}</p>`}${lista(m.l.filter(x => x.a > 0))}${m.mio ? `<h3 class="mio">${t.puso(L.money(m.mio))}</h3>${lista(m.l.filter(x => x.a < 0))}` : ""}</section>${llegado(g)}` : ""}${h.length ? `<ul class="log">${h.map((x, i) => { const n = esc(L.person(g, x.id || x.a)?.name || ""), d = day(g, x.r, t), f = stamp(x.at), hora = i && f === stamp(h[i - 1].at) ? "" : f; if (x.k === "hecho") return `<li><time>${hora}</time><span>${esc(hechoText(g, x, t, true))}</span>${x.c === "devuelto" && !g.turns.includes(x.id) ? btn(`nodev:${x.at}:${x.id}`, t.nodev, "link quita") : ""}</li>`; if (x.k === "swap") return `<li><time>${hora}</time><span>${esc(t.swapNote(L.person(g, x.a).name, d, L.person(g, x.b).name, day(g, x.q, t)))}</span></li>`; return `<li><time>${hora}</time><span>${x.k === "out" ? `<b>${t.logOut(n, L.money(L.gave(x))) + neto(x, t)}</b>${x.mine ? `, ${t.logMine(L.money(x.mine))}` : ""}` : x.k === "off" ? t.logFix(n, L.money(x.a)) : x.own || x.net >= 0 ? t.descQ(n, L.money(x.a)) : x.off && !x.sale ? `<s>${t.logPay(n, L.money(x.a))}</s>` : t.logPay(n, L.money(x.a))}<small>${x.parts?.length > 1 ? partes(g, x.parts) : x.r < g.from ? t.before : t.logTurn(d)}${x.k === "pay" && x.note ? ", " + esc(x.note) : ""}${x.k === "pay" && x.de ? ", " + esc(t.pusoDe(x.de)) : ""}${x.by && stamp(x.by) !== f ? ", " + t.logLater(stamp(x.by)) : ""}</small></span></li>`; }).join("")}</ul>` : `<p class="hint">${t.logNone}</p>`}</main>`;
  },
  opts() {
    const g = grp();
    return `${head(t.opts, view.from === "turns" ? "turns" : "group")}<main>${langs()}<label>${t.nameL}<input data-c="gname" maxlength="80" value="${esc(g.name)}" autocomplete="off"></label>${L.started(g) ? (L.finished(g) ? "" : `<label>${t.dateFix(esc(L.receiver(g).name))}<input data-c="gdate" type="date" value="${L.isoDate(L.turnDate(g, g.round))}"></label>`) : `<div class="two">${btn("fix", t.fix, "alt")}${btn("alta", t.altaB, "alt")}</div>${btn("cuota", t.cuotaB, "alt")}`}${L.started(g) && !L.finished(g) ? `<section><h3>${t.corrH}</h3>${(g.antes || []).filter(x => x.hasta > g.round).map(x => `<p class="hint">${t.prox(L.money(L.fee(g, x.hasta)), day(g, x.hasta, t))}</p>`).join("")}</section>${g.round ? "" : `<fieldset><legend>${t.freqL}</legend>${seg("gfreq", [["s", t.s], ["q", t.q], ["m", t.m]], g.freq === "d" ? "q" : g.freq)}</fieldset>`}<div class="two">${btn("cuota", t.cuotaB, "alt")}${btn("alta", t.altaB, "alt")}</div><p class="hint">${t.cambioP}</p>` : ""}${btn("log:opts", t.log, "alt")}${native() ? `<label class="chk"><input type="checkbox" data-c="alarm" ${S.alarm ? "checked" : ""}><span>${t.alarm}</span></label>` : ""}
    ${idioma(g) === "es" ? `<fieldset><legend>${t.tratoL}</legend>${seg("trato", [["", t.trato[0]], ["1", t.trato[1]]], g.vos ? "1" : "")}</fieldset>` : ""}<section><h3>${t.backupH}</h3><p class="hint">${t.backupHint}${S.backup > (g.at || 0) ? " " + t.backupLast(stamp(S.backup)) : S.backup ? " " + t.backupNo : ""}</p></section><div class="two">${btn("backup", t.backup, "alt")}${btn("restore", t.restore2, "alt")}</div><hr>${btn("del", t.del, "danger")}<p class="fine">${btn("priv", t.priv)} ${btn("lic", t.lic)}</p></main>`;
  },
  priv: () => `${head(t.priv, view.from)}<main class="doc">${view.txt[S.lang]}</main>`,
  lic: () => `${head(t.lic, "opts")}<main><pre>${esc(view.txt)}</pre></main>`,
};

/** Hay algo escrito que no se pudo leer: ¿es demasiado, o no es una cantidad? */
const mucho = s => /^[Qq\s\d.,]+$/.test(s || "") && s.replace(/\D/g, "").replace(/^0+/, "").length > 7;
/** Turnos entregados antes de su fecha: lo que falta de esos todavía no sale en el grupo. */
const ocultas = g => { const v = viejos(g).flatMap(d => d.rounds.map(x => d.p.id + x.r)); return L.debts(g).flatMap(d => d.rounds.filter(x => !v.includes(d.p.id + x.r)).map(x => x.r)).filter(r => !L.shorts(g).some(x => x.r === r)).sort((a, b) => a - b); }; // si a alguien le falta recibir, el texto ya nombra a quienes no han puesto
/** Por quién puso quien organiza en un turno. */
const quienFalto = (g, r) => algunos([...L.pendingList(g, r).filter((p, _, l) => L.owedTo(g, r, p.id) === null || l.length < 2 || !(g.hechos || []).some(h => h.c === "alta" && h.id === p.id && h.r > r)), ...L.demas(g).filter(x => x.r === r).flatMap(x => x.por)].map(p => p.name));
/** De qué turnos es lo que alguien debe. */
const cuandoDebe = (g, d) => join([...new Set(d.rounds.map(x => (x.r < g.from && g.from !== 1 ? t.before.toLowerCase() : day(g, x.r, t))))], t);
/** Los turnos ya entregados: cuánto se le dio a cada quien y cuándo. */
const entregados = g => g.turns.slice(0, g.round).map((id, i) => { const o = g.out[i], c = L.shorts(g).find(x => x.r === i); return { id, name: L.person(g, id).name, got: true, sub: o ? (o.more ? entregas(o, t) : stamp(o.at)) + neto(o, t) + (c ? `. ${t.stillGets(L.money(c.a))}` : "") + ((d => d ? `. ${t.devolvio(L.money(d))}` : "")((g.turns.indexOf(id) === i ? L.devolvio(g, id) : 0) + (o.dev || 0))) : t.gotBefore, amt: o ? L.money(L.gave(o)) : "", bad: !!c }; });
/** Lista de turnos. Dos toques cambian a dos personas de lugar; quien ya recibió no se mueve. */
const order = (rows, from, sel, edit) => `<ol class="turns">${rows.map((r, i) => `<li class="${r.now ? "cur" : r.got && !r.bad ? "hechoT" : ""}${sel === i ? " sel" : ""}"><span class="num">${r.got && !r.bad ? I.tick : i + 1}</span>${r.id ? `<button type="button" class="nm lk" data-a="person:${r.id}">` : `<span class="nm">`}${edit ? `<textarea data-n="${i}" rows="1" maxlength="80" aria-label="${t.fname}" autocomplete="off" spellcheck="false">${esc(r.name)}</textarea>` : esc(r.name)}<small class="${r.bad || sel === i ? "due" : ""}">${sel === i ? t.conQuien : r.sub}</small>${r.marca ? `<button type="button" class="marca" data-a="nopuso:${i}">${r.marca}</button>` : ""}</${r.id ? "button" : "span"}>${r.amt ? `<b class="amt">${r.amt}</b>` : ""}${i >= from && rows.length - from > 1 ? icon(`sw:${i}`, "swap", t.swapA(r.name)) : ""}</li>`).join("")}</ol>`;
/** Lo que la lista dice que alguien puso este turno. Un toque lo quita: la lista pudo leerse mal. */
const marcaDe = (r, d) => (r.part ? t.putP(L.money(r.part > 0 ? r.part : d.amount / 2)) : r.short > 0 ? t.shortOf(L.money(r.short)) : r.dice ? t.porConf : !d.k && r.late ? t.shortOf(L.money(r.late > 0 ? Math.min(r.late, d.amount || r.late) : d.amount || 0)) : r.paid && d.marks === "paid" ? t.marksPaid.toLowerCase() : "");
/** Un renglón por persona: el círculo anota la cuota; el nombre abre su cuenta. */
function fila(g, p, old, onlyOld) {
  const falta = onlyOld ? 0 : L.lack(g, p.id), puesto = onlyOld ? 0 : L.put(g, p.id), ok = !falta && !onlyOld, cuota = onlyOld ? 0 : L.due(g, p.id);
  const ade = g.pays.reduce((s, x) => s + (x.id === p.id && x.r > g.round && !x.off ? x.a : 0), 0), cortos = L.shorts(g).filter(x => x.p === p), corto = cortos.reduce((s, x) => s + x.a, 0), dar = L.toHand(g).filter(x => x.p === p).reduce((s, x) => s + x.a, 0), sub = [puesto && falta ? t.partOf(L.money(puesto), L.money(falta)) : L.shares(g, p.id) > 1 && !onlyOld ? t.nums(L.shares(g, p.id), L.money(cuota)) : "", old ? `<em class="${L.poniendose(g, old) ? "" : "due"}">${t.cap(debtText(g, old, t))}</em>` : "", falta && !puesto && (L.daysLeft(g) < 0 || (old && !L.daysLeft(g))) ? t.missing(L.money(falta)) : "", L.avisado(g, p.id) ? t.diceNota : "", p.nota ? esc(p.nota) : "", ade ? t.adelanto(L.money(ade)) : "", corto > dar ? t.porRecibir(L.money(corto), cortos.length === 1 ? day(g, cortos[0].r, t) : "") : "", dar ? `<em class="due">${t.yaHay(L.money(dar))}</em>` : ""].filter(Boolean).join("<br>");
  const avisar = (falta || old) && !p.yo ? btn("rem:" + p.id, I.send + (g.rem?.[p.id] === g.round + L.isoDate(new Date()) ? t.remAgain : t.remind1), "link avisa" + (g.rem?.[p.id] === g.round + L.isoDate(new Date()) ? " hecho" : "")) : "";
  return `<li>${onlyOld ? `<i class="hueco"></i>` : `<button type="button" class="pay" data-a="pay:${p.id}" aria-pressed="${ok}" aria-label="${esc(ok ? t.offed2(p.name) : t.markA(p.name))}"><i>${ok ? I.tick : ""}</i></button>`}<button type="button" class="quien" data-a="person:${p.id}" aria-label="${esc(t.accOf(p.name))}"><span>${esc(p.name)}${sub ? `<small>${sub}</small>` : ""}</span>${avisar ? "" : I.go}</button>${avisar}</li>`;
}
/** La salida se puede deshacer entera mientras no haya cambiado nada más. */
const deshacible = (g, id) => S.salio?.id === id && S.salio.antes.id === g.id && S.salio.fin === JSON.stringify(g);
const porDar = (g, x) => `<div class="note"><p>${esc(x.p.yo ? t.toHandYo(L.money(x.a)) : t.toHand(L.money(x.a), x.p.name))}<small>${t.logTurn(day(g, x.r, t))}</small></p>${btn("hand:" + x.r, t.closeOk, "link")}</div>`;
/** Dinero que llegó y hay que entregar. Va debajo de la lista: aparece al anotar un pago y no debe mover lo que está bajo el dedo. */
function llegado(g) {
  const h = L.toHand(g).map(x => porDar(g, x)).join("");
  const a = L.inHand(g).l.find(x => x.k === "antes")?.a, v = a ? `<div class="note"><p>${esc(t.antesDio(L.money(a), ...deAntes(g)))}</p>${btn("hand:antes", t.handOk, "link")}</div>` : "";
  return h + v;
}
/** Avisos que piden hacer algo. */
function avisos(g) {
  const m = L.prestado(g).map(x => `<div class="note"><p>${esc(t.prest(L.person(g, x.id).name, L.money(L.debeme(x)), L.person(g, x.de).name))}</p>${btn("cobre:" + g.hechos.indexOf(x), t.handOk, "link")}</div>`).join("");
  const s = (g.hechos || []).flatMap((h, i) => ((h.c === "salida" || h.c === "sobra") && L.resta(h).a ? [`<div class="note"><p>${esc(t.porDev(L.person(g, h.id).name, L.money(L.resta(h).a), devuelven(g, h, t, true)))}</p>${btn("devuelto:" + i, t.devOk, "link")}</div>`] : [])).join("");
  return (sinGuardar ? `<div class="note"><p>${t.nosave}</p></div>` : "") + (g.dudoso ? `<div class="note"><p>${t.dudoso}</p>${btn("revisado", t.dudosoOk, "link")}</div>` : "") + m + s + L.demas(g).map(x => `<div class="note"><p>${esc(demasText(g, x, t, t.usted))} ${t.yaDio}</p>${btn("regreso:" + x.r, t.handOk, "link")}</div>`).join("");
}
/** Quién puso lo de antes que todavía no se entrega, y a quién le tocaba si se sabe: una deuda de más de una cuota puede ser de varios turnos. */
const deAntes = g => { const h = Math.max(0, ...(g.hechos || []).filter(x => x.c === "antes").map(x => x.at)); const l = g.pays.filter(x => x.r < g.from && !x.off && (x.by || x.at) > h), u = f => join([...new Set(l.map(f))], t); return [u(x => L.person(g, x.id).name), l.every(x => x.r === l[0].r && g.old[x.r][x.id] <= g.amount) ? u(x => L.receiver(g, x.r).name) : ""]; };
function copia(g) {
  const desde = Math.max(S.backup || 0, g.at || 0), due = !g.ex && (Object.values(g.out).some(o => (o.by || o.at) > desde) || g.pays.filter(x => x.at > desde).length > 4) && S.noBackup !== g.id + g.round;
  return !sinGuardar && due ? `<div class="note"><p>${t.backupAsk}</p>${btn("backup", t.backup, "link")}${btn("nobackup", t.askno, "link soft")}</div>` : "";
}
/** De qué turnos es un pago. Lo que se le devolvió va aparte: ya no es de ningún turno. */
const partes = (g, parts) => { const m = new Map(), todo = parts.every(x => x.sale); for (const x of [...parts].sort((a, b) => a.r - b.r)) { const k = x.sale && !todo ? t.devueltos : x.r < g.from ? t.before : day(g, x.r, t); m.set(k, (m.get(k) || 0) + x.a); } return join([...m].map(([k, a]) => `${k} (${L.money(a)})`), t); };
const covers = (g, id, a) => { const parts = L.split(g, id, a || 0); return parts.length ? t.covers(partes(g, parts)) : ""; };
const fmt = s => esc(s).replace(/&#42;([^\n]+?)&#42;/g, "<b>$1</b>").replace(/\n/g, "<br>").replace(/\*([^*<]+)\*/g, "<b>$1</b>");
/** En quincena solo hay dos días de entrega: si se escribe otro, se dice cuál quedó. */
const noEs = (freq, v) => freq === "q" && L.isoDate(L.turnDate({ start: v, freq }, 0)) !== v;
const uniq = rows => rows.filter((r, i) => rows.findIndex(x => same(x, r)) === i), same = (a, b) => a.name.toLowerCase() === b.name.toLowerCase();

/** Nombres repetidos que nadie ha aclarado: puede ser una persona con dos números o dos personas. */
const dobles = d => (d.known ? [] : uniq(d.rows).map(r => [r.name, d.rows.filter(x => same(x, r)).length]).filter(([n, k]) => k > 1 && !d.mismos?.includes(n.toLowerCase())));
/** Lo que ya se arregló en la pantalla de confirmar, otra vez como texto, para que corregir la lista no lo borre. */
function texto(d) {
  const g = asGroup(d), n = r => d.rows.filter(x => same(x, r)).length;
  return `${d.name || mes(d)} ${d.amount ? L.money(d.amount) : ""} ${t.freq[d.freq]}\n` + d.rows.map((r, i) => `${i + 1}. ${r.name}${r.yo ? " (yo)" : ""}${r.phone ? " " + r.phone : ""}${r.paid ? " ✅" : ""}${r.late ? ": " + (r.late > 0 || d.amount ? t.owesOn(L.money(r.late > 0 ? r.late : -r.late * d.amount * n(r)), "") : `debe ${-r.late}`) : ""}${r.part > 0 ? ": " + t.putP(L.money(r.part)) : r.short > 0 ? ": " + t.shortOf(L.money(r.short)) : ""}${r.dice ? ", " + t.porConf : ""} (${day(g, i, t)})`).join("\n");
}
/** Vuelve a pintar solo la imagen o el texto que se va a mandar. */
const vista = g => { const cv = document.getElementById("cv"), b = document.querySelector(".bubble"); if (cv) drawCard(cv, g, tg(g), { names: conNombres(g) }); if (b) b.innerHTML = fmt(sheetText(g, tg(g), conNombres(g))); };
/** Después de escribir en un campo, vuelve a pintar sin quitarle el toque al botón que se está presionando ni el teclado al campo siguiente. */
const luego = () => { const v = view; setTimeout(() => { if (view === v && !document.querySelector("dialog") && !document.activeElement?.matches("input:not([type=checkbox]),textarea")) show(true); }, 300); };

/* Del texto pegado al cuchubal */
function heard(text) {
  const r = readList(text); if (!r.rows.length) return `<span class="hint">${t.whoHint}</span>`;
  const n = f => r.rows.filter(f).length, bits = [t.peopleN(r.rows.length, uniq(r.rows).length < r.rows.length), r.amount && L.money(r.amount), r.freq && t.freq[r.freq], r.start && t.since(day({ start: r.start, freq: r.freq || draft?.freq || "q", day: 0 }, 0, t)), r.marks && t.marksN(r.marks), n(x => x.late) && t.deudasN(n(x => x.late)), n(x => x.part || x.short > 0) && t.partesN(n(x => x.part || x.short > 0)), n(x => x.dice) && t.confN(n(x => x.dice))].filter(Boolean);
  return `<b>${t.heard}</b> ${bits.join(", ")}.${r.skipped.length ? `<br><span class="hint">${t.skipped(esc(r.skipped[0].slice(0, 40)))}</span>` : ""}`;
}
const asGroup = d => ({ amount: d.amount, freq: d.freq, start: L.startFor(d.freq, d.first, d.k), day: diaMes(d), selfPays: d.self });
/** El día acordado: si se acordó el 30 y la primera fecha cae en febrero, sigue siendo el 30. */
const diaMes = d => { const f = L.parseDate(d.first), n = f.getDate(), fin = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(); return n === fin && d.dia > n ? d.dia : n; };
function sum(d) {
  const n = d.rows.length, r = d.rows[d.k].name; if (!d.amount && mucho(d.crudo)) return t.muchoVal; if (!d.amount) return t.sum0(n, uniq(d.rows).length < n);
  return t.sum(n, L.money(d.amount), t.freq[d.freq], esc(r), L.money(d.amount * (n - (d.self ? 0 : 1))), wday(asGroup(d), d.k), uniq(d.rows).length < n);
}
/** Sin nombre en la lista: el mes en que empezó envejece mal en un cuchubal largo. */
const mes = d => { const u = tg({ people: d.rows }); return u.mygroup(); };
const unico = n => { let k = 1, x = n; while (S.groups.some(g => g.name === x)) x = `${n} ${++k}`; return x; };
const blank = () => ({ text: "", self: true, name: "", freq: S.groups.filter(g => !g.ex).pop()?.freq || "q", amount: 0, keep: false, avisos: [] });
/** "debe 100" sin decir de cuándo: primero cuenta lo de este turno, y lo que pase de una cuota es de antes. "debe" a secas es solo la de ahora. Se vuelve a repartir si cambia la cuota o el turno. */
function repartir(d) {
  for (const x of d.rows) if (x.mismo && (x.dijo ??= x.late) >= -1) { const v = x.dijo, a = v > 0 ? Math.min(v, d.amount) : d.amount, va = d.k && d.amount; x.late = !va ? v : v > a ? v - a : 0; x.short = va && a < d.amount ? a : 0; }
}
/** Lo que se repartió o no cupo, dicho con números. */
const debePartes = d => uniq(d.rows).flatMap(x => { const v = x.dijo > 0 ? x.dijo : 0, u = -(x.late || 0) * d.amount; if (!d.amount) return []; if (d.k) return v > d.amount + .001 && x.late > 0 && x.mismo ? [t.debePartes(x.name, L.money(v), L.money(d.amount), L.money(x.late))] : []; const w = x.late > 0 ? x.late : u; return w > d.amount + .001 ? [t.debeMas(x.name, L.money(w), L.money(d.amount))] : []; });
const debenHoy = d => (d.k && d.amount ? uniq(d.rows.filter(x => x.mismo && x.dijo && !x.late)).map(x => x.name) : []);
function understand(text) {
  const r = readList(text), n = r.rows.length, d = draft, now = new Date(); if (miNombre()) for (const x of r.rows) if (/^(yo|me|myself|나|저)$/i.test(x.name)) Object.assign(x, { name: miNombre(), yo: true });
  // Al corregir la lista, quitar renglones no cambia cada cuánto se junta ni la fecha de ahora.
  const grupo = d.fix && S.groups.find(g => g.id === d.fix), fs = grupo ? grupo.turns.map((_, i) => L.isoDate(L.turnDate(grupo, i))) : [], conF = r.rows.filter(x => x.fecha), igual = !!grupo && !!r.infer && conF.every(x => fs.includes(x.fecha));
  // Si se pega otra lista, nada de la anterior se queda: ni el nombre, ni la cuota, ni la cuenta para pagar.
  if (d.rows?.length && d.rows.filter(x => r.rows.some(y => same(x, y))).length * 2 < Math.min(n, d.rows.length)) { for (const k of Object.keys(d)) if (k !== "fix") delete d[k]; Object.assign(d, blank(), { otra: 1 }); }
  Object.assign(d, { text, leido: text, rows: r.rows, skipped: r.skipped, mismos: r.mismos, avisos: [r.orden && t.ordenN, r.repetido && t.repe(r.repetido), r.huecos.length && !d.fix && t.hueco(r.huecos.join(", ")), r.sinNum && t.sinNum(algunos(r.sinNum)), r.son && r.son !== n && r.son !== uniq(r.rows).length && t.faltanN(r.son, n), ...r.partidas.map(x => t.partida(x.slice(0, 50))), ...new Set(r.dudas.map(x => t.duda(x.slice(0, 50))))].filter(Boolean), name: r.name || (d.name !== d.nameT && d.name) || "", nameT: r.name, amount: r.amount || (/(?<!\p{L})q\.?\s*(?:0+(?![\d.,])|\d{8,})/iu.test(text) ? 0 : d.amount), how: r.how || (d.how !== d.howT && d.how) || "", howT: r.how, freq: (!igual && r.freq) || d.freq || "q", draws: Math.max(d.draws || 0, d.draw?.n || 0), draw: d.draw ? { ...d.draw, moved: d.draw.moved || r.rows.map(x => x.name).join() !== d.rows?.map(x => x.name).join() } : null, known: d.known || r.turn !== null, tocado: 0, sel: undefined, falta: 0, chips: !r.amount, dia: r.dia || (r.start && (igual ? d.freq : r.freq || d.freq) === "m" ? L.parseDate(r.start).getDate() : d.dia), suelta: r.suelta, fijo: !!(r.start || r.dia) });
  const g = { start: r.start || L.isoDate(now), freq: d.freq, day: r.dia || (r.start && L.parseDate(r.start).getDate()) };
  d.k = r.turn !== null && r.turn < n ? r.turn : r.start ? turnToday(g, n, now) : 0; d.ask = r.turn === null && r.marks > 0 && r.marks < n && (!d.rows.some(x => x.short || x.part || x.dice) || (r.marks > 1 && d.rows.slice(0, r.marks).every(x => x.paid))); d.marcado = 0;
  d.marks = "paid";
  const gone = d.rows.findLastIndex(x => x.got) + 1; if (gone && !r.start && r.turn === null) d.k = Math.min(gone, n - 1);
  if (d.fix) d.k = Math.min(S.groups.find(x => x.id === d.fix)?.round || 0, n - 1); // corregir un nombre no cambia a quién le toca
  repartir(d); d.sinFreq = !r.freq && !d.fix && !d.again && (d.sinFreq ?? true);
  if (igual) { d.first = fs[Math.min(grupo.round, fs.length - 1)]; d.dia = grupo.day || d.dia; } else d.first = L.isoDate(r.start ? L.turnDate(g, d.k) : proxima(d.freq, r.dia));
  const ot = d.fix ? [] : d.rows.flatMap((x, i) => (x.fecha && !x.got && i >= d.k && Math.abs(L.daysBetween(L.parseDate(x.fecha), L.turnDate(asGroup(d), i))) > (d.freq === "d" ? 0 : 1) ? [`${x.name} ${corta(+L.parseDate(x.fecha), t)}`] : [])), ya = d.fix ? [] : d.rows.filter((x, i) => x.got && i >= d.k).map(x => x.name);
  if (ot.length) d.avisos.push(t.fechasMal(algunos(ot))); if (ya.length) d.avisos.push(t.yaRec(algunos(ya)));
}
/** Con qué nombre se anotó antes quien organiza: en otro cuchubal puede escribirse "yo". */
const miNombre = () => S.groups.flatMap(g => (g.ex ? [] : g.people)).find(p => p.yo)?.name;
/** Alguien se escribió como "yo": el grupo no sabría quién es. */
const conYo = r => !miNombre() && r.rows.length > 1 && r.rows.some(m => /^(yo|me|myself|나|저)$/i.test(m.name));
/** "mama tia rosa abuela q10 semanal": nombres en un renglón sin comas. Se ofrece separarlos. */
function juntos(s) {
  if (/\n\s*\S/.test(s.trim())) return null; const e = [], n = s.replace(/q\.?\s*\d[\d.,]*|\d[\d.,]*\s*q?(?!\p{L})|(?:cada\s+)?(?:semanal|semana|quincenal|quincena|mensual|mes)(?!\p{L})|weekly|monthly|twice a month|매주|보름마다|매달/giu, x => { e.push(x.trim()); return " "; }).trim().split(/\s+/);
  return n.length > 2 && n.every(x => /^\p{L}+$/u.test(x)) ? { t: e.join(" "), n } : null;
}
/** La próxima fecha de cobro: hoy, la quincena que viene o el día del mes que acordaron. */
const proxima = (freq, dia) => { const h = new Date(), g = { start: L.isoDate(h), freq, day: dia || 0 }, d = L.turnDate(!dia && freq === "m" ? { ...g, freq: "q" } : g, 0); return dia && L.daysBetween(h, d) < 0 ? L.turnDate({ ...g, start: L.isoDate(new Date(h.getFullYear(), h.getMonth() + 1, 1, 12)) }, 0) : d; };
function build(d) {
  const people = [], turns = d.rows.map(r => { let p = people.find(x => same(x, r)); if (!p) people.push(p = { id: "p" + people.length, name: r.name, phone: r.phone }); if (r.yo) p.yo = 1; p.phone ||= r.phone; return p.id; }), k = d.k;
  const g = { id: L.newId(), at: Date.now(), name: unico(d.name.trim() || mes(d)), ...asGroup(d), people, turns, round: k, from: k, old: {}, pays: [], out: {}, how: d.how || "", changes: [], rem: {}, ...(d.draw ? { draw: d.draw } : {}), ...(d.lang || S.glang ? { lang: d.lang || S.glang } : {}), ...(d.vos ?? S.vos ? { vos: 1 } : {}), ...(d.nombres === false ? { names: false } : {}) };
  if (g.freq !== "m") delete g.day;
  const now = Date.now(); for (const p of people) {
    const id = p.id, rs = d.rows.filter(x => same(x, p)), toca = g.amount * rs.length, poner = a => a > 0 && L.add(g, id, [{ r: k, a: Math.min(a, L.lack(g, id)) }], { at: now, lista: 1 });
    const late = rs.reduce((s, r) => s + (r.late > 0 ? r.late : -r.late * toca), 0); if (late && k) { let i = k - 1; while (i > 0 && turns[i] === id) i--; (g.old[i] ??= {})[id] = late; } // nadie se debe a sí mismo
    const falta = L.lack(g, id), marcas = rs.filter(r => r.paid).length, c = g.amount, todo = rs.find(r => r.short > c); if (!falta) continue;
    poner(marcas === rs.length && d.marks === "paid" ? falta : todo ? falta - todo.short : rs.reduce((s, r) => s + (r.paid ? (d.marks === "paid" ? c : 0) : r.part ? (r.part > 0 ? r.part : c / 2) : r.short > 0 ? c - r.short : !k && r.late > 0 && r.late < c ? c - r.late : 0), 0));
  }
  for (const p of people) { const rs = d.rows.filter(x => same(x, p) && x.part > 0), de = rs.reduce((s, x) => s + x.part, 0) - rs.length * g.amount; if (rs.length && de > 0 && !L.lack(g, p.id)) { const l = L.split(g, p.id, de).filter(x => x.r > k); if (l.length) L.add(g, p.id, l, { at: Date.now(), lista: 1 }); } } // "pagó 2 cuotas": lo que pasa de este turno queda adelantado
  for (const p of people) if (d.rows.some(r => r.dice && same(r, p))) (g.dice ??= {})[p.id] = k + 1;
  return g;
}

/* Portada: la lista tal como está en el chat se vuelve la cuenta clara. Una vez; un toque la repite. */
let demoT; const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function demo() {
  const el = document.querySelector(".demo"); if (!el) return; clearTimeout(demoT); el.className = "demo";
  el.innerHTML = `<span class="raw">${t.demoRaw.map(x => `<span>${x}</span>`).join("")}</span><span class="neat"><span class="dh"><small>${t.ejemplo}. ${t.gets}</small><b>${t.demoWho}</b><small>${t.demoSum}</small></span>${t.demoRows.map(([n, d, s, c]) => `<span class="dr"><span>${n}</span><small>${d}</small><em class="${c}">${c === "ok" ? I.tick : s}</em></span>`).join("")}</span>`;
  if (quiet()) return void el.classList.add("on"); demoT = setTimeout(() => el.classList.add("on"), 1500);
}

history.scrollRestoration = "manual"; let pintada, enLista = 0; function show(keep) {
  let y = scrollY; const de = pintada; if (de === "group" && view.p !== "group") enLista = y; if (de !== view.p) keep = false; pintada = view.p; // al pasar a otra pantalla se empieza arriba; de la cuenta de alguien se vuelve a donde estaba la lista
  if (de === "person" && view.p === "group") { keep = true; y = enLista; }
  $.classList.remove("enter"); document.documentElement.lang = S.lang; document.title = t.app; $.innerHTML = pages[view.p]();
  const cv = document.getElementById("cv"); if (cv) drawCard(cv, grp(), tg(grp()), { names: conNombres(grp()) });
  const dark = !!document.querySelector(".cover"); document.querySelector("meta[name=theme-color]").content = dark ? "#7A1730" : "#FFFFFF"; document.body.className = dark ? "dark" : "";
  if (native()) plug("SystemBars").setStyle?.({ style: dark ? "DARK" : "LIGHT" })?.catch(() => {});
  demo(); const m = keep && de === view.p && view.p !== "send" && document.querySelector("main"), corto = m ? y + innerHeight - document.documentElement.scrollHeight : 0; if (corto > 0) m.style.minHeight = m.offsetHeight + corto + "px"; // si la página se acorta, lo que está bajo el dedo no se mueve
  scrollTo(0, keep ? y : 0); borrador();
}
/** Una lista que quedó a medias hace días: la fecha que puso la app se pasa a la próxima. */
function alDiaD(d) { if (d.first && !d.fijo && L.daysBetween(new Date(), L.parseDate(d.first)) < 0) d.first = L.isoDate(proxima(d.freq, d.dia)); return d; }
/** La lista a medio hacer también se guarda: el teléfono cierra la app mientras uno va al chat a copiar nombres. */
let borraT; function borrador() { if (!draft || draft.fix || draft.again || !["new", "check"].includes(view.p)) return; clearTimeout(borraT); borraT = setTimeout(() => { if (!draft || draft.fix) return; if (!draft.text && !S.draft) return; S.draft = draft.text ? { ...draft, en: view.p } : undefined; save(); }, 250); }
const go = (p, x = {}) => { document.querySelector(".toast")?.remove(); document.activeElement?.blur?.(); view = { p, g: view.g, ...x }; history.state?.p === "in" || p === "home" || history.pushState({ p: "in" }, ""); show(); $.classList.remove("enter"); void $.offsetWidth; $.classList.add("enter"); };
function modal(html, setup) { return new Promise(r => { const d = document.createElement("dialog"); d.innerHTML = html; const end = v => { d.close(); d.remove(); r(v); }; d.sale = end; d.addEventListener("cancel", e => { e.preventDefault(); end(null); }); d.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=date])")) { e.preventDefault(); d.querySelector(".yes")?.click(); } }); d.querySelectorAll("button[value]").forEach(b => { b.onclick = () => end(b.value || null); }); setup?.(d, end); document.body.append(d); d.showModal(); }); }
/** El selector de fecha deja escribir cualquier año: ni en el futuro ni de hace más de un año. */
const fechaOk = v => { if (!v) return true; const k = L.daysBetween(L.parseDate(v), new Date()); return k >= 0 && k < 400; };
const diaBien = d => { const i = d.querySelector("[type=date]"); if (!i || fechaOk(i.value)) return true; falta(d, i, t.fechaMal); return false; };
/** Nunca un botón que no hace nada: dice qué falta. */
const falta = (d, i, s) => { d.querySelector(".err").textContent = s; i.focus(); i.addEventListener("input", () => { d.querySelector(".err").textContent = ""; }, { once: true }); };
/** Un diálogo que pregunta cuánto y qué día. mal(a) dice por qué no puede ser esa cantidad. */
const cuanto = (q, a, dia, ok, mal) => { const hoy = L.isoDate(new Date()); return modal(`<p>${esc(q)}</p><span class="box q"><i>Q</i><input inputmode="decimal" value="${plain(a)}" aria-label="${esc(q)}"></span><div class="err" role="alert"></div><label>${dia}<input type="date" value="${hoy}" max="${hoy}"></label><button type="button" class="go yes">${ok}</button><button type="button" class="link" value="">${t.no}</button>`, (d, end) => {
  const i = d.querySelector("input"); d.querySelector(".yes").onclick = () => { const n = L.toNumber(i.value), m = n ? mal(n) : t.needVal, f = d.querySelector("[type=date]").value; if (m) return falta(d, i, m); if (diaBien(d)) end({ a: n, ...(f && f !== hoy ? { at: +L.parseDate(f), by: Date.now() } : { at: Date.now() }) }); };
}); };
/** Un diálogo con una lista para marcar: devuelve los marcados. */
const marcados = (d, end) => { d.addEventListener("change", () => { d.querySelector(".err").textContent = ""; }); d.querySelector(".yes").onclick = () => { const c = [...d.querySelectorAll("input:checked")].filter(x => !x.matches(".aTodos")).map(x => x.value); if (c.length) end(c); else d.querySelector(".err").textContent = t.needOne; }; };
const algunos = l => join(l.length > 4 ? [...l.slice(0, 3), t.more(l.length - 3)] : l, t);
const ask = (text, yes, cls = "go", no = t.cancel) => modal(`<p>${esc(text)}</p><button type="button" class="${cls}" value="1">${yes}</button><button type="button" class="link" value="">${no}</button>`);
function toast(s, undo) {
  document.querySelector(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.role = "status"; d.append(Object.assign(document.createElement("span"), { textContent: s }));
  if (undo) d.append(Object.assign(document.createElement("button"), { type: "button", textContent: t.undoit, onclick: () => { d.remove(); undo(); } }));
  const pie = document.querySelector("#app .foot"); if (pie) pie.prepend(d); else document.body.append(d); setTimeout(() => d.remove(), undo ? 6000 : 3500);
}
/** Guarda cómo estaba y ofrece deshacer. */
function change(g, f, msg) { const antes = structuredClone(g); f(); save(); show(true); if (msg) toast(msg, () => { for (const k of Object.keys(g)) delete g[k]; Object.assign(g, antes); save(); show(true); }); }

/* Avisos del teléfono, solo si los piden. Sin hora exacta: pedirla abre los ajustes de Android. */
async function setAlarm(on) { S.alarm = on && (await plug("LocalNotifications").requestPermissions()).display === "granted"; save(); show(true); if (on && !S.alarm) toast(t.alarmno); }
async function alarms() {
  if (!native()) return; const N = plug("LocalNotifications");
  try {
    const old = (await N.getPending()).notifications; if (old.length) await N.cancel({ notifications: old.map(n => ({ id: n.id })) });
    if (S.alarm) await N.schedule({ notifications: L.reminders(S.groups.filter(g => !g.ex)).map(({ g, i, before, at }, k) => { const [title, body] = t[before ? "n1" : "n0"](g.name, L.receiver(g, i).name); return { id: k + 1, title, body, isExactNotification: false, schedule: { at } }; }) });
  } catch { if (S.alarm) { S.alarm = false; save(); if (view.p === "opts") show(true); toast(t.alarmno); } }
}
/** Comparte un archivo. Devuelve "shared", "saved" (se descargó) o "cancel". */
async function send(name, type, blob, text) {
  if (native()) {
    const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(blob); }), r = await plug("Filesystem").writeFile({ path: name, directory: "CACHE", data });
    try { await plug("Share").share({ files: [r.uri], text }); return "shared"; } catch (e) { if (/cancel/i.test(e?.message || "")) return "cancel"; throw e; }
  }
  const f = new File([blob], name, { type });
  if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f], text }); return "shared"; } catch (e) { if (e.name === "AbortError") return "cancel"; }
  const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); return "saved";
}
const wa = (phone, text) => window.open(L.waLink(phone, text), "_blank", "noopener");
/** Si el grupo ya vio un pago y se quita, el próximo mensaje lo dice. */
function corregir(g, p, parts) { const l = parts.filter(x => x.pub && !x.sale); if (l.length) (g.changes ??= []).push({ p: 1, id: p.id, q: l[0].r, k: "quitado", a: l.reduce((s, x) => s + x.a, 0) }); }
/** Deja para el próximo mensaje cómo quedó una entrega. Si el grupo aún no vio el aviso anterior de ese turno, este lo reemplaza. */
function avisar(g, r, more = 0) { const antes = (g.changes ??= []).findIndex(c => c.r === r); if (antes >= 0) g.changes.splice(antes, 1); g.changes.push({ r, ...(antes < 0 && more ? { more } : {}) }); if (!(g.told ??= []).includes(r)) g.told.push(r); }
/** Si el grupo ya vio la lista, el próximo mensaje dice qué cambió. */
const hecho = g => { if (!g.sent) return; const h = g.hechos.at(-1), nadie = h.c === "salida" && !h.a && (g.changes || []).findIndex(c => c.c === "alta" && c.i === h.id); if (nadie !== false && nadie >= 0) return void g.changes.splice(nadie, 1); const k = h.c === "cuota" ? "cuota" : "", v0 = (g.changes || []).find(c => k && c.k === k)?.v0 ?? h.de; if (k) { g.changes = (g.changes || []).filter(c => c.k !== k); if (h.a === v0) return; /* volvió a la que el grupo ya conoce */ } (g.changes ??= []).push({ ...(k ? { k, v0 } : {}), ...(h.c === "salida" ? { sale: h.id } : {}), h: h.at, c: h.c, i: h.id }); };
/** Escribir otro nombre puede ser una corrección o una persona nueva. Si la cuenta ya empezó y los nombres no se parecen, se pregunta: cambiarlo sin más le pondría a quien entra los pagos de quien se fue. */
const letras = (a, b) => { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = w; } return v.at(-1); };
/** "Ana" y "Ana Pérez", o "Brallan" y "Brayan", son la misma persona mejor escrita. "Rosa" y "Rosalba", no. */
const parecidos = (a, b) => { const f = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\d]+/gu, " ").trim().toLowerCase(), x = f(a), y = f(b); const q = s => s.replace(/^(?:(?:don|dona|do|sen?o|sra?|senora?|srta|lic|licda|ing|dr|dra|prof|tia|tio|mi|la|el|hermana|hermano|prima|primo|님) )+/, ""), i = q(x), j = q(y); return (i + " ").startsWith(j + " ") || (j + " ").startsWith(i + " ") || letras(x, y) <= (Math.min(x.length, y.length) > 5 ? 2 : 1); };
async function nombrar(g, id, v, otra) {
  const p = L.person(g, id), a = p.name; if (v === a) return; const puesto = / [B-H]$/.test(a) || Object.values(LANGS).some(u => a.includes(` (${u.otro}`)); // ese nombre lo puso la app para distinguirlos
  if (g.people.some(x => x !== p && x.name.toLowerCase() === v.toLowerCase())) { show(true); return toast(t.repeN(v)); }
  const ya = L.later(g, id); if (ya) { show(true); return toast(t.relevoLista(L.person(g, ya.de).name, L.person(g, ya.a).name)); }
  if (L.started(g) && !L.finished(g) && (otra || (!puesto && !parecidos(a, v)))) {
    const dado = L.puesto(g, id).a, sigue = g.pays.reduce((s, x) => s + (x.id === id && !x.off && x.r >= g.round ? x.a : 0), 0); let dev = 0, mio = false;
    const r = await modal(`<p>${esc(otra ? t.hRelevo(a, v, day(g, g.round, t)) : t.relevoQ(a, v))}</p>${otra ? "" : `<button type="button" class="alt" value="0">${t.relevoNo}</button>`}<div class="hint aparte">${esc(t.relevoHint(a, sigue ? L.money(sigue) : ""))}</div>${dado ? `<label>${esc(t.devL(a, L.money(dado)))}<span class="box q"><i>Q</i><input inputmode="decimal" placeholder="0"></span></label><div class="chips col quien2" hidden>${[[0, t.devEl(v)], [1, t.devYo(v)]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${!k}">${esc(l)}</button>`).join("")}</div><div class="err" role="alert"></div><div class="hint">${t.devHint()}</div>` : ""}<button type="button" class="alt" value="1">${esc(otra ? t.payOk : t.relevoSi(v))}</button><button type="button" class="link" value="">${t.cancel}</button>`, d => { const i = d.querySelector("input"); const si = d.querySelector('button[value="1"]'), tope = dado + sigue; si.onclick = () => (dev > tope + .001 ? falta(d, i, t.devMax(L.money(tope))) : d.sale("1")); if (i) i.oninput = () => { dev = L.toNumber(i.value); d.querySelector(".quien2").hidden = !dev; }; const bs = [...d.querySelectorAll("[data-v]")]; bs.forEach(b => { b.onclick = () => { mio = b.dataset.v === "1"; bs.forEach(x => x.setAttribute("aria-pressed", x === b)); }; }); });
    if (!r) return show(true); if (r === "1") { view = { ...view, p: "group" }; return change(g, () => { L.replace(g, id, v, dev, mio); hecho(g); }, t.relevoLista(a, v)); }
  }
  p.name = v; save(); document.querySelector("h1").textContent = v;
}
const listo = () => { if (abrio.rotos.length) try { D.sigue(S); } catch {} };
/** Al corregir la lista de un cuchubal que el grupo ya vio, lo que falta avisar no se pierde. */
function seguir(g, viejo) {
  g.sent = 1; const id = x => g.people.find(p => same(p, L.person(viejo, x)))?.id, ord = (viejo.ord || viejo.turns).map(id); if (ord.length !== g.turns.length || [...ord].sort().join() !== [...g.turns].sort().join()) return;
  g.ord = ord; cambios(g);
}
/** Un solo aviso con el orden que quedó, por si hubo varios cambios o se regresó alguno. */
function cambios(g) {
  g.changes = (g.changes || []).filter(c => c.k !== "orden"); if (L.moved(g, g.ord).length) g.changes.push({ k: "orden" });
}

const acts = {
  lang(k) { const w = document.getElementById("who"); if (w) draft.text = w.value; S.lang = k; t = LANGS[k]; save(); show(true); },
  demo, home() { go("home"); }, group: () => go("group"), turns: () => go("turns"), log: from => go("log", { from }), opts: from => go("opts", { from }), gfreq(f) { const g = grp(); if (f !== g.freq) change(g, () => L.setFreq(g, f), t.freqOk); }, send: from => go("send", { from }),
  open(id) { view.g = id; go("group"); preload(); }, person: id => go("person", { m: id, from: view.p === "turns" ? "turns" : "" }), back1() { if (draft.tocado) { draft.text = draft.leido = texto(draft); draft.howT = draft.nameT = ""; } go("new"); },
  mismo(n) { (draft.mismos ??= []).push(n); show(true); },
  otro(n) { let k = 0; for (const r of draft.rows) if (r.name.toLowerCase() === n && k++) r.name += " " + "BCDEFGH"[Math.min(k, 8) - 2]; draft.tocado = 1; show(true); const i = draft.rows.findIndex(r => r.name.toLowerCase() === n + " b"), el = document.querySelector(`[data-n="${i}"]`); if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); el.select(); toast(t.apellido); } },
  separar() { const j = juntos(draft.text); draft.text = [j.t, ...j.n].filter(Boolean).join("\n"); draft.err = ""; draft.juntos = 0; show(); borrador(); },
  vaciar() { draft = blank(); S.draft = undefined; save(); show(); document.getElementById("who").focus(); },
  new() { draft = S.draft?.text ? alDiaD({ ...S.draft }) : blank(); go("new"); document.getElementById("who").focus({ preventScroll: true }); },
  example() { const g = example(); S.groups.push(g); save(); view.g = g.id; go("group"); },
  fix() { const g = grp(); draft = { ...blank(), fix: g.id, lang: g.lang, vos: !!g.vos, nombres: g.names, draw: g.draw || null, rows: g.turns.map(id => ({ name: L.person(g, id).name })), known: 1, how: g.how, name: g.name, amount: g.amount, freq: g.freq, self: g.selfPays, text: g.turns.map((id, i) => `${i + 1}. ${L.person(g, id).name}${L.person(g, id).yo ? " (yo)" : ""}${L.person(g, id).phone ? " " + L.person(g, id).phone : ""}${g.turns.indexOf(id) === i && L.oldDebt(g, id) ? ": " + t.owesOn(L.money(L.oldDebt(g, id)), "") : ""}, ${day(g, i, t)}`).join("\n") }; go("new"); },
  amt(v) { draft.tocado = 1; draft.amount = +v; draft.falta = 0; repartir(draft); show(true); }, freq(f) { draft.tocado = 1; draft.sinFreq = false; draft.freq = f; if (!draft.fijo) draft.first = L.isoDate(proxima(f)); show(true); }, marks(m) {
    const d = draft, ya0 = d.marcado; d.marcado = 1; d.tocado = 1; if (m === d.marks) return ya0 ? 0 : show(true); d.marks = m; d.sel = undefined;
    if (m === "got") { d.sinGot = { rows: [...d.rows], k: d.k }; const ya = d.rows.filter(r => r.paid), mueve = !d.rows.slice(0, ya.length).every(r => r.paid); d.rows = [...ya, ...d.rows.filter(r => !r.paid)]; d.k = Math.min(ya.length, d.rows.length - 1); show(true); if (mueve) toast(t.gotPrimero); return; }
    if (d.sinGot) { if (d.sinGot.rows.length === d.rows.length) d.rows = d.sinGot.rows; d.k = d.sinGot.k; delete d.sinGot; } else d.k = 0; show(true);
  },
  late(i) { const d = draft, r = d.rows[i], on = d.rows.some(x => same(x, r) && x.late) ? 0 : -1; d.tocado = 1; d.rows.filter(x => same(x, r)).forEach(x => { if (x.mismo && !x.late) x.short = 0; delete x.mismo; x.late = 0; }); r.late = on; show(true); if (on) document.querySelector(`[data-d=debe][data-i="${i}"]`)?.focus(); },
  sw(i) {
    const o = view.p === "check" ? draft : view; i = +i; if (o.sel === undefined) { o.sel = i; return show(true); } const j = o.sel; o.sel = undefined; if (i === j || (view.p === "check" ? same(draft.rows[i], draft.rows[j]) : grp().turns[i] === grp().turns[j])) return show(true);
    if (view.p === "check") { const a = draft.rows; [a[i], a[j]] = [a[j], a[i]]; draft.tocado = draft.tocoOrden = 1; if (draft.draw) draft.draw.moved = true; return show(true); }
    const g = grp(); if (Math.min(i, j) === g.round && (L.later(g, g.turns[i]) || L.later(g, g.turns[j]))) { show(true); return toast(t.relevoLuego); } change(g, () => { if (g.sent) g.ord ??= [...g.turns]; L.swap(g, i, j); if (g.draw) g.draw.moved = true; if (g.sent) cambios(g); }, g.sent ? t.changed : t.cambiados);
  },
  async draw() {
    const d = draft; if (d.draw ? !await ask(t.redraw(d.rows[0].name, d.draw.n + 1), t.again2) : (!d.suelta || d.tocoOrden) && !await ask(t.sorteoQ, t.raffle)) return; const antes = { rows: [...d.rows], draw: d.draw, tocado: d.tocado };
    if (d.draw?.kept) d.rows.sort((a, b) => (b === d.draw.kept) - (a === d.draw.kept)); const kept = d.keep ? d.rows[0] : null; d.rows = L.raffle(d.rows, d.keep); d.tocado = 1; d.draw = { at: Date.now(), n: Math.max(d.draws || 0, d.draw?.n || 0) + 1, moved: false }; Object.defineProperty(d.draw, "kept", { value: kept }); show(true); toast(t.sorteado, () => { const k = d.draw.n; Object.assign(d, antes, { draws: k }); if (draft === d) show(true); }); // el sorteo deshecho sí cuenta: el siguiente dirá que fue el segundo
    // Salen del último lugar al primero, despacio, para que todos lo vean.
    const li = [...document.querySelectorAll(".turns li")]; if (quiet()) return; document.querySelector(".order").scrollIntoView({ block: "start" }); li.forEach(x => x.classList.add("tapado"));
    li.reverse().forEach((x, i) => setTimeout(() => x.classList.remove("tapado"), 500 + i * Math.min(350, 4000 / li.length)));
  },
  async create() {
    const d = draft; if (!d.amount) { d.falta = mucho(d.crudo) ? 2 : 1; d.chips = 1; show(); return document.querySelector("[data-d=amount]").focus({ preventScroll: true }); }
    if (d.ask && !d.marcado && d.rows.some(r => r.paid)) { document.querySelector(".marcas").scrollIntoView({ block: "center" }); return toast(t.marksFalta); }
    if (d.sinFreq) { document.querySelector("[data-a^=freq]").closest("fieldset").scrollIntoView({ block: "center" }); return toast(t.faltaFreq); }
    if (dobles(d).length) { show(true); document.querySelector("[data-a^=mismo]").closest(".note").scrollIntoView({ block: "center" }); return toast(t.contesta); }
    if (d.suelta && !d.draw && !d.k && !d.tocoOrden && !d.fix && !d.known && d.rows.length > 2) { const r = await modal(`<p>${t.ordenQ}</p><button type="button" class="go" value="1">${t.ordenSi}</button><button type="button" class="alt" value="s">${t.ordenSort}</button><button type="button" class="link" value="">${t.cancel}</button>`); if (r === "s") return acts.draw(); if (!r) return; }
    const viejo = d.fix && S.groups.find(g => g.id === d.fix); if (d.fix) S.groups = S.groups.filter(g => g.id !== d.fix); const g = build(d); if (viejo?.sent) seguir(g, viejo); S.groups = S.groups.filter(x => !x.ex); S.groups.push(g); if (!d.fix) S.draft = undefined; save(); draft = null; view.g = g.id; go(g.round && !g.pays.length && L.daysLeft(g) < 8 && !d.fix ? "group" : "send", { nueva: 1 }); preload();
    if (native() && !S.alarm && !S.asked) { S.asked = 1; save(); ask(t.ask1, t.askyes, "go", t.askno).then(y => y && setAlarm(true)); }
  },
  async pay(id) {
    const g = grp(), p = L.person(g, id), had = !L.lack(g, id); if (had && !L.single(g, id)) { go("person", { m: id }); return toast(t.elige); }
    const debe = !had && L.debts(g).find(x => x.p === p); if (debe) { // debe de antes: se pregunta qué fue lo que trajo
      const a = L.lack(g, id), hoy = [{ r: g.round, a }], v = await modal(`<p>${esc(t.pagoQ(p.name))}</p><button type="button" class="alt" value="hoy">${t.deEste(L.money(a), day(g, g.round, t))}</button><button type="button" class="alt" value="antes">${t.deViejo(L.money(debe.a), cuandoDebe(g, debe))}</button><button type="button" class="alt" value="todo">${t.deTodo(L.money(a + debe.a))}</button><button type="button" class="alt" value="otra">${t.other}</button><button type="button" class="link" value="">${t.cancel}</button>`);
      if (v === "otra") { go("person", { m: id }); return document.querySelector("[name=amt]")?.focus(); } if (!v) return; const l = v === "hoy" ? hoy : v === "antes" ? debe.rounds : [...debe.rounds, ...hoy];
      return change(g, () => L.add(g, id, l), t.noted(p.name, L.money(l.reduce((s, x) => s + x.a, 0))));
    }
    if (!had) { navigator.vibrate?.(12); change(g, () => L.toggle(g, id)); /* sin aviso encima: el círculo ya lo dice y otro toque lo quita */ document.querySelector(`[data-a="pay:${id}"] i`)?.classList.add("nuevo"); return void [...document.querySelectorAll(".segs .on")].at(-1)?.classList.add("nuevo"); }
    const x = L.tapped(g, id); if (!L.fresh(x) && !await ask(x.lista ? t.offLista(L.money(x.a), p.name) : t.offQ(L.money(x.a), stamp(x.at), p.name), t.undoPay, "danger")) return;
    change(g, () => { L.toggle(g, id); corregir(g, p, [x]); }, t.unpaid(p.name));
  },
  ahead() { const g = grp(), resto = L.split(g, view.m, 1e9).reduce((s, x) => s + x.a, 0); view.amt = Math.min(L.fee(g, Math.min(g.round + 1, g.turns.length - 1)), resto); show(); document.querySelector("[name=amt]")?.focus({ preventScroll: true }); },
  async unpay(k) { const g = grp(); if (!g.turns.includes(view.m) && (g.hechos || []).some(h => h.c === "salida" && h.id === view.m && (h.manoOk || h.de.some(y => y.ok)))) return toast(t.yaDev(L.person(g, view.m).name)); const x = L.payments(g, view.m).find(y => y.k === +k); const ya = (g.hechos || []).reduce((s, h) => s + (h.c === "devuelto" && h.k === +k && h.id === view.m ? h.a : 0), 0), fin = structuredClone(g); L.unpay(fin, view.m, +k); const dio = (g.dioAntes || 0) - (fin.dioAntes || 0); if (await ask(t.offQ(L.money(x.a), stamp(x.at), L.person(g, view.m).name) + (ya ? " " + t.quitaDev(L.money(ya)) : "") + (dio > 0 ? " " + t.quitaAntes(L.money(dio)) : ""), t.undoPay, "danger")) change(g, () => { L.unpay(g, view.m, +k); corregir(g, L.person(g, view.m), x.parts); }, t.offed(L.money(x.a))); },
  async cuota() {
    const g = grp(), solo = g.round === (g.from || 0), ops = !L.started(g) ? [["mal", t.cMal]] : [solo && ["mal", t.cMal], ["este", t.cEste(day(g, g.round, t))], g.round + 1 < g.turns.length && ["sigue", t.cSigue(day(g, g.round + 1, t))]].filter(Boolean); let cual = ops.length > 1 ? "" : ops[0][0];
    const a = await modal(`<p>${t.cuotaQ}</p><span class="box q"><i>Q</i><input inputmode="decimal" value="${plain(L.fee(g))}" aria-label="${t.cuotaQ}"></span><div class="err" role="alert"></div>${ops.length > 1 ? `<div class="desde">${t.desdeL}</div>` : ""}<div class="chips col">${ops.map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${k === cual}">${l}</button>`).join("")}</div><div class="hint mal">${solo ? "" : t.cuotaHint}</div><button type="button" class="go yes">${t.cuotaOk}</button><button type="button" class="link" value="">${t.cancel}</button>`, (d, end) => {
      const i = d.querySelector("input"), bs = [...d.querySelectorAll("[data-v]")]; bs.forEach(b => { b.onclick = () => { cual = b.dataset.v; d.querySelector(".err").textContent = ""; d.querySelector(".mal").textContent = cual === "mal" ? t.malHint : g.round ? t.cuotaHint : ""; bs.forEach(x => x.setAttribute("aria-pressed", x === b)); }; });
      d.querySelector(".yes").onclick = () => { const v = L.toNumber(i.value); if (v && cual) end(v); else if (v) d.querySelector(".err").textContent = t.needCual; else falta(d, i, mucho(i.value) ? t.muchoVal : t.needVal); };
    });
    if (a && (a !== L.fee(g) || (a !== g.amount && cual !== "mal"))) change(g, () => { if (L.setFee(g, a, cual)) hecho(g); }, cual === "mal" ? t.hMal(L.money(a), L.money(L.fee(g))) : t.hCuota(L.money(a), day(g, g.round + (cual === "sigue" ? 1 : 0), t)));
  },
  async alta(quien) {
    const g = grp(), debe = L.catchUp(g), fin = structuredClone(g); fin.turns.push(fin.turns[0]); let dia = debe > 0;
    if (g.turns.length >= 60) return toast(t.max);
    const n = await modal(`<p>${t.altaQ}</p><input maxlength="80" value="${esc(quien || "")}" placeholder="${t.fname}" aria-label="${t.fname}" autocomplete="off" autocapitalize="words"><div class="err" role="alert"></div>${debe ? `<div class="chips col">${[[1, t.alDia(L.money(debe))], ["", t.desdeHoy]].map(([k, l], i) => `<button type="button" data-v="${k}" aria-pressed="${!i}">${l}</button>`).join("")}</div>` : ""}<div class="hint">${t.altaHint(day(fin, g.turns.length, t), fin.turns.length, L.parejo(fin) ? L.money(L.parejo(fin)) : "")}</div>${debe ? `<div class="hint ojo" hidden>${esc(t.altaOjo(algunos([...new Set(g.turns.slice(0, g.round))].map(x => L.person(g, x).name)), new Set(g.turns.slice(0, g.round)).size, L.money(L.pot(g)), L.money(L.pot(fin, fin.turns.length - 1))))}</div>` : ""}<button type="button" class="go yes">${t.altaOk}</button><button type="button" class="link" value="">${t.cancel}</button>`, (d, end) => {
      const i = d.querySelector("input"), bs = [...d.querySelectorAll("[data-v]")]; bs.forEach(b => { b.onclick = () => { dia = !!b.dataset.v; d.querySelector(".ojo").hidden = dia; bs.forEach(x => x.setAttribute("aria-pressed", x === b)); }; });
      d.querySelector(".yes").onclick = () => { const v = i.value.replace(/\s+/g, " ").trim(); if (!v) falta(d, i, t.needName); else if (g.people.some(x => x.name.toLowerCase() === v.toLowerCase() && !L.past(g).includes(x))) falta(d, i, t.repeN(v)); else end(v); };
    });
    if (n && quien) view = { ...view, p: "group" }; if (n) change(g, () => { const ido = g.people.find(x => x.name.toLowerCase() === n.toLowerCase()); if (ido) { let k = 1, x = `${ido.name} (${tg(g).seSalio})`; while (g.people.some(y => y.name === x)) x = `${ido.name} (${tg(g).seSalio} ${++k})`; ido.name = x; } /* regresa quien se había salido: su cuenta de antes queda aparte */ L.join(g, n, dia); hecho(g); }, t.altaLista(n));
  },
  /** Se sale y nadie toma su lugar. Si ya se entregó algún turno, se dice cuánto había puesto y quién lo tiene. */
  /** Le devolvieron a quien organiza lo que había puesto por alguien que se salió. */
  regreso(r) { const g = grp(), x = L.demas(g).find(y => y.r === +r); change(g, () => { L.regresa(g, +r); if (g.sent) hecho(g); }, t.hRegreso(x.p.name, L.money(x.a), day(g, +r, t))); },
  /** Alguien toma su lugar: se pide el nombre y sigue igual que al cambiarlo en su cuenta. */
  async relevo() {
    const g = grp(), id = view.m; const v = await modal(`<p>${esc(t.quienEntra(L.person(g, id).name))}</p><input maxlength="80" placeholder="${t.fname}" aria-label="${t.fname}" autocomplete="off" autocapitalize="words"><div class="err" role="alert"></div><button type="button" class="go yes">${t.next}</button><button type="button" class="link" value="">${t.cancel}</button>`, (d, end) => { const i = d.querySelector("input"); d.querySelector(".yes").onclick = () => { const n = i.value.replace(/\s+/g, " ").trim(); if (!n) falta(d, i, t.needName); else if (g.people.some(x => x.name.toLowerCase() === n.toLowerCase())) falta(d, i, t.repeN(n)); else end(n); }; });
    if (v) { await nombrar(g, id, v, true); if (view.p === "person") show(true); }
  },
  async baja() {
    const g = grp(), id = view.m, n = L.person(g, id).name, limpio = L.canLeave(g, id), s = !limpio && L.salir(g, id);
    if (!limpio && !s) { const v = await modal(`<p>${esc(L.later(g, id) ? t.relevoLuego : g.turns.slice(0, g.round).includes(id) ? t.bajaNo(n) : new Set(g.turns).size < 3 ? t.min2 : t.bajaUlt(n))}</p><button type="button" class="alt" value="otra">${t.otroEntra}</button><button type="button" class="go" value="">${t.ok}</button>`); return v && acts.relevo(); }
    if (!limpio) {
      const fin = structuredClone(g); L.retirar(fin, id); const h = fin.hechos.at(-1);
      const v = await modal(`<p>${esc(t.salQ(n))}</p>${L.shares(g, id) > 1 ? `<div class="hint">${t.dosNum(L.shares(g, id))}</div>` : ""}${s.a ? `<div class="hint">${esc(t.salDev(L.money(s.a), devuelven(fin, h, t, true)))}</div>` : ""}<div class="hint">${L.demas(fin).filter(x => !L.demas(g).some(y => y.r === x.r)).map(x => esc(demasText(fin, x, t, t.usted)) + " ").join("")}${t.salQueda(fin.turns.length, L.parejo(fin) ? L.money(L.parejo(fin)) : "", g.turns.lastIndexOf(id) === g.turns.length - 1)}</div><button type="button" class="danger" value="1">${t.salSi}</button><button type="button" class="alt" value="otra">${t.otroEntra}</button><button type="button" class="link" value="">${t.cancel}</button>`); if (v === "otra") return acts.relevo(); if (v) { view = { ...view, p: "group" }; const antes = structuredClone(g); change(g, () => { L.retirar(g, id); hecho(g); S.salio = { id, antes, fin: JSON.stringify(g) }; }, t.bajaLista(n)); }
      return;
    }
    if (!await ask([t.bajaQ(n), L.shares(g, id) > 1 && t.dosNum(L.shares(g, id))].filter(Boolean).join(" "), t.baja, "danger")) return; view = { ...view, p: "group" }; change(g, () => { const i = (g.changes || []).findIndex(c => c.c === "alta" && c.i === id); L.leave(g, id); if (i >= 0) g.changes.splice(i, 1); else hecho(g); }, t.bajaLista(n));
  },
  volver() { const g = grp(), id = view.m, n = L.person(g, id).name; if (!deshacible(g, id)) return acts.alta(n.replace(/ \([^()]*\)$/, "")); const a = S.salio.antes; delete S.salio; view = { ...view, p: "group" }; change(g, () => { for (const k of Object.keys(g)) delete g[k]; Object.assign(g, a); }, t.volvio(n)); },
  async nodev(x) { const [at, id] = x.split(":"), g = grp(), h = g.hechos.find(y => y.c === "devuelto" && y.at === +at && y.id === id); if (h && await ask(t.nodevQ(L.person(g, id).name, L.money(h.a)), t.nodev)) change(g, () => { L.noDevuelto(g, +at, id); }, t.nodevOk); },
  /** Cada quien devuelve lo suyo cuando puede: se marca a uno, a varios o a todos. */
  async devuelto(i) {
    const g = grp(), h = g.hechos[i], n = L.person(g, h.id).name, q = L.resta(h), l = [...q.de.map(x => [x.id, L.person(g, x.id).name, x.a]), ...(q.mano ? [["", t.usted, q.mano]] : [])];
    const v = await modal(`<p>${esc(t.devQ(n))}</p>${l.map(([id, m, a]) => `<label class="chk"><input type="checkbox" value="${id}" ${l.length < 2 ? "checked" : ""}><span>${esc(m)}, ${L.money(a)}</span></label>`).join("")}<div class="err" role="alert"></div><button type="button" class="go yes">${t.payOk}</button><button type="button" class="link" value="">${t.cancel}</button>`, marcados);
    if (v) { const a = l.filter(x => v.includes(x[0])).reduce((s, x) => s + x[2], 0); change(g, () => { L.devolver(g, g.hechos[i], v.filter(Boolean), v.includes("")); if (g.sent) hecho(g); }, t.hDev(n, L.money(a))); }
  },
  /** Ponerse al día de un solo toque, con la fecha del turno si ya pasó. */
  async todos() {
    const g = grp(), l = L.seats(g).filter(s => s.first && L.lack(g, s.q.id)).map(s => s.q), debe = L.debts(g), now = Date.now(), tarde = L.daysLeft(g) < 0; let at = now;
    const v = await modal(`<p>${t.quienesQ}</p><label class="chk"><input type="checkbox" class="aTodos" value=""><span><b>${t.aTodos}</b></span></label>${l.map(p => { const v = debe.find(x => x.p === p); return `<label class="chk"><input type="checkbox" value="${p.id}"><span>${esc(p.name)}, ${L.money(L.lack(g, p.id))}</span></label>${v ? `<label class="chk debia"><input type="checkbox" class="viejo" value="v:${p.id}"><span>${esc(p.name)}, ${t.deViejo(L.money(v.a), cuandoDebe(g, v))}</span></label>` : ""}`; }).join("")}${tarde ? `<label>${t.payD}<input type="date" value="${L.isoDate(new Date())}" max="${L.isoDate(new Date())}"></label><div class="hint">${t.todosQ()}</div>` : `<div class="hint">${t.quienesHint}</div>`}<div class="err" role="alert"></div><button type="button" class="go yes">${t.payOk}</button><button type="button" class="link" value="">${t.cancel}</button>`, (d, end) => { const c = [...d.querySelectorAll("input:not(.viejo)")]; c[0].onchange = () => c.forEach(x => { x.checked = c[0].checked; }); c.slice(1).forEach(x => { x.onchange = () => { c[0].checked = c.slice(1).every(y => y.checked); }; }); marcados(d, x => { const f = d.querySelector("[type=date]"); if (!diaBien(d)) return; if (f?.value && f.value !== L.isoDate(new Date())) at = +L.parseDate(f.value); end(x); }); });
    if (!v) return; const q = l.filter(p => v.includes(p.id)), viejo = debe.filter(x => v.includes("v:" + x.p.id)), a = q.reduce((s, p) => s + L.lack(g, p.id), 0) + viejo.reduce((s, x) => s + x.a, 0), quienes = new Set([...q, ...viejo.map(x => x.p)]);
    change(g, () => { for (const x of viejo) L.add(g, x.p.id, x.rounds, { at, ...(at !== now ? { by: now, auto: 1 } : {}) }); for (const p of q) L.add(g, p.id, [{ r: g.round, a: L.lack(g, p.id) }], { at, ...(at !== now ? { by: now, auto: 1 } : {}) }); }, t.todosOk(L.money(a), quienes.size));
  },
  mas() { setTimeout(() => { draft.mas = !!document.querySelector("details")?.open; }); },
  mover() { view.mover = !view.mover; view.sel = undefined; show(); },
  nopuso(i) { const d = draft, r = d.rows[i], era = { ...r }; delete r.mismo; Object.assign(r, { paid: false, part: 0, short: 0, dice: 0, ...(draft.k ? {} : { late: 0 }) }); draft.tocado = 1; show(true); toast(t.noPusoYa(r.name), () => { Object.assign(r, era); if (draft === d) show(true); }); },
  dice() { const g = grp(), id = view.m; if (L.avisado(g, id)) delete g.dice[id]; else (g.dice ??= {})[id] = g.round + 1; save(); show(true); },
  async cobre(i) {
    const g = grp(), h = g.hechos[i], n = L.person(g, h.id).name, de = L.person(g, h.de).name, debe = L.debeme(h), v = await cuanto(t.cobroQ(n, de), debe, t.payD, t.payOk, a => (a > debe + .001 ? t.cobroMax(L.money(debe)) : ""));
    if (v) change(g, () => L.cobrar(g, g.hechos[i], v.a, v.at), t.hCobro(n, L.money(v.a), de));
  },
  async hand(r) { const g = grp(); if (r === "antes") { const a = L.inHand(g).l.find(x => x.k === "antes").a; return change(g, () => { g.dioAntes = (g.dioAntes || 0) + a; (g.hechos ??= []).push({ at: Date.now(), c: "antes", a }); }, t.antesOk(L.money(a))); } const x = L.toHand(g).find(h => h.r === +r);
    const falta1 = L.shorts(g).find(h => h.r === +r)?.a || x.a, v = await cuanto(x.p.yo ? t.closeYo : t.closeQ(x.p.name), x.a, x.p.yo ? t.closeDyo : t.closeD, t.closeOk, a => (a > falta1 + .001 ? t.pasa(x.p.name, L.money(falta1)) : ""));
    if (v) change(g, () => { L.handOver(g, +r, v.at, v.a, v.by); avisar(g, +r, v.a); }, t.handed(L.money(v.a), x.p.name)); },
  async rem(id) { const g = grp(), p = L.person(g, id);
    if (idioma(g) === "es" && g.vos === undefined && S.vos === undefined) { const v = await modal(`<p>${t.tratoQ}</p><button type="button" class="alt" value="u">${t.trato[0]}<br><small>${t.tratoEj[0]}</small></button><button type="button" class="alt" value="v">${t.trato[1]}<br><small>${t.tratoEj[1]}</small></button><div class="hint">${t.tratoHint}</div><button type="button" class="link" value="">${t.cancel}</button>`); if (!v) return; S.vos = v === "v"; if (S.vos) g.vos = 1; save(); }
    wa(p.phone, remindText(g, id, tg(g))); (g.rem ??= {})[id] = g.round + L.isoDate(new Date()); save(); setTimeout(() => show(true), 300); },
  acct() { const g = grp(), p = L.person(g, view.m); wa(p.phone, accountText(g, p.id, tg(g))); },
  trato(k) { const g = grp(); if (k) g.vos = 1; else delete g.vos; S.vos = !!k; save(); show(true); },
  glang(k) { grp().lang = S.glang = k; save(); show(true); },
  fmt(f) { S.fmt = f; save(); show(true); },
  /** toBlob espera a que el teléfono esté libre y a veces tardaba varios segundos; así la imagen sale de una vez. */
  async share() {
    const g = grp(); let r = "shared";
    if (S.fmt === "txt") wa("", sheetText(g, tg(g), conNombres(g)));
    else try { const b64 = document.getElementById("cv").toDataURL("image/png").split(",")[1], blob = new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: "image/png" }); r = await send("cuchubal.png", "image/png", blob, caption(g, tg(g))); } catch { return toast(t.failed); }
    if (r === "cancel") return; g.sent = 1; g.pays.forEach(p => { if (!p.off) p.pub = 1; }); for (const o of Object.values(g.out)) o.pub = 1; g.changes = []; g.told = []; delete g.ord; save(); await atBreak(S.ads, save, t); go(view.from || "group"); if (r === "saved") toast(t.saved); else if (S.fmt === "img") toast(t.sent);
  },
  async close() {
    // Se cuenta el dinero que hay de verdad. La cuota que quien recibe no ha puesto se le descuenta, y se dice.
    const g = grp(), p = L.receiver(g), got = L.received(g), mia = L.selfLack(g), justo = L.pot(g) - mia, miss = L.pendingList(g).filter(x => x.id !== p.id), debe = L.debts(g).find(d => d.p === p)?.a || 0;
    const chips = [[got, L.money(got), ""], got < justo && !(p.yo && got) && [justo, got ? t.iPut(L.money(justo)) : L.money(justo), ""], debe && got > debe && [got - debe, t.discount(L.money(got - debe), L.money(debe)), 1]].filter(c => c && (c[0] || c[1] && got));
    const hints = [mia && t.ownHint(p.name, L.money(mia), L.money(L.pot(g)), L.money(justo)), miss.length && (got ? t.closeMiss(L.money(got), L.money(justo), algunos(miss.map(x => x.name)), miss.length) : t.restos)].filter(Boolean);
    const v = await modal(`<p>${esc(p.yo ? t.closeYo : t.closeQ(p.name))}</p>${hints.map(h => `<div class="hint">${esc(h)}</div>`).join("")}${chips.length > 1 ? `<div class="chips col">${chips.map(([a, l, d], i) => `<button type="button" data-v="${a}" data-net="${d}" aria-pressed="${!i}">${l}</button>`).join("")}</div>` : ""}<span class="box q"><i>Q</i><input inputmode="decimal" value="${got ? plain(got) : ""}" placeholder="0" aria-label="${esc(t.closeQ(p.name))}"></span><div class="err" role="alert"></div>${L.daysLeft(g) < 0 ? `<label>${p.yo ? t.closeDyo : t.closeD}<input type="date" value="${L.isoDate(L.turnDate(g, g.round))}" max="${L.isoDate(new Date())}"></label>` : ""}<button type="button" class="go yes">${t.closeOk}</button><button type="button" class="link" value="">${t.no}</button>`, (d, end) => {
      const i = d.querySelector("input"), bs = [...d.querySelectorAll("[data-v]")], pick = b => bs.forEach(x => x.setAttribute("aria-pressed", x === b));
      bs.forEach(b => { b.onclick = () => { i.value = plain(+b.dataset.v); pick(b); }; }); i.oninput = () => pick(bs.find(b => !b.dataset.net && +b.dataset.v === L.toNumber(i.value)));
      d.querySelector(".yes").onclick = () => { const a = L.toNumber(i.value); const net = !!bs.find(b => b.getAttribute("aria-pressed") === "true")?.dataset.net, tope = L.pot(g) - (net ? debe : 0); if (a > tope + .001) falta(d, i, t.pasa(p.name, L.money(tope))); else if (a || (!got && i.value.trim() === "0")) { if (!diaBien(d)) return; end({ a, net, dia: d.querySelector("[type=date]")?.value }); } else falta(d, i, t.needVal); };
    });
    if (!v) return; const antes = structuredClone(g); const now = Date.now(); L.close(g, v.a, v.dia && v.dia !== L.isoDate(new Date()) ? +L.parseDate(v.dia) : now, v.net, now); avisar(g, g.round - 1);
    save(); go(!L.finished(g) && L.daysLeft(g) < 0 ? "group" : "send", { nueva: 1 }); toast(t.closed(p.name, L.money(v.a)), () => { for (const k of Object.keys(g)) delete g[k]; Object.assign(g, antes); save(); go("group"); });
  },
  async undo() { const g = grp(), con = L.conDevuelto(g); if (con.length) return toast(t.undoNo(L.receiver(g, g.round - 1).name, algunos(con.map(x => L.person(g, x).name)))); if (await ask(t.undoQ(L.receiver(g, g.round - 1).name, entregas(g.out[g.round - 1], t)), t.undoYes)) { const r = g.round - 1, n = L.receiver(g, r).name, q = L.gave(g.out[r]), a = L.money(q), id = g.turns[r], visto = g.out[r].pub; view = { ...view, p: "group" }; change(g, () => { L.reopen(g); if (visto) (g.changes ??= []).push({ k: "vuelta", id, a: q, t: r }); }, t.vuelta(n, a)); } },
  again() { const g = grp(); draft = { ...blank(), again: 1, known: 1, lang: g.lang, vos: !!g.vos, dia: g.day, how: g.how, name: g.name, amount: g.amount, freq: g.freq, self: g.selfPays }; understand(g.turns.map((id, i) => `${i + 1}. ${L.person(g, id).name}${L.person(g, id).yo ? " (yo)" : ""} ${L.person(g, id).phone}`).join("\n")); Object.assign(draft, { name: g.name, first: L.isoDate(L.daysLeft(g, new Date(), g.turns.length) < 0 ? proxima(g.freq, g.day) : L.turnDate(g, g.turns.length)) }); go("check"); },
  rotoya() { listo(); save(); if (S.groups.length === 1) { view.g = S.groups[0].id; return go("group"); } if (S.groups.length) return go("home"); acts.new(); },
  async rotomanda() { try { await send("mi-cuchubal-roto.txt", "text/plain", new Blob([abrio.rotos.join("\n\n")], { type: "text/plain" })); } catch { toast(t.failed); } },
  revisado() { delete grp().dudoso; save(); show(true); },
  async backup() { const blob = new Blob([JSON.stringify({ app: "cuchubal", v: 2, groups: S.groups.filter(g => !g.ex) })], { type: "application/json" }); try { if (await send(`Copia Mi Cuchubal ${L.isoDate(new Date())}.json`, "application/json", blob, t.copiaTxt) !== "cancel") { S.backup = Date.now(); save(); show(true); toast(t.backupOk); } } catch { toast(t.failed); } },
  nobackup() { const g = grp(); S.noBackup = g.id + g.round; save(); show(true); },
  restore() { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.hidden = true; document.body.append(i); i.oncancel = () => i.remove(); i.onchange = async () => { let gs = null; try { gs = L.cleanBackup(JSON.parse(await i.files[0].text())); } catch {} i.remove(); if (!gs) return toast(t.bad); listo(); S.groups.push(...gs); save(); go("home"); toast(t.restored); }; i.click(); },
  async del() { if (!await ask(t.delq, t.delyes, "danger")) return; S.groups = S.groups.filter(g => g.id !== view.g); save(); await D.olvida(S).catch(() => {}); go("home"); },
  async priv() { const d = new DOMParser().parseFromString(await (await fetch("privacidad.html")).text(), "text/html"), txt = {}; d.querySelectorAll("section").forEach(s => { s.querySelector("h1").remove(); txt[s.lang] = s.innerHTML; }); go("priv", { from: view.p, txt }); },
  async lic() { go("lic", { txt: await (await fetch("licencias.txt")).text() }); },
};
document.addEventListener("click", async e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || busy || Date.now() - enviado < 350) return; const [a, ...x] = b.dataset.a.split(":"); busy = true; if (["share", "backup"].includes(a)) b.setAttribute("aria-busy", "true"); try { await acts[a](x.join(":")); } finally { busy = false; b.removeAttribute("aria-busy"); } });
document.addEventListener("focusin", e => { if (e.target.closest(".q")) e.target.select(); });
let enviado = 0; // un doble toque en "Anotar" no debe abrir lo que quedó debajo del dedo
document.addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.f === "pay") { const g = grp(), id = view.m, a = L.toNumber(f.amt.value), today = f.when.value === L.isoDate(new Date()) || !f.when.value, now = Date.now(); const parts = L.split(g, id, a), deuda = view.amt === undefined ? parts.filter(x => x.r <= g.round).reduce((s, x) => s + x.a, 0) : a; const cabe = parts.reduce((s, x) => s + x.a, 0), mal = !a ? (mucho(f.amt.value) ? t.muchoVal : t.needVal) : a > cabe + .001 ? t.sobra(L.money(a), L.person(g, id).name, L.money(cabe), L.money(a - cabe)) : ""; if (mal) return falta(f, f.amt, mal); if (!fechaOk(f.when.value)) return falta(f, f.when, t.fechaMal);
    if (a > deuda + .001 && !await ask(t.tooMuch(L.money(a), L.money(deuda)), t.tooYes, "go")) return f.amt.focus(); const cuando = !today && L.parseDate(f.when.value); if (cuando && g.round && !L.finished(g) && cuando <= L.turnDate(g, g.round - 1) && parts.every(x => x.r >= g.round) && !await ask(t.pagoAntes(stamp(+cuando), day(g, parts[0].r, t)), t.pagoAntesSi(day(g, parts[0].r, t)))) return f.when.focus(); const suyo = parts.reduce((s, x) => s + (x.r < g.round && x.r >= g.from ? Math.min(x.a, L.covered(g, x.r)) : 0), 0);
    enviado = Date.now(); view = { ...view, p: "group", amt: undefined }; return change(g, () => L.pay(g, id, a, today ? now : +L.parseDate(f.when.value), now, f.note.value.trim()), t.noted(L.person(g, id).name, L.money(parts.reduce((s, x) => s + x.a, 0))) + (suyo ? ". " + t.isYours(L.money(suyo)) : "")); }
  const text = f.who.value, r = readList(text), n = r.rows.length; draft.err = n < 2 ? t.need2 : n > 60 ? t.max : conYo(r) ? t.noyo : ""; const j = n < 2 && juntos(text); draft.juntos = j ? j.n.length : 0;
  if (draft.err) { draft.text = text; show(true); return document.getElementById("who").focus(); }
  draft.err = ""; if (text !== draft.leido || !draft.rows || !draft.first) understand(text); go("check");
});
document.addEventListener("input", e => {
  const el = e.target;
  if (el.id === "who") { draft.text = el.value; borrador(); document.getElementById("heard").innerHTML = heard(el.value); document.querySelector(".err").textContent = conYo(readList(el.value)) ? t.noyo : ""; }
  if (el.name === "amt") document.getElementById("covers").textContent = covers(grp(), view.m, L.toNumber(el.value));
  if (el.dataset.c === "how") { const g = grp(); g.how = el.value.trim(); save(); vista(g); }
  if (el.dataset.d === "debe") { const r = draft.rows[el.dataset.i]; delete r.mismo; r.late = L.toNumber(el.value); }
  if (el.dataset.d) borrador(); if (el.dataset.d === "name") draft.name = el.value; if (el.dataset.d === "how") draft.how = el.value.trim();
  if (el.dataset.d === "amount") { draft.amount = L.toNumber(el.value); draft.crudo = el.value; draft.falta = 0; repartir(draft); document.querySelector(".sum").innerHTML = sum(draft); document.querySelector(".err").textContent = ""; document.querySelectorAll("[data-a^=amt]").forEach(b => b.setAttribute("aria-pressed", b.dataset.a === "amt:" + draft.amount)); }
});
/** Con teclado, cada cifra ya cambia la fecha: se espera a que salga del campo. Con el calendario del teléfono vale de una vez. */
document.addEventListener("keydown", e => { if (e.target.type === "date") { if (e.key === "Enter") e.target.blur(); else e.target.dataset.tecla = 1; } });
const yaSale = () => { const el = document.activeElement, f = el?.pon; if (f) { el.pon = null; delete el.dataset.tecla; f(); } }; addEventListener("pagehide", yaSale); document.addEventListener("visibilitychange", () => { if (document.hidden) yaSale(); }); // si cierran la app sin salir del campo, la fecha también se guarda
const alSalir = (el, f) => { if (!el.dataset.tecla) return f(); if (el.pon) return void (el.pon = f); el.pon = f; el.addEventListener("blur", () => { const g = el.pon; el.pon = null; delete el.dataset.tecla; g?.(); }, { once: true }); };
document.addEventListener("change", e => {
  const el = e.target, k = el.dataset.d, c = el.dataset.c, v = typeof el.value === "string" ? el.value.trim() : "", g = c && grp();
  if (el.dataset.n) { const r = draft.rows[el.dataset.n], n = v.replace(/\s+/g, " "); if (n && n !== r.name) { r.name = n; draft.tocado = 1; document.querySelector(".sum").innerHTML = sum(draft); document.querySelector("[data-d=k]").options[+el.dataset.n].text = `${+el.dataset.n + 1}. ${n}`; luego(); } else if (!n && draft.rows.length > 2) { const d = draft, i = +el.dataset.n, antes = { rows: [...d.rows], k: d.k }; d.rows.splice(i, 1); if (i < d.k || d.k >= d.rows.length) d.k--; d.sel = undefined; d.tocado = 1; show(true); return toast(t.sacado(r.name), () => { Object.assign(d, antes); show(true); }); } el.value = r.name; }
  if (c === "gdate" && v) { const pon = () => { const v = el.value; if (!v) return; if (Math.abs(L.daysBetween(L.parseDate(v), new Date())) > 400) { show(true); return toast(t.fechaLejos); } if (g.round > (g.from || 0) && L.parseDate(v) <= L.turnDate(g, g.round - 1)) { show(true); return toast(t.fechaAntes); } change(g, () => L.moverFecha(g, v), noEs(g.freq, v) ? t.quinDia(corta(+L.turnDate({ start: v, freq: g.freq }, 0), t)) : t.dateOk); }; alSalir(el, () => (el.isConnected && document.activeElement !== el && !document.hidden ? setTimeout(pon, 250) : pon())); }
  if (k) draft.tocado = 1; if (k === "k") { draft.k = +v; draft.sel = undefined; repartir(draft); show(true); } if (k === "yo") { draft.rows.forEach(r => { delete r.yo; }); if (v) draft.rows[v].yo = true; borrador(); } if (k === "first" && v) alSalir(el, () => { const v = el.value; if (!v || !draft) return; const mal = Math.abs(L.daysBetween(L.parseDate(v), new Date())) > 400; if (!mal) { draft.first = v; draft.dia = 0; draft.fijo = 1; } const pinta = () => { if (view.p !== "check") return; const a14 = !mal && noEs(draft.freq, v); if (a14) draft.freq = "d"; show(true); if (mal || a14) toast(mal ? t.fechaMal : t.a14); }; if (document.activeElement === el) pinta(); else setTimeout(pinta, 250); }); if (k === "self" || k === "keep") { draft[k] = el.checked; show(true); }
  if (c === "how") { g.how = v; save(); vista(g); } if (c === "names") { if (el.checked) delete g.names; else g.names = false; save(); show(true); document.querySelector("[data-c=names]")?.scrollIntoView({ block: "center" }); } if (c === "alarm") setAlarm(el.checked);
  if (c === "gname") { if (v) { if (v !== g.name) { g.name = S.groups.some(x => x !== g && x.name === v) ? unico(v) : v; el.value = g.name; } save(); } else el.value = g.name; }
  if (c === "mnota") { const p = L.person(g, view.m); if (v.trim()) p.nota = v.trim(); else delete p.nota; save(); }
  if (c === "mphone") { L.person(g, view.m).phone = v.replace(/\D/g, ""); save(); if (v && !L.waPhone(v)) toast(t.telMal); else document.querySelector(".toast")?.remove(); } if (c === "mold") { const ya = L.payments(g, view.m).filter(x => !x.off).flatMap(x => x.parts).filter(x => x.r < g.from).reduce((s, x) => s + x.a, 0); L.setOld(g, view.m, L.toNumber(v)); save(); if (ya > L.toNumber(v)) { show(true); toast(t.viejoPago(L.money(ya))); } else setTimeout(() => { const a = document.activeElement, k = a?.dataset?.c, x = a?.value; show(true); if (k && k !== "mold") { const n = document.querySelector(`[data-c="${k}"]`); if (n) { if (n.type !== "checkbox") n.value = x; n.focus(); } } }, 250); /* quien ya tocó otra casilla sigue en ella */ } if (c === "yo") { for (const p of g.people) delete p.yo; if (el.checked) L.person(g, view.m).yo = 1; save(); show(true); } if (c === "mname") { if (v) nombrar(g, view.m, v); else { el.value = L.person(g, view.m).name; toast(t.needName); } }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.dataset?.n) { e.preventDefault(); e.target.blur(); } });
addEventListener("popstate", () => {
  document.activeElement?.blur?.(); // lo que se estaba escribiendo se guarda antes de volver
  document.querySelector(".toast")?.remove(); const abierto = document.querySelector("dialog"); if (abierto) { history.pushState({ p: "in" }, ""); return void abierto.dispatchEvent(new Event("cancel")); }
  if (view.p === "home") return; const w = document.getElementById("who"); if (w) draft.text = w.value;
  view = { ...view, p: { priv: view.from, check: draft?.again ? "group" : "new", new: draft?.fix || draft?.again ? "group" : "home", lic: "opts", log: view.from || "group", turns: "group", opts: view.from === "turns" ? "turns" : "group", person: view.from || "group", send: view.from || "group" }[view.p] || "home", sel: undefined };
  if (view.p !== "home") history.pushState({ p: "in" }, ""); show();
});
if (S.groups.length === 1) view = { p: "group", g: S.groups[0].id }; // con uno solo, directo a lo que importa
if (!S.groups.length && S.draft?.text) { draft = alDiaD({ ...S.draft }); view = { p: S.draft.en === "check" && draft.rows ? "check" : "new" }; history.pushState({ p: "in" }, ""); }
if (["anterior", "partes", "perdida"].includes(abrio.estado)) view = { p: "roto" }; else save();
addEventListener("storage", e => { if (D.ajeno(e) && !draft) location.reload(); }); // la misma cuenta abierta en dos pestañas
await Promise.race([Promise.all(["500", "800"].map(w => document.fonts.load(`${w} 20px "Alegreya Sans"`))), new Promise(r => setTimeout(r, 1500))]).catch(() => {}); // la imagen se dibuja con la letra ya cargada
show();
try { if (!native()) navigator.serviceWorker?.register("sw.js").catch(() => {}); } catch {} // en un marco aislado no existe
