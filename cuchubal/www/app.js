import * as L from "./logic.js";
import { LANGS } from "./i18n.js";
import { drawCard, feat } from "./card.js";
import { atBreak, preload } from "./ads.js";
const KEY = "cuchubal.v1", $ = document.getElementById("app");
const load = () => { try { const s = JSON.parse(localStorage[KEY]); if (Array.isArray(s.groups)) return s; } catch {} return { groups: [], ads: {}, names: true }; };
const S = load(), save = () => { localStorage[KEY] = JSON.stringify(S); clearTimeout(alarmT); alarmT = setTimeout(alarms, 400); };
let alarmT;
S.lang ??= ({ ko: "ko", en: "en" })[(navigator.language || "").slice(0, 2)] || "es";
let t = LANGS[S.lang], view = { p: "home" }, draft = null, busy = false;
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const grp = () => S.groups.find(g => g.id === view.g), native = () => !!window.Capacitor?.isNativePlatform?.(), plug = n => window.capacitorExports.registerPlugin(n);
const dshort = (g, i) => L.turnDate(g, i).toLocaleDateString(t.loc, { weekday: "short", day: "numeric", month: "short" });
const rel = n => n === 0 ? t.today : n === 1 ? t.tomorrow : n > 1 ? t.inn(n) : t.late(-n);
const btn = (a, label, cls = "") => `<button type="button" class="${cls}" data-a="${a}">${label}</button>`;
const head = (title, back) => `<header><div class="bar">${back ? `<button type="button" class="ic" data-a="${back}" aria-label="${t.back}">‹</button>` : ""}<h1>${esc(title)}</h1></div><i class="band"></i></header>`;
const langs = () => `<div class="langs" role="group" aria-label="${t.lang}">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([k, n]) => `<button type="button" data-a="lang:${k}" aria-pressed="${S.lang === k}">${n}</button>`).join("")}</div>`;
const example = () => { const d = new Date(), g = { id: "ex", name: t.ex.name, amount: 500, freq: "q", start: L.isoDate(new Date(d.getFullYear(), d.getMonth() - 1, 15)), selfPays: true, members: t.ex.who.map((name, i) => ({ id: "m" + i, name, phone: "" })), round: 2, paid: { 0: {}, 1: {}, 2: {} } }; g.members.forEach((m, i) => { g.paid[0][m.id] = g.paid[1][m.id] = 1; if (i < 5) g.paid[2][m.id] = 1; }); return g; };

