import * as E from "./engine.js";
import { mk, LANGS, AREA_NAMES, MAT, TIPS, CENTERS, PROOF, KEYS } from "./i18n.js";

import { puedeAnuncio, preparar, mostrar } from "./ads.js";
import { VAC_SRC, BROTE, vacPlan, ageMonths } from "./vacunas.js";

const KEY = "pasito.v1", root = document.getElementById("app");
const fresh = () => ({ lang: "es", child: null, log: [], rest: [], rate: [], plans: {}, trySigns: null });
let S = fresh();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let t = mk(S.lang), ui = { v: S.child ? "hoy" : "try" }, timer = null;
const li = () => LANGS.indexOf(S.lang);
const txt = a => S.lang === "es" ? a.es : S.lang === "en" ? a.en : a.ko;
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const an = k => AREA_NAMES[k][li()], mat = m => MAT[m][li() + 1];
const SIGNS = ["look", "smile", "sound", "word", "gest", "try", "stay"];
const SI = { look: "👀", smile: "😊", sound: "🗣️", word: "💬", gest: "👉", try: "🌱", stay: "⏳", none: "🤍" };
const b = (act, html, cls = "opt", extra = "") => `<button class="${cls}" data-a="${act}" ${extra}>${html}</button>`;
const on = v => `aria-pressed="${!!v}"`;

/* ---------- tejido: cada actividad es una fila ---------- */
const COL = { len: "#B3245F", sen: "#5B3FA8", aba: "#1F5FA8", soc: "#A14A00", mot: "#0B6E4F", auto: "#7A5A00" };
const LIT = { len: "#F7B8D0", sen: "#CDBFF2", aba: "#A9CFF5", soc: "#FFC590", mot: "#8FDDBF", auto: "#F5D56B" };
function motif(k, y, n) {
  const l = LIT[k]; let s = `<rect y="${y}" width="360" height="24" fill="${COL[k]}"/>`;
  for (let x = 0; x < 360; x += 24) {
    s += { len: `<path d="M${x} ${y + 20}l12-16 12 16" fill="none" stroke="${l}" stroke-width="4"/>`, sen: `<path d="M${x + 12} ${y + 3}l9 9-9 9-9-9z" fill="${l}"/>`, aba: `<path d="M${x + 2} ${y + 20}v-5h7v-5h7v-5h6v15z" fill="${l}"/>`, soc: `<path d="M${x + 3} ${y + 4}h8v16h-8zM${x + 13} ${y + 4}h8v16h-8z" fill="${l}"/>`, mot: `<path d="M${x} ${y + 4}l12 8-12 8zM${x + 24} ${y + 4}l-12 8 12 8z" fill="${l}"/>`, auto: `<path d="M${x + 4} ${y + 4}h16v16h-16zM${x + 9} ${y + 9}v6h6v-6z" fill="${l}" fill-rule="evenodd"/>` }[k];
  }
  return s;
}
const band = k => `<svg class="band" viewBox="0 0 360 24" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${motif(k, 0)}</svg>`;
function weave(max = 14) {
  const r = S.log.filter(e => e.r != null && E.BY[e.id]).slice(-max).reverse(), h = Math.max(1, r.length) * 27;
  if (!r.length) return `<p class="mid">${t("weave_0")}</p><div class="weave" style="opacity:.35">${band("len")}</div>`;
  return `<div class="weave"><svg viewBox="0 0 360 ${h}" role="img" aria-label="${t("weave")}">${r.map((e, i) => motif(E.BY[e.id].area, i * 27)).join("")}</svg></div>`;
}

/* ---------- primera vez ---------- */
const LV = ["len", "soc", "aba", "mot", "auto"];
const LVI = { len: ["😢", "💬", "🗨️"], soc: ["🧍", "🤝", "👫"], aba: ["🙃", "👀", "🦋"], mot: ["✊", "🖍️", "✏️"], auto: ["🤲", "🌱", "⭐"] };
const FL = { mouth: "👄", nowalk: "🦽", nohands: "✋", nohear: "👂", nosee: "👓", seizure: "⚡", noise: "🔊", touch: "🖐️", lost: "⚠️" };
const MILE = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200];
const ASK = ["mouth", "nowalk", "nohands", "nohear", "nosee", "seizure", "lost"]; // lo que cambia la seguridad se pregunta siempre
const SETUP = ["age", "prio", "flags"], DETAIL = ["age", "cond", ...LV.map(k => "l_" + k), "prio", "flags", "mats", "min"];
const flow = () => ui.full ? DETAIL : SETUP;
const blank = () => ({ ...E.startChild(0, null, {}), start: {} });
let D = null;
const langs = () => `<div class="langs">${LANGS.map((l, i) => b("lang:" + l, ["Español", "English", "한국어"][i], "", on(S.lang === l))).join("")}</div>`;
const head = (title, back) => `<div class="top">${back ? b(back, "← " + t("back"), "") : `<b>Pasito</b>`}${title || ""}</div>`;

