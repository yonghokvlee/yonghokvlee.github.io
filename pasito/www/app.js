import * as E from "./engine.js";
import { mk, LANGS, AREA_NAMES, MAT, TIPS, CENTERS, PROOF, KEYS } from "./i18n.js";

import { retazo, retazos, portada, tela, muestra } from "./tejido.js";
import { viaje, LUGARES } from "./viaje.js";
import { ico, TARJETAS } from "./iconos.js";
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
const an = k => AREA_NAMES[k][li()], mat = m => MAT[m][li()];
const un = k => (S.lang === "ko" ? "" : " ") + t(k);
const SIGNS = ["look", "smile", "sound", "word", "gest", "try", "stay"];
const b = (act, html, cls = "opt", extra = "") => `<button class="${cls}" data-a="${act}" ${extra}>${html}</button>`;
const on = v => `aria-pressed="${!!v}"`;

/* ---------- tejido: cada juego es un retazo ---------- */
function weave(max = 4) {
  const r = S.log.filter(e => e.r != null && E.BY[e.id]).slice(-max).map(e => E.BY[e.id]);
  return r.length ? `<div class="weave">${retazos(r)}</div>` : `<p class="mid">${t("weave_0")}</p>`;
}

// El viaje: los juegos de hoy, uno tras otro.
const hoyLog = () => S.log.filter(e => e.r != null && e.d === today());
const sigue = () => { const h = hoyLog(), p = plan(); return h.length >= 3 ? null : [p.main, ...p.extra].find(id => !h.some(e => e.id === id)) || null; };
const lugar = l => l.l[1][li()], cuento = v => v.ahora.l[2][v.tramo][li()];
const mejora = e => { const m = !e.micro && E.mejoras(S.log).find(x => x.id === e.id); return m ? t("mejor", { a: t("r" + m.de).toLowerCase(), b: t("r" + m.a).toLowerCase() }) : ""; };

/* ---------- primera vez ---------- */
const LV = ["len", "soc", "aba", "mot", "auto"];
const FL = ["mouth", "nowalk", "nohands", "nohear", "nosee", "seizure", "noise", "touch", "lost"];
const MILE = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200];
const ASK = ["mouth", "nowalk", "nohands", "nohear", "nosee", "seizure", "lost"]; // lo que cambia la seguridad se pregunta siempre
const SETUP = ["age", "prio", "flags"], DETAIL = ["age", "cond", ...LV.map(k => "l_" + k), "prio", "flags", "mats", "min"];
const flow = () => ui.full ? DETAIL : SETUP;
const blank = () => ({ ...E.startChild(0, null, {}), start: {} });
let D = null;
const langs = () => `<div class="langs">${LANGS.map((l, i) => b("lang:" + l, ["Español", "English", "한국어"][i], "l-" + l, on(S.lang === l))).join("")}</div>`;
const casa = () => b("inicio", ico("home") + t("home"), "casa");
const head = (title, back) => `<div class="top">${back ? b(back, "← " + t("back"), "") : `<b>Pasito</b>`}${title || ""}${casa()}</div>`;

