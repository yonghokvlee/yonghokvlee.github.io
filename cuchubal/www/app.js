import * as L from "./logic.js";
import { LANGS } from "./i18n.js";
import { drawCard, feat } from "./card.js";
import { atBreak, preload } from "./ads.js";
import { create as confetti } from "./vendor/confetti.js";
import { Wheel } from "./vendor/spin-wheel.js";
const KEY = "cuchubal.v1", $ = document.getElementById("app");
const load = () => { try { const s = JSON.parse(localStorage[KEY]); if (Array.isArray(s.groups)) return s; } catch {} return { groups: [], ads: {}, names: true }; };
const S = load(), save = () => { localStorage[KEY] = JSON.stringify(S); clearTimeout(alarmT); alarmT = setTimeout(alarms, 400); };
let alarmT;
S.lang ??= ({ ko: "ko", en: "en" })[(navigator.language || "").slice(0, 2)] || "es";
let t = LANGS[S.lang], view = { p: "home" }, draft = null, busy = false;
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const grp = () => S.groups.find(g => g.id === view.g), native = () => !!window.Capacitor?.isNativePlatform?.(), plug = n => window.capacitorExports.registerPlugin(n);
const dshort = (g, i) => L.turnDate(g, i).toLocaleDateString(t.loc, { weekday: "short", day: "numeric", month: "short" });
const dlong = (g, i) => L.turnDate(g, i).toLocaleDateString(t.loc, { day: "numeric", month: "long" }), stamp = at => !at ? t.owes : at === 1 ? t.paidx : t.paidon(new Date(at).toLocaleDateString(t.loc, { day: "numeric", month: "short" }));
const rel = n => n === 0 ? t.today : n === 1 ? t.tomorrow : n > 1 ? t.inn(n) : t.late(-n);
const btn = (a, label, cls = "") => `<button type="button" class="${cls}" data-a="${a}">${label}</button>`;
// Íconos: Phosphor (MIT), variante bold.
const ico = d => `<svg viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  back: ico("M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z"),
  up: ico("M208.49,120.49a12,12,0,0,1-17,0L140,69V216a12,12,0,0,1-24,0V69L64.49,120.49a12,12,0,0,1-17-17l72-72a12,12,0,0,1,17,0l72,72A12,12,0,0,1,208.49,120.49Z"),
  down: ico("M208.49,152.49l-72,72a12,12,0,0,1-17,0l-72-72a12,12,0,0,1,17-17L116,187V40a12,12,0,0,1,24,0V187l51.51-51.52a12,12,0,0,1,17,17Z"),
  tick: ico("M232.49,80.49l-128,128a12,12,0,0,1-17,0l-56-56a12,12,0,1,1,17-17L96,183,215.51,63.51a12,12,0,0,1,17,17Z"),
  send: ico("M230.14,25.86a20,20,0,0,0-19.57-5.11l-.22.07L18.44,79a20,20,0,0,0-3.06,37.25L99,157l40.71,83.65a19.81,19.81,0,0,0,18,11.38c.57,0,1.15,0,1.73-.07A19.82,19.82,0,0,0,177,237.56L235.18,45.65a1.42,1.42,0,0,0,.07-.22A20,20,0,0,0,230.14,25.86ZM156.91,221.07l-34.37-70.64,46-45.95a12,12,0,0,0-17-17l-46,46L34.93,99.09,210,46Z"),
  list: ico("M228,128a12,12,0,0,1-12,12H116a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM116,76H216a12,12,0,0,0,0-24H116a12,12,0,0,0,0,24ZM216,180H116a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24ZM44,59.31V104a12,12,0,0,0,24,0V40A12,12,0,0,0,50.64,29.27l-16,8a12,12,0,0,0,9.36,22Zm39.73,96.86a27.7,27.7,0,0,0-11.2-18.63A28.89,28.89,0,0,0,32.9,143a27.71,27.71,0,0,0-4.17,7.54,12,12,0,0,0,22.55,8.21,4,4,0,0,1,.58-1,4.78,4.78,0,0,1,6.5-.82,3.82,3.82,0,0,1,1.61,2.6,3.63,3.63,0,0,1-.77,2.77l-.13.17L30.39,200.82A12,12,0,0,0,40,220H72a12,12,0,0,0,0-24H64l14.28-19.11A27.48,27.48,0,0,0,83.73,156.17Z"),
  gear: ico("M128,76a52,52,0,1,0,52,52A52.06,52.06,0,0,0,128,76Zm0,80a28,28,0,1,1,28-28A28,28,0,0,1,128,156Zm113.86-49.57A12,12,0,0,0,236,98.34L208.21,82.49l-.11-31.31a12,12,0,0,0-4.25-9.12,116,116,0,0,0-38-21.41,12,12,0,0,0-9.68.89L128,37.27,99.83,21.53a12,12,0,0,0-9.7-.9,116.06,116.06,0,0,0-38,21.47,12,12,0,0,0-4.24,9.1l-.14,31.34L20,98.35a12,12,0,0,0-5.85,8.11,110.7,110.7,0,0,0,0,43.11A12,12,0,0,0,20,157.66l27.82,15.85.11,31.31a12,12,0,0,0,4.25,9.12,116,116,0,0,0,38,21.41,12,12,0,0,0,9.68-.89L128,218.73l28.14,15.74a12,12,0,0,0,9.7.9,116.06,116.06,0,0,0,38-21.47,12,12,0,0,0,4.24-9.1l.14-31.34,27.81-15.81a12,12,0,0,0,5.85-8.11A110.7,110.7,0,0,0,241.86,106.43Zm-22.63,33.18-26.88,15.28a11.94,11.94,0,0,0-4.55,4.59c-.54,1-1.11,1.93-1.7,2.88a12,12,0,0,0-1.83,6.31L184.13,199a91.83,91.83,0,0,1-21.07,11.87l-27.15-15.19a12,12,0,0,0-5.86-1.53h-.29c-1.14,0-2.3,0-3.44,0a12.08,12.08,0,0,0-6.14,1.51L93,210.82A92.27,92.27,0,0,1,71.88,199l-.11-30.24a12,12,0,0,0-1.83-6.32c-.58-.94-1.16-1.91-1.7-2.88A11.92,11.92,0,0,0,63.7,155L36.8,139.63a86.53,86.53,0,0,1,0-23.24l26.88-15.28a12,12,0,0,0,4.55-4.58c.54-1,1.11-1.94,1.7-2.89a12,12,0,0,0,1.83-6.31L71.87,57A91.83,91.83,0,0,1,92.94,45.17l27.15,15.19a11.92,11.92,0,0,0,6.15,1.52c1.14,0,2.3,0,3.44,0a12.08,12.08,0,0,0,6.14-1.51L163,45.18A92.27,92.27,0,0,1,184.12,57l.11,30.24a12,12,0,0,0,1.83,6.32c.58.94,1.16,1.91,1.7,2.88A11.92,11.92,0,0,0,192.3,101l26.9,15.33A86.53,86.53,0,0,1,219.23,139.61Z"),
  mix: ico("M240.49,175.51a12,12,0,0,1,0,17l-24,24a12,12,0,0,1-17-17L203,196h-2.09a76.17,76.17,0,0,1-61.85-31.83L97.38,105.78A52.1,52.1,0,0,0,55.06,84H32a12,12,0,0,1,0-24H55.06a76.17,76.17,0,0,1,61.85,31.83l41.71,58.39A52.1,52.1,0,0,0,200.94,172H203l-3.52-3.51a12,12,0,0,1,17-17Zm-95.62-72.62a12,12,0,0,0,16.93-1.13A52,52,0,0,1,200.94,84H203l-3.52,3.51a12,12,0,0,0,17,17l24-24a12,12,0,0,0,0-17l-24-24a12,12,0,0,0-17,17L203,60h-2.09a76,76,0,0,0-57.2,26A12,12,0,0,0,144.87,102.89Zm-33.74,50.22a12,12,0,0,0-16.93,1.13A52,52,0,0,1,55.06,172H32a12,12,0,0,0,0,24H55.06a76,76,0,0,0,57.2-26A12,12,0,0,0,111.13,153.11Z"),
};
const head = (title, back, right = "") => `<header>${back ? `<button type="button" class="ic" data-a="${back}" aria-label="${t.back}">${I.back}</button>` : ""}<h1>${esc(title)}</h1>${right}</header>`;
/** La rueda del cuchubal: una parte por persona, llena la de quien ya pagó. */
const wheel = (n, p, fresh = -1) => { const gap = n > 1 ? Math.min(5, 90 / n) : 0, a = 360 / n, pt = d => { const r = (d - 90) * Math.PI / 180; return `${(100 + 92 * Math.cos(r)).toFixed(2)} ${(100 + 92 * Math.sin(r)).toFixed(2)}`; }; return `<svg class="wheel" viewBox="0 0 200 200" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path pathLength="1" class="${i < p ? "on" : ""}${i === fresh ? " new" : ""}" d="M${pt(i * a + gap / 2)}A92 92 0 ${a - gap > 180 ? 1 : 0} 1 ${pt((i + 1) * a - gap / 2)}"/>`).join("")}</svg>`; };
const langs = () => `<div class="langs" role="group" aria-label="${t.lang}">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([k, n]) => `<button type="button" data-a="lang:${k}" aria-pressed="${S.lang === k}">${n}</button>`).join("")}</div>`;
const example = () => { const d = new Date(), g = { id: "ex", name: t.ex.name, amount: 500, freq: "q", start: L.isoDate(new Date(d.getFullYear(), d.getMonth() - 1, 15)), selfPays: true, members: t.ex.who.map((name, i) => ({ id: "m" + i, name, phone: "" })), round: 2, paid: { 0: {}, 1: {}, 2: {} } }; g.members.forEach((m, i) => { g.paid[0][m.id] = g.paid[1][m.id] = 1; if (i < 5) g.paid[2][m.id] = 1; }); return g; };