const V = {
  try() {
    return `<div class="top"><b>Pasito</b>${langs()}</div><div class="stack"><h1>${t("hello_h")}</h1><p>${t("hello_t")}</p>${b("flow", t("hello_go"), "go")}${b("demo", t("demo_go"), "txt")}<p class="mid sm">${t("hello_doc")}</p></div>`;
  },
  demo() {
    return `${head("", "tab:try")}<div class="stack"><h1>${t("try_h")}</h1>
      <div style="--c:var(--mot)"><ol class="steps"><li>${t("try_1")}</li><li>${t("try_2")}</li></ol></div>
      ${b("wait", t("try_go"), "go")}</div>`;
  },
  wait() { return `<div class="top"><b>Pasito</b></div><div class="count" aria-live="polite">${ui.n}</div>`; },
  trysigns() {
    return `${head()}<div class="stack"><h1>${t("what_did")}</h1><div class="grid two">${["look", "smile", "sound", "word", "gest", "none"].map(s => b("trys:" + s, `<span class="e">${SI[s]}</span>${t("s_" + s)}`, "sq")).join("")}</div></div>`;
  },
  tryaha() {
    return `${head()}<div class="stack pop"><div class="e" style="font-size:72px">${SI[S.trySigns]}</div><h1>${t("m_" + S.trySigns)}</h1><p>${t("try_aha")}</p>${b("flow", t("make_plan"), "go")}<p class="mid sm">${t("doc_t")}</p></div>`;
  },
  flow() {
    const k = flow()[ui.i], p = `<div class="top">${b("fback", "← " + t("back"), "")}</div><div class="bar"><i style="width:${(ui.i + 1) / flow().length * 100}%"></i></div><div class="stack">`;
    if (k === "age") return p + `<h1>${t("q_age")}</h1><div class="grid">${[[18, "1½"], [24, 2], [36, 3], [48, 4], [60, 5], [72, 6], [84, 7], [96, 8], [108, "9+"]].map(([m, l]) => b("age:" + m, `<b style="font-size:26px">${l}</b> ${t("yrs")}`, "sq", on(D.ageM === m))).join("")}</div></div>`;
    if (k === "cond") return p + `<h1>${t("q_cond")}</h1><p class="mid">${t("q_cond2")}</p>${[["delay", "🌱"], ["autism", "♾️"], ["adhd", "🦋"], ["both", "🧩"], ["dd", "💛"]].map(([c, e]) => b("cond:" + c, `<span class="e">${e === "🧩" ? "➕" : e}</span>${t("c_" + c)}`)).join("")}</div>`;
    if (k[1] === "_") { const a = k.slice(2); return p + `<h1>${t("qs_" + a)}</h1>${[1, 2, 3].map(n => b(`lv:${a}:${n}`, `<span class="e">${LVI[a][n - 1]}</span>${t("a_" + a + n)}`, "opt", on(D.start[a] === n))).join("")}</div>`; }
    if (k === "prio") return p + `<h1>${t("q_prio")}</h1>${E.AREAS.map(a => b("prio:" + a, `<span class="dot" style="--c:var(--${a})"></span>${t("p_" + a)}`, "opt", on(D.prio === a))).join("")}</div>`;
    if (k === "flags") { const any = Object.values(D.flags).some(Boolean); return p + `<h1>${t("q_flags")}</h1><p class="mid">${t("q_flags2")}</p><div class="grid two">${(ui.full ? Object.keys(FL) : ASK).map(f => b("flag:" + f, `<span class="e">${FL[f]}</span>${t("f_" + f)}`, "sq", on(D.flags[f]))).join("")}</div>${D.flags.lost ? `<div class="warn"><h2>${t("lost_h")}</h2><p>${t("lost_t")}</p></div>` : ""}${b("fnext", any ? t("next") : t("none_go"), "go")}</div>`; }
    if (k === "mats") return p + `<h1>${t("q_mats")}</h1><p class="mid">${t("q_mats2")}</p><div class="grid">${E.MATS.filter(m => !E.BASIC.includes(m)).map(m => b("mat:" + m, `<span class="e">${MAT[m][0]}</span>${mat(m)}`, "sq" + (D.mats.includes(m) ? "" : " off"), on(D.mats.includes(m)))).join("")}</div>${b("fnext", t("next"), "go")}</div>`;
    return p + `<h1>${t("q_min")}</h1><div class="grid">${[5, 10, 15].map(m => b("min:" + m, `<b style="font-size:24px">${m}</b> ${t("minu")}`, "sq", on(D.min === m))).join("")}</div></div>`;
  },
  // Hoy: una sola cosa a la vez. Todo lo demás vive en "Más".
  hoy() {
    const p = plan(), a = E.BY[p.main], x = txt(a), l = S.log.filter(e => e.r != null), done = l.some(e => e.d === today()), last = l[l.length - 1], sk = E.streak(S.log, today());
    let h = `<div class="top"><b>${S.child.name ? esc(S.child.name) : "Pasito"}</b>${sk > 1 ? `<span>🧵 <b>${t("streak", { n: sk })}</b></span>` : ""}</div>`;
    if (S.child.flags.lost) h += `<div class="warn" style="margin-bottom:12px"><h2>${t("lost_h")}</h2><p>${t("lost_t")}</p></div>`;
    const vp = S.birth ? vacPlan(S.birth, S.vac || [], today()).find(v => v.st === "next") : null;
    if (vp && vp.d - today() <= 14) h += `<div style="margin-bottom:12px">${b("vac", `<span class="e">💉</span><span class="g"><b>${t("vac_near", { d: dayLong(vp.d) })}</b></span>`, "row", 'style="background:#DDE1F3"')}</div>`;
    if (done) {
      h += `<div class="stack"><h1>${t("done_today")}</h1><div class="grow">${weave(7)}</div>${MILE.includes(l.length) ? `<p class="note"><b>🎉 ${t("mile", { n: l.length })}</b></p>` : ""}<p>${t("week_sum", { d: E.stats(S.log, today()).weekDays })}</p>${oneAsk()}`;
      const nx = last.r > 0 && !last.micro && p.extra.map(i => E.BY[i]).find(q => !l.some(e => e.d === today() && e.id === q.id));
      return h + (nx ? b("act:" + nx.id + ":0", `<span class="e">${nx.icon}</span>${t("more_go", { a: txt(nx)[0] })}`, "alt") : "") + "</div>";
    }
    const sh = E.shortDay(S.log, today());
    if (l.length && today() - last.d >= 3) h += `<div class="note" style="margin-bottom:12px"><h2>${t("back_h")}</h2><p>${t("back_t")}</p></div>`;
    h += `<article class="hero" style="--c:var(--${a.area})">${band(a.area)}<div class="in"><div class="ico">${a.icon}</div><h1>${x[0]}</h1>
      <div class="facts"><span>${a.min} ${t("minu")}</span><span>${a.mats.length ? a.mats.map(m => MAT[m][0] + " " + mat(m)).join(" · ") : t("nothing")}</span></div><p class="why">${because(a)}</p>${sh ? b("cant", t("two_go"), "go") : b("act:" + a.id + ":1", t("start"), "go")}</div></article>`;
    return h + (S.rest.includes(today()) ? `<p class="note" style="margin-top:12px">${t("rest_t")}</p>` : sh ? b("act:" + a.id + ":1", t("full"), "txt", 'style="margin-top:12px"') : b("cant", t("two_min"), "txt", 'style="margin-top:12px"'));
  },
  mas() {
    const k = (v, e, l) => b(v, `<span class="e">${e}</span><span class="g"><b>${t(l)}</b></span>`, "row");
    return `<div class="top"><b>${t("tab_mas")}</b>${langs()}</div>${k("tab:prog", "🧵", "weave")}${k("tab:sem", "🗓️", "week_h")}${k("vac", "💉", "vac")}${k("tab:hijo", "🧒", "tab_hijo")}${k("board", "🪧", "board")}${k("remask", "⏰", "remind")}${k("tab:ayuda", "🩺", "tab_ayuda")}`;
  },
  prog() {
    const nw = E.firsts(S.log, today()), cg = E.change(S.log, today());
    return `${head("", "tab:mas")}<div class="stack"><h1>${t("weave")}</h1>${nw.length ? `<p class="note"><b>${t("first_t")}:</b> ${nw.map(s => t("s_" + s)).join(", ")}</p>` : ""}${weave(28)}<p class="mid sm">${t("weave_t")}</p>
      ${cg ? `<h2>${t("chg_h")}</h2><div class="grid two">${[["chg_1", cg.a], ["chg_2", cg.b]].map(([l, v]) => `<div class="panel"><b>${t(l)}</b><p>${t("chg_a", { n: v[0], m: v[1] })}</p><p>${t("chg_s", { n: v[2] })}</p></div>`).join("")}</div><p class="mid sm">${t("chg_n")}</p>` : ""}</div>`;
  },
  remask() { return `${head("", "tab:mas")}<div class="stack">${askWhen()}</div>`; },
  cant() {
    const a = E.BY[plan().main], x = txt(a);
    return `${head("", "tab:hoy")}<div class="stack" style="--c:var(--${a.area})"><h1>${t("micro_h")}</h1><div class="say">${x[8]}</div>${b("micro:" + a.id, t("micro_ok"), "go")}${b("other:" + a.id, ui.ok ? t("copied") : t("other"), "alt")}${b("rest", t("rest_ok"), "alt")}</div>`;
  },
  act() {
    const a = E.BY[ui.id], x = txt(a);
    return `${head("", "tab:hoy")}<div style="--c:var(--${a.area})" class="stack"><h1>${a.icon} ${x[0]}</h1>
      ${a.mats.length ? `<p>${a.mats.map(m => MAT[m][0] + " " + mat(m)).join(", ")}</p>` : ""}${x[9] ? `<div class="warn"><b>${t("care")}:</b> ${x[9]}</div>` : ""}
      <ol class="steps"><li>${x[2]}</li><li>${x[3]}</li><li>${x[4]}</li></ol><div class="say"><small>${t("say")}</small>${x[5]}</div>
      ${b("rate", t("did_it"), "go")}${b("speak", `<span class="e">🔊</span>${ui.sp ? t("stop") : t("listen")}`, "alt", 'style="gap:10px"')}
      ${ui.main && E.extraMats(a).length ? b("nomat:" + a.id, t("no_mat"), "txt") : ""}
      <details class="panel"><summary>${t("more_help")}</summary><dl class="if"><dt>${t("easier")}</dt><dd>${x[6]}</dd><dt>${t("harder")}</dt><dd>${x[7]}</dd></dl><p><b>${t("works")}</b> ${because(a)} ${x[1]} ${PROOF[a.area][li()]}</p>${PROOF[a.area][3] ? `<p class="mid sm">${t("src")}: ${PROOF[a.area][3]}</p>` : ""}</details></div>`;
  },
  rate() {
    return `${head("", "act:" + ui.id + ":" + (ui.main ? 1 : 0))}<div class="stack"><h1>${t("how")}</h1><div class="grid two">${[["🙅", 0], ["🤝", 1], ["👍", 2], ["⭐", 3]].map(([e, r]) => b("res:" + r, `<span class="e">${e}</span>${t("r" + r)}`, "sq")).join("")}</div></div>`;
  },
  after() {
    const e = S.log[S.log.length - 1], last = e.signs[e.signs.length - 1];
    return `${head()}<div class="stack pop"><h1>${t("after" + e.r)}</h1>${e.r >= 2 && !e.micro ? `<p><b>${t("again_h")}</b> ${txt(E.BY[e.id])[7]}</p>` : ""}${e.micro || e.r === 0 ? "" : `<h2>${t("what_did")}</h2><div class="grid two">${SIGNS.slice(0, 6).map(s => b("sign:" + s, `<span class="e">${SI[s]}</span>${t("s_" + s)}`, "sq", on(e.signs.includes(s)))).join("")}</div>`}${last ? `<p class="note">${SI[last]} ${t("m_" + last)}</p>` : ""}${b("fin", t("enough"), "go")}</div>`;
  },
  board() {
    const P = ["👕", "🧦", "🪥", "🍲", "🥄", "🧼", "🛁", "🧹", "🚐", "🏥", "📖", "🛏️", "⚽", "🎵", "🤗", "🍌", "🖍️", "🌳"], q = S.board || [0, 12];
    return `${head("", "tab:mas")}<div class="stack"><h1>${t("board")}</h1><div class="board">${[0, 1].map(i => b("bd:" + i, `<b>${t(i ? "then" : "first")}</b><span class="e">${P[q[i] % P.length]}</span>`, "")).join("")}</div><p class="mid" style="text-align:center">${t("tapchg")}</p></div>`;
  },
  sem() {
    const w = week(), ms = [...new Set(w.flatMap(d => E.BY[d.main].mats))];
    return `${head("", "tab:mas")}<h1>${t("week_h")}</h1><p class="mid" style="margin-bottom:12px">${t("week_t")}</p>${w.map(d => { const a = E.BY[d.main]; return b("act:" + a.id + ":" + (d.d === today() ? 1 : 0), `<span class="e">${a.icon}</span><span class="g"><span class="mid sm">${dayName(d.d)}</span><b>${txt(a)[0]}</b></span><span class="dot" style="--c:var(--${a.area})"></span>`, "row"); }).join("")}
      <section class="sec"><h2>${t("mats_week")}</h2><p class="panel">${ms.length ? ms.map(m => MAT[m][0] + " " + mat(m)).join(" · ") : t("nothing")}</p></section><div class="sec">${b("shareweek", ui.ok ? t("copied") : t("share"), "go")}</div>`;
  },
  hijo() {
    const st = E.steps(S.child, S.log), s = E.stats(S.log, today());
    return `${head("", "tab:mas")}<div class="stack"><label>${t("name")}<input id="nm" value="${esc(S.child.name || "")}" maxlength="24" autocomplete="off"></label></div>
      <section class="sec"><h2>${t("how_is")}</h2><ul class="l panel" style="padding-left:36px">${traits().slice(0, 4).map(x => `<li>${x}</li>`).join("")}</ul></section>
      <section class="sec"><h2>${t("areas_h")}</h2>${E.AREAS.map(k => `<div class="row" style="--c:var(--${k});min-height:56px"><span class="g">${an(k)}</span><span class="lv" role="img" aria-label="${t("step")} ${st[k]}/3">${[1, 2, 3].map(n => `<i class="${n <= st[k] ? "on" : ""}"></i>`).join("")}</span></div>`).join("")}<p class="mid sm" style="margin-top:10px">${t("steps_note")}</p></section>
      <section class="sec"><h2>${t("report")}</h2><p class="mid" style="margin-bottom:10px">${t("report_t")}</p><pre class="panel" style="white-space:pre-wrap;font:inherit;font-size:16px">${esc(report())}</pre><div style="margin-top:10px">${b("sharerep", ui.ok ? t("copied") : t("share"), "alt")}</div></section>
      <section class="sec stack">${b("edit", t("edit"), "alt")}${b("erase", ui.er ? t("erase2") : t("erase"), "txt")}</section>`;
  },
  vac() {
    let h = `${head("", "tab:" + (ui.from || "mas"))}<div class="stack"><h1>${t("vac")}</h1><label>${t("vac_birth")}<input id="bd" type="date" value="${S.birth || ""}" min="${isoY(-18)}" max="${isoOf(today())}"></label>`;
    if (S.birth) {
      const pl = vacPlan(S.birth, S.vac || [], today()), nx = pl.find(v => v.st === "next"), ag = ageMonths(S.birth, today());
      if (nx) h += `<div class="hero" style="--c:var(--aba)">${band("aba")}<div class="in"><div class="area">${t("vac_next")}</div><h1>${dayLong(nx.d)}</h1><p class="why">${nx[S.lang].join(" · ")}</p>${b("vacrem", ui.vr || t(native() ? "vac_rem" : "vac_cal"), "go")}</div></div>`;
      h += `<div class="warn"><h2>${t("vac_out")}</h2><p>${t("vac_out_t")}</p><p><a class="tel" href="${BROTE.url}" target="_blank" rel="noopener">${t("vac_out_l")}</a></p></div>`;
      h += pl.map(v => `<div class="panel"><b>${v.m === 0 ? t("vac_age0") : v.m < 24 ? t("vac_m", { n: v.m }) : t("vac_y", { n: v.m / 12 })}</b> <span class="mid">${dayLong(v.d)}</span><p>${v[S.lang].join("<br>")}</p>${v.st === "ask" ? `<p class="mid sm">${t("vac_ask")}</p>` : ""}${v.st === "next" && v !== nx ? "" : b("vacok:" + v.id, (v.st === "ok" ? "✓ " : "") + t("vac_ok"), "opt", on(v.st === "ok") + ' style="margin-top:10px;min-height:50px"')}</div>`).join("");
    }
    return h + `<p>${t("vac_warn")}</p><p class="mid sm">${t("vac_src")} <a class="tel" href="${VAC_SRC.url}" target="_blank" rel="noopener">${t("vac_see")}</a></p></div>`;
  },
  ayuda() {
    return `${head("", "tab:mas")}<div class="warn"><h2>${t("red_h")}</h2><ul class="l">${KEYS.red[li()].map(x => `<li>${x}</li>`).join("")}</ul></div>
      <section class="sec"><h2>${t("doc_h")}</h2><p>${t("doc_t")}</p></section>
      <section class="sec"><h2>${t("free_h")}</h2><p class="mid" style="margin-bottom:10px">${t("free_t")}</p>${CENTERS.map(c => `<div class="row"><span class="g"><b>${c[0]}</b><span class="sm">${c[1]}, ${c[2]} ${t("yrs")}</span></span><a class="tel" href="tel:+502${c[3]}">${c[3].slice(0, 4)}-${c[3].slice(4)}</a></div>`).join("")}<div class="row"><span class="g"><b>Retalhuleu, Chiquimula, Alta Verapaz, Petén</b><span class="sm">${t("sosep")}</span></span></div></section>
      <section class="sec"><h2>${t("ev_h")}</h2><ul class="l">${KEYS.ev[li()].map(x => `<li>${x}</li>`).join("")}</ul></section><section class="sec"><h2>${t("priv_h")}</h2><p>${t(plug("AdMob") ? "priv_ad" : "priv_t")}</p></section>`;
  },
};