const V = {
  try() {
    return `<div class="tapa"><div class="top"><b>Pasito</b>${langs()}</div>${portada()}</div><div class="stack"><h1>${t("hello_h")}</h1><p>${t("hello_t")}</p>${b("como", t("hello_go"), "go")}${b("demo", t("demo_go"), "txt")}<p class="mid sm">${t("hello_doc")}</p></div>`;
  },
  // Presentación: una sola página con tres dibujos. Sale solo la primera vez.
  intro() {
    return `${head("", "tab:try")}<div class="stack"><h1>${t("in_h")}</h1><ol class="pasos">${[["soc-caras", "len"], ["soc-pelota", "sen"], ["soc-gracias", "len"]].map(([id, a], i) => `<li>${retazo(id, a)}<span>${t("in_" + (i + 1))}</span></li>`).join("")}</ol>${b("flow", t("in_go"), "go")}<p class="mid sm">${t("hello_doc")}</p></div>`;
  },
  demo() {
    return `${head("", "tab:try")}<div class="stack"><h1>${t("try_h")}</h1>
      <ol class="steps"><li>${t("try_1")}</li><li>${t("try_2")}</li></ol>
      ${b("wait", t("try_go"), "go")}</div>`;
  },
  wait() { return `${head()}<div class="count" aria-live="polite">${ui.n}</div>`; },
  trysigns() {
    return `${head()}<div class="stack"><h1>${t("what_did")}</h1><div class="grid two">${["look", "smile", "sound", "word", "gest", "none"].map(s => b("trys:" + s, `${ico(s)}${t("s_" + s)}`, "sq")).join("")}</div></div>`;
  },
  tryaha() {
    return `${head()}<div class="stack pop"><div class="big">${ico(S.trySigns)}</div><h1>${t("m_" + S.trySigns)}</h1><p>${t("try_aha")}</p>${b("flow", t("make_plan"), "go")}<p class="mid sm">${t("doc_t")}</p></div>`;
  },
  flow() {
    const k = flow()[ui.i], p = `${head("", "fback")}<div class="bar"><i style="width:${(ui.i + 1) / flow().length * 100}%"></i></div><div class="stack">`;
    if (k === "age") return p + `<h1>${t("q_age")}</h1><div class="grid">${[[18, "1½"], [24, 2], [36, 3], [48, 4], [60, 5], [72, 6], [84, 7], [96, 8], [108, "9+"]].map(([m, l]) => b("age:" + m, `<b style="font-size:26px">${l}</b>${un("yrs")}`, "sq", on(D.ageM === m))).join("")}</div></div>`;
    if (k === "cond") return p + `<h1>${t("q_cond")}</h1><p class="mid">${t("q_cond2")}</p>${["delay", "autism", "adhd", "both", "dd"].map(c => b("cond:" + c, t("c_" + c))).join("")}</div>`;
    if (k[1] === "_") { const a = k.slice(2); return p + `<h1>${t("qs_" + a)}</h1>${[1, 2, 3].map(n => b(`lv:${a}:${n}`, t("a_" + a + n), "opt", on(D.start[a] === n))).join("")}</div>`; }
    if (k === "prio") return p + `<h1>${t("q_prio")}</h1>${E.AREAS.map(a => b("prio:" + a, t("p_" + a), "opt", on(D.prio === a))).join("")}</div>`;
    if (k === "flags") { const any = Object.values(D.flags).some(Boolean); return p + `<h1>${t("q_flags")}</h1><p class="mid">${t("q_flags2")}</p>${(ui.full ? FL : ASK).map(f => b("flag:" + f, t("f_" + f), "opt chk", on(D.flags[f]))).join("")}${D.flags.lost ? `<div class="warn"><h2>${t("lost_h")}</h2><p>${t("lost_t")}</p></div>` : ""}${b("fnext", any ? t("next") : t("none_go"), "go")}</div>`; }
    if (k === "mats") return p + `<h1>${t("q_mats")}</h1><p class="mid">${t("q_mats2")}</p><div class="grid two">${E.MATS.filter(m => !E.BASIC.includes(m)).map(m => b("mat:" + m, mat(m), "sq", on(D.mats.includes(m)))).join("")}</div>${b("fnext", t("next"), "go")}</div>`;
    return p + `<h1>${t("q_min")}</h1><div class="grid">${[5, 10, 15].map(m => b("min:" + m, `<b style="font-size:24px">${m}</b>${un("minu")}`, "sq", on(D.min === m))).join("")}</div></div>`;
  },
  // Hoy: una sola cosa a la vez. Todo lo demás vive en "Más".
  hoy() {
    const a = E.BY[sigue() || plan().main], x = txt(a), l = S.log.filter(e => e.r != null), done = hoyLog().length, vj = viaje(S.log), last = l[l.length - 1], sk = E.streak(S.log, today());
    let h = `<div class="top">${S.otros?.length ? b("cual", `${kidName(S)}<i class="ab"></i>`, "quien") : `<b>${S.child.name ? esc(S.child.name) : "Pasito"}</b>`}${sk > 1 ? `<span class="mid">${t("streak", { n: sk })}</span>` : ""}</div>`;
    if (S.child.flags.lost) h += `<div class="warn" style="margin-bottom:12px"><h2>${t("lost_h")}</h2><p>${t("lost_t")}</p></div>`;
    const vp = S.birth ? vacPlan(S.birth, S.vac || [], today()).find(v => v.st === "next") : null;
    if (vp && vp.d - today() <= 14) h += b("vac", t("vac_near", { d: dayLong(vp.d) }), "row aviso");
    if (done) {
      h += `<div class="stack"><h1>${sigue() ? t("van", { n: done }) : t(vj.llego ? "vj_llego" : "done_today", { p: lugar(vj.ultimo) })}</h1>${tela(vj.ultimo.l[0], vj.ultimo.hechos)}${MILE.includes(l.length) ? `<h2>${t("mile", { n: l.length })}</h2>` : ""}<p>${t("hoy_sum", { m: hoyLog().reduce((n, e) => n + (e.min || 0), 0), n: done })} ${t("week_sum", { d: E.stats(S.log, today()).weekDays })}</p>${oneAsk()}`;
      return h + (sigue() ? `<p>${t("luego")}</p>` + b("act:" + a.id + ":1", t("vj_sigue", { a: x[0] }), "alt") : `<p class="mid">${t(vj.llego ? "vj_manana" : "vj_falta", { p: lugar(vj.ahora) })}</p>`) + "</div>";
    }
    const sh = E.shortDay(S.log, today());
    if (l.length && today() - last.d >= 3) h += `<div class="note" style="margin-bottom:12px"><h2>${t("back_h")}</h2><p>${t("back_t")}</p></div>`;
    h += `<article class="hero">${tela(vj.ahora.l[0], vj.ahora.hechos)}<p class="lugar"><b>${lugar(vj.ahora)}</b> ${t("vj_n", { n: vj.tramo + 1 })}</p><p class="cuento">${cuento(vj)}</p><div class="juego">${retazo(a.id, a.area)}<div><h1>${x[0]}</h1><p class="facts">${a.min}${un("minu")} · ${a.mats.length ? a.mats.map(mat).join(", ") : t("nothing")}</p></div></div>
      <p class="why mid">${because(a)}</p>${sh ? b("cant", t("two_go"), "go") : b("act:" + a.id + ":1", t("start"), "go")}</article>`;
    return h + (S.rest.includes(today()) ? `<p class="note" style="margin-top:12px">${t("rest_t")}</p>` : sh ? b("act:" + a.id + ":1", t("full"), "txt", 'style="margin-top:12px"') : b("cant", t("two_min"), "txt", 'style="margin-top:12px"'));
  },
  mas() {
    return `<div class="top"><b>${t("tab_mas")}</b>${langs()}</div>${[["tab:prog", "weave"], ["tab:sem", "week_h"], ["vac", "vac"], ["tab:hijo", "tab_hijo"], ["board", "board"], ["remask", "remind"], ...(web() && !puesta() ? [["instalar", "inst_go"]] : []), ["tab:ayuda", "tab_ayuda"]].map(([v, l]) => b(v, t(l), "row")).join("")}`;
  },
  prog() {
    const nw = E.firsts(S.log, today()), cg = E.change(S.log, today());
    return `${head("", "tab:mas")}<div class="stack"><h1>${t("weave")}</h1>${nw.length ? `<p class="note"><b>${t("first_t")}:</b> ${nw.map(s => t("s_" + s)).join(", ")}</p>` : ""}<h2>${t("vj_h", { n: viaje(S.log).completos })}</h2>${telas()}<p class="mid sm">${t("weave_t")}</p>
      <h2>${t("mej_h")}</h2>${E.mejoras(S.log).slice(0, 6).map(m => `<div class="juego">${retazo(m.id, E.BY[m.id].area)}<p><b>${txt(E.BY[m.id])[0]}</b><br>${t("mejor", { a: t("r" + m.de).toLowerCase(), b: t("r" + m.a).toLowerCase() })}</p></div>`).join("") || `<p class="mid">${t("mej_0")}</p>`}
      <h2>${t("alb_h", { n: new Set(S.log.filter(e => e.r != null).map(e => e.id)).size, m: E.ACTS.length })}</h2>${weave(28)}
      ${cg ? `<h2>${t("chg_h")}</h2><div class="grid two">${[["chg_1", cg.a], ["chg_2", cg.b]].map(([l, v]) => `<div class="panel"><b>${t(l)}</b><p>${t("chg_a", { n: v[0], m: v[1] })}</p><p>${t("chg_s", { n: v[2] })}</p></div>`).join("")}</div><p class="mid sm">${t("chg_n")}</p>` : ""}</div>`;
  },
  remask() { return `${head("", "tab:mas")}<div class="stack">${askWhen()}</div>`; },
  cant() {
    const a = E.BY[sigue() || plan().main], x = txt(a);
    return `${head("", "tab:hoy")}<div class="stack"><h1>${t("micro_h")}</h1><div class="say">${x[8]}</div>${b("micro:" + a.id, t("micro_ok"), "go")}${b("other:" + a.id, ui.ok ? t("copied") : t("other"), "alt")}${b("rest", t("rest_ok"), "alt")}</div>`;
  },
  act() {
    const a = E.BY[ui.id], x = txt(a), vj = viaje(S.log);
    return `${head("", "tab:hoy")}<div class="stack"><div class="juego">${retazo(a.id, a.area)}<h1>${x[0]}</h1></div>${ui.main ? `<p class="cuento">${cuento(vj)}</p>` : ""}
      ${a.mats.length ? `<p>${a.mats.map(mat).join(", ")}</p>` : ""}${x[9] ? `<div class="warn"><b>${t("care")}:</b> ${x[9]}</div>` : ""}
      <ol class="steps"><li>${x[2]}</li><li>${x[3]}</li><li>${x[4]}</li></ol><div class="say"><small>${t("say")}</small>${x[5]}</div>
      ${b("rate", t("did_it"), "go")}${b("speak", `${ico("listen")}${ui.sp ? t("stop") : t("listen")}`, "alt")}
      ${ui.main ? b("cambia:" + a.id, t("swap"), "txt") : ""}
      <details class="panel"><summary>${t("more_help")}</summary><dl class="if"><dt>${t("easier")}</dt><dd>${x[6]}</dd><dt>${t("harder")}</dt><dd>${x[7]}</dd></dl><p><b>${t("works")}</b> ${because(a)} ${x[1]} ${PROOF[a.area][li()]}</p>${PROOF[a.area][3] ? `<p class="mid sm">${t("src")}: ${PROOF[a.area][3]}</p>` : ""}</details></div>`;
  },
  rate() {
    return `${head("", "act:" + ui.id + ":" + (ui.main ? 1 : 0))}<div class="stack"><h1>${t("how")}</h1><div>${[0, 1, 2, 3].map(r => b("res:" + r, ico("r" + r) + t("r" + r), "opt")).join("")}</div></div>`;
  },
  after() {
    const e = S.log[S.log.length - 1], last = e.signs[e.signs.length - 1];
    return `${head()}<div class="stack pop"><h1>${t("after" + e.r)}</h1>${mejora(e) ? `<p class="mejora">${mejora(e)}</p>` : ""}${e.r >= 2 && !e.micro ? `<p><b>${t("again_h")}</b> ${txt(E.BY[e.id])[7]}</p>` : ""}${e.micro || e.r === 0 ? "" : `<h2>${t("what_did")}</h2><div class="grid two">${SIGNS.slice(0, 6).map(s => b("sign:" + s, `${ico(s)}${t("s_" + s)}`, "sq", on(e.signs.includes(s)))).join("")}</div>`}${last ? `<p class="note">${t("m_" + last)}</p>` : ""}${b("tejer", t("vj_teje"), "go")}</div>`;
  },
  // Cada juego cose un tramo; el niño elige el color y la historia lleva al siguiente.
  tejer() {
    const vj = viaje(S.log), u = vj.ultimo, i = u.hechos.length - 1, nx = sigue(), e = S.log[S.log.length - 1], y = nx && e.r > 0 && !e.micro;
    return `${head()}<div class="stack"><h1>${t(vj.llego ? "vj_llego" : "vj_va", { p: lugar(u) })}</h1><div class="${ui.co == null ? "cosiendo" : ""}">${tela(u.l[0], u.hechos, i)}</div>
      <h2>${t("vj_color")}</h2><div class="hilos">${[0, 1, 2].map(k => b("color:" + k, muestra(u.l[0][i], k) + t("hilo" + k), "", `${on((e.co || 0) === k)}`)).join("")}</div>
      ${y ? `<p class="cuento">${vj.llego ? `<b>${lugar(vj.ahora)}.</b> ` : ""}${cuento(vj)}</p>${b("act:" + nx + ":1", t("vj_sigue", { a: txt(E.BY[nx])[0] }), "go")}${b("fin", t("enough"), "txt")}` : b("fin", t("enough"), "go")}</div>`;
  },
  board() {
    const P = TARJETAS, q = S.board || [0, 12];
    return `${head("", "tab:mas")}<div class="stack"><h1>${t("board")}</h1><div class="board">${[0, 1].map(i => b("bd:" + i, `<b>${t(i ? "then" : "first")}</b>${ico(P[q[i] % P.length])}`, "")).join("")}</div><p class="mid" style="text-align:center">${t("tapchg")}</p></div>`;
  },
  sem() {
    const w = week(), ms = [...new Set(w.flatMap(d => E.BY[d.main].mats))];
    return `${head("", "tab:mas")}<h1>${t("week_h")}</h1><p class="mid" style="margin-bottom:12px">${t("week_t")}</p>${w.map(d => { const a = E.BY[d.main]; return b("act:" + a.id + ":" + (d.d === today() ? 1 : 0), `<span class="g"><span class="mid sm">${dayName(d.d)}</span><b>${txt(a)[0]}</b></span>`, "row"); }).join("")}
      <section class="sec"><h2>${t("mats_week")}</h2><p class="panel">${ms.length ? ms.map(mat).join(", ") : t("nothing")}</p></section><div class="sec">${b("shareweek", ui.ok ? t("copied") : t("share"), "go")}</div>`;
  },
  hijo() {
    const st = E.steps(S.child, S.log), s = E.stats(S.log, today());
    return `${head("", "tab:mas")}<div class="stack"><label>${t("name")}<input id="nm" value="${esc(S.child.name || "")}" maxlength="24" autocomplete="off"></label></div>
      <section class="sec"><h2>${t("how_is")}</h2><ul class="l panel" style="padding-left:36px">${traits().slice(0, 4).map(x => `<li>${x}</li>`).join("")}</ul></section>
      <section class="sec"><h2>${t("areas_h")}</h2>${E.AREAS.map(k => `<div class="nivel"><span class="g">${an(k)}</span><span class="lv" role="img" aria-label="${t("step")} ${st[k]}/3">${[1, 2, 3].map(n => `<i class="${n <= st[k] ? "on" : ""}"></i>`).join("")}</span></div>`).join("")}<p class="mid sm" style="margin-top:10px">${t("steps_note")}</p></section>
      <section class="sec"><h2>${t("report")}</h2><p class="mid" style="margin-bottom:10px">${t("report_t")}</p><pre class="panel" style="white-space:pre-wrap;font:inherit;font-size:16px">${esc(report())}</pre><div style="margin-top:10px">${b("sharerep", ui.ok ? t("copied") : t("share"), "alt")}</div></section>
      <section class="sec"><h2>${t("kids")}</h2>${(S.otros || []).map((k, i) => b("otro:" + i, kidName(k), "row")).join("")}${b("nuevo", t("kid_add"), "alt")}</section>
      <section class="sec stack">${b("edit", t("edit"), "alt")}${b("erase", ui.er ? t("erase2") : t("erase"), "txt")}</section>`;
  },
  vac() {
    let h = `${head("", "tab:" + (ui.from || "mas"))}<div class="stack"><h1>${t("vac")}</h1><label>${t("vac_birth")}<input id="bd" type="date" value="${S.birth || ""}" min="${isoY(-18)}" max="${isoOf(today())}"></label>`;
    if (S.birth) {
      const pl = vacPlan(S.birth, S.vac || [], today()), nx = pl.find(v => v.st === "next"), ag = ageMonths(S.birth, today());
      if (nx) h += `<div class="hero"><div class="in"><p class="mid">${t("vac_next")}</p><h1>${dayLong(nx.d)}</h1><p class="why">${nx[S.lang].join(" · ")}</p>${b("vacrem", ui.vr || t(native() ? "vac_rem" : "vac_cal"), "go")}</div></div>`;
      h += `<div class="warn"><h2>${t("vac_out")}</h2><p>${t("vac_out_t")}</p><p><a class="tel" href="${BROTE.url}" target="_blank" rel="noopener">${t("vac_out_l")}</a></p></div>`;
      h += pl.map(v => `<div class="panel"><b>${v.m === 0 ? t("vac_age0") : v.m < 24 ? t("vac_m", { n: v.m }) : t("vac_y", { n: v.m / 12 })}</b> <span class="mid">${dayLong(v.d)}</span><p>${v[S.lang].join("<br>")}</p>${v.st === "ask" ? `<p class="mid sm">${t("vac_ask")}</p>` : ""}${v.st === "next" && v !== nx ? "" : b("vacok:" + v.id, (v.st === "ok" ? "✓ " : "") + t("vac_ok"), "opt", on(v.st === "ok") + ' style="margin-top:10px;min-height:50px"')}</div>`).join("");
    }
    return h + `<p>${t("vac_warn")}</p><p class="mid sm">${t("vac_src")} <a class="tel" href="${VAC_SRC.url}" target="_blank" rel="noopener">${t("vac_see")}</a></p></div>`;
  },
  instalar() {
    return `${head("", "tab:mas")}<div class="stack"><h1>${t("inst_h")}</h1><p>${t("inst_t")}</p><ol class="steps">${[1, 2, 3].map(n => `<li>${t((ios() ? "ios_" : "and_") + n)}</li>`).join("")}</ol></div>`;
  },
  ayuda() {
    return `${head("", "tab:mas")}<div class="warn"><h2>${t("red_h")}</h2><ul class="l">${KEYS.red[li()].map(x => `<li>${x}</li>`).join("")}</ul></div>
      <section class="sec"><h2>${t("doc_h")}</h2><p>${t("doc_t")}</p></section>
      <section class="sec"><h2>${t("free_h")}</h2><p class="mid" style="margin-bottom:10px">${t("free_t")}</p>${CENTERS.map(c => `<div class="nivel"><span class="g"><b>${c[0]}</b><span class="sm">${c[1]}, ${c[2]}${un("yrs")}</span></span><a class="tel" href="tel:+502${c[3]}">${c[3].slice(0, 4)}-${c[3].slice(4)}</a></div>`).join("")}<div class="nivel"><span class="g"><b>Retalhuleu, Chiquimula, Alta Verapaz, Petén</b><span class="sm">${t("sosep")}</span></span></div></section>
      <section class="sec"><h2>${t("ev_h")}</h2><ul class="l">${KEYS.ev[li()].map(x => `<li>${x}</li>`).join("")}</ul></section><section class="sec"><h2>${t("priv_h")}</h2><p>${t(plug("AdMob") ? "priv_ad" : "priv_t")}</p>${web() ? `<p><a class="tel" href="privacidad.html#${S.lang}">${t("priv_l")}</a></p>` : ""}</section><p class="mid sm pie">${t("cred")}</p>`;
  },
};