const top = () => `<div class="top"><h1>${t.app}</h1>${langs()}</div>`, dots = k => `<div class="dots" aria-hidden="true">${[1, 2].map(i => `<i class="${i === k ? "on" : ""}"></i>`).join("")}</div>`;
const pages = {
  // Presentación: solo la primera vez que se abre la app.
  hola1: () => `<section class="intro hola">${top()}<p class="lead">${t.i1}</p><p class="sub">${t.i1s}</p><button type="button" class="demo" data-a="demo" aria-label="${t.i1s}"></button>${dots(1)}${btn("hola2", t.next, "go")}${btn("saltar", t.jump, "link")}</section>`,
  hola2: () => `<section class="intro hola">${top()}<p class="lead">${t.i2}</p><p class="sub">${t.i2s}</p><canvas id="cv" role="img" aria-label="${t.sample}"></canvas>${dots(2)}${btn("new", t.make, "go")}${btn("example", t.tryit, "link")}<p class="fine">${t.nomoney}</p></section>`,
  home() {
    if (!S.groups.length) return `<section class="intro">${top()}<p class="lead">${t.lead}</p><p class="sub">${t.what}</p><button type="button" class="demo" data-a="demo" aria-label="${t.sample}"></button>${btn("new", t.make, "go")}${btn("example", t.tryit, "link")}</section><main><p class="cap">${t.sample}</p><canvas id="cv" role="img" aria-label="${t.sample}"></canvas><p class="note">${t.nomoney}</p>${btn("restore", t.restore, "link small")}${btn("priv", t.priv, "link small")}</main>`;
    return `${head(t.mine)}<main>${langs()}<div class="list">${S.groups.map(g => { const f = L.finished(g), n = L.payers(g).length, p = f ? n : L.paidList(g).length; return `<button type="button" class="gcard" data-a="open:${g.id}">${wheel(n, p)}<span><b>${esc(g.name)}</b>${f ? t.end : `${esc(L.receiver(g).name)}, ${rel(L.daysLeft(g))}<br>${p === n ? t.all : t.paidn(p, n)}`}</span></button>`; }).join("")}</div>${btn("new", t.neu, "go")}</main>`;
  },
  new1() {
    const d = draft; return `${head(t.neu, "home")}<main><form data-f="new1" novalidate><label>${t.name}<input name="name" maxlength="40" value="${esc(d.name)}" placeholder="${t.nameph}" autocomplete="off"></label><label>${t.amount}<span class="q"><i>Q</i><input name="amount" inputmode="decimal" value="${esc(d.amount)}" placeholder="500" autocomplete="off"></span></label>
    <fieldset><legend>${t.freq}</legend><div class="seg">${["s", "q", "m"].map(f => `<button type="button" data-a="freq:${f}" aria-pressed="${d.freq === f}">${t[f]}</button>`).join("")}</div>${d.freq === "q" ? `<p class="hint">${t.qnote}</p>` : ""}</fieldset><label>${t.start}<input name="start" type="date" value="${esc(d.start)}"></label>
    <label>${t.who}<textarea name="who" rows="6" placeholder="${t.whoph}">${esc(d.who)}</textarea></label><p class="hint" id="cnt">${t.whohint}</p><details ${d.self ? "" : "open"}><summary>${t.more}</summary><label class="chk"><input type="checkbox" name="self" ${d.self ? "checked" : ""}>${t.self}</label></details><p class="err" role="alert">${d.err || ""}</p><button class="go">${t.next}</button></form></main>`;
  },
  new2() {
    return `${head(t.order, "back1")}<main><p class="hint">${t.orderhint}</p>${btn("raffle", I.mix + t.raffle, "alt")}<ol class="turns">${draft.members.map((m, i) => `<li><span class="num">${i + 1}</span><span class="nm">${esc(m.name)}<small>${dshort(draft, i)}</small></span><button type="button" class="ic" data-a="up:${i}" aria-label="${t.upa(esc(m.name))}" ${i ? "" : "disabled"}>${I.up}</button><button type="button" class="ic" data-a="dn:${i}" aria-label="${t.dna(esc(m.name))}" ${i < draft.members.length - 1 ? "" : "disabled"}>${I.down}</button></li>`).join("")}</ol><div class="foot">${btn("create", t.create, "go")}</div></main>`;
  },
  group() {
    const g = grp(); if (L.finished(g)) return `${head(g.name, "home")}<main class="ok"><canvas id="cv"></canvas><h2>${t.end}</h2><ul class="recap" data-recuerdo>${recapRows(g).map(x => `<li>${x}</li>`).join("")}</ul>${btn("share", t.share, "go")}${btn("again", t.again, "alt")}${btn("turns", t.turns, "link")}${btn("opts", t.opts, "link")}</main>`;
    const ps = L.payers(g), p = L.paidList(g).length;
    // Primero los que faltan. El orden se fija al entrar, para que nada se mueva bajo el dedo.
    view.ord ??= [...L.pendingList(g), ...L.paidList(g)].map(m => m.id);
    const list = view.ord.map(id => ps.find(m => m.id === id)).filter(Boolean), r = L.receiver(g), left = L.daysLeft(g);
    const full = p === ps.length;
    const won = streakText(g), tools = `<button type="button" class="ic" data-a="turns" aria-label="${t.turns}">${I.list}</button><button type="button" class="ic" data-a="opts" aria-label="${t.opts}">${I.gear}</button>`;
    return `${head(g.name, "home", tools)}<main><section class="hero${full ? " full" : ""}"><div class="now">${wheel(ps.length, p, view.just ? p - 1 : -1)}<div><span>${t.gets}</span><h2${r.name.length > 14 ? ' class="long"' : ""}>${esc(r.name)}</h2><b>${L.money(L.pot(g))}</b></div></div>
    <p class="state"><strong>${full ? t.all : t.paidn(p, ps.length)}</strong><span class="${left < 0 && !full ? "late" : ""}">${dshort(g, g.round)}, ${rel(left)}</span>${won ? `<span class="won">${won}</span>` : ""}</p></section>${camino(g)}
    <div class="tapwho"><span>${t.tapwho}</span>${ps.length - p > 2 ? btn("payall", t.payall, "rem") : ""}</div><ul class="mem">${list.map(m => { const ok = L.isPaid(g, m.id); return `<li><button type="button" class="pay" data-a="pay:${m.id}" aria-pressed="${ok}"><i class="${m.id === view.just ? "new" : ""}">${ok ? I.tick : ""}</i><span>${esc(m.name)}</span></button>${ok ? "" : `<button type="button" class="rem" data-a="rem:${m.id}">${t.remind}</button>`}</li>`; }).join("")}</ul>${mio(g)}
    <div class="foot">${fresh(g) ? `<button type="button" class="go" data-a="share" data-inicio>${I.send}${t.startshare}</button>` : btn("share", I.send + t.share, "go") + btn("close", t.close, full ? "alt" : "link")}</div></main>`;
  },
  done() { const g = grp(); return `${head(g.name)}<main class="ok"><div class="tick">${I.tick}</div><h2>${esc(view.h)}</h2><p>${esc(view.s)}</p>${view.img ? `<canvas id="cv"></canvas>` : ""}<div class="foot">${btn("done", t.done, "go")}</div></main>`; },
  turns() { const g = grp(); return `${head(t.turns, "group")}<main><ol class="turns">${g.members.map((m, i) => { const k = i < g.round ? L.pendingList(g, i).length : 0; return `<li class="${i === g.round ? "cur" : ""}"><span class="num">${i < g.round ? I.tick : i + 1}</span><button type="button" class="nm" data-a="who:${m.id}">${esc(m.name)}<small>${dshort(g, i)}${k ? ", " + t.unpaid(k) : ""}</small></button><small>${i < g.round ? t.got : i === g.round ? t.now : ""}</small></li>`; }).join("")}</ol>${g.round ? btn("undo", t.undo, "link") : ""}</main>`; },
  mio() {
    const g = grp(); return `${head(t.mineT, "group")}<main><label>${t.iam}<select data-c="me"><option value="">${t.iamno}</option>${g.members.map((m, i) => `<option value="${m.id}" ${m.id === g.me ? "selected" : ""}>${i + 1}. ${esc(m.name)}</option>`).join("")}</select></label>
    <label>${t.goalq}<input data-c="goal" maxlength="30" value="${esc(g.goal || "")}" placeholder="${t.goalph}" autocomplete="off"></label><div class="chips">${t.goals.map((x, i) => `<button type="button" data-a="meta:${i}" aria-pressed="${g.goal === x}">${x}</button>`).join("")}</div>${btn("group", t.done, "go")}</main>`;
  },
  who() {
    const g = grp(), i = g.members.findIndex(m => m.id === view.m), m = g.members[i];
    return `${head(m.name, "turns")}<main><label>${t.fname}<input data-c="mname" maxlength="40" value="${esc(m.name)}" autocomplete="off"></label><label>${t.fphone}<input data-c="mphone" inputmode="tel" maxlength="20" value="${esc(m.phone)}" autocomplete="off"></label>
    <p>${(i < g.round ? t.got2 : t.gets2)(dlong(g, i))}</p>${i < g.round ? "" : `<div class="two"><button type="button" class="alt" data-a="swap:-1" ${i > g.round ? "" : "disabled"}>${t.sooner}</button><button type="button" class="alt" data-a="swap:1" ${i < g.members.length - 1 ? "" : "disabled"}>${t.later}</button></div>`}
    <strong>${t.accth}</strong><ul class="acct">${L.account(g, m.id).map(x => `<li><span>${dshort(g, x.r)}</span><span class="${x.at ? "" : "late"}">${stamp(x.at)}</span></li>`).join("")}</ul>${btn("acct", t.acct, "go")}</main>`;
  },
  priv: () => `${head(t.priv, view.from)}<main class="doc">${view.txt[S.lang]}</main>`,
  lic: () => `${head(t.lic, "opts")}<main><pre>${esc(view.txt)}</pre></main>`,
  opts() {
    return `${head(t.opts, "group")}<main>${langs()}<canvas id="cv"></canvas>
    <label class="chk"><input type="checkbox" data-c="names" ${S.names ? "checked" : ""}>${t.names}</label><p class="hint">${t.nameshint}</p>${native() ? `<label class="chk"><input type="checkbox" data-c="alarm" ${S.alarm ? "checked" : ""}>${t.alarm}</label>` : ""}<hr><p class="hint">${t.backuphint}</p>${btn("backup", t.backup, "alt")}${btn("restore", t.restore, "alt")}<hr>${btn("del", t.del, "danger")}${btn("priv", t.priv, "link small")}${btn("lic", t.lic, "link small")}</main>`;
  },
};
/** El camino completo: quién ya recibió, a quién le toca y quién sigue. */
const camino = g => `<section class="path"><ol aria-label="${t.path}">${g.members.map((m, i) => `<li class="${i < g.round ? "past" : i === g.round ? "here" : ""}"><button type="button" data-a="who:${m.id}"><i>${i < g.round ? I.tick : i + 1}</i><span>${esc(m.name)}</span></button></li>`).join("")}</ol></section>`;
/** Lo que quien organiza espera: cuánto falta para su propio turno y para qué es. */
const mio = g => {
  const i = g.members.findIndex(m => m.id === g.me); if (i < 0) return `<button type="button" class="mio ask" data-a="mio"><b>${t.mine0}</b><span>${t.mine0s}</span></button>`;
  const a = L.money(L.pot(g)), { put, all } = L.saved(g, g.me), n = L.daysLeft(g, new Date(), i);
  return `<button type="button" class="mio" data-a="mio"><span>${t.mineT}, ${dshort(g, i)}</span><b data-falta>${i < g.round ? t.hadit(a) : i === g.round ? t.isnow : t.leftd(n)}</b>${g.goal ? `<strong data-meta>${esc(t.forgoal(a, g.goal))}</strong>` : ""}<i class="bar"><i style="width:${Math.round(100 * put / all)}%"></i></i><span>${t.putin(L.money(put), L.money(all))}</span></button>`;
};
const recapRows = g => { const r = L.recap(g); return [t.rec1(r.people), t.rec2(L.money(r.total)), t.rec3(r.full, r.people)]; };
/** Papelitos (canvas-confetti, ISC). Solo cuando de verdad se logró algo. */
function party(box = document.body, y = .5) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const c = document.createElement("canvas"); c.className = "party"; box.append(c);
  confetti(c, { resize: true })({ particleCount: 90, spread: 80, startVelocity: 38, origin: { y }, colors: box === document.body ? ["#7A1730", "#C9A0AC", "#221A1D"] : ["#FFFFFF", "#E3C3CB", "#C9A0AC"], shapes: ["square"], scalar: .9, ticks: 160 }).then(() => c.remove());
}
/** Entregar el dinero es el momento grande de cada turno. Devuelve true si quiere felicitar en el grupo. */
function entrega(g, r) {
  return new Promise(done => {
    const n = g.members.length, m = g.members[r], d = document.createElement("dialog"); d.className = "scene win"; d.setAttribute("data-entrega", "");
    d.innerHTML = `<div class="now">${wheel(n, r + 1, r)}<div><span>${t.hooray}</span><h2 class="hit${m.name.length > 14 ? " long" : ""}">${esc(m.name)}</h2><b>${L.money(L.pot(g))}</b></div></div><p>${t.got3(r + 1, n)}</p><div class="acts"><button type="button" class="go" value="1">${I.send}${t.wins}</button><button type="button" class="link">${t.goon}</button></div>`;
    const end = v => { d.close(); d.remove(); done(v); }; d.addEventListener("cancel", e => { e.preventDefault(); end(false); }); d.querySelectorAll("button").forEach(b => { b.onclick = () => end(!!b.value); });
    document.body.append(d); d.showModal(); party(d, .45); navigator.vibrate?.([20, 60, 40]);
  });
}
const streakText = g => { const n = L.streak(g); return n > 1 ? t.run(n) : ""; };
const fresh = g => !g.sent && !L.started(g); // recién creado: lo primero que el grupo necesita es el orden
const paint = (cv, g) => drawCard(cv, g, t, { names: S.names, start: fresh(g) });
function show(keep) { const y = scrollY; $.classList.remove("enter"); document.documentElement.lang = S.lang; document.title = t.app; $.innerHTML = pages[view.p](); const cv = document.getElementById("cv"); if (cv) paint(cv, view.p === "home" || view.p === "hola2" ? example() : grp()); bars(!!document.querySelector(".intro")); clearTimeout(demoT); if (document.querySelector(".demo")) { demoP = 5; demoN = 0; drawDemo(); } { const o = document.querySelector(".path ol"), h = o?.querySelector(".here"); if (h) o.scrollLeft = h.offsetLeft - o.offsetLeft - 24; } if (!keep) scrollTo(0, 0); else scrollTo(0, y); }
/** Hora y batería del teléfono: claras sobre la portada grana, oscuras sobre blanco. */
const bars = dark => { document.querySelector("meta[name=theme-color]").content = dark ? "#7A1730" : "#FFFFFF"; if (native()) plug("SystemBars").setStyle?.({ style: dark ? "DARK" : "LIGHT" })?.catch(() => {}); };
const go = (p, x = {}) => { view = { p, g: view.g, ...x }; history.state?.p === "in" || p === "home" || history.pushState({ p: "in" }, ""); show(); $.classList.remove("enter"); void $.offsetWidth; $.classList.add("enter"); };
function ask(text, yes, cls = "go", no = view.p === "group" ? t.no : t.cancel, tag = "") { return new Promise(r => { const d = document.createElement("dialog"); if (tag) d.setAttribute(tag, ""); d.innerHTML = `<p>${esc(text)}</p><button type="button" class="${cls}" value="1">${yes}</button><button type="button" class="link">${no}</button>`; const end = v => { d.close(); d.remove(); r(v); }; d.addEventListener("cancel", e => { e.preventDefault(); end(false); }); d.querySelectorAll("button").forEach(b => { b.onclick = () => end(!!b.value); }); document.body.append(d); d.showModal(); }); }
async function setAlarm(on) { S.alarm = on && (await plug("LocalNotifications").requestPermissions()).display === "granted"; save(); show(true); if (on && !S.alarm) toast(t.alarmno); }
/** Vuelve a programar los avisos con lo que hay guardado. Sin hora exacta: pedirla abre los ajustes de Android. */
async function alarms() {
  if (!native()) return; const N = plug("LocalNotifications");
  try {
    const old = (await N.getPending()).notifications; if (old.length) await N.cancel({ notifications: old.map(n => ({ id: n.id })) });
    if (S.alarm) await N.schedule({ notifications: L.reminders(S.groups).map(({ g, i, before, at }, k) => { const [title, body] = t[before ? "n1" : "n0"](g.name, g.members[i].name); return { id: k + 1, title, body, isExactNotification: false, schedule: { at } }; }) });
  } catch { if (S.alarm) { S.alarm = false; save(); if (view.p === "opts") show(true); toast(t.alarmno); } }
}
/** Portada: un cuchubal que se llena solo. Da dos turnos y descansa; un toque lo adelanta. */
let demoT, demoP = 5, demoR = 2, demoN = 0;
function drawDemo(just) {
  const el = document.querySelector(".demo"); if (!el) return; const w = t.ex.who, n = w.length, full = demoP === n;
  el.classList.toggle("full", full); el.innerHTML = `<div class="now">${wheel(n, demoP, just ? demoP - 1 : -1)}<div><span>${t.gets}</span><h2>${w[demoR % n]}</h2><b>${L.money(500 * n)}</b></div></div><p class="${just ? "just" : ""}">${full ? t.all : demoP ? I.tick + t.did(w[demoP - 1]) : t.paidn(0, n)}</p>`;
  clearTimeout(demoT); if (matchMedia("(prefers-reduced-motion: reduce)").matches || (full && demoN > n)) return;
  demoT = setTimeout(stepDemo, full ? 2200 : 1100);
}
function stepDemo() { const n = t.ex.who.length; demoN++; if (demoP === n) { demoP = 0; demoR++; drawDemo(); } else { demoP++; drawDemo(true); } }
/** Al terminar algo: un aviso corto. La pantalla de "Listo" solo existe para dar paso al anuncio cuando estén encendidos. */
function finish(h, s, img) { if (L.AD.ON) return go("done", { h, s, img }); go("group"); toast(s); }
/** El sorteo es el momento más esperado: una rueda con los nombres que gira y se detiene sola (spin-wheel, MIT). El orden ya está decidido antes de girar. Un toque la salta. */
function drawScene(from, to) {
  const order = to.slice(1); if (order.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  return new Promise(done => {
    const d = document.createElement("dialog"); d.className = "scene"; d.innerHTML = `<div class="spin"><i></i><div></div></div><h2></h2><p>${t.skip}</p>`; document.body.append(d); d.showModal();
    const items = from.slice(1), cols = ["#FFFFFF", "#F1DFE3", "#E3C3CB"], h = d.querySelector("h2"), max = Math.min(order.length, 4); let k = 0, tm, over = false;
    h.textContent = t.turn(2, to.length);
    const wh = new Wheel(d.querySelector(".spin div"), {
      items: items.map((m, i) => ({ label: m.name.length > 14 ? m.name.slice(0, 13) + "…" : m.name, backgroundColor: cols[i % (items.length % 3 === 1 && i === items.length - 1 ? 2 : 3)] })),
      isInteractive: false, radius: .98, borderWidth: 0, lineWidth: 2, lineColor: "#7A1730", itemLabelFont: '"Alegreya Sans","Noto Sans KR",sans-serif', itemLabelColors: ["#221A1D"], itemLabelFontSizeMax: 26, itemLabelRadius: .92, itemLabelRadiusMax: .3,
      onRest: () => { if (over) return; const m = order[k], i = items.indexOf(m); h.textContent = `${k + 2}. ${m.name}`; h.className = ""; void h.offsetWidth; h.className = "hit"; wh.items[i].backgroundColor = "#934058"; wh.items[i].labelColor = "#E3C3CB"; navigator.vibrate?.(20); tm = setTimeout(++k < max ? turn : end, k === 1 ? 900 : 450); },
    });
    const end = () => { if (over) return; over = true; clearTimeout(tm); wh.remove(); d.close(); d.remove(); done(); };
    const turn = () => wh.spinToItem(items.indexOf(order[k]), k ? 700 : 2600, true, k ? 1 : 4, 1, x => 1 - (1 - x) ** 4);
    d.addEventListener("click", end); d.addEventListener("cancel", e => { e.preventDefault(); end(); }); turn();
  });
}
function toast(s, undo) { document.querySelector(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.role = "status"; d.textContent = s; if (undo) { const b = document.createElement("button"); b.type = "button"; b.textContent = t.undoit; b.onclick = () => { d.remove(); undo(); }; d.append(b); } document.body.append(d); setTimeout(() => d.remove(), undo ? 6000 : 3500); }

/** Comparte un archivo. Devuelve "shared", "saved" (se descargó) o "cancel". */
async function send(name, type, data, text) {
  if (native()) {
    const r = await plug("Filesystem").writeFile({ path: name, directory: "CACHE", data: data.base64 });
    try { await plug("Share").share({ files: [r.uri], text }); return "shared"; } catch (e) { if (/cancel/i.test(e?.message || "")) return "cancel"; throw e; }
  }
  const f = new File([data.blob], name, { type });
  if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f], text }); return "shared"; } catch (e) { if (e.name === "AbortError") return "cancel"; }
  const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); return "saved";
}
const b64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(blob); });
const blank = () => ({ name: "", amount: "", freq: "q", start: L.isoDate(new Date()), who: "", self: true, members: [] });
function readForm() { const f = document.querySelector('[data-f="new1"]'); if (f) Object.assign(draft, { name: f.name.value, amount: f.amount.value, start: f.start.value, who: f.who.value, self: f.self.checked }); }
const move = (i, j) => { const a = draft.members; [a[i], a[j]] = [a[j], a[i]]; show(true); };