/* ---------- ayudas ---------- */
// Después de terminar, como mucho una pregunta: opinión, hora del recordatorio o repaso.
const askWhen = () => `<h2>${ui.rem || t("when_h")}</h2>${ui.rem ? "" : `<div class="grid two">${[["am", "🍳"], ["noon", "🍽️"], ["bath", "🛁"], ["night", "🌙"]].map(([w, e]) => b("when:" + w, `<span class="e">${e}</span>${t("w_" + w)}`, "sq", on(S.child.when === w))).join("")}</div>`}`;
function oneAsk() {
  const n = S.log.filter(e => e.r != null).length;
  if (ui.rem) return `<p class="note">${ui.rem}</p>`;
  if (S.rate.length === 0 || (n >= 7 && S.rate.length < 2)) { const q = ui.easy ? "use" : "easy"; return `<h2>${t("rate_" + q)}</h2><div class="score">${[1, 2, 3, 4, 5].map(k => b(`q:${q}:${k}`, k, "sq")).join("")}</div><div class="ends"><span>${t("rate_lo")}</span><span>${t("rate_hi")}</span></div>`; }
  if (!S.child.when) return askWhen();
  const ck = E.checkDue(S.child, S.log, today());
  return ck ? `<h2>${t("qs_" + ck)}</h2>${[1, 2, 3].map(k => b(`chk:${ck}:${k}`, `<span class="e">${LVI[ck][k - 1]}</span>${t("a_" + ck + k)}`, "row")).join("")}` : "";
}
const native = () => !!window.Capacitor?.isNativePlatform?.();
const plug = n => native() && window.Capacitor.isPluginAvailable(n) ? window.capacitorExports.registerPlugin(n) : null;
const isoOf = E.isoOf, isoY = y => isoOf(today() + Math.round(y * 365.25));
const LOC = () => ({ es: "es-GT", en: "en-US", ko: "ko-KR" }[S.lang]);
const dayLong = d => new Intl.DateTimeFormat(LOC(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d * 864e5));
async function vacRemind() {
  const pl = vacPlan(S.birth, S.vac || [], today()).filter(v => v.st === "next"), N = plug("LocalNotifications");
  if (N) {
    const p = await N.requestPermissions(); if (p.display !== "granted") return;
    const list = pl.flatMap((v, i) => [7, 0].map((bf, j) => { const at = new Date(isoOf(v.d - bf) + "T09:00:00"); return { id: 100 + i * 2 + j, title: "💉 " + t("vac_near", { d: dayLong(v.d) }), body: v[S.lang].join(" · "), isExactNotification: false, schedule: { at, allowWhileIdle: true } }; })).filter(n => n.schedule.at > new Date());
    await N.cancel({ notifications: Array.from({ length: 40 }, (_, i) => ({ id: 100 + i })) }); await N.schedule({ notifications: list });
    S.vacRem = true; save(); ui.vr = t("vac_set"); return draw(1);
  }
  if (globalThis.PASITO_DEMO) { ui.vr = t("copied"); return share(pl.map(v => `${dayLong(v.d)}: ${v[S.lang].join(" · ")}`).join("\n") + "\n\n" + t("vac_warn")); }
  const f = d => isoOf(d).replaceAll("-", ""), ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pasito//ES", ...pl.flatMap(v => ["BEGIN:VEVENT", `UID:pasito-${v.id}-${f(v.d)}`, `DTSTAMP:${f(today())}T000000Z`, `DTSTART;VALUE=DATE:${f(v.d)}`, `SUMMARY:${t("vac")}: ${v[S.lang].join(" / ").replace(/,/g, "\\,")}`, "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${t("vac")}`, "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "vacunas.ics"; a.click();
}
const dayName = d => new Intl.DateTimeFormat(LOC(), { weekday: "long", day: "numeric", timeZone: "UTC" }).format(new Date(d * 864e5));
function plan() {
  const d = today(); if (!S.plans[d]) { S.plans = { [d]: E.planDay(S.child, S.log, d) }; save(); } return S.plans[d];
}
const week = () => { const p = plan(), l = S.log.filter(e => e.d < today()); l.push({ d: today(), id: p.main, r: 2, main: true }); return [{ d: today(), ...p }, ...E.planWeek(S.child, l, today() + 1).slice(0, 6)]; };
function because(a) {
  const h = S.log.filter(e => e.id === a.id && e.d < today()), c = S.child;
  if (h.length && h[h.length - 1].r < 3) return t("because_prac");
  if (c.prio === a.area) return t("because_prio", { p: t("p_" + a.area) });
  return t(E.need(c)[a.area] > .19 ? "because_need" : "because_bal");
}
function traits() {
  const c = S.child, k = new Set([...c.cond, c.prio, ...Object.keys(c.flags).filter(f => c.flags[f])]);
  return [...TIPS.filter(x => x[0] !== "all" && k.has(x[0])), ...TIPS.filter(x => x[0] === "all")].map(x => x[li() + 1]);
}
function report() {
  const st = E.steps(S.child, S.log), s = E.stats(S.log, today()), n = {};
  for (const e of S.log) for (const g of e.signs || []) n[g] = (n[g] || 0) + 1;
  const fl = Object.keys(S.child.flags).filter(f => S.child.flags[f]).map(f => "- " + t("f_" + f));
  return [`Pasito${S.child.name ? " · " + S.child.name : ""} · ${Math.floor(S.child.ageM / 12)} ${t("yrs")}`, t("week_sum", { d: s.weekDays, m: s.weekMin }), "", ...E.AREAS.map(k => `${an(k)}: ${t("step")} ${st[k]}/3 (${S.log.filter(e => E.BY[e.id]?.area === k && e.r != null).length})`), ...(Object.keys(n).length ? ["", t("what_did"), ...Object.entries(n).map(([g, c]) => `- ${t("s_" + g)}: ${c}`)] : []), ...(fl.length ? ["", ...fl] : []), "", t("steps_note")].join("\n");
}
async function share(text) {
  const P = plug("Share"); if (P) { try { await P.share({ text }); } catch {} return; }
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); ui.ok = 1; draw(); } catch {}
}
const hush = () => { plug("TextToSpeech")?.stop().catch(() => {}); window.speechSynthesis?.cancel(); };
function speak() {
  const sy = window.speechSynthesis, TT = plug("TextToSpeech"); if (!sy && !TT) return;
  if (ui.sp) { hush(); ui.sp = 0; return draw(1); }
  const x = txt(E.BY[ui.id]), said = [x[0], x[2], x[3], x[4], t("say") + ": " + x[5], x[9] ? t("care") + ": " + x[9] : ""].join(". "), lang = { es: "es-US", en: "en-US", ko: "ko-KR" }[S.lang], end = () => { ui.sp = 0; if (ui.v === "act") draw(1); };
  if (TT) TT.speak({ text: said, lang, rate: .9 }).then(end, end); else { const u = new SpeechSynthesisUtterance(said); u.lang = lang; u.rate = .9; u.onend = end; sy.speak(u); }
  ui.sp = 1; draw(1);
}
async function remind() {
  const N = plug("LocalNotifications");
  if (!N) { ui.rem = t("remind_no"); return draw(1); }
  const p = await N.requestPermissions(); if (p.display !== "granted") return;
  const hour = { am: 8, noon: 13, bath: 18, night: 19 }[S.child.when] || 18, w = week();
  await N.cancel({ notifications: w.map((_, i) => ({ id: i + 1 })) });
  await N.schedule({ notifications: w.map((d, i) => { const at = new Date(); at.setDate(at.getDate() + i); at.setHours(hour, 0, 0, 0); const a = E.BY[d.main]; return { id: i + 1, title: `${a.icon} ${txt(a)[0]}`, body: `${t("w_" + S.child.when)} · ${txt(a)[8]}`, isExactNotification: false, schedule: { at, allowWhileIdle: true } }; }).filter(n => n.schedule.at > new Date()) });
  S.remind = true; save(); ui.rem = t("remind_on"); draw(1);
}