/* ---------- varios hijos: lo de cada uno va aparte ---------- */
const PER = ["child", "log", "rest", "plans", "birth", "vac", "vacRem", "board"];
const saca = () => Object.fromEntries(PER.map(k => [k, S[k]]));
const pone = k => { const f = fresh(); for (const x of PER) S[x] = k?.[x] ?? f[x]; };
const kidName = k => k.child.name ? esc(k.child.name) : `${t("kid", { n: k.child.n || 1 })} · ${Math.floor(k.child.ageM / 12)}${un("yrs")}`;

/* ---------- pregunta corta encima de la pantalla ---------- */
const cierra = () => document.querySelector("dialog")?.remove();
function pregunta(h, p, btns) {
  cierra(); const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "dh");
  d.innerHTML = `<h2 id="dh">${h}</h2>${p ? `<p>${p}</p>` : ""}${btns.join("")}`; d.addEventListener("close", cierra);
  d.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x && e.target !== d) return; cierra(); if (x) { const [f, ...q] = x.dataset.a.split(":"); ACT[f]?.(...q); } });
  document.body.append(d); d.showModal();
}

// Los lugares ya tejidos, del más nuevo al más viejo.
const telas = () => { const v = viaje(S.log), n = Math.ceil(v.n / 3); return Array.from({ length: Math.min(n, 14) }, (_, j) => v.lugar(n - 1 - j)).map(l => `<div class="puesto"><b>${lugar(l)}</b>${tela(l.l[0], l.hechos)}</div>`).join("") || tela(LUGARES[0][0], []); };

