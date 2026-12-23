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
/** El día en que de verdad se entregó, si ya pasó; si no, el que toca. */
const cobro = (g, i) => i < g.round && g.done?.[i] ? new Date(g.done[i]).toLocaleDateString(t.loc, { day: "numeric", month: "long" }) : dlong(g, i);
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

const top = () => `<div class="top"><h1>${t.app}</h1>${langs()}</div>`;
const pages = {
  // Presentación: solo la primera vez que se abre la app.
  hola1: () => `<section class="intro hola">${top()}<p class="lead">${t.lead2.replace("\n", "<br>")}</p><p class="sub">${t.lead2s}</p><div class="spin prueba"><i></i><div id="prueba"></div></div><p class="cae" aria-live="polite"></p>${btn("new", t.make, "go")}${btn("example", t.tryit, "link")}<p class="fine">${t.nomoney}</p></section>`,
  home() {
    if (!S.groups.length) return `<section class="intro">${top()}<p class="lead">${t.lead}</p><p class="sub">${t.what}</p><button type="button" class="demo" data-a="demo" aria-label="${t.sample}"></button>${btn("new", t.make, "go")}${btn("example", t.tryit, "link")}</section><main><p class="cap">${t.sample}</p><canvas id="cv" role="img" aria-label="${t.sample}"></canvas><p class="note">${t.nomoney}</p>${btn("restore", t.restore, "link small")}${btn("priv", t.priv, "link small")}</main>`;
    return `${head(t.mine)}<main>${langs()}<div class="list">${S.groups.map(g => { const f = L.finished(g), n = L.payers(g).length, p = f ? n : L.paidList(g).length; return `<button type="button" class="gcard" data-a="open:${g.id}">${wheel(n, p)}<span><b>${esc(g.name)}</b>${f ? t.end : `${esc(L.receiver(g).name)}, ${rel(L.daysLeft(g))}<br>${p === n ? t.all : t.paidn(p, n)}`}${L.recap(g).owed ? `<br><em>${t.rec4(L.money(L.recap(g).owed))}</em>` : ""}</span></button>`; }).join("")}</div>${btn("new", t.neu, "go")}</main>`;
  },
  new1() {
    const d = draft, n = L.parseMembers(d.who); return `<section class="intro names"><div class="top"><button type="button" class="ic" data-a="home" aria-label="${t.back}">${I.back}</button><p class="lead">${t.n1h}</p></div><div class="spin small"><i></i><div id="rueda"></div></div>
    <form data-f="new1" novalidate><textarea name="who" rows="3" placeholder="${t.whoph}" aria-label="${t.n1h}" autocapitalize="words">${esc(d.who)}</textarea><p class="fine" id="cnt">${n.length ? `${n.length} ${t.people}` : t.n1s}</p><p class="err" role="alert">${d.err || ""}</p>${d.draws ? `<button class="go" name="spin" value="ver">${t.seeall}</button><button class="alt" name="spin" value="1">${t.again2}</button>` : `<button class="go" name="spin" value="1">${t.spin}</button><button class="alt" name="spin" value="">${t.nospin}</button>`}<label class="chk" id="kl" ${n.length > 2 ? "" : "hidden"}><input type="checkbox" name="keep" ${d.keep ? "checked" : ""}><span id="kp">${t.keep(esc(n[0]?.name || "1"))}</span></label></form></section>`;
  },
  new2() {
    const d = draft, n = d.members.length, q = d.value, k = d.turn; d.start = L.startFor(d.freq, d.first, k); d.day = L.parseDate(d.first).getDate();
    return `${head(t.ordh, "back1", d.draws ? btn("otra", t.again2, "rem") : "")}<main><form data-f="new2" class="set"><fieldset><legend>${t.per}</legend><div class="chips">${[100, 200, 500, 1000].map(x => `<button type="button" data-a="amt:${x}" aria-pressed="${q === x}">${L.money(x)}</button>`).join("")}<span class="q"><i>Q</i><input name="amount" inputmode="decimal" value="${[100, 200, 500, 1000].includes(q) ? "" : esc(d.amount)}" placeholder="${t.other}" aria-label="${t.per}"></span></div>${d.falta ? `<p class="err" role="alert">${t.amount0}</p>` : ""}</fieldset>
    <fieldset><legend>${t.freq}</legend><div class="seg">${["s", "q", "m"].map(f => `<button type="button" data-a="freq:${f}" aria-pressed="${d.freq === f}">${t[f]}</button>`).join("")}</div></fieldset>
    ${d.draws ? "" : `<label>${t.which}<select data-d="turn">${d.members.map((m, i) => `<option value="${i}" ${i === k ? "selected" : ""}>${i + 1}. ${esc(m.name)}</option>`).join("")}</select></label>${k ? `<p class="hint">${t.which0}</p>` : ""}`}
    <div class="dos"><label>${k ? t.atk : t.at0}<input data-d="first" type="date" value="${L.isoDate(L.turnDate(d, k))}"></label><label>${t.name}<input data-d="name" maxlength="40" value="${esc(d.name)}" autocomplete="off"></label></div>${d.freq === "q" ? `<p class="hint">${t.qnote}</p>` : ""}</form>
    <p class="big">${q ? t.eachget(L.money(q * (n - (d.self ? 0 : 1)))) : ""}</p><ol class="turns">${d.members.map((m, i) => `<li><span class="num">${i + 1}</span><span class="nm">${esc(m.name)}<small>${dshort(d, i)}</small></span><button type="button" class="ic" data-a="up:${i}" aria-label="${t.upa(esc(m.name))}" ${i ? "" : "disabled"}>${I.up}</button><button type="button" class="ic" data-a="dn:${i}" aria-label="${t.dna(esc(m.name))}" ${i < n - 1 ? "" : "disabled"}>${I.down}</button></li>`).join("")}</ol>
    <label class="chk"><input type="checkbox" data-d="self" ${d.self ? "checked" : ""}>${t.self}</label><div class="foot">${btn("create", k ? t.create : I.send + t.sendit, "go")}</div></main>`;
  },
  group() {
    const g = grp(); if (L.finished(g)) return `${head(g.name, "home")}<main class="ok"><canvas id="cv"></canvas><h2>${t.end}</h2><ul class="recap" data-recuerdo>${recapRows(g).map(x => `<li>${x}</li>`).join("")}</ul>${deudas(g)}${btn("share", t.share, "go")}${btn("again", t.again, "alt")}${btn("turns", t.turns, "link")}${btn("opts", t.opts, "link")}</main>`;
    const ps = L.payers(g), p = L.paidList(g).length;
    // Primero los que faltan. El orden se fija al entrar, para que nada se mueva bajo el dedo.
    view.ord ??= [...L.pendingList(g), ...L.paidList(g)].map(m => m.id);
    const list = view.ord.map(id => ps.find(m => m.id === id)).filter(Boolean), r = L.receiver(g), left = L.daysLeft(g);
    const full = p === ps.length;
    const won = streakText(g), tools = `<button type="button" class="ic" data-a="turns" aria-label="${t.turns}">${I.list}</button><button type="button" class="ic" data-a="opts" aria-label="${t.opts}">${I.gear}</button>`;
    return `${head(g.name, "home", tools)}<main><section class="hero${full ? " full" : ""}"><div class="now">${wheel(ps.length, p, view.just ? p - 1 : -1)}<div><span>${t.gets}</span><h2${r.name.length > 14 ? ' class="long"' : ""}>${esc(r.name)}</h2><b>${L.money(L.pot(g))}</b></div></div>
    <p class="state"><strong>${full ? t.all : t.paidn(p, ps.length)}</strong><span class="${left < 0 && !full ? "late" : ""}">${dshort(g, g.round)}, ${rel(left)}</span><span class="din">${t.gotof(L.money(L.received(g, g.round)), L.money(L.pot(g)))}</span>${won ? `<span class="won">${won}</span>` : ""}${suyo(g)}</p></section>${camino(g)}${deudas(g)}
    <div class="tapwho"><span>${t.tapwho}</span>${ps.length - p > 2 ? btn("payall", t.payall, "rem") : ""}</div><ul class="mem">${list.map(m => { const ok = L.isPaid(g, m.id); return `<li><button type="button" class="pay" data-a="pay:${m.id}" aria-pressed="${ok}"><i class="${m.id === view.just ? "new" : ""}">${ok ? I.tick : ""}</i><span>${esc(m.name)}</span></button>${ok || m.id === g.me ? "" : `<button type="button" class="rem" data-a="rem:${m.id}">${g.rem?.[g.round + m.id] ? t.reminded : t.remind}</button>`}</li>`; }).join("")}</ul>${fresh(g) || full ? "" : btn("close", t.close, "alt")}${videoDe(g) ? btn("video", t.video, "link") : ""}${mio(g)}
    <div class="foot">${fresh(g) ? `<button type="button" class="go" data-a="share" data-inicio>${I.send}${t.startshare}</button>` : (full ? btn("close", t.close, "alt") : "") + btn("share", I.send + t.share, "go")}</div></main>`;
  },
  done() { const g = grp(); return `${head(g.name)}<main class="ok"><div class="tick">${I.tick}</div><h2>${esc(view.h)}</h2><p>${esc(view.s)}</p>${view.img ? `<canvas id="cv"></canvas>` : ""}<div class="foot">${btn("done", t.done, "go")}</div></main>`; },
  turns() { const g = grp(); return `${head(t.turns, "group")}<main><ol class="turns">${g.members.map((m, i) => { const k = i < g.round ? L.pendingList(g, i).length : 0; return `<li class="${i === g.round ? "cur" : ""}"><span class="num">${i < g.round ? I.tick : i + 1}</span><button type="button" class="nm" data-a="who:${m.id}">${esc(m.name)}<small>${dshort(g, i)}${k ? ", " + t.unpaid(k) : ""}</small></button><small>${i < g.round ? t.got : i === g.round ? t.now : ""}</small></li>`; }).join("")}</ol>${g.round ? btn("undo", t.undo, "link") : ""}</main>`; },
  mio() {
    const g = grp(); return `${head(t.mineT, "group")}<main><label>${t.iam}<select data-c="me"><option value="">${t.iamno}</option>${g.members.map((m, i) => `<option value="${m.id}" ${m.id === g.me ? "selected" : ""}>${i + 1}. ${esc(m.name)}</option>`).join("")}</select></label>
    <label>${t.goalq}<input data-c="goal" maxlength="30" value="${esc(g.goal || "")}" placeholder="${t.goalph}" autocomplete="off"></label><div class="chips">${t.goals.map((x, i) => `<button type="button" data-a="meta:${i}" aria-pressed="${g.goal === x}">${x}</button>`).join("")}</div>${btn("listo", t.done, "go")}</main>`;
  },
  who() {
    const g = grp(), i = g.members.findIndex(m => m.id === view.m), m = g.members[i];
    return `${head(m.name, "turns")}<main><label>${t.fname}<input data-c="mname" maxlength="40" value="${esc(m.name)}" autocomplete="off"></label><label>${t.fphone}<input data-c="mphone" inputmode="tel" maxlength="20" value="${esc(m.phone)}" autocomplete="off"></label>
    <p>${(i < g.round ? t.got2 : t.gets2)(cobro(g, i))}</p>${i < g.round ? "" : `<div class="two"><button type="button" class="alt" data-a="swap:-1" ${i > g.round ? "" : "disabled"}>${t.sooner}</button><button type="button" class="alt" data-a="swap:1" ${i < g.members.length - 1 ? "" : "disabled"}>${t.later}</button></div>`}
    <strong>${t.accth}</strong><ul class="acct">${L.account(g, m.id).map(x => `<li><button type="button" data-a="${x.r < g.round ? "past" : "pay"}:${x.r < g.round ? x.r : m.id}" aria-pressed="${!!x.at}"><i>${x.at ? I.tick : ""}</i><span>${dshort(g, x.r)}</span><span class="${x.at ? "" : "late"}">${stamp(x.at)}</span></button></li>`).join("")}</ul>${debe(g, m).map(x => `<p class="big">${x}</p>`).join("")}${btn("acct", t.acct, "go")}</main>`;
  },
  priv: () => `${head(t.priv, view.from)}<main class="doc">${view.txt[S.lang]}</main>`,
  lic: () => `${head(t.lic, "opts")}<main><pre>${esc(view.txt)}</pre></main>`,
  opts() {
    return `${head(t.opts, "group")}<main>${langs()}<canvas id="cv"></canvas>
    <label class="chk"><input type="checkbox" data-c="names" ${S.names ? "checked" : ""}>${t.names}</label><p class="hint">${t.nameshint}</p>${native() ? `<label class="chk"><input type="checkbox" data-c="alarm" ${S.alarm ? "checked" : ""}>${t.alarm}</label>` : ""}<hr><p class="hint">${t.backuphint}</p>${btn("backup", t.backup, "alt")}${btn("restore", t.restore, "alt")}<hr>${btn("del", t.del, "danger")}${btn("priv", t.priv, "link small")}${btn("lic", t.lic, "link small")}</main>`;
  },
};
/** Lo que quedó pendiente de otros turnos sigue a la vista hasta que se paga. */
const listar = a => a.length > 3 ? `${a.slice(0, 3).join(", ")} +${a.length - 3}` : a.join(", ");
const cuando = (g, rounds) => listar(rounds.map(r => L.turnDate(g, r).toLocaleDateString(t.loc, { day: "numeric", month: "short" })));
const deudas = g => { const d = L.debts(g); return d.length ? `<ul class="owes" data-deudas>${d.map(({ m, rounds }) => `<li><div><b>${esc(t.owe(m.name, L.money(rounds.length * g.amount)))}</b><small>${t.owed(cuando(g, rounds))}</small></div><button type="button" class="rem" data-a="rem:${m.id}">${t.remind}</button><button type="button" class="alt" data-a="old:${m.id}">${t.payold}</button></li>`).join("")}</ul>` : ""; };
/** El camino completo: quién ya recibió, a quién le toca y quién sigue. */
const camino = g => `<section class="path"><ol aria-label="${t.path}">${g.members.map((m, i) => `<li class="${i < g.round ? "past" : i === g.round ? "here" : ""}"><button type="button" data-a="who:${m.id}"><i>${i < g.round ? I.tick : i + 1}</i><span>${esc(m.name)}</span></button></li>`).join("")}</ol></section>`;
/** Lo que quien organiza espera: cuánto falta para su propio turno y para qué es. */
const mio = g => {
  const i = g.members.findIndex(m => m.id === g.me); if (i < 0) return `<button type="button" class="mio ask" data-a="mio"><b>${t.mine0}</b><span>${t.mine0s}</span></button>`;
  const a = L.money(L.pot(g)), { put, all } = L.saved(g, g.me), n = L.daysLeft(g, new Date(), i);
  return `<button type="button" class="mio" data-a="mio"><span>${t.mineT}, ${dshort(g, i)}</span><b data-falta>${i < g.round ? t.hadit(a) : i === g.round ? t.isnow : t.leftd(n)}</b>${g.goal ? `<strong data-meta>${esc(t.forgoal(a, g.goal))}</strong>` : ""}<i class="bar"><i style="width:${Math.round(100 * put / all)}%"></i></i><span>${t.putin(L.money(put), L.money(all))}</span></button>`;
};
const debe = (g, m) => { const k = L.debts(g).find(d => d.m.id === m.id)?.rounds.length; return k ? [t.rec4(L.money(k * g.amount))] : []; };
const suyo = g => { const i = g.members.findIndex(m => m.id === g.me); return i > g.round ? `<span class="won">${t.mineT}: ${t.leftd(L.daysLeft(g, new Date(), i)).toLowerCase()}</span>` : ""; };
const recapRows = g => L.recapRows(g, t);
/** Papelitos (canvas-confetti, ISC). Solo cuando de verdad se logró algo. */
function party(box = document.body, y = .5) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const c = document.createElement("canvas"); c.className = "party"; box.append(c);
  confetti(c, { resize: true })({ particleCount: 90, spread: 80, startVelocity: 38, origin: { y }, colors: box === document.body ? ["#7A1730", "#C9A0AC", "#221A1D"] : ["#FFFFFF", "#E3C3CB", "#C9A0AC"], shapes: ["square"], scalar: .9, ticks: 160 }).then(() => c.remove());
}
/** Entregar el dinero es el momento grande de cada turno. Dice lo que de verdad se entregó. */
function entrega(g, r) {
  return new Promise(done => {
    const n = g.members.length, m = g.members[r], falta = L.pot(g) - L.received(g, r), d = document.createElement("dialog"); d.className = "scene win"; d.setAttribute("data-entrega", "");
    d.innerHTML = `<div class="now">${wheel(n, r + 1, r)}<div><span>${t.hooray}</span><h2 class="hit${m.name.length > 14 ? " long" : ""}">${esc(m.name)}</h2><b>${L.money(L.received(g, r))}</b></div></div><p>${m.id === g.me && g.goal ? esc(t.forgoal(L.money(L.received(g, r)), g.goal)) : t.got3(r + 1, n)}${falta ? `<br><small>${t.partial(L.money(L.received(g, r)), L.money(falta))}</small>` : ""}</p><div class="acts"><button type="button" class="go" value="1">${I.send}${t.wins}</button><button type="button" class="link">${t.goon}</button></div>`;
    const end = v => { d.close(); d.remove(); done(v); }; d.addEventListener("cancel", e => { e.preventDefault(); end(false); }); const [send, on] = d.querySelectorAll("button"); on.onclick = () => end(); send.onclick = async () => { send.disabled = true; await acts.share("", r); send.disabled = false; send.className = "link"; on.className = "go"; };
    document.body.append(d); d.showModal(); if (!falta) party(d, .2); navigator.vibrate?.([20, 60, 40]);
  });
}
const streakText = g => { const n = L.streak(g); return n > 1 ? t.run(n) : ""; };
const fresh = g => !g.sent && !L.started(g); // recién creado: lo primero que el grupo necesita es el orden
const paint = (cv, g) => drawCard(cv, g, t, { names: S.names, start: fresh(g) });
function show(keep) { const y = scrollY; $.classList.remove("enter"); document.documentElement.lang = S.lang; document.title = t.app; $.innerHTML = pages[view.p](); const cv = document.getElementById("cv"); if (cv) paint(cv, view.p === "home" ? example() : grp()); bars(!!document.querySelector(".intro")); clearTimeout(demoT); if (document.querySelector(".demo")) { demoP = 5; demoN = 0; drawDemo(); } { const o = document.querySelector(".path ol"), h = o?.querySelector(".here"); if (h) o.scrollLeft = h.offsetLeft - o.offsetLeft - 24; } mirar(); probar(); if (!keep) scrollTo(0, 0); else scrollTo(0, y); }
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
const COLS = ["#FFFFFF", "#F1DFE3", "#E3C3CB"], corto = x => x.length > 14 ? x.slice(0, 13) + "…" : x;
const rueda = (box, ms, x = {}) => new Wheel(box, { items: casillas(ms), isInteractive: false, radius: .98, borderWidth: 0, lineWidth: 2, lineColor: "#7A1730", itemLabelFont: '"Alegreya Sans","Noto Sans KR",sans-serif', itemLabelColors: ["#221A1D"], itemLabelFontSizeMax: 26, itemLabelRadius: .92, itemLabelRadiusMax: .3, ...x });
const casillas = ms => ms.map((m, i) => ({ label: corto(m.name), backgroundColor: COLS[i % (ms.length % 3 === 1 && i === ms.length - 1 ? 2 : 3)] }));
/** Un golpecito por cada nombre que pasa, como la lengüeta de una ruleta. */
let au, ultimo = 0; const tic = () => { if (!navigator.userActivation?.hasBeenActive || performance.now() - ultimo < 35) return; ultimo = performance.now(); try { au ??= new AudioContext(); const o = au.createOscillator(), g = au.createGain(), n = au.currentTime; o.type = "triangle"; o.frequency.value = 1500; g.gain.setValueAtTime(.16, n); g.gain.exponentialRampToValueAtTime(.001, n + .03); o.connect(g).connect(au.destination); o.start(n); o.stop(n + .035); } catch {} };
/** Video del sorteo para quienes no estaban: dibuja la misma escena en un lienzo aparte y la graba. Si el teléfono no puede grabar, no se ofrece. */
function camara() {
  const type = window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && ["video/mp4;codecs=avc1.42E01F", "video/mp4;codecs=avc1", ...(native() ? [] : ["video/webm;codecs=vp9", "video/webm"])].find(x => MediaRecorder.isTypeSupported(x)); if (!type) return null;
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), F = '"Alegreya Sans","Noto Sans KR",sans-serif', v = { say: "", hit: "", list: null, wheel: null, won: "" }, chunks = []; cv.width = 720; cv.height = 960; let on = true, last = 0;
  const tx = (s, x, y, z, col, w = 800, max = 640, al = "center") => { c.fillStyle = col; c.textAlign = al; do c.font = `${w} ${z}px ${F}`; while (c.measureText(s).width > max && (z -= 2) > 14); c.fillText(s, x, y); };
  const paso = now => { if (!on) return; requestAnimationFrame(paso); if (now - last < 32) return; last = now; c.fillStyle = "#7A1730"; c.fillRect(0, 0, 720, 960);
    if (v.list) { tx(t.imgstart, 360, 110, 60, "#fff"); const n = v.list.length, k = n > 34 ? 3 : n > 12 ? 2 : 1, f = Math.ceil(n / k), h = Math.min(74, 720 / f), w = 640 / k; v.list.forEach((m, i) => tx(`${i + 1}. ${m.name}`, 40 + Math.floor(i / f) * w, 190 + (i % f) * h, Math.min(46, h * .7), i ? "#F1DFE3" : "#fff", i ? 500 : 800, w - 20, "left")); }
    else if (v.won) { tx(v.say, 360, 390, 48, "#E3C3CB"); tx(v.won, 360, 530, 140, "#fff"); const p = document.querySelector(".party"); if (p?.width) c.drawImage(p, 0, 0, 720, 960); }
    else { tx(v.say, 360, 90, 52, "#fff"); if (v.wheel?.width) c.drawImage(v.wheel, 85, 140, 550, 550); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(338, 122); c.lineTo(382, 122); c.lineTo(360, 166); c.fill(); tx(v.hit, 360, 810, 84, "#fff"); }
    tx(t.made, 360, 928, 24, "#E3C3CB", 500); };
  const rec = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 2.5e6 }); rec.ondataavailable = e => chunks.push(e.data); requestAnimationFrame(paso); rec.start();
  v.stop = () => new Promise(r => { rec.onstop = () => { on = false; r(new Blob(chunks, { type: type.split(";")[0] })); }; rec.stop(); }); return v;
}
let video = null;
/** Un toque acelera; el segundo va al final. */
/** El sorteo va del último lugar al primero: cada giro saca a alguien de la rueda y al final quedan dos. Un toque lo acelera. El orden ya está decidido antes de girar. */
function drawScene(from, to, keep) {
  video = null; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  return new Promise(done => {
    const d = document.createElement("dialog"); d.className = "scene draw"; d.innerHTML = `<p class="say"></p><div class="spin"><i></i><div></div></div><h2></h2><ol class="out"></ol><p class="hint2">${t.alreves}<br>${t.stop}</p>`; document.body.append(d); d.showModal();
    const q = x => d.querySelector(x), first = keep ? 1 : 0, medio = Math.min(1, 6 / Math.max(1, to.length - first - 3)), mine = to; let left = from.slice(first), k = to.length - 1, fast = 1, tm, over = false, over2 = false, gira = false, cam = null; const queda = () => k - first + 1;
    try { cam = camara(); } catch {}
    const end = () => { if (over) return; over = true; clearTimeout(tm); wh.remove(); d.close(); d.remove(); done(); };
    const out = (m, n) => { const li = document.createElement("li"); li.textContent = `${n + 1}. ${m.name}`; q(".out").prepend(li); };
    const say = x => { q(".say").textContent = x; if (cam) cam.say = x; }, hit = x => { const e = q("h2"); e.textContent = x; e.className = ""; void e.offsetWidth; if (x) e.className = "hit"; if (cam) cam.hit = x; };
    const wh = rueda(q(".spin div"), left, { onCurrentIndexChange: tic, onRest: () => { if (over || over2 || !gira) return; gira = false; const m = to[k], fin = queda() === 2; hit(`${k + 1}. ${m.name}`); navigator.vibrate?.(fin ? [30, 60, 60] : 15); out(m, k); tm = setTimeout(() => { left = left.filter(x => x !== m); k--; if (queda() === 1) return gana(to[k]); wh.items = casillas(left); turn(); }, (fin ? 1000 : 600 * medio) / fast); } });
    const turn = ms => { gira = true; const n = queda(), slow = n === 2; say(slow ? t.duel : t.last(k + 1)); hit(""); if (cam) cam.wheel = q(".spin canvas"); wh.spinToItem(left.indexOf(to[k]), ms || (slow ? 4000 : k === to.length - 1 ? 2200 : 1000 * medio) / fast, true, slow ? 5 : medio < .5 ? 1 : 2, 1, x => 1 - (1 - x) ** 4); };
    const gana = m => { wh.remove(); d.className = "scene draw won"; d.innerHTML = `<p class="say"></p><h2 class="hit">${esc(m.name)}</h2><button type="button" class="go">${t.seeall}</button>${cam ? `<button type="button" class="link" disabled>${t.videow}</button>` : ""}`; say(keep ? t.last(2) : t.winner); party(d, .4); navigator.vibrate?.([40, 60, 40, 60, 120]); d.onclick = null; q(".go").onclick = end;
      if (cam) { cam.won = m.name; setTimeout(() => { cam.list = to; }, 2200); setTimeout(async () => { const blob = await cam.stop(); if (!blob.size) return q(".link")?.remove(); video = { blob, to: mine, name: to[0].name }; const b = q(".link"); if (b) { b.innerHTML = I.send + t.video; b.disabled = false; b.onclick = () => acts.video(); } else if (view.p === "group" && videoDe(grp())) show(true); }, 5200); } };
    d.onclick = () => { if (fast > 1) { over2 = true; clearTimeout(tm); k = first; return gana(to[first]); } fast = 3; if (gira) turn(400); }; d.addEventListener("cancel", e => { e.preventDefault(); if (cam && !cam.won) cam.stop(); end(); }); turn();
  });
}
const videoDe = g => video && g?.draws && !g.moved && g.round === 0 && g.members.length === video.to.length && g.members.every((m, i) => m.name === video.to[i].name);
/** Primera pantalla: una rueda de muestra que ya se puede girar con el dedo. */
function probar() { const b = document.getElementById("prueba"); if (!b) return; const w = t.ex.who, cae = document.querySelector(".cae"), wh = rueda(b, w.slice(0, 6).map(name => ({ name })), { isInteractive: true, rotationResistance: -60, onCurrentIndexChange: tic, onSpin: () => { cae.textContent = " "; }, onRest: e => { cae.textContent = `${t.winner}: ${w[e.currentIndex]}`; cae.classList.remove("hit"); void cae.offsetWidth; cae.classList.add("hit"); } }); const gira = ms => wh.spinToItem(Math.floor(Math.random() * 6), ms, true, 3, 1, x => 1 - (1 - x) ** 4); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) { setTimeout(() => b.isConnected && gira(2600), 500); b.addEventListener("click", () => gira(2200)); } }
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
const mes = () => t.mygroup(new Date().toLocaleDateString(t.loc, { month: "long" }));
const unico = n => { let k = 1, x = n; while (S.groups.some(g => g.name === x)) x = `${n} ${++k}`; return x; };
const blank = () => ({ name: mes(), amount: "", value: 0, keep: false, draws: 0, turn: 0, first: L.isoDate(new Date()), freq: "q", start: L.isoDate(new Date()), who: "", self: true, members: [] });
function readForm() { const f = document.querySelector('[data-f="new1"]'); if (f) Object.assign(draft, { who: f.who.value, keep: f.keep.checked }); }
const move = (i, j) => { const a = draft.members; draft.moved = true; [a[i], a[j]] = [a[j], a[i]]; show(true); };