const pages = {
  home() {
    if (!S.groups.length) return `${head(t.app)}<main><p class="lead">${t.tag}</p><figure><canvas id="cv" role="img" aria-label="${t.sample}"></canvas><figcaption>${t.sample}</figcaption></figure>${btn("new", t.make, "go")}${btn("example", t.tryit, "alt")}<p class="note">${t.nomoney}</p>${langs()}${btn("restore", t.restore, "link")}</main>`;
    return `${head(t.mine)}<main>${S.groups.map(g => { const f = L.finished(g), n = L.payers(g).length, p = f ? n : L.paidList(g).length; return `<button type="button" class="gcard" data-a="open:${g.id}"><b>${esc(g.name)}</b>${f ? `<span>${t.end}</span>` : `<span>${t.gets} <strong>${esc(L.receiver(g).name)}</strong> · ${rel(L.daysLeft(g))}</span><span class="prog"><i style="width:${100 * p / n}%"></i></span><span>${p === n ? t.all : t.paidn(p, n)}</span>`}</button>`; }).join("")}${btn("new", t.neu, "go")}</main>`;
  },
  new1() {
    const d = draft; return `${head(t.neu, "home")}<main><form data-f="new1" novalidate><label>${t.name}<input name="name" maxlength="40" value="${esc(d.name)}" placeholder="${t.nameph}" autocomplete="off"></label><label>${t.amount}<span class="q"><i>Q</i><input name="amount" inputmode="decimal" value="${esc(d.amount)}" placeholder="500" autocomplete="off"></span></label>
    <fieldset><legend>${t.freq}</legend><div class="seg">${["s", "q", "m"].map(f => `<button type="button" data-a="freq:${f}" aria-pressed="${d.freq === f}">${t[f]}</button>`).join("")}</div>${d.freq === "q" ? `<p class="hint">${t.qnote}</p>` : ""}</fieldset><label>${t.start}<input name="start" type="date" value="${esc(d.start)}"></label>
    <label>${t.who}<textarea name="who" rows="6" placeholder="${t.whoph}">${esc(d.who)}</textarea></label><p class="hint" id="cnt">${t.whohint}</p><details ${d.self ? "" : "open"}><summary>${t.more}</summary><label class="chk"><input type="checkbox" name="self" ${d.self ? "checked" : ""}>${t.self}</label></details><p class="err" role="alert">${d.err || ""}</p><button class="go">${t.next}</button></form></main>`;
  },
  new2() {
    return `${head(t.order, "back1")}<main><p class="hint">${t.orderhint}</p>${btn("raffle", t.raffle, "alt")}<ol class="turns">${draft.members.map((m, i) => `<li><span class="num">${i + 1}</span><span class="nm">${esc(m.name)}<small>${dshort(draft, i)}</small></span><button type="button" class="ic" data-a="up:${i}" aria-label="↑ ${esc(m.name)}" ${i ? "" : "disabled"}>↑</button><button type="button" class="ic" data-a="dn:${i}" aria-label="↓ ${esc(m.name)}" ${i < draft.members.length - 1 ? "" : "disabled"}>↓</button></li>`).join("")}</ol><div class="foot">${btn("create", t.create, "go")}</div></main>`;
  },
  group() {
    const g = grp(); if (L.finished(g)) return `${head(g.name, "home")}<main class="ok"><h2>${t.end}</h2><p>${t.endsub}</p>${btn("share", t.share, "go")}${btn("again", t.again, "alt")}${btn("turns", t.turns, "link")}${btn("opts", t.opts, "link")}</main>`;
    const ps = L.payers(g), p = L.paidList(g).length;
    // Primero los que faltan. El orden se fija al entrar, para que nada se mueva bajo el dedo.
    view.ord ??= [...L.pendingList(g), ...L.paidList(g)].map(m => m.id);
    const list = view.ord.map(id => ps.find(m => m.id === id)).filter(Boolean), r = L.receiver(g), left = L.daysLeft(g);
    return `${head(g.name, "home")}<main><section class="now${p === ps.length ? " full" : ""}"><small>${t.turn(g.round + 1, g.members.length)}</small><span>${t.gets}</span><h2>${esc(r.name)}</h2><b>${L.money(L.pot(g))} · ${dshort(g, g.round)}</b><em class="${left < 0 && p < ps.length ? "late" : ""}">${rel(left)}</em><span class="prog"><i style="width:${100 * p / ps.length}%"></i></span><strong>${p === ps.length ? t.all : t.paidn(p, ps.length)}</strong></section>
    <div class="tapwho"><p class="hint">${t.tapwho}</p>${ps.length - p > 2 ? btn("payall", t.payall, "rem") : ""}</div><ul class="mem">${list.map(m => { const ok = L.isPaid(g, m.id); return `<li><button type="button" class="pay" data-a="pay:${m.id}" aria-pressed="${ok}"><i>${ok ? "✓" : ""}</i><span>${esc(m.name)}</span></button>${ok ? "" : `<button type="button" class="rem" data-a="rem:${m.id}">${t.remind}</button>`}</li>`; }).join("")}</ul>
    <div class="row">${btn("turns", t.turns, "link")}${btn("opts", t.opts, "link")}</div><div class="foot">${fresh(g) ? `<button type="button" class="go" data-a="share" data-inicio>${t.startshare}</button>` : btn("share", t.share, "go") + btn("close", t.close, "alt")}</div></main>`;
  },
  done() { const g = grp(); return `${head(g.name)}<main class="ok"><div class="tick">✓</div><h2>${esc(view.h)}</h2><p>${esc(view.s)}</p>${view.img ? `<canvas id="cv"></canvas>` : ""}<div class="foot">${btn("done", t.done, "go")}</div></main>`; },
  turns() { const g = grp(); return `${head(t.turns, "group")}<main><ol class="turns">${g.members.map((m, i) => { const k = i < g.round ? L.pendingList(g, i).length : 0; return `<li class="${i === g.round ? "cur" : ""}"><span class="num">${i < g.round ? "✓" : i + 1}</span><span class="nm">${esc(m.name)}<small>${dshort(g, i)}${k ? " · " + t.unpaid(k) : ""}</small></span><small>${i < g.round ? t.got : i === g.round ? t.now : ""}</small></li>`; }).join("")}</ol>${g.round ? btn("undo", t.undo, "link") : ""}</main>`; },
  opts() {
    return `${head(t.opts, "group")}<main><canvas id="cv"></canvas>
    <label class="chk"><input type="checkbox" data-c="names" ${S.names ? "checked" : ""}>${t.names}</label><p class="hint">${t.nameshint}</p>${native() ? `<label class="chk"><input type="checkbox" data-c="alarm" ${S.alarm ? "checked" : ""}>${t.alarm}</label>` : ""}<hr><p class="hint">${t.backuphint}</p>${btn("backup", t.backup, "alt")}${btn("restore", t.restore, "alt")}${langs()}<hr>${btn("del", t.del, "danger")}</main>`;
  },
};
const fresh = g => !g.sent && !L.started(g); // recién creado: lo primero que el grupo necesita es el orden
const paint = (cv, g) => drawCard(cv, g, t, { names: S.names, start: fresh(g) });
function show(keep) { const y = scrollY; document.documentElement.lang = S.lang; document.title = t.app; $.innerHTML = pages[view.p](); const cv = document.getElementById("cv"); if (cv) paint(cv, view.p === "home" ? example() : grp()); if (!keep) scrollTo(0, 0); else scrollTo(0, y); }
const go = (p, x = {}) => { view = { p, g: view.g, ...x }; history.state?.p === "in" || p === "home" || history.pushState({ p: "in" }, ""); show(); };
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
/** Al terminar algo: un aviso corto. La pantalla de "Listo" solo existe para dar paso al anuncio cuando estén encendidos. */
function finish(h, s, img) { if (L.AD.ON) return go("done", { h, s, img }); go("group"); toast(s); }
function toast(s) { document.querySelector(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.role = "status"; d.textContent = s; document.body.append(d); setTimeout(() => d.remove(), 3500); }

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

const acts = {
  lang(k) { if (view.p === "new1") readForm(); S.lang = k; t = LANGS[k]; save(); show(true); },
  home() { draft = null; go("home"); }, group: () => go("group"), turns: () => go("turns"), opts: () => go("opts"), open(id) { view.g = id; go("group"); preload(); },
  new() { draft = blank(); go("new1"); }, back1: () => go("new1"), freq(f) { readForm(); draft.freq = f; show(true); },
  example() { const g = example(); g.id = L.newId(); S.groups.push(g); save(); view.g = g.id; go("group"); },
  up: i => move(+i, +i - 1), dn: i => move(+i, +i + 1), raffle() { draft.members = L.raffle(draft.members, true); show(true); },
  create() { const g = { id: L.newId(), name: draft.name.trim() || t.nameph, amount: draft.value, freq: draft.freq, start: draft.start, selfPays: draft.self, members: draft.members.map((m, i) => ({ ...m, id: "m" + i })), round: 0, paid: {} }; S.groups.push(g); save(); draft = null; view.g = g.id; go("group"); preload(); if (native() && !S.alarm && !S.asked) { S.asked = 1; save(); ask(t.ask, t.askyes, "go", t.askno, "data-aviso").then(y => y && setAlarm(true)); } },
  pay(id) { L.togglePaid(grp(), id); save(); show(true); },
  payall() { L.payAll(grp()); save(); show(true); },
  rem(id) {
    const g = grp(), m = g.members.find(x => x.id === id), r = L.receiver(g), n = L.daysLeft(g), a = [m.name, L.money(g.amount), g.name, L.turnDate(g, g.round).toLocaleDateString(t.loc, { day: "numeric", month: "long" }), r.name];
    window.open(L.waLink(m.phone, m.id === r.id ? t.msg.self(...a) : t.msg[n > 0 ? "before" : n ? "late" : "today"](...a)), "_blank", "noopener");
  },
  async share() {
    const g = grp(), cv = paint(document.createElement("canvas"), g), blob = await new Promise(r => cv.toBlob(r, "image/png"));
    const start = fresh(g), cap = start ? `${g.name}. ${t.imgstart}:\n${g.members.map((m, i) => `${i + 1}. ${m.name} · ${dshort(g, i)}`).join("\n")}` : L.finished(g) ? `🎉 ${g.name}: ${t.end}` : (feat(g, t) ? feat(g, t) + "\n" : L.pendingList(g).length ? "" : "🎉 ") + t.cap(g.name, L.paidList(g).length, L.payers(g).length, L.receiver(g).name);
    let r; try { r = await send("cuchubal.png", "image/png", { blob, base64: native() ? await b64(blob) : "" }, cap); } catch { return toast(t.failed); }
    if (r !== "cancel" && start) { g.sent = 1; save(); show(true); }
    if (r === "saved" || (r === "shared" && L.AD.ON)) finish(t.shared, r === "saved" ? t.saved : t.sharedsub, 1);
  },
  async close() { const g = grp(), r = L.receiver(g); if (!await ask(t.closeq(r.name, L.pendingList(g).length), t.yes)) return; L.closeRound(g); save(); finish(t.closed(r.name), L.finished(g) ? t.end : t.nextis(L.receiver(g).name, dshort(g, g.round))); },
  async done() { await atBreak(S.ads, save, t); go("group"); },
  undo() { L.reopenRound(grp()); save(); go("group"); },
  again() { const g = grp(), d = L.turnDate(g, g.members.length); g.start = L.isoDate(d); g.round = 0; g.paid = {}; save(); show(); },
  async backup() { const s = JSON.stringify({ app: "cuchubal", groups: S.groups }), blob = new Blob([s], { type: "application/json" }); try { await send("mi-cuchubal.json", "application/json", { blob, base64: native() ? await b64(blob) : "" }); } catch { toast(t.failed); } },
  restore() { const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = async () => { let gs = null; try { gs = L.cleanBackup(JSON.parse(await i.files[0].text())); } catch {} if (!gs) return toast(t.bad); S.groups.push(...gs); save(); go("home"); toast(t.restored); }; i.click(); },
  async del() { if (!await ask(t.delq, t.delyes, "danger")) return; S.groups = S.groups.filter(g => g.id !== view.g); save(); go("home"); },
};
document.addEventListener("click", async e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || busy) return; const [a, ...x] = b.dataset.a.split(":"); busy = true; try { await acts[a](x.join(":")); } finally { busy = false; } });
document.addEventListener("submit", e => {
  e.preventDefault(); readForm(); const ms = L.parseMembers(draft.who), v = Number(draft.amount.replace(/[Qq\s,]/g, ""));
  draft.err = !(v > 0) ? t.needamount : !/^\d{4}-\d\d-\d\d$/.test(draft.start) ? t.needdate : ms.length < 2 ? t.need2 : ms.length > 60 ? t.max : "";
  if (draft.err) { show(true); document.querySelector(".err").scrollIntoView({ block: "center" }); return; }
  const same = draft.members.length === ms.length && ms.every(m => draft.members.some(x => x.name === m.name && x.phone === m.phone)); if (!same) draft.members = ms; draft.value = v; go("new2");
});
document.addEventListener("input", e => { if (e.target.name === "who") { const n = L.parseMembers(e.target.value).length; document.getElementById("cnt").textContent = n ? `${n} ${t.people}` : t.whohint; } });
document.addEventListener("change", async e => { const c = e.target.dataset.c; if (c === "alarm") setAlarm(e.target.checked); if (c === "names") { S.names = e.target.checked; save(); show(true); } });
addEventListener("popstate", () => { document.querySelector("dialog")?.dispatchEvent(new Event("cancel")); if (view.p === "home") return; const up = { new2: "new1", turns: "group", opts: "group", done: "group" }[view.p] || "home"; view = { ...view, p: up }; if (up !== "home") history.pushState({ p: "in" }, ""); show(); });
if (S.groups.length === 1) view = { p: "group", g: S.groups[0].id }; // con uno solo, directo a lo que importa
save(); show();
if ("serviceWorker" in navigator && !native()) navigator.serviceWorker.register("sw.js").catch(() => {});