/* ---------- ayudas ---------- */
// Después de terminar, como mucho una pregunta: opinión, hora del recordatorio o repaso.
const askWhen = () => `<h2>${ui.rem || t("when_h")}</h2>${ui.rem ? (ui.cal ? b("caldia", t("rem_cal"), "alt") : "") : `<div>${["am", "noon", "bath", "night"].map(w => b("when:" + w, t("w_" + w), "opt", on(S.child.when === w))).join("")}</div>`}`;
function oneAsk() {
  const n = S.log.filter(e => e.r != null).length;
  if (ui.rem) return `<p class="note">${ui.rem}</p>${ui.cal ? b("caldia", t("rem_cal"), "alt") : ""}`;
  if (S.rate.length === 0 || (n >= 7 && S.rate.length < 2)) { const q = ui.easy ? "use" : "easy"; return `<h2>${t("rate_" + q)}</h2><div class="score">${[1, 2, 3, 4, 5].map(k => b(`q:${q}:${k}`, k, "sq")).join("")}</div><div class="ends"><span>${t("rate_lo")}</span><span>${t("rate_hi")}</span></div>`; }
  if (!S.child.when) return askWhen();
  if (web() && !puesta() && !S.noInst && n >= (ios() ? 1 : 2)) return `<h2>${t("inst_h")}</h2><p>${t("inst_t")}</p>${b("instalar", t("inst_go"), "alt")}${b("noinst", t("inst_no"), "txt")}`;
  const ck = E.checkDue(S.child, S.log, today());
  return ck ? `<h2>${t("qs_" + ck)}</h2>${[1, 2, 3].map(k => b(`chk:${ck}:${k}`, t("a_" + ck + k), "opt")).join("")}` : "";
}
const native = () => !!window.Capacitor?.isNativePlatform?.();
const web = () => !native() && !globalThis.PASITO_DEMO, puesta = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let instala = null; // Android ofrece el botón de instalar; en iPhone solo se puede explicar cómo.
addEventListener("beforeinstallprompt", e => { e.preventDefault(); instala = e; });
const plug = n => native() && window.Capacitor.isPluginAvailable(n) ? window.capacitorExports.registerPlugin(n) : null;
const isoOf = E.isoOf, isoY = y => isoOf(today() + Math.round(y * 365.25));
const LOC = () => ({ es: "es-GT", en: "en-US", ko: "ko-KR" }[S.lang]);
const dayLong = d => new Intl.DateTimeFormat(LOC(), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d * 864e5));
async function vacRemind() {
  const pl = vacPlan(S.birth, S.vac || [], today()).filter(v => v.st === "next"), N = plug("LocalNotifications");
  const todos = [[pl, S], ...(S.otros || []).filter(k => k.birth && k.vacRem).map(k => [vacPlan(k.birth, k.vac || [], today()).filter(v => v.st === "next"), k])];
  if (N) {
    const p = await N.requestPermissions(); if (p.display !== "granted") return;
    const list = todos.flatMap(([q, k], z) => q.flatMap((v, i) => [7, 0].map((bf, j) => { const at = new Date(isoOf(v.d - bf) + "T09:00:00"); return { id: 100 + z * 40 + i * 2 + j, title: (k.child.name ? k.child.name + ": " : "") + t("vac_near", { d: dayLong(v.d) }), body: v[S.lang].join(" · "), isExactNotification: false, schedule: { at, allowWhileIdle: true } }; }))).filter(n => n.schedule.at > new Date());
    await N.cancel({ notifications: Array.from({ length: 400 }, (_, i) => ({ id: 100 + i })) }); await N.schedule({ notifications: list });
    S.vacRem = true; save(); ui.vr = t("vac_set"); return draw(1);
  }
  if (globalThis.PASITO_DEMO) { ui.vr = t("copied"); return share(pl.map(v => `${dayLong(v.d)}: ${v[S.lang].join(" · ")}`).join("\n") + "\n\n" + t("vac_warn")); }
  const f = d => isoOf(d).replaceAll("-", ""); baja("vacunas.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pasito//ES", ...pl.flatMap(v => ["BEGIN:VEVENT", `UID:pasito-${v.id}-${f(v.d)}`, `DTSTAMP:${f(today())}T000000Z`, `DTSTART;VALUE=DATE:${f(v.d)}`, `SUMMARY:${t("vac")}: ${v[S.lang].join(" / ").replace(/,/g, "\\,")}`, "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${t("vac")}`, "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"]);
}
function baja(nombre, l) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([l.join("\r\n")], { type: "text/calendar" })); a.download = nombre; a.click(); }
// En la web no hay avisos propios: un evento que se repite cada día en el calendario del teléfono.
function calDia() {
  const h = String(HORA[S.child.when] || 18).padStart(2, "0"), d = isoOf(today() + 1).replaceAll("-", ""), u = location.href.split("#")[0];
  baja("pasito.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pasito//ES", "BEGIN:VEVENT", "UID:pasito-diario", `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${h}0000`, "DURATION:PT5M", "RRULE:FREQ=DAILY", `SUMMARY:${t("cal_t")}`, `DESCRIPTION:${u}`, `URL:${u}`, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", `DESCRIPTION:${t("cal_t")}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"]);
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
  return [`Pasito${S.child.name ? " · " + S.child.name : ""} · ${Math.floor(S.child.ageM / 12)}${un("yrs")}`, t("week_sum", { d: s.weekDays, m: s.weekMin }), "", ...E.AREAS.map(k => `${an(k)}: ${t("step")} ${st[k]}/3 (${S.log.filter(e => E.BY[e.id]?.area === k && e.r != null).length})`), ...(Object.keys(n).length ? ["", t("what_did"), ...Object.entries(n).map(([g, c]) => `- ${t("s_" + g)}: ${c}`)] : []), ...(fl.length ? ["", ...fl] : []), "", t("steps_note")].join("\n");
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
const HORA = { am: 8, noon: 13, bath: 18, night: 19 };
async function remind() {
  const N = plug("LocalNotifications");
  if (!N) { ui.rem = t(web() ? "rem_web" : "remind_no"); ui.cal = web(); return draw(1); }
  const p = await N.requestPermissions(); if (p.display !== "granted") return;
  const hour = HORA[S.child.when] || 18, w = week();
  await N.cancel({ notifications: w.map((_, i) => ({ id: i + 1 })) });
  await N.schedule({ notifications: w.map((d, i) => { const at = new Date(); at.setDate(at.getDate() + i); at.setHours(hour, 0, 0, 0); const a = E.BY[d.main]; return { id: i + 1, title: txt(a)[0], body: `${t("w_" + S.child.when)} · ${txt(a)[8]}`, isExactNotification: false, schedule: { at, allowWhileIdle: true } }; }).filter(n => n.schedule.at > new Date()) });
  S.remind = true; save(); ui.rem = t("remind_on"); draw(1);
}

/* ---------- acciones ---------- */
const go = (v, x = {}) => { cierra(); clearInterval(timer); if (ui.sp) hush(); ui = { v, ...x }; draw(); };
const nextQ = () => ui.i + 1 < flow().length ? go("flow", { i: ui.i + 1, full: ui.full }) : ACT.finish();
function record(id, r, extra) { S.log.push({ d: today(), id, r, signs: [], ...extra }); S.rest = S.rest.filter(d => d !== today()); save(); }
const ACT = {
  lang(l) { S.lang = l; t = mk(l); document.documentElement.lang = l; save(); draw(1); },
  wait() { go("wait", { n: 5 }); timer = setInterval(() => { ui.n--; ui.n > 0 ? draw(1) : go("trysigns"); }, 1000); },
  demo() { go("demo"); }, remask() { go("remask"); },
  trys(s) { S.trySigns = s; save(); go("tryaha"); },
  // Inicio: siempre a la vista. Solo pregunta si se perdería algo.
  inicio() {
    const m = ["act", "rate"].includes(ui.v) ? "home_act" : ui.v === "flow" && (ui.i > 0 || ui.full) ? "home_flow" : 0;
    m ? pregunta(t("home_q"), t(m), [b("casa", t("home_si"), "go"), b("cerrar", t("home_no"), "alt")]) : ACT.casa();
  },
  casa() { go(S.child ? "hoy" : "try"); }, cerrar() {},
  atras() { if (document.querySelector("dialog")) return cierra(), true; const x = root.querySelector('.top [data-a^="tab:"],.top [data-a^="act:"],.top [data-a="fback"]'); if (x) return x.click(), true; if (ui.v === (S.child ? "hoy" : "try")) return false; ACT.casa(); return true; },
  cambia(id) { pregunta(t("swap_q"), "", [...(E.extraMats(E.BY[id]).length ? [b("nomat:" + id, t("no_mat"))] : []), b("quita:" + id + ":60", t("swap_no")), b("quita:" + id + ":0", t("swap_hoy")), b("cerrar", t("home_no"), "alt")]); },
  quita(id, n) { S.child.no = { ...S.child.no, [id]: today() + +n }; S.plans = {}; save(); ACT.act(sigue() || plan().main, 1); },
  cual() { pregunta(t("kid_q"), "", [b("cerrar", kidName(S), "opt", on(1)), ...S.otros.map((k, i) => b("otro:" + i, kidName(k)))]); },
  otro(i) { const k = S.otros[i]; S.otros[i] = saca(); pone(k); save(); if (S.remind && native()) remind().catch(() => {}); go("hoy"); },
  nuevo() { D = blank(); D.nuevo = 1; go("flow", { i: 0 }); },
  como() { if (S.intro) return ACT.flow(); S.intro = 1; save(); go("intro"); },
  flow() { D = blank(); go("flow", { i: 0 }); }, fback() { ui.i ? go("flow", { i: ui.i - 1, full: ui.full }) : go(S.child ? "hijo" : "try"); }, fnext: nextQ,
  age(m) { D.ageM = +m; nextQ(); }, cond(c) { D.cond = c === "both" ? ["autism", "adhd"] : [c]; nextQ(); }, lv(a, n) { D.start[a] = +n; nextQ(); }, prio(a) { D.prio = a; nextQ(); },
  flag(f) { D.flags[f] = !D.flags[f]; draw(1); }, mat(m) { D.mats = D.mats.includes(m) ? D.mats.filter(x => x !== m) : [...D.mats, m]; draw(1); },
  when(w) { S.child.when = w; save(); remind(); }, min(m) { D.min = +m; nextQ(); },
  finish() { D.start = { ...E.startChild(D.ageM, D.prio, D.flags).start, ...D.start }; D.start.sen = Math.max(1, Math.round((D.start.len + D.start.aba) / 2)); if (D.nuevo) { delete D.nuevo; (S.otros ||= []).push(saca()); pone(); D.n = S.otros.length + 1; } S.child = D; S.plans = {}; save(); if (web()) navigator.storage?.persist?.().catch(() => {}); go("hoy"); },
  caldia() { calDia(); ui.rem = t("rem_ok"); ui.cal = 0; draw(1); }, noinst() { S.noInst = 1; save(); draw(1); },
  async instalar() { if (!instala) return go("instalar"); instala.prompt(); const r = await instala.userChoice; instala = null; if (r.outcome === "accepted") { S.noInst = 1; save(); } draw(1); },
  // "No tengo eso": se quita de la casa para siempre y sale otra actividad con lo que sí hay.
  nomat(id) { const x = E.extraMats(E.BY[id]); S.child.mats = S.child.mats.filter(m => !x.includes(m)); S.plans = {}; save(); go("act", { id: sigue() || plan().main, main: 1, t0: Date.now() }); },
  tejer() { go("tejer"); }, color(k) { S.log[S.log.length - 1].co = +k; save(); ui.co = +k; draw(1); },
  tab(v) { go(v); }, act(id, m) { go("act", { id, main: +m, t0: Date.now() }); }, cant() { go("cant"); }, board() { go("board"); },
  micro(id) { record(id, 2, { min: 2, micro: 1, main: !hoyLog().length }); go("after"); }, rest() { S.rest = [...S.rest.slice(-60), today()]; save(); go("hoy"); },
  speak, chk(k, n) { S.log.push({ d: today(), chk: k, lv: +n }); save(); draw(1); },
  rate() { go("rate", { id: ui.id, main: ui.main, t0: ui.t0 }); },
  res(r) { const a = E.BY[ui.id]; record(ui.id, +r, { main: !!ui.main && !hoyLog().length, min: Math.min(a.min * 2, Math.max(1, Math.round((Date.now() - ui.t0) / 6e4))) }); if (puedeAnuncio(S, today())) preparar(plug("AdMob")); go("after"); },
  sign(s) { const e = S.log[S.log.length - 1]; e.signs = e.signs.includes(s) ? e.signs.filter(x => x !== s) : [...e.signs, s]; save(); draw(1); },
  async fin() { const A = puedeAnuncio(S, today()) && plug("AdMob"); go("hoy"); if (A && await mostrar(A)) { S.adDay = today(); save(); } },
  q(q, n) { ui[q] = +n; if (ui.easy && ui.use) { S.rate.push({ d: today(), easy: ui.easy, use: ui.use }); save(); ui.easy = ui.use = 0; } draw(1); },
  bd(i) { const q = S.board || [0, 12]; pregunta(t(+i ? "then" : "first"), "", [`<div class="grid">${TARJETAS.map((k, n) => b(`bdp:${i}:${n}`, ico(k), "sq", `aria-label="${t("board")} ${n + 1}" ${on(q[i] % TARJETAS.length === n)}`)).join("")}</div>`]); },
  bdp(i, n) { const q = [...(S.board || [0, 12])]; q[i] = +n; S.board = q; save(); draw(1); },
  shareweek() { share(week().map(d => { const a = E.BY[d.main], x = txt(a); return `${dayName(d.d)}: ${x[0]}\n1) ${x[2]}\n2) ${x[3]}\n3) ${x[4]}`; }).join("\n\n")); }, sharerep() { share(report()); },
  other(id) { const a = E.BY[id], x = txt(a); share([t("other_m", { m: a.min }), "", `${x[0]}`, `${t("need_m")}: ${a.mats.length ? a.mats.map(mat).join(", ") : t("nothing")}`, `1) ${x[2]}`, `2) ${x[3]}`, `3) ${x[4]}`, `${t("say")}: ${x[5]}`, ...(x[9] ? [`${t("care")}: ${x[9]}`] : [])].join("\n")); },
  vac() { go("vac", { from: ui.v }); }, vacrem: vacRemind,
  vacok(id) { const l = S.vac || []; S.vac = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; save(); if (S.vacRem && native()) vacRemind(); draw(1); },
  edit() { D = { ...blank(), ...JSON.parse(JSON.stringify(S.child)) }; go("flow", { i: 0, full: 1 }); },
  erase() { if (!ui.er) { ui.er = 1; return draw(1); } const l = S.lang; try { localStorage.removeItem(KEY); } catch {} S = { ...fresh(), lang: l }; go("try"); },
};
function draw(keep) {
  const y = scrollY, tabs = ["hoy", "mas"], tab = tabs.includes(ui.v);
  root.className = (keep ? "" : "entra ") + (tab ? "" : "solo") + (keep ? " still" : "");
  root.innerHTML = `<main>${V[ui.v]()}</main>` + (tab ? `<nav class="nav"><div>${["hoy", "mas"].map(k => b("tab:" + k, t("tab_" + k), "", ui.v === k ? 'aria-current="page"' : "")).join("")}</div></nav>` : "");
  scrollTo(0, keep ? y : 0);
}
root.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x) return; const [f, ...p] = x.dataset.a.split(":"); ACT[f]?.(...p); });
root.addEventListener("change", e => { if (e.target.id === "nm") { S.child.name = e.target.value.trim(); save(); }
  if (e.target.id === "bd" && e.target.value && e.target.validity.valid) { S.birth = e.target.value; save(); if (S.vacRem && native()) vacRemind(); draw(1); } });
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui.v === "hoy") draw(1); });
document.documentElement.lang = S.lang; draw();
{ const A = plug("App"); A?.addListener("backButton", () => { ACT.atras() || A.exitApp(); }); }
if (S.remind && native() && S.child) remind().then(() => go("hoy")).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") navigator.serviceWorker?.register("sw.js").catch(() => {});