const seen = () => { S.seen = 1; save(); };
const acts = {
  lang(k) { if (view.p === "new1") readForm(); S.lang = k; t = LANGS[k]; save(); show(true); },
  demo() { stepDemo(); }, home() { draft = null; go("home"); }, group: () => go("group"), turns: () => go("turns"), opts: () => go("opts"), open(id) { view.g = id; go("group"); preload(); },
  new() { draft = blank(); go("new1"); }, back1: () => go("new1"), freq(f) { readForm(); draft.freq = f; show(true); },
  example() { const g = example(); g.id = L.newId(); S.groups.push(g); save(); view.g = g.id; go("group"); },
  hola2() { seen(); go("hola2"); }, saltar() { seen(); go("home"); },
  async priv() { const d = new DOMParser().parseFromString(await (await fetch("privacidad.html")).text(), "text/html"), txt = {}; d.querySelectorAll("section").forEach(s => { s.querySelector("h1").remove(); txt[s.lang] = s.innerHTML; }); go("priv", { from: view.p, txt }); },
  async lic() { go("lic", { txt: await (await fetch("licencias.txt")).text() }); },
  who(id) { go("who", { m: id }); },
  swap(d) { const g = grp(); if (L.swapTurn(g, g.members.findIndex(m => m.id === view.m), +d)) { save(); show(true); toast(t.changed); } },
  acct() { const g = grp(), i = g.members.findIndex(m => m.id === view.m), m = g.members[i]; window.open(L.waLink(m.phone, t.acctmsg(m.name, g.name, L.account(g, m.id).map(x => `${dlong(g, x.r)}: ${L.money(g.amount)}, ${stamp(x.at).toLowerCase()}`).join("\n"), (i < g.round ? t.got2 : t.gets2)(dlong(g, i)))), "_blank", "noopener"); },
  up: i => move(+i, +i - 1), dn: i => move(+i, +i + 1), async raffle() { const old = draft.members; draft.members = L.raffle(old, true); await drawScene(old, draft.members); show(true); },
  create() { const g = { id: L.newId(), name: draft.name.trim() || t.nameph, amount: draft.value, freq: draft.freq, start: draft.start, selfPays: draft.self, members: draft.members.map((m, i) => ({ ...m, id: "m" + i })), round: 0, paid: {} }; S.groups.push(g); save(); draft = null; view.g = g.id; go("group"); preload(); if (native() && !S.alarm && !S.asked) { S.asked = 1; save(); ask(t.ask, t.askyes, "go", t.askno, "data-aviso").then(y => y && setAlarm(true)); } },
  pay(id) { const g = grp(); L.togglePaid(g, id); save(); if (L.isPaid(g, id)) { view.just = id; if (!L.pendingList(g).length) party(document.body, .35); navigator.vibrate?.(L.pendingList(g).length ? 12 : [12, 60, 30]); } show(true); view.just = null; },
  payall() { const g = grp(), old = { ...g.paid[g.round] }; L.payAll(g); save(); show(true); party(document.body, .35); toast(t.all, () => { g.paid[g.round] = old; save(); show(true); }); },
  rem(id) {
    const g = grp(), m = g.members.find(x => x.id === id), r = L.receiver(g), n = L.daysLeft(g), a = [m.name, L.money(g.amount), g.name, L.turnDate(g, g.round).toLocaleDateString(t.loc, { day: "numeric", month: "long" }), r.name];
    window.open(L.waLink(m.phone, m.id === r.id ? t.msg.self(...a) : t.msg[n > 0 ? "before" : n ? "late" : "today"](...a)), "_blank", "noopener");
  },
  mio() { go("mio"); }, meta(i) { const g = grp(); g.goal = g.goal === t.goals[i] ? "" : t.goals[i]; save(); show(true); },
  async share(_, win) {
    const g = grp(), won = win !== undefined, cv = won ? drawCard(document.createElement("canvas"), g, t, { win }) : paint(document.createElement("canvas"), g), blob = await new Promise(r => cv.toBlob(r, "image/png"));
    const start = fresh(g), cap = won ? `${t.wincap(g.members[win].name, g.name)}${win + 1 < g.members.length ? "\n" + t.nextis(g.members[win + 1].name, dshort(g, win + 1)) : ""}` : start ? `${g.name}. ${t.imgstart}:\n${g.members.map((m, i) => `${i + 1}. ${m.name} · ${dshort(g, i)}`).join("\n")}` : L.finished(g) ? `${g.name}: ${t.end}\n${recapRows(g).join("\n")}` : [L.pendingList(g).length ? "" : t.all, feat(g, t) && feat(g, t) + "."].filter(Boolean).map(x => x + "\n").join("") + t.cap(g.name, L.paidList(g).length, L.payers(g).length, L.receiver(g).name);
    let r; try { r = await send("cuchubal.png", "image/png", { blob, base64: native() ? await b64(blob) : "" }, cap); } catch { return toast(t.failed); }
    if (r !== "cancel" && start) { g.sent = 1; save(); show(true); }
    if (r === "saved" || (r === "shared" && L.AD.ON)) finish(t.shared, r === "saved" ? t.saved : t.sharedsub, 1);
  },
  async close() { const g = grp(), r = L.receiver(g); if (!await ask(t.closeq(r.name, L.pendingList(g).length), t.yes)) return; L.closeRound(g); save(); go("group"); if (await entrega(g, g.round - 1)) await acts.share("", g.round - 1); if (L.finished(g)) { party(); if (!L.AD.ON) return; } finish(t.closed(r.name), L.finished(g) ? t.end : t.nextis(L.receiver(g).name, dshort(g, g.round))); },
  async done() { await atBreak(S.ads, save, t); go("group"); },
  undo() { L.reopenRound(grp()); save(); go("group"); },
  again() { const g = grp(), d = L.turnDate(g, g.members.length); g.start = L.isoDate(d); g.round = 0; g.paid = {}; save(); show(); },
  async backup() { const s = JSON.stringify({ app: "cuchubal", groups: S.groups }), blob = new Blob([s], { type: "application/json" }); try { await send("mi-cuchubal.json", "application/json", { blob, base64: native() ? await b64(blob) : "" }); } catch { toast(t.failed); } },
  restore() { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = async () => { let gs = null; try { gs = L.cleanBackup(JSON.parse(await i.files[0].text())); } catch {} if (!gs) return toast(t.bad); S.groups.push(...gs); save(); go("home"); toast(t.restored); }; i.click(); },
  async del() { if (!await ask(t.delq, t.delyes, "danger")) return; S.groups = S.groups.filter(g => g.id !== view.g); save(); go("home"); },
};
document.addEventListener("click", async e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || busy) return; const [a, ...x] = b.dataset.a.split(":"); busy = true; if (a === "share" || a === "backup") b.setAttribute("aria-busy", "true"); try { await acts[a](x.join(":")); } finally { busy = false; b.removeAttribute("aria-busy"); } });
document.addEventListener("submit", e => {
  e.preventDefault(); readForm(); const ms = L.parseMembers(draft.who), v = Number(draft.amount.replace(/[Qq\s,]/g, ""));
  draft.err = !(v > 0) ? t.needamount : !/^\d{4}-\d\d-\d\d$/.test(draft.start) ? t.needdate : ms.length < 2 ? t.need2 : ms.length > 60 ? t.max : "";
  if (draft.err) { show(true); const f = document.querySelector("form").elements; (draft.err === t.needamount ? f.amount : draft.err === t.needdate ? f.start : f.who).focus(); return; }
  const same = draft.members.length === ms.length && ms.every(m => draft.members.some(x => x.name === m.name && x.phone === m.phone)); if (!same) draft.members = ms; draft.value = v; go("new2");
});
document.addEventListener("input", e => { if (e.target.name === "who") { const n = L.parseMembers(e.target.value).length; document.getElementById("cnt").textContent = n ? `${n} ${t.people}` : t.whohint; } });
document.addEventListener("change", async e => { const c = e.target.dataset.c; if (c === "mname" || c === "mphone") { const m = grp().members.find(x => x.id === view.m), v = e.target.value.trim(); if (c === "mphone") m.phone = v.replace(/\D/g, ""); else if (v) { m.name = v; document.querySelector("h1").textContent = v; } else e.target.value = m.name; save(); } if (c === "me" || c === "goal") { const g = grp(); g[c] = e.target.value.trim(); save(); if (c === "goal") show(true); } if (c === "alarm") setAlarm(e.target.checked); if (c === "names") { S.names = e.target.checked; save(); show(true); } });
addEventListener("popstate", () => { document.querySelector("dialog")?.dispatchEvent(new Event("cancel")); if (view.p === "home" || view.p === "hola1") return; const up = { priv: view.from, hola2: "hola1", new2: "new1", who: "turns", lic: "opts", turns: "group", opts: "group", mio: "group", done: "group" }[view.p] || "home"; view = { ...view, p: up }; if (up !== "home" && up !== "hola1") history.pushState({ p: "in" }, ""); show(); });
if (S.groups.length === 1) view = { p: "group", g: S.groups[0].id }; // con uno solo, directo a lo que importa
else if (!S.groups.length && !S.seen) view = { p: "hola1" };
save();
await Promise.race([Promise.all(["500", "800"].map(w => document.fonts.load(`${w} 20px "Alegreya Sans"`))), new Promise(r => setTimeout(r, 1500))]).catch(() => {}); // la imagen se dibuja con la letra ya cargada
show();
if ("serviceWorker" in navigator && !native()) navigator.serviceWorker.register("sw.js").catch(() => {});