/* ---------- acciones ---------- */
const go = (v, x = {}) => { clearInterval(timer); if (ui.sp) hush(); ui = { v, ...x }; draw(); };
const nextQ = () => ui.i + 1 < flow().length ? go("flow", { i: ui.i + 1, full: ui.full }) : ACT.finish();
function record(id, r, extra) { S.log.push({ d: today(), id, r, signs: [], ...extra }); S.rest = S.rest.filter(d => d !== today()); save(); }
const ACT = {
  lang(l) { S.lang = l; t = mk(l); document.documentElement.lang = l; save(); draw(1); },
  wait() { go("wait", { n: 5 }); timer = setInterval(() => { ui.n--; ui.n > 0 ? draw(1) : go("trysigns"); }, 1000); },
  demo() { go("demo"); }, remask() { go("remask"); },
  trys(s) { S.trySigns = s; save(); go("tryaha"); },
  flow() { D = blank(); go("flow", { i: 0 }); }, fback() { ui.i ? go("flow", { i: ui.i - 1, full: ui.full }) : go(S.child ? "hijo" : "try"); }, fnext: nextQ,
  age(m) { D.ageM = +m; nextQ(); }, cond(c) { D.cond = c === "both" ? ["autism", "adhd"] : [c]; nextQ(); }, lv(a, n) { D.start[a] = +n; nextQ(); }, prio(a) { D.prio = a; nextQ(); },
  flag(f) { D.flags[f] = !D.flags[f]; draw(1); }, mat(m) { D.mats = D.mats.includes(m) ? D.mats.filter(x => x !== m) : [...D.mats, m]; draw(1); },
  when(w) { S.child.when = w; save(); remind(); }, min(m) { D.min = +m; nextQ(); },
  finish() { D.start = { ...E.startChild(D.ageM, D.prio, D.flags).start, ...D.start }; D.start.sen = Math.max(1, Math.round((D.start.len + D.start.aba) / 2)); S.child = D; S.plans = {}; save(); go("hoy"); },
  // "No tengo eso": se quita de la casa para siempre y sale otra actividad con lo que sí hay.
  nomat(id) { const x = E.extraMats(E.BY[id]); S.child.mats = S.child.mats.filter(m => !x.includes(m)); S.plans = {}; save(); go("act", { id: plan().main, main: 1, t0: Date.now() }); },
  tab(v) { go(v); }, act(id, m) { go("act", { id, main: +m, t0: Date.now() }); }, cant() { go("cant"); }, board() { go("board"); },
  micro(id) { record(id, 2, { min: 2, micro: 1, main: true }); go("after"); }, rest() { S.rest = [...S.rest.slice(-60), today()]; save(); go("hoy"); },
  speak, chk(k, n) { S.log.push({ d: today(), chk: k, lv: +n }); save(); draw(1); },
  rate() { go("rate", { id: ui.id, main: ui.main, t0: ui.t0 }); },
  res(r) { const a = E.BY[ui.id]; record(ui.id, +r, { main: !!ui.main, min: Math.min(a.min * 2, Math.max(1, Math.round((Date.now() - ui.t0) / 6e4))) }); if (puedeAnuncio(S, today())) preparar(plug("AdMob")); go("after"); },
  sign(s) { const e = S.log[S.log.length - 1]; e.signs = e.signs.includes(s) ? e.signs.filter(x => x !== s) : [...e.signs, s]; save(); draw(1); },
  async fin() { const A = puedeAnuncio(S, today()) && plug("AdMob"); go("hoy"); if (A && await mostrar(A)) { S.adDay = today(); save(); } },
  q(q, n) { ui[q] = +n; if (ui.easy && ui.use) { S.rate.push({ d: today(), easy: ui.easy, use: ui.use }); save(); ui.easy = ui.use = 0; } draw(1); },
  bd(i) { const q = S.board || [0, 12]; q[i]++; S.board = q; save(); draw(1); },
  shareweek() { share(week().map(d => { const a = E.BY[d.main], x = txt(a); return `${dayName(d.d)}: ${a.icon} ${x[0]}\n1) ${x[2]}\n2) ${x[3]}\n3) ${x[4]}`; }).join("\n\n")); }, sharerep() { share(report()); },
  other(id) { const a = E.BY[id], x = txt(a); share([t("other_m", { m: a.min }), "", `${a.icon} ${x[0]}`, `${t("need_m")}: ${a.mats.length ? a.mats.map(mat).join(", ") : t("nothing")}`, `1) ${x[2]}`, `2) ${x[3]}`, `3) ${x[4]}`, `${t("say")}: ${x[5]}`, ...(x[9] ? [`${t("care")}: ${x[9]}`] : [])].join("\n")); },
  vac() { go("vac", { from: ui.v }); }, vacrem: vacRemind,
  vacok(id) { const l = S.vac || []; S.vac = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; save(); if (S.vacRem && native()) vacRemind(); draw(1); },
  edit() { D = { ...blank(), ...JSON.parse(JSON.stringify(S.child)) }; go("flow", { i: 0, full: 1 }); },
  erase() { if (!ui.er) { ui.er = 1; return draw(1); } const l = S.lang; try { localStorage.removeItem(KEY); } catch {} S = { ...fresh(), lang: l }; go("try"); },
};
function draw(keep) {
  const y = scrollY, tabs = ["hoy", "mas"], tab = tabs.includes(ui.v);
  root.className = (tab ? "" : "solo") + (keep ? " still" : "");
  root.innerHTML = `<main>${V[ui.v]()}</main>` + (tab ? `<nav class="nav"><div>${[["hoy", "☀️"], ["mas", "☰"]].map(([k, e]) => b("tab:" + k, `<span class="e">${e}</span>${t("tab_" + k)}`, "", ui.v === k ? 'aria-current="page"' : "")).join("")}</div></nav>` : "");
  scrollTo(0, keep ? y : 0);
}
root.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x) return; const [f, ...p] = x.dataset.a.split(":"); ACT[f]?.(...p); });
root.addEventListener("change", e => { if (e.target.id === "nm") { S.child.name = e.target.value.trim(); save(); }
  if (e.target.id === "bd" && e.target.value && e.target.validity.valid) { S.birth = e.target.value; save(); if (S.vacRem && native()) vacRemind(); draw(1); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui.v === "hoy") draw(1); });
document.documentElement.lang = S.lang; draw();
if (S.remind && native() && S.child) remind().then(() => go("hoy")).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") navigator.serviceWorker?.register("sw.js").catch(() => {});