const seen = () => { S.seen = 1; save(); };
const acts = {
  lang(k) { if (view.p === "new1") readForm(); S.lang = k; t = LANGS[k]; save(); show(true); },
  demo() { stepDemo(); }, home() { draft = null; go("home"); }, group: () => go("group"), turns: () => go("turns"), opts: () => go("opts"), open(id) { view.g = id; go("group"); preload(); },
  new() { seen(); draft = blank(); go("new1"); }, back1: () => go("new1"), freq(f) { draft.first = L.isoDate(L.turnDate(draft, draft.turn)); draft.freq = f; show(true); },
  example() { seen(); const g = example(); g.id = L.newId(); S.groups.push(g); save(); view.g = g.id; go("group"); },
  async priv() { const d = new DOMParser().parseFromString(await (await fetch("privacidad.html")).text(), "text/html"), txt = {}; d.querySelectorAll("section").forEach(s => { s.querySelector("h1").remove(); txt[s.lang] = s.innerHTML; }); go("priv", { from: view.p, txt }); },
  async lic() { go("lic", { txt: await (await fetch("licencias.txt")).text() }); },
  who(id) { go("who", { m: id }); },
  swap(d) { const g = grp(); if (L.swapTurn(g, g.members.findIndex(m => m.id === view.m), +d)) { const antes = g.moved; if (g.draws) g.moved = true; save(); show(true); toast(t.changed, () => { L.swapTurn(g, g.members.findIndex(m => m.id === view.m), -d); g.moved = antes; save(); show(true); }); } },
  acct() { const g = grp(), i = g.members.findIndex(m => m.id === view.m), m = g.members[i]; window.open(L.waLink(m.phone, t.acctmsg(m.name, g.name, L.account(g, m.id).map(x => `${dlong(g, x.r)}: ${L.money(g.amount)}, ${stamp(x.at).toLowerCase()}`).concat(debe(g, m)).join("\n"), (i < g.round ? t.got2 : t.gets2)(cobro(g, i)))), "_blank", "noopener"); },
  up: i => move(+i, +i - 1), dn: i => move(+i, +i + 1),
  async otra() { if (await ask(t.redraw(draft.members[0].name, draft.draws + 1), t.again2)) { const uno = draft.members[0], ms = L.parseMembers(draft.who); await sortear(draft.keep ? [uno, ...ms.filter(m => m.name !== uno.name)] : ms, true); } },
  amt(v) { draft.falta = 0; draft.value = +v; draft.amount = ""; show(true); },
  async create() { if (!(draft.value > 0)) { draft.falta = 1; show(); return document.querySelector("[name=amount]").focus({ preventScroll: true }); } const k = draft.turn;  const g = { id: L.newId(), ...(draft.draws ? { draws: draft.draws, drawnAt: draft.at, kept: draft.keep ? draft.members[0].name : "", moved: !!draft.moved } : {}), name: unico(draft.name.trim() || mes()), amount: draft.value, freq: draft.freq, start: draft.start, ...(draft.freq === "m" ? { day: draft.day } : {}), selfPays: draft.self, members: draft.members.map((m, i) => ({ ...m, id: "m" + i })), round: 0, paid: {} }; for (; g.round < k; g.round++) g.paid[g.round] = Object.fromEntries(L.payers(g).map(m => [m.id, 1])); S.groups.push(g); save(); draft = null; view.g = g.id; go("group"); preload(); if (!k) await acts.share(); if (native() && !S.alarm && !S.asked) { S.asked = 1; save(); ask(t.ask, t.askyes, "go", t.askno, "data-aviso").then(y => y && setAlarm(true)); } },
  async video() { const b = video?.blob; if (!b) return; const mp4 = /mp4/.test(b.type); try { await send(mp4 ? "sorteo.mp4" : "sorteo.webm", b.type, { blob: b, base64: native() ? await b64(b) : "" }, t.vidcap(new Date().toLocaleDateString(t.loc, { day: "numeric", month: "long" }), video.name)); } catch { toast(t.failed); } },
  pay(id) { const g = grp(), old = g.paid[g.round]?.[id]; L.togglePaid(g, id); save(); if (old) toast(t.unpay(g.members.find(m => m.id === id).name), () => { g.paid[g.round][id] = old; save(); show(true); }); if (L.isPaid(g, id)) { view.just = id; if (!L.pendingList(g).length) party(document.body, .35); navigator.vibrate?.(L.pendingList(g).length ? 12 : [12, 60, 30]); } show(true); view.just = null; },
  payall() { const g = grp(), old = { ...g.paid[g.round] }; L.payAll(g); save(); show(true); party(document.body, .35); toast(t.all, () => { g.paid[g.round] = old; save(); show(true); }); },
  rem(id) {
    const g = grp(), m = g.members.find(x => x.id === id), old = L.debts(g).find(d => d.m.id === id)?.rounds || [];
    (g.rem ??= {})[g.round + id] = Date.now(); save(); setTimeout(() => show(true), 300);
    if (old.length) { const all = !L.finished(g) && L.daysLeft(g) <= 0 && L.pendingList(g).some(x => x.id === id) ? [...old, g.round] : old; return void window.open(L.waLink(m.phone, t.msg.debt(m.name, L.money(all.length * g.amount), g.name, cuando(g, all))), "_blank", "noopener"); }
    const r = L.receiver(g), n = L.daysLeft(g), a = [m.name, L.money(g.amount), g.name, L.turnDate(g, g.round).toLocaleDateString(t.loc, { day: "numeric", month: "long" }), r.name];
    window.open(L.waLink(m.phone, m.id === r.id ? t.msg.self(...a) : t.msg[n > 0 ? "before" : n ? "late" : "today"](...a)), "_blank", "noopener");
  },
  old(id) { const g = grp(), d = L.debts(g).find(x => x.m.id === id); L.setPast(g, id, d.rounds, true); save(); navigator.vibrate?.(12); show(true); toast(t.oldok(d.m.name), () => { L.setPast(g, id, d.rounds, false); save(); show(true); }); },
  past(r) { const g = grp(); L.setPast(g, view.m, [+r], !L.isPaid(g, view.m, +r)); save(); show(true); },
  listo() { const g = grp(); if (g.goal && !g.me) { document.querySelector("[data-c=me]").focus(); return toast(t.pickme); } go("group"); document.querySelector("[data-falta]")?.scrollIntoView({ block: "center" }); },
  mio() { go("mio"); }, meta(i) { const g = grp(); g.goal = g.goal === t.goals[i] ? "" : t.goals[i]; save(); show(true); },
  async share(_, win) {
    const g = grp(), won = win !== undefined, cv = won ? drawCard(document.createElement("canvas"), g, t, { win }) : paint(document.createElement("canvas"), g), blob = await new Promise(r => cv.toBlob(r, "image/png"));
    const start = fresh(g), cap = won ? `${t.wincap(g.members[win].name, g.name)}${win + 1 < g.members.length ? "\n" + t.nextis(g.members[win + 1].name, dshort(g, win + 1)) : ""}` : start ? `${g.name}. ${t.imgstart}:\n${t.imgeach}: ${L.money(g.amount)}\n${g.members.map((m, i) => `${i + 1}. ${m.name} · ${dshort(g, i)}`).join("\n")}` : L.finished(g) ? `${g.name}: ${t.end}\n${recapRows(g).join("\n")}` : [L.pendingList(g).length ? "" : t.all, feat(g, t) && feat(g, t) + "."].filter(Boolean).map(x => x + "\n").join("") + t.cap(g.name, L.paidList(g).length, L.payers(g).length, L.receiver(g).name);
    let r; try { r = await send("cuchubal.png", "image/png", { blob, base64: native() ? await b64(blob) : "" }, cap); } catch { return toast(t.failed); }
    if (r !== "cancel" && start) { g.sent = 1; save(); show(true); }
    if (r === "saved" || (r === "shared" && L.AD.ON)) finish(t.shared, r === "saved" ? t.saved : t.sharedsub, 1);
  },
  async close() { const g = grp(), r = L.receiver(g); const faltan = L.pendingList(g).filter(m => m.id !== r.id); if (!await ask(t.closeq(r.name, faltan.length, listar(faltan.map(m => m.name)), L.money(faltan.length * g.amount)), t.yes)) return; L.closeRound(g); save(); go("group"); await entrega(g, g.round - 1); if (L.finished(g)) { party(); if (!L.AD.ON) return; } finish(t.closed(r.name), L.finished(g) ? t.end : t.nextis(L.receiver(g).name, dshort(g, g.round))); },
  async done() { await atBreak(S.ads, save, t); go("group"); },
  undo() { L.reopenRound(grp()); save(); go("group"); },
  again() { const g = grp(), d = L.turnDate(g, g.members.length); g.start = L.isoDate(d); g.round = 0; g.paid = {}; g.done = {}; g.rem = {}; save(); show(); },
  async backup() { const s = JSON.stringify({ app: "cuchubal", groups: S.groups }), blob = new Blob([s], { type: "application/json" }); try { await send("mi-cuchubal.json", "application/json", { blob, base64: native() ? await b64(blob) : "" }); } catch { toast(t.failed); } },
  restore() { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = async () => { let gs = null; try { gs = L.cleanBackup(JSON.parse(await i.files[0].text())); } catch {} if (!gs) return toast(t.bad); S.groups.push(...gs); save(); go("home"); toast(t.restored); }; i.click(); },
  async del() { if (!await ask(t.delq, t.delyes, "danger")) return; S.groups = S.groups.filter(g => g.id !== view.g); save(); go("home"); },
};
document.addEventListener("click", async e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || busy) return; const [a, ...x] = b.dataset.a.split(":"); busy = true; if (a === "share" || a === "backup") b.setAttribute("aria-busy", "true"); try { await acts[a](x.join(":")); } finally { busy = false; b.removeAttribute("aria-busy"); } });
document.addEventListener("focusin", e => { if (e.target.dataset?.d === "name") e.target.select(); });
document.addEventListener("submit", async e => {
  e.preventDefault(); if (e.target.dataset.f !== "new1" || busy) return; readForm(); const ms = L.parseMembers(draft.who), spin = e.submitter?.value;
  draft.err = ms.length < 2 ? t.need2 : ms.length > 60 ? t.max : ms.some(m => /^(yo|me|myself|나|저)$/i.test(m.name)) ? t.noyo : "";
  if (draft.err) { show(true); document.querySelector("form").elements.who.focus(); return; }
  document.activeElement?.blur(); const iguales = draft.draws && [...ms.map(m => m.name)].sort().join() === [...draft.members.map(m => m.name)].sort().join();
  if (spin === "ver" && iguales) return go("new2"); if (iguales && !await ask(t.redraw(draft.members[0].name, draft.draws + 1), t.again2)) return;
  await sortear(ms, !!spin);
});
/** Sortea y enseña la lista. Cada repetición queda contada y la imagen lo dice. */
async function sortear(ms, spin) {
  draft.members = ms; draft.moved = false; if (spin && ms.length > (draft.keep ? 2 : 1)) { busy = true; draft.members = L.raffle(ms, draft.keep); draft.draws++; draft.turn = 0; draft.at = Date.now(); try { await drawScene(ms, draft.members, draft.keep); } finally { busy = false; } } else if (!spin) { draft.draws = 0; draft.keep = false; } go("new2");
}
let vista; const mirar = () => { const b = document.getElementById("rueda"); if (!b) return; const ms = L.parseMembers(document.querySelector("[name=who]").value), xs = ms.length ? ms : [{ name: "" }, { name: "" }, { name: "" }]; if (vista?.b !== b) vista = { b, w: rueda(b, xs) }; else vista.w.items = casillas(xs); vista.w.spinToItem(xs.length - 1, 350, true, 0, 1); document.getElementById("kp").textContent = t.keep(ms[0]?.name || "1"); document.getElementById("kl").hidden = ms.length < 3; };
document.addEventListener("input", e => { const c = e.target.dataset.d; if (c && !["first", "turn"].includes(c)) { draft[c] = c === "self" ? e.target.checked : e.target.value; if (c === "self") show(true); } if (e.target.name === "amount") { const v = Number(e.target.value.replace(/[Qq\s,]/g, "")); draft.amount = e.target.value; draft.value = v > 0 ? v : 0; draft.falta = 0; document.querySelector(".err")?.remove(); document.querySelector(".big").textContent = !(v > 0) ? "" : t.eachget(L.money(draft.value * (draft.members.length - (draft.self ? 0 : 1)))); document.querySelectorAll(".chips button").forEach(b => b.setAttribute("aria-pressed", false)); } });
document.addEventListener("input", e => { if (e.target.name === "who") { const n = L.parseMembers(e.target.value).length; document.getElementById("cnt").textContent = n ? `${n} ${t.people}` : t.n1s; document.querySelector(".err").textContent = ""; mirar(); } });
document.addEventListener("change", async e => { const c = e.target.dataset.c, k = e.target.dataset.d; if (k === "turn" || (k === "first" && e.target.value)) { draft[k] = k === "turn" ? +e.target.value : e.target.value; show(true); } if (c === "mname" || c === "mphone") { const m = grp().members.find(x => x.id === view.m), v = e.target.value.trim(); if (c === "mphone") m.phone = v.replace(/\D/g, ""); else if (v) { m.name = v; document.querySelector("h1").textContent = v; } else e.target.value = m.name; save(); } if (c === "me" || c === "goal") { const g = grp(); g[c] = e.target.value.trim(); save(); if (c === "goal") show(true); } if (c === "alarm") setAlarm(e.target.checked); if (c === "names") { S.names = e.target.checked; save(); show(true); } });
addEventListener("popstate", () => { const abierto = document.querySelector("dialog"); if (abierto) { history.pushState({ p: "in" }, ""); return void abierto.dispatchEvent(new Event("cancel")); } if (view.p === "home" || view.p === "hola1") return; const up = { priv: view.from, new2: "new1", who: "turns", lic: "opts", turns: "group", opts: "group", mio: "group", done: "group" }[view.p] || "home"; view = { ...view, p: up }; if (up !== "home" && up !== "hola1") history.pushState({ p: "in" }, ""); show(); });
if (S.groups.length === 1) view = { p: "group", g: S.groups[0].id }; // con uno solo, directo a lo que importa
else if (!S.groups.length && !S.seen) view = { p: "hola1" };
save();
await Promise.race([Promise.all(["500", "800"].map(w => document.fonts.load(`${w} 20px "Alegreya Sans"`))), new Promise(r => setTimeout(r, 1500))]).catch(() => {}); // la imagen se dibuja con la letra ya cargada
show();
try { if (!native()) navigator.serviceWorker?.register("sw.js").catch(() => {}); } catch {} // en un marco aislado no existe
